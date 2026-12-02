import { db } from '../db/database.ts';
import { realtimeHub } from '../services/realtime.ts';
import {
  discordGateway,
  sendDiscordChannelMessage,
  sendDiscordWebhookPlainMessage,
} from './discordGateway.ts';
import type {
  LogCategory,
  LogLevel,
  RuleRecord,
  ScheduleRecord,
  UserbotPublicDTO,
  UserbotRecord,
} from '../types/index.ts';

interface ActiveWorker {
  userbotId: string;
  ownerDiscordId: string;
  timer: ReturnType<typeof setInterval>;
  inFlight: boolean;
  rateTimestamps: number[];
}

function isValidHttpUrl(raw: string | null | undefined): boolean {
  if (!raw || !raw.trim()) return false;
  try {
    const u = new URL(raw.trim());
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

function computeNextDailyRun(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Math.min(23, Math.max(0, Number.parseInt(hStr || '9', 10) || 0));
  const m = Math.min(59, Math.max(0, Number.parseInt(mStr || '0', 10) || 0));
  const now = new Date();
  const next = new Date(now);
  next.setHours(h, m, 0, 0);
  if (next.getTime() <= now.getTime()) {
    next.setDate(next.getDate() + 1);
  }
  return next.getTime();
}

function interpolateTemplate(
  template: string,
  vars: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`
  );
}

class UserbotWorkerManager {
  private workers = new Map<string, ActiveWorker>();
  private schedulePoller: ReturnType<typeof setInterval> | null = null;

  public startEngine(): void {
    // Bootstrap bots marked with auto_restart or left running before restart
    const bots = db.listAutoRestartUserbots();
    for (const bot of bots) {
      if (bot.auto_restart === 1) {
        this.startUserbot(bot.id, bot.owner_discord_id, true);
      } else if (bot.status === 'running') {
        db.updateUserbotRuntimeState(bot.id, { status: 'stopped', uptimeStartedAt: null });
      }
    }

    // Global 15s schedule dispatcher
    if (!this.schedulePoller) {
      this.schedulePoller = setInterval(() => {
        this.tickAllSchedules().catch((err) => {
          console.error('[Scheduler] Global tick error:', err);
        });
      }, 15_000);
    }
  }

  public stopEngine(): void {
    if (this.schedulePoller) {
      clearInterval(this.schedulePoller);
      this.schedulePoller = null;
    }
    for (const [id, worker] of this.workers.entries()) {
      clearInterval(worker.timer);
      discordGateway.disconnect(id);
      db.updateUserbotRuntimeState(id, { status: 'stopped', uptimeStartedAt: null });
    }
    this.workers.clear();
  }

  private emitBotStatus(botId: string, ownerId: string): void {
    const pub = db.getUserbotPublic(botId, ownerId);
    if (!pub) return;
    realtimeHub.emitToUser(ownerId, {
      type: 'bot_status',
      userbotId: botId,
      payload: { bot: pub },
    });
    const telemetry = db.getPublicTelemetry();
    realtimeHub.emitPublic('stats', telemetry);
  }

  private logAndEmit(
    botId: string,
    ownerId: string,
    level: LogLevel,
    category: LogCategory,
    message: string,
    meta?: Record<string, unknown>
  ): void {
    const log = db.addLog({
      userbotId: botId,
      ownerDiscordId: ownerId,
      level,
      category,
      message,
      meta,
    });
    realtimeHub.emitToUser(ownerId, {
      type: 'bot_log',
      userbotId: botId,
      payload: { log },
    });
  }

  public startUserbot(
    botId: string,
    ownerId: string,
    isAutoBoot = false
  ): { ok: boolean; error?: string; bot?: UserbotPublicDTO } {
    const bot = db.getUserbotRaw(botId, ownerId);
    if (!bot) return { ok: false, error: 'Userbot not found' };

    const cred = db.getDecryptedPrimaryCredential(botId, ownerId);
    const hasWebhookOnly = bot.platform === 'custom_webhook' && isValidHttpUrl(bot.webhook_url);
    if (!cred && !hasWebhookOnly) {
      return {
        ok: false,
        error:
          bot.platform === 'custom_webhook'
            ? 'Set a Discord Webhook URL in Worker Setup (or add a credential in Vault) before starting.'
            : 'Add at least one Cookie, Token, or Session credential in the Vault before starting.',
      };
    }

    if (
      (bot.platform === 'discord_user' || bot.platform === 'discord_bot') &&
      cred &&
      cred.record.cred_type !== 'token'
    ) {
      return {
        ok: false,
        error:
          bot.platform === 'discord_bot'
            ? 'Official Discord Bot requires a Bot Token (type: Token) from Discord Developer Portal.'
            : 'Discord Userbot requires a Discord Token (type: Token), NOT browser cookies (__dcfduid/__sdcfduid/_cfuvid do not log in to Discord). Copy your token from F12 -> Network -> /api -> Request Headers -> authorization.',
      };
    }

    if (this.workers.has(botId)) {
      return { ok: true, bot: db.getUserbotPublic(botId, ownerId)! };
    }

    const now = Date.now();
    db.updateUserbotRuntimeState(botId, {
      status: 'running',
      uptimeStartedAt: now,
      lastError: null,
      consecutiveErrors: 0,
    });

    this.logAndEmit(
      botId,
      ownerId,
      'success',
      'worker',
      isAutoBoot
        ? `Auto-started userbot "${bot.name}" (${bot.platform}) on server boot.`
        : `Userbot "${bot.name}" started. Interval: ${bot.check_interval_sec}s, Rate limit: ${bot.rate_limit_per_min}/min.`
    );

    const intervalMs = Math.max(15_000, bot.check_interval_sec * 1000);
    const worker: ActiveWorker = {
      userbotId: botId,
      ownerDiscordId: ownerId,
      inFlight: false,
      rateTimestamps: [],
      timer: setInterval(() => {
        this.runHeartbeatCycle(botId, ownerId).catch((err) => {
          console.error(`[Worker ${botId}] Cycle error:`, err);
        });
      }, intervalMs),
    };

    this.workers.set(botId, worker);
    this.emitBotStatus(botId, ownerId);

    // If Discord Userbot or Official Discord Bot with token credential(s), connect all valid tokens to Gateway
    if (
      (bot.platform === 'discord_user' || bot.platform === 'discord_bot') &&
      cred &&
      cred.record.cred_type === 'token'
    ) {
      const tokenCreds = db.getAllDecryptedTokenCredentials(botId, ownerId);
      discordGateway.connectMany(
        bot,
        tokenCreds.map((c) => ({ credId: c.record.id, token: c.plaintext }))
      );
    }

    // Trigger immediate initial probe asynchronously
    queueMicrotask(() => {
      this.runHeartbeatCycle(botId, ownerId).catch(() => {});
    });

    return { ok: true, bot: db.getUserbotPublic(botId, ownerId)! };
  }

  public stopUserbot(
    botId: string,
    ownerId: string,
    reason = 'Stopped by owner from dashboard.'
  ): { ok: boolean; bot?: UserbotPublicDTO } {
    const worker = this.workers.get(botId);
    if (worker) {
      clearInterval(worker.timer);
      this.workers.delete(botId);
    }
    discordGateway.disconnect(botId);

    const bot = db.getUserbotRaw(botId, ownerId);
    if (!bot) return { ok: false };

    db.updateUserbotRuntimeState(botId, {
      status: 'stopped',
      uptimeStartedAt: null,
    });
    this.logAndEmit(botId, ownerId, 'info', 'worker', reason);
    this.emitBotStatus(botId, ownerId);

    return { ok: true, bot: db.getUserbotPublic(botId, ownerId)! };
  }

  public stopAllForOwner(ownerId: string): number {
    let count = 0;
    for (const [botId, worker] of this.workers.entries()) {
      if (worker.ownerDiscordId === ownerId) {
        this.stopUserbot(botId, ownerId, 'Stopped due to account lock or owner action.');
        count++;
      }
    }
    return count;
  }

  public stopAllGlobal(): number {
    let count = 0;
    for (const [botId, worker] of this.workers.entries()) {
      this.stopUserbot(botId, worker.ownerDiscordId, 'Emergency global stop triggered by host owner.');
      count++;
    }
    return count;
  }

  public bootAutoRestartGlobal(): number {
    const bots = db.listAutoRestartUserbots();
    let started = 0;
    for (const bot of bots) {
      if (bot.auto_restart === 1 && !this.workers.has(bot.id)) {
        const res = this.startUserbot(bot.id, bot.owner_discord_id, true);
        if (res.ok) started++;
      }
    }
    return started;
  }

  public getActiveWorkerCount(): number {
    return this.workers.size;
  }

  private checkRateBudget(worker: ActiveWorker, limitPerMin: number): boolean {
    const cutoff = Date.now() - 60_000;
    worker.rateTimestamps = worker.rateTimestamps.filter((ts) => ts > cutoff);
    if (worker.rateTimestamps.length >= limitPerMin) {
      return false;
    }
    worker.rateTimestamps.push(Date.now());
    return true;
  }

  private async sendDiscordWebhook(
    webhookUrl: string,
    title: string,
    description: string,
    colorHex: number
  ): Promise<boolean> {
    if (!isValidHttpUrl(webhookUrl)) return false;
    try {
      const res = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: 'Dorashin Userbot Cloud',
          embeds: [
            {
              title,
              description,
              color: colorHex,
              timestamp: new Date().toISOString(),
              footer: { text: 'Dorashin Userbot Engine • Bun Runtime' },
            },
          ],
        }),
        signal: AbortSignal.timeout(8000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  public async testWebhook(
    botId: string,
    ownerId: string
  ): Promise<{ ok: boolean; message: string }> {
    const bot = db.getUserbotRaw(botId, ownerId);
    if (!bot) return { ok: false, message: 'Userbot not found' };
    if (!bot.webhook_url || !isValidHttpUrl(bot.webhook_url)) {
      return { ok: false, message: 'Please enter a valid Discord Webhook URL first.' };
    }
    const ok = await this.sendDiscordWebhook(
      bot.webhook_url,
      `✅ Webhook Connected: ${bot.name}`,
      `Your userbot **${bot.name}** (\`${bot.platform}\`) is linked to this webhook channel for cookie expiry & trigger alerts.`,
      0x38bdf8
    );
    this.logAndEmit(
      botId,
      ownerId,
      ok ? 'success' : 'error',
      'webhook',
      ok ? 'Test webhook notification delivered.' : 'Failed to deliver test webhook notification.'
    );
    return {
      ok,
      message: ok ? 'Test webhook delivered!' : 'Webhook request failed (check URL).',
    };
  }

  /**
   * Perform a real HTTP probe using the userbot's encrypted Cookie/Token & headers.
   */
  public async verifyUserbotCookie(
    botId: string,
    ownerId: string
  ): Promise<{
    ok: boolean;
    httpStatus: number | null;
    latencyMs: number;
    message: string;
    bodySnippet?: string;
  }> {
    const bot = db.getUserbotRaw(botId, ownerId);
    if (!bot) return { ok: false, httpStatus: null, latencyMs: 0, message: 'Userbot not found' };

    const cred = db.getDecryptedPrimaryCredential(botId, ownerId);
    if (!cred) {
      if (bot.platform === 'custom_webhook' && isValidHttpUrl(bot.webhook_url)) {
        const msg = 'Webhook Scheduler mode ready (no Vault token needed).';
        db.updateUserbotRuntimeState(botId, { lastCheckAt: Date.now(), lastError: null });
        this.logAndEmit(botId, ownerId, 'info', 'worker', msg);
        return { ok: true, httpStatus: null, latencyMs: 1, message: msg };
      }
      return {
        ok: false,
        httpStatus: null,
        latencyMs: 0,
        message: 'No credentials stored in Vault.',
      };
    }

    let probeUrl = bot.target_url.trim();
    if (
      !probeUrl &&
      (bot.platform === 'discord_user' || bot.platform === 'discord_bot') &&
      cred.record.cred_type === 'token'
    ) {
      probeUrl = 'https://discord.com/api/v10/users/@me';
    }

    // If no remote URL is configured, validate local vault decryption & format cleanly
    if (!probeUrl) {
      db.markCredentialValidity(cred.record.id, true);
      db.updateUserbotRuntimeState(botId, {
        lastCheckAt: Date.now(),
        heartbeatLatencyMs: 1,
        lastError: null,
      });
      const msg = `Vault decrypted OK (${cred.record.cookie_count} key(s)). Set a Target URL in Worker Setup to enable live HTTP Cookie keep-alive probes.`;
      this.logAndEmit(botId, ownerId, 'info', 'cookie', msg);
      this.emitBotStatus(botId, ownerId);
      return { ok: true, httpStatus: null, latencyMs: 1, message: msg };
    }

    if (!isValidHttpUrl(probeUrl)) {
      const msg = 'Invalid Target URL (must start with http:// or https://).';
      db.updateUserbotRuntimeState(botId, { lastError: msg, lastCheckAt: Date.now() });
      this.logAndEmit(botId, ownerId, 'error', 'cookie', msg);
      return { ok: false, httpStatus: null, latencyMs: 0, message: msg };
    }

    const headers: Record<string, string> = {
      'User-Agent': bot.user_agent || 'DorashinUserbot/1.0 (Bun)',
      Accept: 'application/json, text/html, */*;q=0.8',
    };

    try {
      const custom = JSON.parse(bot.custom_headers_json || '{}') as Record<string, string>;
      for (const [k, v] of Object.entries(custom)) {
        if (k && typeof v === 'string') headers[k] = v;
      }
    } catch {
      // Ignore invalid custom headers
    }

    if (cred.record.cred_type === 'cookie') {
      headers['Cookie'] = cred.plaintext;
    } else if (cred.record.cred_type === 'token') {
      if (bot.platform === 'discord_bot') {
        headers['Authorization'] = `Bot ${cred.plaintext.replace(/^Bot\s+/i, '').trim()}`;
      } else if (bot.platform === 'discord_user') {
        headers['Authorization'] = cred.plaintext;
      } else {
        headers['Authorization'] = `Bearer ${cred.plaintext}`;
      }
    } else if (cred.record.cred_type === 'header_json') {
      try {
        const hdrObj = JSON.parse(cred.plaintext) as Record<string, string>;
        for (const [k, v] of Object.entries(hdrObj)) {
          if (k && v !== undefined) headers[k] = String(v);
        }
      } catch {
        headers['Cookie'] = cred.plaintext;
      }
    } else {
      headers['X-Userbot-Session'] = cred.plaintext;
    }

    const started = performance.now();
    try {
      const res = await fetch(probeUrl, {
        method: 'GET',
        headers,
        redirect: 'manual',
        signal: AbortSignal.timeout(10_000),
      });
      const latencyMs = Math.max(1, Math.round(performance.now() - started));
      const rawText = await res.text().catch(() => '');
      const bodySnippet = rawText.slice(0, 300);

      const isAuthFailure = res.status === 401 || res.status === 403;
      const isOk = res.status >= 200 && res.status < 400;

      db.markCredentialValidity(cred.record.id, !isAuthFailure);
      db.updateUserbotRuntimeState(botId, {
        heartbeatLatencyMs: latencyMs,
        lastHttpStatus: res.status,
        lastCheckAt: Date.now(),
        lastError: isAuthFailure
          ? `Cookie/Session rejected (HTTP ${res.status})`
          : !isOk
            ? `HTTP ${res.status}`
            : null,
        consecutiveErrors: isOk ? 0 : bot.consecutive_errors + 1,
        incrementRuns: 1,
      });

      const level: LogLevel = isOk ? 'success' : isAuthFailure ? 'error' : 'warn';
      const msg = isAuthFailure
        ? `Cookie/Session expired or unauthorized (HTTP ${res.status}) in ${latencyMs}ms.`
        : `Probe ${probeUrl} returned HTTP ${res.status} in ${latencyMs}ms.`;

      this.logAndEmit(botId, ownerId, level, 'cookie', msg, {
        status: res.status,
        latencyMs,
      });

      realtimeHub.emitToUser(ownerId, {
        type: 'cookie_verified',
        userbotId: botId,
        payload: {
          credId: cred.record.id,
          isValid: !isAuthFailure,
          httpStatus: res.status,
          latencyMs,
        },
      });

      if (isAuthFailure && bot.notify_on_expire === 1 && bot.webhook_url) {
        await this.sendDiscordWebhook(
          bot.webhook_url,
          `⚠️ Cookie Expired: ${bot.name}`,
          `Probe to \`${probeUrl}\` returned **HTTP ${res.status}**.\nPlease refresh your Cookie/Token in the Dorashin Dashboard Vault.`,
          0xf43f5e
        );
      }

      // Evaluate any status_code or response body rules
      await this.evaluateRules(bot, bodySnippet || `HTTP_${res.status}`, res.status);
      this.emitBotStatus(botId, ownerId);

      return {
        ok: isOk,
        httpStatus: res.status,
        latencyMs,
        message: msg,
        bodySnippet,
      };
    } catch (err) {
      const latencyMs = Math.max(1, Math.round(performance.now() - started));
      const errMsg = err instanceof Error ? err.message : 'Network error';
      db.updateUserbotRuntimeState(botId, {
        heartbeatLatencyMs: latencyMs,
        lastCheckAt: Date.now(),
        lastError: errMsg,
        consecutiveErrors: bot.consecutive_errors + 1,
        incrementRuns: 1,
      });
      this.logAndEmit(botId, ownerId, 'error', 'cookie', `Probe error: ${errMsg}`);
      this.emitBotStatus(botId, ownerId);
      return { ok: false, httpStatus: null, latencyMs, message: errMsg };
    }
  }

  private async runHeartbeatCycle(botId: string, ownerId: string): Promise<void> {
    const worker = this.workers.get(botId);
    if (!worker || worker.inFlight) return;

    const bot = db.getUserbotRaw(botId, ownerId);
    if (!bot || bot.status === 'stopped') {
      this.stopUserbot(botId, ownerId, 'Worker cleaned up.');
      return;
    }

    if (!this.checkRateBudget(worker, bot.rate_limit_per_min)) {
      this.logAndEmit(
        botId,
        ownerId,
        'warn',
        'security',
        `Rate-limit guard triggered (${bot.rate_limit_per_min}/min). Cycle skipped.`
      );
      return;
    }

    worker.inFlight = true;
    try {
      if (bot.jitter_ms > 0) {
        const delay = Math.floor(Math.random() * Math.min(2500, bot.jitter_ms));
        if (delay > 20) await Bun.sleep(delay);
      }

      const result = await this.verifyUserbotCookie(botId, ownerId);

      // Circuit breaker: pause after 5 consecutive HTTP/network errors
      const updated = db.getUserbotRaw(botId, ownerId);
      if (updated && updated.consecutive_errors >= 5) {
        db.updateUserbotRuntimeState(botId, { status: 'error' });
        const w = this.workers.get(botId);
        if (w) {
          clearInterval(w.timer);
          this.workers.delete(botId);
        }
        this.logAndEmit(
          botId,
          ownerId,
          'error',
          'security',
          `Circuit breaker stopped "${updated.name}" after 5 consecutive errors (${result.message}).`
        );
        this.emitBotStatus(botId, ownerId);
      }
    } finally {
      worker.inFlight = false;
    }
  }

  public async evaluateRules(
    bot: UserbotRecord,
    sampleInput: string,
    httpStatus: number | null = null,
    actor = 'system'
  ): Promise<Array<{ rule: RuleRecord; response: string }>> {
    const rules = db.listRules(bot.id, bot.owner_discord_id).filter((r) => r.enabled === 1);
    const matches: Array<{ rule: RuleRecord; response: string }> = [];
    const now = Date.now();

    for (const rule of rules) {
      if (rule.last_triggered_at && now - rule.last_triggered_at < rule.cooldown_sec * 1000) {
        continue;
      }

      let matched = false;
      const pattern = rule.pattern;

      if (rule.trigger_type === 'contains') {
        matched = sampleInput.toLowerCase().includes(pattern.toLowerCase());
      } else if (rule.trigger_type === 'exact') {
        matched = sampleInput.trim().toLowerCase() === pattern.trim().toLowerCase();
      } else if (rule.trigger_type === 'regex') {
        try {
          const rx = new RegExp(pattern, 'i');
          matched = rx.test(sampleInput);
        } catch {
          matched = false;
        }
      } else if (rule.trigger_type === 'status_code') {
        matched = httpStatus !== null && String(httpStatus) === pattern.trim();
      } else if (rule.trigger_type === 'webhook_event') {
        matched = sampleInput.toLowerCase().includes(pattern.toLowerCase());
      }

      if (!matched) continue;

      db.recordRuleHit(rule.id);
      db.updateUserbotRuntimeState(bot.id, { incrementTriggers: 1 });

      const rendered = interpolateTemplate(
        rule.response_template || 'Matched rule "{rule}" on {bot} ({time})',
        {
          bot: bot.name,
          rule: rule.name,
          user: actor,
          status: httpStatus ?? 'N/A',
          match: pattern,
          time: new Date().toISOString(),
        }
      );

      this.logAndEmit(
        bot.id,
        bot.owner_discord_id,
        'info',
        'rule',
        `Rule "${rule.name}" triggered (${rule.action_type}): ${rendered}`
      );

      if (rule.action_type === 'webhook_forward' && bot.webhook_url && bot.notify_on_trigger === 1) {
        await this.sendDiscordWebhook(
          bot.webhook_url,
          `⚡ Rule Triggered: ${rule.name}`,
          `**Bot:** ${bot.name}\n**Action:** ${rule.action_type}\n**Output:** ${rendered}`,
          0xfbbf24
        );
      } else if (rule.action_type === 'pause_bot') {
        this.stopUserbot(bot.id, bot.owner_discord_id, `Paused automatically by rule "${rule.name}".`);
      }

      realtimeHub.emitToUser(bot.owner_discord_id, {
        type: 'rule_triggered',
        userbotId: bot.id,
        payload: { ruleId: rule.id, ruleName: rule.name, rendered },
      });

      matches.push({ rule, response: rendered });
    }

    return matches;
  }

  public async executeScheduleNow(
    sched: ScheduleRecord,
    bot: UserbotRecord
  ): Promise<{ ok: boolean; statusText: string }> {
    let statusText = 'OK';
    let ok = true;

    try {
      if (sched.action_type === 'cookie_keepalive') {
        const res = await this.verifyUserbotCookie(bot.id, bot.owner_discord_id);
        ok = res.ok;
        statusText = res.httpStatus ? `HTTP ${res.httpStatus} (${res.latencyMs}ms)` : res.message;
      } else if (sched.action_type === 'discord_channel_message') {
        const cred = db.getDecryptedPrimaryCredential(bot.id, bot.owner_discord_id);
        if (!cred) {
          ok = false;
          statusText = 'No token in Vault';
        } else {
          let channelId = sched.target_url.trim();
          let content = '';
          try {
            const parsed = JSON.parse(sched.payload_json || '{}') as {
              channelId?: string;
              content?: string;
            };
            if (!channelId && parsed.channelId) channelId = String(parsed.channelId).trim();
            if (parsed.content) content = String(parsed.content);
          } catch {}
          if (!channelId || !content.trim()) {
            ok = false;
            statusText = 'Missing Channel ID or message content';
          } else {
            const sent = await sendDiscordChannelMessage(
              cred.plaintext,
              channelId,
              content,
              undefined,
              bot.platform === 'discord_bot'
            );
            ok = sent.ok;
            statusText = sent.ok
              ? `Sent to #${channelId}`
              : `Failed (${sent.error || sent.status})`;
          }
        }
      } else if (sched.action_type === 'discord_webhook_message') {
        let webhookUrl = sched.target_url.trim() || (bot.webhook_url || '').trim();
        let content = '';
        let username = bot.name;
        try {
          const parsed = JSON.parse(sched.payload_json || '{}') as {
            webhookUrl?: string;
            content?: string;
            username?: string;
          };
          if (!webhookUrl && parsed.webhookUrl) webhookUrl = String(parsed.webhookUrl).trim();
          if (parsed.content) content = String(parsed.content);
          if (parsed.username) username = String(parsed.username);
        } catch {}
        if (!webhookUrl || !content.trim()) {
          ok = false;
          statusText = 'Missing Webhook URL or message content';
        } else {
          const sent = await sendDiscordWebhookPlainMessage(webhookUrl, content, username);
          ok = sent.ok;
          statusText = sent.ok ? 'Webhook Message Sent' : `Failed (${sent.error || sent.status})`;
        }
      } else if (sched.action_type === 'webhook_digest') {
        if (bot.webhook_url) {
          const sent = await this.sendDiscordWebhook(
            bot.webhook_url,
            `📊 Scheduled Digest: ${bot.name}`,
            `Status: **${bot.status.toUpperCase()}**\nTotal Runs: **${bot.total_runs}**\nTotal Triggers: **${bot.total_triggers}**\nLast Latency: **${bot.heartbeat_latency_ms ?? '-'} ms**`,
            0x38bdf8
          );
          ok = sent;
          statusText = sent ? 'Digest Sent' : 'Webhook Failed';
        } else {
          ok = false;
          statusText = 'No Webhook URL';
        }
      } else {
        const target = sched.target_url.trim() || bot.target_url.trim();
        if (!isValidHttpUrl(target)) {
          ok = false;
          statusText = 'Missing/Invalid Target URL';
        } else {
          const cred = db.getDecryptedPrimaryCredential(bot.id, bot.owner_discord_id);
          const headers: Record<string, string> = {
            'User-Agent': bot.user_agent || 'DorashinUserbot/1.0 (Bun)',
            'Content-Type': 'application/json',
          };
          if (cred) {
            if (cred.record.cred_type === 'cookie') headers['Cookie'] = cred.plaintext;
            else if (cred.record.cred_type === 'token') headers['Authorization'] = cred.plaintext;
          }
          const method = sched.http_method || 'GET';
          const res = await fetch(target, {
            method,
            headers,
            body: method !== 'GET' && method !== 'HEAD' ? sched.payload_json : undefined,
            signal: AbortSignal.timeout(10_000),
          });
          ok = res.ok;
          statusText = `HTTP ${res.status}`;
        }
      }
    } catch (err) {
      ok = false;
      statusText = err instanceof Error ? err.message : 'Execution error';
    }

    const nextRun =
      sched.schedule_type === 'interval'
        ? Date.now() + Math.max(1, sched.interval_minutes) * 60_000
        : computeNextDailyRun(sched.daily_time_hhmm);

    db.recordScheduleRun(sched.id, statusText, nextRun);
    this.logAndEmit(
      bot.id,
      bot.owner_discord_id,
      ok ? 'success' : 'warn',
      'schedule',
      `Schedule "${sched.name}" executed -> ${statusText}`
    );
    realtimeHub.emitToUser(bot.owner_discord_id, {
      type: 'schedule_run',
      userbotId: bot.id,
      payload: { scheduleId: sched.id, statusText, ok },
    });

    return { ok, statusText };
  }

  private async tickAllSchedules(): Promise<void> {
    const now = Date.now();
    const due = db.db
      .query<ScheduleRecord, [number]>(
        'SELECT * FROM userbot_schedules WHERE enabled = 1 AND next_run_at IS NOT NULL AND next_run_at <= ?'
      )
      .all(now);

    for (const sched of due) {
      const bot = db.getUserbotRaw(sched.userbot_id, sched.owner_discord_id);
      if (!bot || bot.status !== 'running') {
        // Defer next check cleanly without executing while bot is stopped
        const defer = now + Math.max(1, sched.interval_minutes) * 60_000;
        db.db
          .prepare('UPDATE userbot_schedules SET next_run_at = ? WHERE id = ?')
          .run(defer, sched.id);
        continue;
      }
      if (bot.standby_pause_schedules === 1 && discordGateway.isBotYielding(bot.id)) {
        const defer = now + 60_000;
        db.db
          .prepare('UPDATE userbot_schedules SET next_run_at = ? WHERE id = ?')
          .run(defer, sched.id);
        continue;
      }
      await this.executeScheduleNow(sched, bot);
    }
  }
}

export const userbotManager = new UserbotWorkerManager();
