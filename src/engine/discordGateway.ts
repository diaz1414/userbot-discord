import { db } from '../db/database.ts';
import { realtimeHub } from '../services/realtime.ts';
import type {
  DiscordActivityType,
  DiscordPresenceStatus,
  LogCategory,
  LogLevel,
  UserbotRecord,
} from '../types/index.ts';

interface GatewayPayload {
  op: number;
  d: unknown;
  s?: number | null;
  t?: string | null;
}

export interface DiscordSessionEntry {
  session_id?: string;
  status?: string;
  client_info?: {
    os?: string;
    client?: string;
  };
}

interface DiscordReadyPayload {
  user: {
    id: string;
    username: string;
    global_name?: string | null;
  };
  session_id: string;
  sessions?: DiscordSessionEntry[];
}

export function detectActiveRealDevices(
  sessions: DiscordSessionEntry[] | undefined | null,
  mySessionId: string | null
): string[] {
  if (!Array.isArray(sessions)) return [];
  const devices: string[] = [];
  for (const s of sessions) {
    if (!s || !s.session_id) continue;
    if (mySessionId && s.session_id === mySessionId) continue;
    if ((s.status || 'online').toLowerCase() === 'offline') continue;
    const os = s.client_info?.os || 'device';
    const client = s.client_info?.client || 'client';
    devices.push(`${os}/${client}`);
  }
  return Array.from(new Set(devices));
}

interface DiscordMessageCreate {
  id: string;
  channel_id: string;
  guild_id?: string;
  content: string;
  author: {
    id: string;
    username: string;
    global_name?: string | null;
    bot?: boolean;
  };
  mentions?: Array<{ id: string }>;
}

interface GatewayConnection {
  connKey: string;
  botId: string;
  credId: string;
  ownerId: string;
  token: string;
  ws: WebSocket;
  heartbeatTimer: ReturnType<typeof setInterval> | null;
  seq: number | null;
  selfUserId: string | null;
  mySessionId: string | null;
  realDevices: string[];
  isOfficialBot: boolean;
  isYielding: boolean;
  afkCooldowns: Map<string, number>;
  stoppedManually: boolean;
}

export async function sendDiscordChannelMessage(
  token: string,
  channelId: string,
  content: string,
  replyToMessageId?: string,
  isOfficialBot = false
): Promise<{ ok: boolean; status: number; error?: string }> {
  const cleanChannel = channelId.trim();
  if (!/^\d{15,25}$/.test(cleanChannel)) {
    return { ok: false, status: 400, error: 'Invalid Discord Channel ID format.' };
  }
  const body: Record<string, unknown> = { content: content.slice(0, 2000) };
  if (replyToMessageId) {
    body.message_reference = { message_id: replyToMessageId, fail_if_not_exists: false };
  }
  const cleanToken = token.replace(/^Bot\s+/i, '').trim();
  const authHeader = isOfficialBot ? `Bot ${cleanToken}` : token;

  try {
    const res = await fetch(`https://discord.com/api/v10/channels/${cleanChannel}/messages`, {
      method: 'POST',
      headers: {
        Authorization: authHeader,
        'Content-Type': 'application/json',
        'User-Agent': 'DorashinUserBot/1.0 (+https://userbot.dorashin.my.id)',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(10_000),
    });

    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { ok: false, status: res.status, error: errText.slice(0, 180) || `HTTP ${res.status}` };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function sendDiscordWebhookPlainMessage(
  webhookUrl: string,
  content: string,
  username?: string
): Promise<{ ok: boolean; status: number; error?: string }> {
  try {
    const parsed = new URL(webhookUrl.trim());
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { ok: false, status: 400, error: 'Invalid Webhook URL protocol.' };
    }
  } catch {
    return { ok: false, status: 400, error: 'Invalid Webhook URL.' };
  }

  try {
    const res = await fetch(webhookUrl.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        content: content.slice(0, 2000),
        username: (username || '').trim() || undefined,
      }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) {
      const errText = await res.text().catch(() => '');
      return { ok: false, status: res.status, error: errText.slice(0, 150) || `HTTP ${res.status}` };
    }
    return { ok: true, status: res.status };
  } catch (err) {
    return {
      ok: false,
      status: 0,
      error: err instanceof Error ? err.message : 'Webhook request failed',
    };
  }
}

function buildPresencePayload(bot: UserbotRecord): Record<string, unknown> {
  const status: DiscordPresenceStatus = bot.presence_status || 'online';
  const actText = (bot.presence_activity_text || '').trim();
  const actType: DiscordActivityType =
    bot.presence_activity_type !== undefined ? bot.presence_activity_type : 4;

  const activities = actText
    ? [
        actType === 4
          ? { name: 'Custom Status', type: 4, state: actText }
          : { name: actText, type: actType },
      ]
    : [];

  return {
    since: status === 'idle' ? Date.now() : null,
    activities,
    status,
    afk: status === 'idle',
  };
}

class DiscordGatewayManager {
  private connections = new Map<string, GatewayConnection>();

  private logAndEmit(
    botId: string,
    ownerId: string,
    level: LogLevel,
    category: LogCategory,
    message: string
  ): void {
    const log = db.addLog({ userbotId: botId, ownerDiscordId: ownerId, level, category, message });
    realtimeHub.emitToUser(ownerId, {
      type: 'bot_log',
      userbotId: botId,
      payload: { log },
    });
  }

  public isConnected(botId: string): boolean {
    for (const conn of this.connections.values()) {
      if (conn.botId === botId && conn.ws.readyState === WebSocket.OPEN) {
        return true;
      }
    }
    return false;
  }

  public isBotYielding(botId: string): boolean {
    for (const conn of this.connections.values()) {
      if (conn.botId === botId && conn.isYielding) return true;
    }
    return false;
  }

  public getActiveRealDevices(botId: string): string[] {
    const out = new Set<string>();
    for (const conn of this.connections.values()) {
      if (conn.botId === botId) {
        for (const d of conn.realDevices) out.add(d);
      }
    }
    return Array.from(out);
  }

  public reconcileStandby(bot: UserbotRecord): void {
    for (const conn of this.connections.values()) {
      if (conn.botId === bot.id) {
        this.applyStandbyState(conn, bot);
      }
    }
  }

  private applyStandbyState(conn: GatewayConnection, bot: UserbotRecord, forcePresenceSync = false): void {
    const shouldYield =
      !conn.isOfficialBot &&
      bot.auto_standby_on_real_device !== 0 &&
      conn.realDevices.length > 0;
    const changed = shouldYield !== conn.isYielding;
    conn.isYielding = shouldYield;

    if (conn.ws.readyState === WebSocket.OPEN && (changed || forcePresenceSync)) {
      const presencePayload = shouldYield
        ? { since: null, activities: [], status: 'invisible', afk: false }
        : buildPresencePayload(bot);

      conn.ws.send(JSON.stringify({ op: 3, d: presencePayload }));
    }

    if (changed) {
      if (shouldYield) {
        this.logAndEmit(
          bot.id,
          bot.owner_discord_id,
          'warn',
          'worker',
          `Real device online (${conn.realDevices.join(', ')}) -> Auto-Standby ACTIVE (AFK paused & status yielded).`
        );
      } else {
        this.logAndEmit(
          bot.id,
          bot.owner_discord_id,
          'success',
          'worker',
          `All real devices offline -> Userbot RESUMED 24/7 Always-Online [${bot.presence_status.toUpperCase()}].`
        );
      }

      const pub = db.getUserbotPublic(bot.id, bot.owner_discord_id);
      if (pub) {
        realtimeHub.emitToUser(bot.owner_discord_id, {
          type: 'bot_status',
          userbotId: bot.id,
          payload: {
            bot: {
              ...pub,
              standby_active: this.isBotYielding(bot.id),
              active_real_devices: this.getActiveRealDevices(bot.id),
            },
          },
        });
      }
    }
  }

  public connectMany(bot: UserbotRecord, items: Array<{ credId: string; token: string }>): void {
    this.disconnect(bot.id);
    items.forEach((item, idx) => {
      this.connectSingle(bot, item.token, `${item.credId}_${idx}`);
    });
  }

  public connect(bot: UserbotRecord, token: string, credId = 'primary'): void {
    this.disconnect(bot.id);
    this.connectSingle(bot, token, credId);
  }

  private connectSingle(bot: UserbotRecord, token: string, credId: string): void {
    const connKey = `${bot.id}:${credId}`;
    const ws = new WebSocket('wss://gateway.discord.gg/?v=10&encoding=json');
    const conn: GatewayConnection = {
      connKey,
      botId: bot.id,
      credId,
      ownerId: bot.owner_discord_id,
      token,
      ws,
      heartbeatTimer: null,
      seq: null,
      selfUserId: null,
      mySessionId: null,
      realDevices: [],
      isOfficialBot: bot.platform === 'discord_bot',
      isYielding: false,
      afkCooldowns: new Map(),
      stoppedManually: false,
    };

    this.connections.set(connKey, conn);

    ws.addEventListener('open', () => {
      this.logAndEmit(
        bot.id,
        bot.owner_discord_id,
        'info',
        'worker',
        `Connected token (${credId}) to Discord Gateway WebSocket...`
      );
    });

    ws.addEventListener('message', (evt) => {
      try {
        const payload = JSON.parse(String(evt.data)) as GatewayPayload;
        this.handleGatewayPayload(conn, payload).catch(() => {});
      } catch {
        // Ignore malformed gateway frames
      }
    });

    ws.addEventListener('close', (evt) => {
      if (conn.heartbeatTimer) {
        clearInterval(conn.heartbeatTimer);
        conn.heartbeatTimer = null;
      }
      this.connections.delete(connKey);

      if (conn.stoppedManually) return;

      const isAuthFailed = evt.code === 4004 || evt.code === 4014;
      const msg =
        evt.code === 4014
          ? `Official Bot (${credId}) missing Privileged Gateway Intents (enable Message Content Intent in Discord Developer Portal).`
          : evt.code === 4004
            ? `Discord Gateway rejected token (${credId}) [4004 Authentication Failed]. Please update your token in Vault.`
            : `Discord Gateway (${credId}) closed (code ${evt.code}).`;

      this.logAndEmit(bot.id, bot.owner_discord_id, isAuthFailed ? 'error' : 'warn', 'worker', msg);

      if (isAuthFailed) {
        const baseCredId = credId.replace(/_\d+$/, '');
        if (baseCredId.startsWith('crd_')) {
          db.markCredentialValidity(baseCredId, false);
        }
        const stillOpen = this.isConnected(bot.id);
        if (!stillOpen) {
          db.updateUserbotRuntimeState(bot.id, {
            status: 'error',
            lastError: 'Discord token rejected (4004)',
            uptimeStartedAt: null,
          });
        }
      }
    });

    ws.addEventListener('error', () => {
      this.logAndEmit(
        bot.id,
        bot.owner_discord_id,
        'error',
        'worker',
        `Discord Gateway WebSocket (${credId}) encountered a connection error.`
      );
    });
  }

  public updatePresence(bot: UserbotRecord): void {
    let updated = 0;
    for (const conn of this.connections.values()) {
      if (conn.botId === bot.id && conn.ws.readyState === WebSocket.OPEN) {
        this.applyStandbyState(conn, bot, !conn.isYielding);
        updated++;
      }
    }
    if (updated > 0) {
      this.logAndEmit(
        bot.id,
        bot.owner_discord_id,
        'info',
        'worker',
        `Updated Discord presence on ${updated} connection(s) -> ${bot.presence_status.toUpperCase()} (${bot.presence_activity_text || 'no custom text'}).`
      );
    }
  }

  public disconnect(botId: string): void {
    for (const [connKey, conn] of this.connections.entries()) {
      if (conn.botId !== botId) continue;
      conn.stoppedManually = true;
      if (conn.heartbeatTimer) {
        clearInterval(conn.heartbeatTimer);
        conn.heartbeatTimer = null;
      }
      try {
        conn.ws.close(1000, 'Stopped by user');
      } catch {}
      this.connections.delete(connKey);
    }
  }

  private async handleGatewayPayload(conn: GatewayConnection, payload: GatewayPayload): Promise<void> {
    if (typeof payload.s === 'number') {
      conn.seq = payload.s;
    }

    // OP 10: HELLO -> start heartbeat & send IDENTIFY
    if (payload.op === 10) {
      const helloData = payload.d as { heartbeat_interval?: number };
      const intervalMs = Math.max(10_000, helloData?.heartbeat_interval ?? 41_250);

      if (conn.heartbeatTimer) clearInterval(conn.heartbeatTimer);
      conn.heartbeatTimer = setInterval(() => {
        if (conn.ws.readyState === WebSocket.OPEN) {
          conn.ws.send(JSON.stringify({ op: 1, d: conn.seq }));
        }
      }, intervalMs);

      const latestBot = db.getUserbotRaw(conn.botId, conn.ownerId);
      if (!latestBot) {
        this.disconnect(conn.botId);
        return;
      }

      const cleanToken = conn.token.replace(/^Bot\s+/i, '').trim();
      conn.ws.send(
        JSON.stringify({
          op: 2,
          d: conn.isOfficialBot
            ? {
                token: `Bot ${cleanToken}`,
                intents: 37377,
                properties: {
                  os: 'linux',
                  browser: 'dorashin-user-bot',
                  device: 'dorashin-user-bot',
                },
                presence: buildPresencePayload(latestBot),
              }
            : {
                token: conn.token,
                capabilities: 16381,
                properties: {
                  os: 'Windows',
                  browser: 'Chrome',
                  device: '',
                },
                presence: buildPresencePayload(latestBot),
                compress: false,
              },
        })
      );
      return;
    }

    // OP 11: Heartbeat ACK
    if (payload.op === 11) {
      db.updateUserbotRuntimeState(conn.botId, { lastCheckAt: Date.now() });
      return;
    }

    if (payload.op !== 0 || !payload.t) return;

    if (payload.t === 'READY') {
      const ready = payload.d as DiscordReadyPayload;
      conn.selfUserId = ready.user?.id || null;
      conn.mySessionId = ready.session_id || null;
      conn.realDevices = detectActiveRealDevices(ready.sessions, conn.mySessionId);

      const latestBot = db.getUserbotRaw(conn.botId, conn.ownerId);
      const statusLabel = latestBot?.presence_status?.toUpperCase() || 'ONLINE';
      this.logAndEmit(
        conn.botId,
        conn.ownerId,
        'success',
        'worker',
        `Discord Always-Online connected as @${ready.user?.username || 'unknown'} [${statusLabel}]${latestBot?.afk_enabled ? ' • AFK Auto-Reply ON' : ''}${latestBot?.auto_standby_on_real_device !== 0 ? ' • Auto-Standby ON' : ''}.`
      );
      if (latestBot) {
        this.applyStandbyState(conn, latestBot);
      }
      return;
    }

    if (payload.t === 'SESSIONS_REPLACE') {
      const sessions = payload.d as DiscordSessionEntry[];
      conn.realDevices = detectActiveRealDevices(sessions, conn.mySessionId);
      const latestBot = db.getUserbotRaw(conn.botId, conn.ownerId);
      if (latestBot) {
        this.applyStandbyState(conn, latestBot);
      }
      return;
    }

    if (payload.t === 'MESSAGE_CREATE') {
      const msg = payload.d as DiscordMessageCreate;
      if (!msg || !msg.author || msg.author.bot) return;
      if (conn.selfUserId && msg.author.id === conn.selfUserId) return;

      const bot = db.getUserbotRaw(conn.botId, conn.ownerId);
      if (!bot || bot.status !== 'running') return;

      // Smart Auto-Standby: pause AFK replies while user is actively online on Phone/PC
      if (!conn.isOfficialBot && bot.auto_standby_on_real_device !== 0 && conn.isYielding) {
        return;
      }

      const isDm = !msg.guild_id;
      const isMention = Boolean(
        conn.selfUserId &&
          (msg.mentions?.some((m) => m.id === conn.selfUserId) ||
            msg.content.includes(`<@${conn.selfUserId}>`) ||
            msg.content.includes(`<@!${conn.selfUserId}>`))
      );

      // 1. AFK Auto-Reply handler
      if (bot.afk_enabled === 1) {
        const shouldReply =
          (isDm && bot.afk_reply_dm === 1) || (isMention && bot.afk_reply_mention === 1);
        if (shouldReply) {
          const cooldownKey = `${msg.channel_id}:${msg.author.id}`;
          const lastAt = conn.afkCooldowns.get(cooldownKey) || 0;
          const cooldownMs = Math.max(10, bot.afk_cooldown_sec || 120) * 1000;
          if (Date.now() - lastAt >= cooldownMs) {
            conn.afkCooldowns.set(cooldownKey, Date.now());
            const replyText = (
              bot.afk_message ||
              'Hey {user}, I am currently AFK. I will reply as soon as possible!'
            )
              .replace(/\{user\}/g, `<@${msg.author.id}>`)
              .replace(/\{afk_reason\}/g, bot.presence_activity_text || 'Away')
              .replace(/\{time\}/g, new Date().toLocaleTimeString());

            const sent = await sendDiscordChannelMessage(
              conn.token,
              msg.channel_id,
              replyText,
              msg.id,
              conn.isOfficialBot
            );
            db.updateUserbotRuntimeState(bot.id, { incrementTriggers: 1 });
            this.logAndEmit(
              bot.id,
              bot.owner_discord_id,
              sent.ok ? 'success' : 'warn',
              'rule',
              sent.ok
                ? `AFK Auto-Replied to @${msg.author.username} in ${isDm ? 'DM' : `channel ${msg.channel_id}`}.`
                : `AFK Auto-Reply failed (${sent.error}).`
            );
          }
        }
      }
    }
  }
}

export const discordGateway = new DiscordGatewayManager();
