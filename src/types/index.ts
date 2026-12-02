export type LanguageCode = 'en' | 'id';

export type UserRole = 'user' | 'owner';

export type UserbotPlatform =
  | 'discord_bot'
  | 'discord_user'
  | 'cookie_web'
  | 'telegram_user'
  | 'custom_webhook';

export type UserbotStatus =
  | 'stopped'
  | 'running'
  | 'validating'
  | 'error'
  | 'cooldown';

export type CredentialType =
  | 'cookie'
  | 'token'
  | 'session_string'
  | 'header_json';

export type RuleTriggerType =
  | 'contains'
  | 'exact'
  | 'regex'
  | 'status_code'
  | 'webhook_event';

export type RuleActionType =
  | 'reply'
  | 'webhook_forward'
  | 'log_only'
  | 'pause_bot';

export type ScheduleType = 'interval' | 'daily';

export type ScheduleActionType =
  | 'cookie_keepalive'
  | 'http_request'
  | 'webhook_digest'
  | 'custom_payload'
  | 'discord_channel_message'
  | 'discord_webhook_message';

export type DiscordPresenceStatus = 'online' | 'idle' | 'dnd' | 'invisible';

export type DiscordActivityType = 0 | 1 | 2 | 3 | 4;

export type LogLevel = 'info' | 'success' | 'warn' | 'error';

export type LogCategory =
  | 'auth'
  | 'worker'
  | 'cookie'
  | 'rule'
  | 'schedule'
  | 'security'
  | 'webhook';

export interface DiscordUserRecord {
  discord_id: string;
  username: string;
  global_name: string | null;
  avatar_url: string;
  role: UserRole;
  is_banned: number;
  max_bots_override: number | null;
  preferred_lang: LanguageCode;
  created_at: number;
  last_login_at: number;
}

export interface SessionRecord {
  sid: string;
  discord_id: string;
  remember_me: number;
  is_owner_authed: number;
  is_demo: number;
  guilds_json: string;
  user_agent: string | null;
  ip_address: string | null;
  expires_at: number;
  created_at: number;
}

export interface AuthSessionContext {
  sid: string;
  user: DiscordUserRecord;
  isOwnerAuthed: boolean;
  isDemo: boolean;
  guilds: DiscordGuildSummary[];
  expiresAt: number;
}

export interface DiscordGuildSummary {
  id: string;
  name: string;
  icon: string | null;
  owner: boolean;
  permissions: string;
}

export interface UserbotRecord {
  id: string;
  owner_discord_id: string;
  name: string;
  platform: UserbotPlatform;
  description: string;
  status: UserbotStatus;
  target_url: string;
  check_interval_sec: number;
  user_agent: string;
  custom_headers_json: string;
  proxy_url_enc: string | null;
  proxy_masked: string | null;
  webhook_url: string | null;
  notify_on_expire: number;
  notify_on_trigger: number;
  auto_restart: number;
  rate_limit_per_min: number;
  jitter_ms: number;
  presence_status: DiscordPresenceStatus;
  presence_activity_type: DiscordActivityType;
  presence_activity_text: string;
  afk_enabled: number;
  afk_message: string;
  afk_cooldown_sec: number;
  afk_reply_dm: number;
  afk_reply_mention: number;
  auto_standby_on_real_device: number;
  standby_pause_schedules: number;
  heartbeat_latency_ms: number | null;
  last_http_status: number | null;
  last_check_at: number | null;
  last_error: string | null;
  consecutive_errors: number;
  uptime_started_at: number | null;
  total_runs: number;
  total_triggers: number;
  created_at: number;
  updated_at: number;
}

export interface UserbotPublicDTO extends Omit<UserbotRecord, 'proxy_url_enc'> {
  has_proxy: boolean;
  credentials_count: number;
  valid_credentials_count: number;
  rules_count: number;
  schedules_count: number;
  primary_credential_preview: string | null;
  primary_credential_type: CredentialType | null;
  standby_active?: boolean;
  active_real_devices?: string[];
}

export interface CredentialRecord {
  id: string;
  userbot_id: string;
  owner_discord_id: string;
  label: string;
  cred_type: CredentialType;
  encrypted_payload: string;
  iv: string;
  auth_tag: string;
  masked_preview: string;
  cookie_count: number;
  cookie_keys_json: string;
  domain_hint: string | null;
  expires_hint: string | null;
  is_valid: number;
  last_verified_at: number | null;
  created_at: number;
  updated_at: number;
}

export interface CredentialPublicDTO {
  id: string;
  userbot_id: string;
  label: string;
  cred_type: CredentialType;
  masked_preview: string;
  cookie_count: number;
  cookie_keys: string[];
  domain_hint: string | null;
  expires_hint: string | null;
  is_valid: boolean;
  last_verified_at: number | null;
  created_at: number;
  updated_at: number;
}

export interface RuleRecord {
  id: string;
  userbot_id: string;
  owner_discord_id: string;
  name: string;
  trigger_type: RuleTriggerType;
  pattern: string;
  action_type: RuleActionType;
  response_template: string;
  cooldown_sec: number;
  enabled: number;
  hit_count: number;
  last_triggered_at: number | null;
  created_at: number;
  updated_at: number;
}

export interface ScheduleRecord {
  id: string;
  userbot_id: string;
  owner_discord_id: string;
  name: string;
  schedule_type: ScheduleType;
  interval_minutes: number;
  daily_time_hhmm: string;
  action_type: ScheduleActionType;
  target_url: string;
  http_method: string;
  payload_json: string;
  enabled: number;
  last_run_at: number | null;
  next_run_at: number | null;
  run_count: number;
  last_status: string | null;
  created_at: number;
  updated_at: number;
}

export interface LogRecord {
  id: number;
  userbot_id: string;
  owner_discord_id: string;
  level: LogLevel;
  category: LogCategory;
  message: string;
  meta_json: string | null;
  created_at: number;
}

export interface ParsedCookieResult {
  normalizedHeader: string;
  pairs: Array<{ name: string; value: string; domain?: string; expires?: string }>;
  cookieCount: number;
  keys: string[];
  domainHint: string | null;
  expiresHint: string | null;
  maskedPreview: string;
  formatDetected: 'json_array' | 'cookie_header' | 'multiline_kv' | 'raw_token';
  warning?: string | null;
}

export interface RealtimeEvent {
  type:
    | 'connected'
    | 'bot_status'
    | 'bot_log'
    | 'cookie_verified'
    | 'rule_triggered'
    | 'schedule_run'
    | 'system_notice';
  userbotId?: string;
  payload: Record<string, unknown>;
  timestamp: number;
}
