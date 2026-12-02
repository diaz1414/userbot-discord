import fs from 'node:fs';
import path from 'node:path';
import { Database } from 'bun:sqlite';
import { config } from '../config.ts';
import {
  decryptSecret,
  encryptSecret,
  maskProxyUrl,
  parseCredentialInput,
  parseTokenList,
  randomId,
} from '../services/crypto.ts';
import type {
  CredentialPublicDTO,
  CredentialRecord,
  CredentialType,
  DiscordActivityType,
  DiscordGuildSummary,
  DiscordPresenceStatus,
  DiscordUserRecord,
  LanguageCode,
  LogCategory,
  LogLevel,
  LogRecord,
  RuleActionType,
  RuleRecord,
  RuleTriggerType,
  ScheduleActionType,
  ScheduleRecord,
  ScheduleType,
  SessionRecord,
  UserbotPlatform,
  UserbotPublicDTO,
  UserbotRecord,
  UserbotStatus,
  UserRole,
} from '../types/index.ts';

class UserbotDatabase {
  public readonly db: Database;

  constructor(dbPath: string = config.dbPath) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new Database(dbPath, { create: true });
    this.db.exec('PRAGMA journal_mode = WAL;');
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        discord_id TEXT PRIMARY KEY,
        username TEXT NOT NULL,
        global_name TEXT,
        avatar_url TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'user',
        is_banned INTEGER NOT NULL DEFAULT 0,
        max_bots_override INTEGER,
        preferred_lang TEXT NOT NULL DEFAULT 'en',
        created_at INTEGER NOT NULL,
        last_login_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS sessions (
        sid TEXT PRIMARY KEY,
        discord_id TEXT NOT NULL,
        remember_me INTEGER NOT NULL DEFAULT 0,
        is_owner_authed INTEGER NOT NULL DEFAULT 0,
        is_demo INTEGER NOT NULL DEFAULT 0,
        guilds_json TEXT NOT NULL DEFAULT '[]',
        user_agent TEXT,
        ip_address TEXT,
        expires_at INTEGER NOT NULL,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (discord_id) REFERENCES users(discord_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS oauth_states (
        state TEXT PRIMARY KEY,
        remember_me INTEGER NOT NULL DEFAULT 0,
        return_to TEXT NOT NULL DEFAULT '/dashboard',
        expires_at INTEGER NOT NULL
      );

      CREATE TABLE IF NOT EXISTS userbots (
        id TEXT PRIMARY KEY,
        owner_discord_id TEXT NOT NULL,
        name TEXT NOT NULL,
        platform TEXT NOT NULL DEFAULT 'cookie_web',
        description TEXT NOT NULL DEFAULT '',
        status TEXT NOT NULL DEFAULT 'stopped',
        target_url TEXT NOT NULL DEFAULT '',
        check_interval_sec INTEGER NOT NULL DEFAULT 60,
        user_agent TEXT NOT NULL DEFAULT 'DorashinUserbot/1.0 (Bun)',
        custom_headers_json TEXT NOT NULL DEFAULT '{}',
        proxy_url_enc TEXT,
        proxy_masked TEXT,
        webhook_url TEXT,
        notify_on_expire INTEGER NOT NULL DEFAULT 1,
        notify_on_trigger INTEGER NOT NULL DEFAULT 1,
        auto_restart INTEGER NOT NULL DEFAULT 0,
        rate_limit_per_min INTEGER NOT NULL DEFAULT 20,
        jitter_ms INTEGER NOT NULL DEFAULT 500,
        presence_status TEXT NOT NULL DEFAULT 'online',
        presence_activity_type INTEGER NOT NULL DEFAULT 4,
        presence_activity_text TEXT NOT NULL DEFAULT 'Always Online via Dorashin',
        afk_enabled INTEGER NOT NULL DEFAULT 0,
        afk_message TEXT NOT NULL DEFAULT 'Hey {user}, I am currently AFK ({afk_reason}). I will reply when I am back!',
        afk_cooldown_sec INTEGER NOT NULL DEFAULT 120,
        afk_reply_dm INTEGER NOT NULL DEFAULT 1,
        afk_reply_mention INTEGER NOT NULL DEFAULT 1,
        auto_standby_on_real_device INTEGER NOT NULL DEFAULT 1,
        standby_pause_schedules INTEGER NOT NULL DEFAULT 0,
        heartbeat_latency_ms INTEGER,
        last_http_status INTEGER,
        last_check_at INTEGER,
        last_error TEXT,
        consecutive_errors INTEGER NOT NULL DEFAULT 0,
        uptime_started_at INTEGER,
        total_runs INTEGER NOT NULL DEFAULT 0,
        total_triggers INTEGER NOT NULL DEFAULT 0,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (owner_discord_id) REFERENCES users(discord_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS userbot_credentials (
        id TEXT PRIMARY KEY,
        userbot_id TEXT NOT NULL,
        owner_discord_id TEXT NOT NULL,
        label TEXT NOT NULL DEFAULT 'Primary Cookie',
        cred_type TEXT NOT NULL DEFAULT 'cookie',
        encrypted_payload TEXT NOT NULL,
        iv TEXT NOT NULL,
        auth_tag TEXT NOT NULL,
        masked_preview TEXT NOT NULL,
        cookie_count INTEGER NOT NULL DEFAULT 1,
        cookie_keys_json TEXT NOT NULL DEFAULT '[]',
        domain_hint TEXT,
        expires_hint TEXT,
        is_valid INTEGER NOT NULL DEFAULT 1,
        last_verified_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (userbot_id) REFERENCES userbots(id) ON DELETE CASCADE,
        FOREIGN KEY (owner_discord_id) REFERENCES users(discord_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS userbot_rules (
        id TEXT PRIMARY KEY,
        userbot_id TEXT NOT NULL,
        owner_discord_id TEXT NOT NULL,
        name TEXT NOT NULL,
        trigger_type TEXT NOT NULL DEFAULT 'contains',
        pattern TEXT NOT NULL,
        action_type TEXT NOT NULL DEFAULT 'log_only',
        response_template TEXT NOT NULL DEFAULT '',
        cooldown_sec INTEGER NOT NULL DEFAULT 15,
        enabled INTEGER NOT NULL DEFAULT 1,
        hit_count INTEGER NOT NULL DEFAULT 0,
        last_triggered_at INTEGER,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (userbot_id) REFERENCES userbots(id) ON DELETE CASCADE,
        FOREIGN KEY (owner_discord_id) REFERENCES users(discord_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS userbot_schedules (
        id TEXT PRIMARY KEY,
        userbot_id TEXT NOT NULL,
        owner_discord_id TEXT NOT NULL,
        name TEXT NOT NULL,
        schedule_type TEXT NOT NULL DEFAULT 'interval',
        interval_minutes INTEGER NOT NULL DEFAULT 30,
        daily_time_hhmm TEXT NOT NULL DEFAULT '09:00',
        action_type TEXT NOT NULL DEFAULT 'cookie_keepalive',
        target_url TEXT NOT NULL DEFAULT '',
        http_method TEXT NOT NULL DEFAULT 'GET',
        payload_json TEXT NOT NULL DEFAULT '{}',
        enabled INTEGER NOT NULL DEFAULT 1,
        last_run_at INTEGER,
        next_run_at INTEGER,
        run_count INTEGER NOT NULL DEFAULT 0,
        last_status TEXT,
        created_at INTEGER NOT NULL,
        updated_at INTEGER NOT NULL,
        FOREIGN KEY (userbot_id) REFERENCES userbots(id) ON DELETE CASCADE,
        FOREIGN KEY (owner_discord_id) REFERENCES users(discord_id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS userbot_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        userbot_id TEXT NOT NULL,
        owner_discord_id TEXT NOT NULL,
        level TEXT NOT NULL DEFAULT 'info',
        category TEXT NOT NULL DEFAULT 'worker',
        message TEXT NOT NULL,
        meta_json TEXT,
        created_at INTEGER NOT NULL,
        FOREIGN KEY (userbot_id) REFERENCES userbots(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS system_settings (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
      CREATE INDEX IF NOT EXISTS idx_userbots_owner ON userbots(owner_discord_id);
      CREATE INDEX IF NOT EXISTS idx_creds_bot ON userbot_credentials(userbot_id, owner_discord_id);
      CREATE INDEX IF NOT EXISTS idx_rules_bot ON userbot_rules(userbot_id, owner_discord_id);
      CREATE INDEX IF NOT EXISTS idx_scheds_bot ON userbot_schedules(userbot_id, owner_discord_id);
      CREATE INDEX IF NOT EXISTS idx_logs_bot_time ON userbot_logs(userbot_id, owner_discord_id, created_at DESC);
    `);

    this.ensureUserbotPresenceColumns();
    this.ensureDefaultSettings();
  }

  private ensureUserbotPresenceColumns(): void {
    const existingCols = new Set(
      this.db
        .query<{ name: string }, []>('PRAGMA table_info(userbots)')
        .all()
        .map((c) => c.name)
    );
    const migrations: Array<[string, string]> = [
      ['presence_status', "TEXT NOT NULL DEFAULT 'online'"],
      ['presence_activity_type', 'INTEGER NOT NULL DEFAULT 4'],
      ['presence_activity_text', "TEXT NOT NULL DEFAULT 'Always Online via Dorashin'"],
      ['afk_enabled', 'INTEGER NOT NULL DEFAULT 0'],
      [
        'afk_message',
        "TEXT NOT NULL DEFAULT 'Hey {user}, I am currently AFK ({afk_reason}). I will reply when I am back!'",
      ],
      ['afk_cooldown_sec', 'INTEGER NOT NULL DEFAULT 120'],
      ['afk_reply_dm', 'INTEGER NOT NULL DEFAULT 1'],
      ['afk_reply_mention', 'INTEGER NOT NULL DEFAULT 1'],
      ['auto_standby_on_real_device', 'INTEGER NOT NULL DEFAULT 1'],
      ['standby_pause_schedules', 'INTEGER NOT NULL DEFAULT 0'],
    ];
    for (const [col, def] of migrations) {
      if (!existingCols.has(col)) {
        this.db.exec(`ALTER TABLE userbots ADD COLUMN ${col} ${def};`);
      }
    }
  }

  private ensureDefaultSettings(): void {
    const defaults: Record<string, string> = {
      maintenance_mode: 'false',
      global_announcement: '',
      registration_open: 'true',
      max_userbots_global: String(config.limits.maxUserbotsPerUser),
    };
    const stmt = this.db.prepare(
      'INSERT OR IGNORE INTO system_settings (key, value) VALUES (?, ?)'
    );
    for (const [k, v] of Object.entries(defaults)) {
      stmt.run(k, v);
    }
  }

  /* ==================== SYSTEM SETTINGS ==================== */
  getSetting(key: string, fallback = ''): string {
    const row = this.db
      .query<{ value: string }, [string]>('SELECT value FROM system_settings WHERE key = ?')
      .get(key);
    return row ? row.value : fallback;
  }

  setSetting(key: string, value: string): void {
    this.db
      .prepare('INSERT INTO system_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
      .run(key, value);
  }

  getAllSettings(): Record<string, string> {
    const rows = this.db
      .query<{ key: string; value: string }, []>('SELECT key, value FROM system_settings')
      .all();
    return Object.fromEntries(rows.map((r) => [r.key, r.value]));
  }

  /* ==================== OAUTH STATE ==================== */
  createOAuthState(rememberMe: boolean, returnTo = '/dashboard'): string {
    const state = randomId('st', 16);
    const expiresAt = Date.now() + 10 * 60 * 1000;
    this.db.prepare('DELETE FROM oauth_states WHERE expires_at < ?').run(Date.now());
    this.db
      .prepare('INSERT INTO oauth_states (state, remember_me, return_to, expires_at) VALUES (?, ?, ?, ?)')
      .run(state, rememberMe ? 1 : 0, returnTo, expiresAt);
    return state;
  }

  consumeOAuthState(state: string): { rememberMe: boolean; returnTo: string } | null {
    const row = this.db
      .query<{ state: string; remember_me: number; return_to: string; expires_at: number }, [string]>(
        'SELECT * FROM oauth_states WHERE state = ?'
      )
      .get(state);
    this.db.prepare('DELETE FROM oauth_states WHERE state = ?').run(state);
    if (!row || row.expires_at < Date.now()) return null;
    return { rememberMe: row.remember_me === 1, returnTo: row.return_to };
  }

  /* ==================== USERS & SESSIONS ==================== */
  upsertDiscordUser(input: {
    discordId: string;
    username: string;
    globalName: string | null;
    avatarUrl: string;
  }): DiscordUserRecord {
    const now = Date.now();
    const role: UserRole = config.owner.discordIds.has(input.discordId) ? 'owner' : 'user';

    this.db
      .prepare(
        `INSERT INTO users (discord_id, username, global_name, avatar_url, role, preferred_lang, created_at, last_login_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(discord_id) DO UPDATE SET
           username = excluded.username,
           global_name = excluded.global_name,
           avatar_url = excluded.avatar_url,
           role = CASE WHEN users.role = 'owner' OR excluded.role = 'owner' THEN 'owner' ELSE 'user' END,
           last_login_at = excluded.last_login_at`
      )
      .run(
        input.discordId,
        input.username,
        input.globalName,
        input.avatarUrl,
        role,
        config.defaultLang,
        now,
        now
      );

    return this.getUserById(input.discordId)!;
  }

  getUserById(discordId: string): DiscordUserRecord | null {
    return this.db
      .query<DiscordUserRecord, [string]>('SELECT * FROM users WHERE discord_id = ?')
      .get(discordId);
  }

  updateUserLanguage(discordId: string, lang: LanguageCode): void {
    this.db
      .prepare('UPDATE users SET preferred_lang = ? WHERE discord_id = ?')
      .run(lang, discordId);
  }

  setUserBan(discordId: string, banned: boolean): void {
    this.db
      .prepare('UPDATE users SET is_banned = ? WHERE discord_id = ?')
      .run(banned ? 1 : 0, discordId);
    if (banned) {
      this.db.prepare('DELETE FROM sessions WHERE discord_id = ?').run(discordId);
    }
  }

  setUserMaxBotsOverride(discordId: string, maxBots: number | null): void {
    this.db
      .prepare('UPDATE users SET max_bots_override = ? WHERE discord_id = ?')
      .run(maxBots, discordId);
  }

  setUserRole(discordId: string, role: UserRole): void {
    this.db.prepare('UPDATE users SET role = ? WHERE discord_id = ?').run(role, discordId);
  }

  deleteUserAccount(discordId: string): boolean {
    const res = this.db.prepare('DELETE FROM users WHERE discord_id = ?').run(discordId);
    return res.changes > 0;
  }

  listAllUsers(): Array<
    DiscordUserRecord & { bot_count: number; running_count: number; error_count: number }
  > {
    return this.db
      .query<
        DiscordUserRecord & { bot_count: number; running_count: number; error_count: number },
        []
      >(
        `SELECT u.*,
                COUNT(b.id) AS bot_count,
                SUM(CASE WHEN b.status = 'running' THEN 1 ELSE 0 END) AS running_count,
                SUM(CASE WHEN b.status = 'error' OR b.consecutive_errors > 0 THEN 1 ELSE 0 END) AS error_count
         FROM users u
         LEFT JOIN userbots b ON b.owner_discord_id = u.discord_id
         GROUP BY u.discord_id
         ORDER BY u.last_login_at DESC`
      )
      .all();
  }

  createSession(input: {
    discordId: string;
    rememberMe: boolean;
    isDemo?: boolean;
    isOwnerAuthed?: boolean;
    guilds?: DiscordGuildSummary[];
    userAgent?: string | null;
    ipAddress?: string | null;
  }): SessionRecord {
    const now = Date.now();
    const ttlMs = input.rememberMe ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000;
    const sid = randomId('sid', 24);
    const expiresAt = now + ttlMs;

    this.db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
    this.db
      .prepare(
        `INSERT INTO sessions (sid, discord_id, remember_me, is_owner_authed, is_demo, guilds_json, user_agent, ip_address, expires_at, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        sid,
        input.discordId,
        input.rememberMe ? 1 : 0,
        input.isOwnerAuthed ? 1 : 0,
        input.isDemo ? 1 : 0,
        JSON.stringify(input.guilds ?? []),
        input.userAgent ?? null,
        input.ipAddress ?? null,
        expiresAt,
        now
      );

    return this.getSession(sid)!;
  }

  getSession(sid: string): SessionRecord | null {
    const row = this.db
      .query<SessionRecord, [string]>('SELECT * FROM sessions WHERE sid = ?')
      .get(sid);
    if (!row) return null;
    if (row.expires_at < Date.now()) {
      this.deleteSession(sid);
      return null;
    }
    return row;
  }

  setSessionOwnerAuthed(sid: string, authed: boolean): void {
    this.db
      .prepare('UPDATE sessions SET is_owner_authed = ? WHERE sid = ?')
      .run(authed ? 1 : 0, sid);
  }

  deleteSession(sid: string): void {
    this.db.prepare('DELETE FROM sessions WHERE sid = ?').run(sid);
  }

  /* ==================== USERBOTS ==================== */
  getUserMaxBots(discordId: string): number {
    const user = this.getUserById(discordId);
    if (user && user.max_bots_override !== null && user.max_bots_override > 0) {
      return user.max_bots_override;
    }
    const globalMax = Number.parseInt(this.getSetting('max_userbots_global', '5'), 10);
    return Number.isNaN(globalMax) ? config.limits.maxUserbotsPerUser : globalMax;
  }

  countUserbotsByOwner(ownerDiscordId: string): number {
    const row = this.db
      .query<{ cnt: number }, [string]>(
        'SELECT COUNT(*) AS cnt FROM userbots WHERE owner_discord_id = ?'
      )
      .get(ownerDiscordId);
    return row?.cnt ?? 0;
  }

  private toPublicUserbotDTO(bot: UserbotRecord): UserbotPublicDTO {
    const creds = this.db
      .query<
        { id: string; masked_preview: string; cred_type: CredentialType; is_valid: number },
        [string]
      >(
        'SELECT id, masked_preview, cred_type, is_valid FROM userbot_credentials WHERE userbot_id = ? ORDER BY updated_at DESC'
      )
      .all(bot.id);

    const rulesRow = this.db
      .query<{ cnt: number }, [string]>(
        'SELECT COUNT(*) AS cnt FROM userbot_rules WHERE userbot_id = ?'
      )
      .get(bot.id);

    const schedsRow = this.db
      .query<{ cnt: number }, [string]>(
        'SELECT COUNT(*) AS cnt FROM userbot_schedules WHERE userbot_id = ?'
      )
      .get(bot.id);

    const { proxy_url_enc, ...rest } = bot;
    return {
      ...rest,
      has_proxy: Boolean(proxy_url_enc),
      credentials_count: creds.length,
      valid_credentials_count: creds.filter((c) => c.is_valid === 1).length,
      rules_count: rulesRow?.cnt ?? 0,
      schedules_count: schedsRow?.cnt ?? 0,
      primary_credential_preview: creds[0]?.masked_preview ?? null,
      primary_credential_type: creds[0]?.cred_type ?? null,
    };
  }

  listUserbotsByOwner(ownerDiscordId: string): UserbotPublicDTO[] {
    const rows = this.db
      .query<UserbotRecord, [string]>(
        'SELECT * FROM userbots WHERE owner_discord_id = ? ORDER BY created_at DESC'
      )
      .all(ownerDiscordId);
    return rows.map((r) => this.toPublicUserbotDTO(r));
  }

  listAllUserbotsForOwnerPanel(): Array<
    UserbotPublicDTO & { owner_username: string; owner_avatar: string }
  > {
    const rows = this.db
      .query<UserbotRecord & { owner_username: string; owner_avatar: string }, []>(
        `SELECT b.*, u.username AS owner_username, u.avatar_url AS owner_avatar
         FROM userbots b
         JOIN users u ON u.discord_id = b.owner_discord_id
         ORDER BY b.updated_at DESC`
      )
      .all();
    return rows.map((r) => {
      const { owner_username, owner_avatar, ...bot } = r;
      return {
        ...this.toPublicUserbotDTO(bot),
        owner_username,
        owner_avatar,
      };
    });
  }

  listAutoRestartUserbots(): UserbotRecord[] {
    return this.db
      .query<UserbotRecord, []>(
        "SELECT * FROM userbots WHERE auto_restart = 1 OR status = 'running'"
      )
      .all();
  }

  getUserbotRaw(id: string, ownerDiscordId: string): UserbotRecord | null {
    return this.db
      .query<UserbotRecord, [string, string]>(
        'SELECT * FROM userbots WHERE id = ? AND owner_discord_id = ?'
      )
      .get(id, ownerDiscordId);
  }

  getUserbotByIdAdmin(id: string): UserbotRecord | null {
    return this.db
      .query<UserbotRecord, [string]>('SELECT * FROM userbots WHERE id = ?')
      .get(id);
  }

  getUserbotPublic(id: string, ownerDiscordId: string): UserbotPublicDTO | null {
    const raw = this.getUserbotRaw(id, ownerDiscordId);
    return raw ? this.toPublicUserbotDTO(raw) : null;
  }

  createUserbot(input: {
    ownerDiscordId: string;
    name: string;
    platform: UserbotPlatform;
    description?: string;
    targetUrl?: string;
    checkIntervalSec?: number;
    userAgent?: string;
    proxyUrl?: string;
    webhookUrl?: string;
    autoRestart?: boolean;
    rateLimitPerMin?: number;
    jitterMs?: number;
  }): UserbotPublicDTO {
    const id = randomId('ub', 10);
    const now = Date.now();
    const interval = Math.max(
      config.limits.minCheckIntervalSec,
      input.checkIntervalSec ?? 60
    );

    let proxyEnc: string | null = null;
    let proxyMasked: string | null = null;
    if (input.proxyUrl && input.proxyUrl.trim()) {
      const enc = encryptSecret(input.proxyUrl.trim());
      proxyEnc = JSON.stringify(enc);
      proxyMasked = maskProxyUrl(input.proxyUrl.trim());
    }

    this.db
      .prepare(
        `INSERT INTO userbots (
          id, owner_discord_id, name, platform, description, status,
          target_url, check_interval_sec, user_agent, custom_headers_json,
          proxy_url_enc, proxy_masked, webhook_url, notify_on_expire,
          notify_on_trigger, auto_restart, rate_limit_per_min, jitter_ms,
          created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, 'stopped', ?, ?, ?, '{}', ?, ?, ?, 1, 1, ?, ?, ?, ?, ?)`
      )
      .run(
        id,
        input.ownerDiscordId,
        input.name.trim(),
        input.platform,
        (input.description ?? '').trim(),
        (input.targetUrl ?? '').trim(),
        interval,
        (input.userAgent ?? 'DorashinUserbot/1.0 (Bun)').trim(),
        proxyEnc,
        proxyMasked,
        input.webhookUrl?.trim() || null,
        input.autoRestart ? 1 : 0,
        Math.min(120, Math.max(1, input.rateLimitPerMin ?? 20)),
        Math.min(10000, Math.max(0, input.jitterMs ?? 500)),
        now,
        now
      );

    return this.getUserbotPublic(id, input.ownerDiscordId)!;
  }

  updateUserbot(
    id: string,
    ownerDiscordId: string,
    patch: {
      name?: string;
      platform?: UserbotPlatform;
      description?: string;
      targetUrl?: string;
      checkIntervalSec?: number;
      userAgent?: string;
      customHeadersJson?: string;
      proxyUrl?: string | null;
      webhookUrl?: string | null;
      notifyOnExpire?: boolean;
      notifyOnTrigger?: boolean;
      autoRestart?: boolean;
      rateLimitPerMin?: number;
      jitterMs?: number;
      presenceStatus?: DiscordPresenceStatus;
      presenceActivityType?: DiscordActivityType;
      presenceActivityText?: string;
      afkEnabled?: boolean;
      afkMessage?: string;
      afkCooldownSec?: number;
      afkReplyDm?: boolean;
      afkReplyMention?: boolean;
      autoStandbyOnRealDevice?: boolean;
      standbyPauseSchedules?: boolean;
    }
  ): UserbotPublicDTO | null {
    const existing = this.getUserbotRaw(id, ownerDiscordId);
    if (!existing) return null;

    let proxyEnc = existing.proxy_url_enc;
    let proxyMasked = existing.proxy_masked;
    if (patch.proxyUrl !== undefined) {
      if (patch.proxyUrl && patch.proxyUrl.trim()) {
        proxyEnc = JSON.stringify(encryptSecret(patch.proxyUrl.trim()));
        proxyMasked = maskProxyUrl(patch.proxyUrl.trim());
      } else {
        proxyEnc = null;
        proxyMasked = null;
      }
    }

    const nextInterval =
      patch.checkIntervalSec !== undefined
        ? Math.max(config.limits.minCheckIntervalSec, patch.checkIntervalSec)
        : existing.check_interval_sec;

    let safeHeadersJson = existing.custom_headers_json;
    if (patch.customHeadersJson !== undefined) {
      try {
        const parsed = JSON.parse(patch.customHeadersJson || '{}');
        if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
          safeHeadersJson = JSON.stringify(parsed);
        }
      } catch {
        // Keep existing headers if malformed
      }
    }

    this.db
      .prepare(
        `UPDATE userbots SET
          name = ?,
          platform = ?,
          description = ?,
          target_url = ?,
          check_interval_sec = ?,
          user_agent = ?,
          custom_headers_json = ?,
          proxy_url_enc = ?,
          proxy_masked = ?,
          webhook_url = ?,
          notify_on_expire = ?,
          notify_on_trigger = ?,
          auto_restart = ?,
          rate_limit_per_min = ?,
          jitter_ms = ?,
          presence_status = ?,
          presence_activity_type = ?,
          presence_activity_text = ?,
          afk_enabled = ?,
          afk_message = ?,
          afk_cooldown_sec = ?,
          afk_reply_dm = ?,
          afk_reply_mention = ?,
          auto_standby_on_real_device = ?,
          standby_pause_schedules = ?,
          updated_at = ?
        WHERE id = ? AND owner_discord_id = ?`
      )
      .run(
        patch.name !== undefined ? patch.name.trim() : existing.name,
        patch.platform ?? existing.platform,
        patch.description !== undefined ? patch.description.trim() : existing.description,
        patch.targetUrl !== undefined ? patch.targetUrl.trim() : existing.target_url,
        nextInterval,
        patch.userAgent !== undefined ? patch.userAgent.trim() : existing.user_agent,
        safeHeadersJson,
        proxyEnc,
        proxyMasked,
        patch.webhookUrl !== undefined
          ? patch.webhookUrl?.trim() || null
          : existing.webhook_url,
        patch.notifyOnExpire !== undefined
          ? patch.notifyOnExpire
            ? 1
            : 0
          : existing.notify_on_expire,
        patch.notifyOnTrigger !== undefined
          ? patch.notifyOnTrigger
            ? 1
            : 0
          : existing.notify_on_trigger,
        patch.autoRestart !== undefined
          ? patch.autoRestart
            ? 1
            : 0
          : existing.auto_restart,
        patch.rateLimitPerMin !== undefined
          ? Math.min(120, Math.max(1, patch.rateLimitPerMin))
          : existing.rate_limit_per_min,
        patch.jitterMs !== undefined
          ? Math.min(10000, Math.max(0, patch.jitterMs))
          : existing.jitter_ms,
        patch.presenceStatus ?? existing.presence_status ?? 'online',
        patch.presenceActivityType !== undefined
          ? patch.presenceActivityType
          : (existing.presence_activity_type ?? 4),
        patch.presenceActivityText !== undefined
          ? patch.presenceActivityText.trim()
          : (existing.presence_activity_text ?? ''),
        patch.afkEnabled !== undefined ? (patch.afkEnabled ? 1 : 0) : (existing.afk_enabled ?? 0),
        patch.afkMessage !== undefined
          ? patch.afkMessage.trim()
          : (existing.afk_message ?? ''),
        patch.afkCooldownSec !== undefined
          ? Math.max(10, patch.afkCooldownSec)
          : (existing.afk_cooldown_sec ?? 120),
        patch.afkReplyDm !== undefined ? (patch.afkReplyDm ? 1 : 0) : (existing.afk_reply_dm ?? 1),
        patch.afkReplyMention !== undefined
          ? patch.afkReplyMention
            ? 1
            : 0
          : (existing.afk_reply_mention ?? 1),
        patch.autoStandbyOnRealDevice !== undefined
          ? patch.autoStandbyOnRealDevice
            ? 1
            : 0
          : (existing.auto_standby_on_real_device ?? 1),
        patch.standbyPauseSchedules !== undefined
          ? patch.standbyPauseSchedules
            ? 1
            : 0
          : (existing.standby_pause_schedules ?? 0),
        Date.now(),
        id,
        ownerDiscordId
      );

    return this.getUserbotPublic(id, ownerDiscordId);
  }

  updateUserbotRuntimeState(
    id: string,
    patch: {
      status?: UserbotStatus;
      heartbeatLatencyMs?: number | null;
      lastHttpStatus?: number | null;
      lastCheckAt?: number | null;
      lastError?: string | null;
      consecutiveErrors?: number;
      uptimeStartedAt?: number | null;
      incrementRuns?: number;
      incrementTriggers?: number;
    }
  ): void {
    const existing = this.getUserbotByIdAdmin(id);
    if (!existing) return;

    this.db
      .prepare(
        `UPDATE userbots SET
          status = ?,
          heartbeat_latency_ms = ?,
          last_http_status = ?,
          last_check_at = ?,
          last_error = ?,
          consecutive_errors = ?,
          uptime_started_at = ?,
          total_runs = total_runs + ?,
          total_triggers = total_triggers + ?,
          updated_at = ?
        WHERE id = ?`
      )
      .run(
        patch.status ?? existing.status,
        patch.heartbeatLatencyMs !== undefined
          ? patch.heartbeatLatencyMs
          : existing.heartbeat_latency_ms,
        patch.lastHttpStatus !== undefined
          ? patch.lastHttpStatus
          : existing.last_http_status,
        patch.lastCheckAt !== undefined ? patch.lastCheckAt : existing.last_check_at,
        patch.lastError !== undefined ? patch.lastError : existing.last_error,
        patch.consecutiveErrors !== undefined
          ? patch.consecutiveErrors
          : existing.consecutive_errors,
        patch.uptimeStartedAt !== undefined
          ? patch.uptimeStartedAt
          : existing.uptime_started_at,
        patch.incrementRuns ?? 0,
        patch.incrementTriggers ?? 0,
        Date.now(),
        id
      );
  }

  deleteUserbot(id: string, ownerDiscordId: string): boolean {
    const res = this.db
      .prepare('DELETE FROM userbots WHERE id = ? AND owner_discord_id = ?')
      .run(id, ownerDiscordId);
    return res.changes > 0;
  }

  /* ==================== CREDENTIAL VAULT (ENCRYPTED) ==================== */
  private toPublicCredentialDTO(row: CredentialRecord): CredentialPublicDTO {
    let keys: string[] = [];
    try {
      const parsed = JSON.parse(row.cookie_keys_json);
      if (Array.isArray(parsed)) keys = parsed.map(String);
    } catch {
      keys = [];
    }

    return {
      id: row.id,
      userbot_id: row.userbot_id,
      label: row.label,
      cred_type: row.cred_type,
      masked_preview: row.masked_preview,
      cookie_count: row.cookie_count,
      cookie_keys: keys,
      domain_hint: row.domain_hint,
      expires_hint: row.expires_hint,
      is_valid: row.is_valid === 1,
      last_verified_at: row.last_verified_at,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  listCredentialsPublic(userbotId: string, ownerDiscordId: string): CredentialPublicDTO[] {
    const rows = this.db
      .query<CredentialRecord, [string, string]>(
        'SELECT * FROM userbot_credentials WHERE userbot_id = ? AND owner_discord_id = ? ORDER BY updated_at DESC'
      )
      .all(userbotId, ownerDiscordId);
    return rows.map((r) => this.toPublicCredentialDTO(r));
  }

  saveCredential(input: {
    userbotId: string;
    ownerDiscordId: string;
    label: string;
    credType: CredentialType;
    rawPayload: string;
    domainHint?: string | null;
  }): CredentialPublicDTO {
    const parsed = parseCredentialInput(input.rawPayload, input.credType);
    const enc = encryptSecret(parsed.normalizedHeader);
    const id = randomId('crd', 10);
    const now = Date.now();

    this.db
      .prepare(
        `INSERT INTO userbot_credentials (
          id, userbot_id, owner_discord_id, label, cred_type,
          encrypted_payload, iv, auth_tag, masked_preview,
          cookie_count, cookie_keys_json, domain_hint, expires_hint,
          is_valid, last_verified_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, NULL, ?, ?)`
      )
      .run(
        id,
        input.userbotId,
        input.ownerDiscordId,
        input.label.trim() || 'Primary Credential',
        input.credType,
        enc.ciphertext,
        enc.iv,
        enc.authTag,
        parsed.maskedPreview,
        parsed.cookieCount,
        JSON.stringify(parsed.keys),
        input.domainHint?.trim() || parsed.domainHint,
        parsed.expiresHint,
        now,
        now
      );

    const row = this.db
      .query<CredentialRecord, [string]>('SELECT * FROM userbot_credentials WHERE id = ?')
      .get(id)!;
    return this.toPublicCredentialDTO(row);
  }

  saveCredentialBatch(input: {
    userbotId: string;
    ownerDiscordId: string;
    label: string;
    credType: CredentialType;
    rawPayload: string;
    domainHint?: string | null;
  }): CredentialPublicDTO[] {
    if (input.credType === 'token') {
      const tokens = parseTokenList(input.rawPayload);
      if (tokens.length > 1) {
        const baseLabel = input.label.trim() || 'Discord Token';
        return tokens.map((tok, idx) =>
          this.saveCredential({
            userbotId: input.userbotId,
            ownerDiscordId: input.ownerDiscordId,
            label: `${baseLabel} #${idx + 1}`,
            credType: 'token',
            rawPayload: tok,
            domainHint: input.domainHint,
          })
        );
      }
    }
    return [this.saveCredential(input)];
  }

  getDecryptedPrimaryCredential(
    userbotId: string,
    ownerDiscordId: string
  ): { record: CredentialPublicDTO; plaintext: string } | null {
    const row = this.db
      .query<CredentialRecord, [string, string]>(
        `SELECT * FROM userbot_credentials
         WHERE userbot_id = ? AND owner_discord_id = ?
         ORDER BY is_valid DESC, updated_at DESC
         LIMIT 1`
      )
      .get(userbotId, ownerDiscordId);

    if (!row) return null;
    const plaintext = decryptSecret(row.encrypted_payload, row.iv, row.auth_tag);
    return {
      record: this.toPublicCredentialDTO(row),
      plaintext,
    };
  }

  getAllDecryptedTokenCredentials(
    userbotId: string,
    ownerDiscordId: string
  ): Array<{ record: CredentialPublicDTO; plaintext: string }> {
    const rows = this.db
      .query<CredentialRecord, [string, string]>(
        `SELECT * FROM userbot_credentials
         WHERE userbot_id = ? AND owner_discord_id = ? AND cred_type = 'token'
         ORDER BY updated_at DESC`
      )
      .all(userbotId, ownerDiscordId);

    const out: Array<{ record: CredentialPublicDTO; plaintext: string }> = [];
    for (const row of rows) {
      const plaintext = decryptSecret(row.encrypted_payload, row.iv, row.auth_tag);
      const record = this.toPublicCredentialDTO(row);
      // Also support legacy comma-joined token entries if any exist
      const splitTokens = parseTokenList(plaintext);
      for (const tok of splitTokens) {
        out.push({ record, plaintext: tok });
      }
    }
    return out;
  }

  markCredentialValidity(credId: string, isValid: boolean): void {
    this.db
      .prepare(
        'UPDATE userbot_credentials SET is_valid = ?, last_verified_at = ?, updated_at = ? WHERE id = ?'
      )
      .run(isValid ? 1 : 0, Date.now(), Date.now(), credId);
  }

  deleteCredential(credId: string, userbotId: string, ownerDiscordId: string): boolean {
    const res = this.db
      .prepare(
        'DELETE FROM userbot_credentials WHERE id = ? AND userbot_id = ? AND owner_discord_id = ?'
      )
      .run(credId, userbotId, ownerDiscordId);
    return res.changes > 0;
  }

  /* ==================== AUTOMATION RULES ==================== */
  listRules(userbotId: string, ownerDiscordId: string): RuleRecord[] {
    return this.db
      .query<RuleRecord, [string, string]>(
        'SELECT * FROM userbot_rules WHERE userbot_id = ? AND owner_discord_id = ? ORDER BY created_at DESC'
      )
      .all(userbotId, ownerDiscordId);
  }

  createRule(input: {
    userbotId: string;
    ownerDiscordId: string;
    name: string;
    triggerType: RuleTriggerType;
    pattern: string;
    actionType: RuleActionType;
    responseTemplate?: string;
    cooldownSec?: number;
    enabled?: boolean;
  }): RuleRecord {
    const id = randomId('rul', 10);
    const now = Date.now();
    this.db
      .prepare(
        `INSERT INTO userbot_rules (
          id, userbot_id, owner_discord_id, name, trigger_type, pattern,
          action_type, response_template, cooldown_sec, enabled,
          hit_count, last_triggered_at, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0, NULL, ?, ?)`
      )
      .run(
        id,
        input.userbotId,
        input.ownerDiscordId,
        input.name.trim(),
        input.triggerType,
        input.pattern.trim(),
        input.actionType,
        (input.responseTemplate ?? '').trim(),
        Math.max(0, input.cooldownSec ?? 15),
        input.enabled === false ? 0 : 1,
        now,
        now
      );
    return this.db.query<RuleRecord, [string]>('SELECT * FROM userbot_rules WHERE id = ?').get(id)!;
  }

  toggleRule(ruleId: string, userbotId: string, ownerDiscordId: string, enabled: boolean): boolean {
    const res = this.db
      .prepare(
        'UPDATE userbot_rules SET enabled = ?, updated_at = ? WHERE id = ? AND userbot_id = ? AND owner_discord_id = ?'
      )
      .run(enabled ? 1 : 0, Date.now(), ruleId, userbotId, ownerDiscordId);
    return res.changes > 0;
  }

  recordRuleHit(ruleId: string): void {
    this.db
      .prepare(
        'UPDATE userbot_rules SET hit_count = hit_count + 1, last_triggered_at = ?, updated_at = ? WHERE id = ?'
      )
      .run(Date.now(), Date.now(), ruleId);
  }

  deleteRule(ruleId: string, userbotId: string, ownerDiscordId: string): boolean {
    const res = this.db
      .prepare('DELETE FROM userbot_rules WHERE id = ? AND userbot_id = ? AND owner_discord_id = ?')
      .run(ruleId, userbotId, ownerDiscordId);
    return res.changes > 0;
  }

  /* ==================== SCHEDULES ==================== */
  listSchedules(userbotId: string, ownerDiscordId: string): ScheduleRecord[] {
    return this.db
      .query<ScheduleRecord, [string, string]>(
        'SELECT * FROM userbot_schedules WHERE userbot_id = ? AND owner_discord_id = ? ORDER BY created_at DESC'
      )
      .all(userbotId, ownerDiscordId);
  }

  createSchedule(input: {
    userbotId: string;
    ownerDiscordId: string;
    name: string;
    scheduleType: ScheduleType;
    intervalMinutes?: number;
    dailyTimeHhmm?: string;
    actionType: ScheduleActionType;
    targetUrl?: string;
    httpMethod?: string;
    payloadJson?: string;
    enabled?: boolean;
  }): ScheduleRecord {
    const id = randomId('sch', 10);
    const now = Date.now();
    const intervalMin = Math.max(1, input.intervalMinutes ?? 30);
    const nextRun =
      input.scheduleType === 'interval' ? now + intervalMin * 60_000 : now + 60_000;

    let safePayload = '{}';
    if (input.payloadJson?.trim()) {
      try {
        JSON.parse(input.payloadJson);
        safePayload = input.payloadJson.trim();
      } catch {
        safePayload = JSON.stringify({ raw: input.payloadJson.trim() });
      }
    }

    this.db
      .prepare(
        `INSERT INTO userbot_schedules (
          id, userbot_id, owner_discord_id, name, schedule_type,
          interval_minutes, daily_time_hhmm, action_type, target_url,
          http_method, payload_json, enabled, last_run_at, next_run_at,
          run_count, last_status, created_at, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, 0, NULL, ?, ?)`
      )
      .run(
        id,
        input.userbotId,
        input.ownerDiscordId,
        input.name.trim(),
        input.scheduleType,
        intervalMin,
        input.dailyTimeHhmm?.trim() || '09:00',
        input.actionType,
        input.targetUrl?.trim() || '',
        (input.httpMethod ?? 'GET').toUpperCase(),
        safePayload,
        input.enabled === false ? 0 : 1,
        nextRun,
        now,
        now
      );

    return this.db
      .query<ScheduleRecord, [string]>('SELECT * FROM userbot_schedules WHERE id = ?')
      .get(id)!;
  }

  toggleSchedule(
    schedId: string,
    userbotId: string,
    ownerDiscordId: string,
    enabled: boolean
  ): boolean {
    const res = this.db
      .prepare(
        'UPDATE userbot_schedules SET enabled = ?, updated_at = ? WHERE id = ? AND userbot_id = ? AND owner_discord_id = ?'
      )
      .run(enabled ? 1 : 0, Date.now(), schedId, userbotId, ownerDiscordId);
    return res.changes > 0;
  }

  recordScheduleRun(schedId: string, status: string, nextRunAt: number): void {
    const now = Date.now();
    this.db
      .prepare(
        `UPDATE userbot_schedules
         SET last_run_at = ?, next_run_at = ?, run_count = run_count + 1, last_status = ?, updated_at = ?
         WHERE id = ?`
      )
      .run(now, nextRunAt, status, now, schedId);
  }

  deleteSchedule(schedId: string, userbotId: string, ownerDiscordId: string): boolean {
    const res = this.db
      .prepare(
        'DELETE FROM userbot_schedules WHERE id = ? AND userbot_id = ? AND owner_discord_id = ?'
      )
      .run(schedId, userbotId, ownerDiscordId);
    return res.changes > 0;
  }

  /* ==================== LOGS ==================== */
  addLog(input: {
    userbotId: string;
    ownerDiscordId: string;
    level: LogLevel;
    category: LogCategory;
    message: string;
    meta?: Record<string, unknown>;
  }): LogRecord {
    const now = Date.now();
    const metaJson = input.meta ? JSON.stringify(input.meta) : null;
    const res = this.db
      .prepare(
        `INSERT INTO userbot_logs (userbot_id, owner_discord_id, level, category, message, meta_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        input.userbotId,
        input.ownerDiscordId,
        input.level,
        input.category,
        input.message,
        metaJson,
        now
      );

    // Keep latest 500 logs per bot to avoid unbounded DB growth
    this.db
      .prepare(
        `DELETE FROM userbot_logs
         WHERE userbot_id = ?
           AND id NOT IN (
             SELECT id FROM userbot_logs WHERE userbot_id = ? ORDER BY id DESC LIMIT 500
           )`
      )
      .run(input.userbotId, input.userbotId);

    return this.db
      .query<LogRecord, [number]>('SELECT * FROM userbot_logs WHERE id = ?')
      .get(Number(res.lastInsertRowid))!;
  }

  listLogs(userbotId: string, ownerDiscordId: string, limit = 100): LogRecord[] {
    return this.db
      .query<LogRecord, [string, string, number]>(
        `SELECT * FROM userbot_logs
         WHERE userbot_id = ? AND owner_discord_id = ?
         ORDER BY id DESC
         LIMIT ?`
      )
      .all(userbotId, ownerDiscordId, Math.min(300, Math.max(1, limit)));
  }

  clearLogs(userbotId: string, ownerDiscordId: string): void {
    this.db
      .prepare('DELETE FROM userbot_logs WHERE userbot_id = ? AND owner_discord_id = ?')
      .run(userbotId, ownerDiscordId);
  }

  listLogsAdmin(userbotId: string, limit = 150): LogRecord[] {
    return this.db
      .query<LogRecord, [string, number]>(
        `SELECT * FROM userbot_logs
         WHERE userbot_id = ?
         ORDER BY id DESC
         LIMIT ?`
      )
      .all(userbotId, Math.min(300, Math.max(1, limit)));
  }

  listGlobalErrorAndWarnLogs(limit = 80): Array<
    LogRecord & { bot_name: string; bot_status: string; owner_username: string }
  > {
    return this.db
      .query<LogRecord & { bot_name: string; bot_status: string; owner_username: string }, [number]>(
        `SELECT l.*, b.name AS bot_name, b.status AS bot_status, u.username AS owner_username
         FROM userbot_logs l
         JOIN userbots b ON b.id = l.userbot_id
         JOIN users u ON u.discord_id = l.owner_discord_id
         WHERE l.level IN ('error', 'warn')
         ORDER BY l.id DESC
         LIMIT ?`
      )
      .all(Math.min(200, Math.max(1, limit)));
  }

  purgeLogsOlderThan(days = 7): number {
    const cutoff = Date.now() - Math.max(1, days) * 24 * 60 * 60 * 1000;
    const res = this.db.prepare('DELETE FROM userbot_logs WHERE created_at < ?').run(cutoff);
    return res.changes;
  }

  optimizeDatabase(): void {
    this.db.exec('PRAGMA wal_checkpoint(TRUNCATE);');
    this.db.exec('VACUUM;');
  }

  /* ==================== PUBLIC & OWNER AGGREGATES ==================== */
  getPublicTelemetry(): {
    totalUsers: number;
    totalUserbots: number;
    runningUserbots: number;
    totalRuns: number;
    totalTriggers: number;
    maintenanceMode: boolean;
    announcement: string;
  } {
    const users = this.db.query<{ c: number }, []>('SELECT COUNT(*) AS c FROM users').get()?.c ?? 0;
    const bots = this.db
      .query<
        { total: number; running: number; runs: number; triggers: number },
        []
      >(
        `SELECT COUNT(*) AS total,
                SUM(CASE WHEN status = 'running' THEN 1 ELSE 0 END) AS running,
                COALESCE(SUM(total_runs), 0) AS runs,
                COALESCE(SUM(total_triggers), 0) AS triggers
         FROM userbots`
      )
      .get();

    return {
      totalUsers: users,
      totalUserbots: bots?.total ?? 0,
      runningUserbots: bots?.running ?? 0,
      totalRuns: bots?.runs ?? 0,
      totalTriggers: bots?.triggers ?? 0,
      maintenanceMode: this.getSetting('maintenance_mode', 'false') === 'true',
      announcement: this.getSetting('global_announcement', ''),
    };
  }
}

export const db = new UserbotDatabase();
