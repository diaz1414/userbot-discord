import path from 'node:path';
import type { LanguageCode } from './types/index.ts';

const rootDir = path.resolve(import.meta.dir, '..');

function parseList(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function parseIntSafe(raw: string | undefined, fallback: number, min = 1): number {
  const n = Number.parseInt(raw ?? '', 10);
  if (Number.isNaN(n) || n < min) return fallback;
  return n;
}

export const config = {
  rootDir,
  publicDir: path.join(rootDir, 'public'),
  port: parseIntSafe(process.env.PORT, 3000, 1),
  host: process.env.HOST || '0.0.0.0',
  nodeEnv: process.env.NODE_ENV || 'development',
  dashboardUrl: (process.env.DASHBOARD_URL || 'https://userbot.dorashin.my.id').replace(/\/+$/, ''),
  defaultLang: (process.env.DEFAULT_LANG === 'id' ? 'id' : 'en') as LanguageCode,

  sessionSecret:
    process.env.SESSION_SECRET ||
    'dev_dorashin_session_secret_replace_in_production_64chars_min',
  encryptionKey:
    process.env.ENCRYPTION_KEY ||
    'dev_dorashin_aes256_master_key_replace_in_production_64chars',

  discord: {
    clientId: (process.env.DISCORD_CLIENT_ID || '').trim(),
    clientSecret: (process.env.DISCORD_CLIENT_SECRET || '').trim(),
    redirectUri:
      (process.env.DISCORD_REDIRECT_URI || '').trim() ||
      `${(process.env.DASHBOARD_URL || 'https://userbot.dorashin.my.id').replace(/\/+$/, '')}/auth/discord/callback`,
    botToken: (process.env.DISCORD_BOT_TOKEN || '').trim(),
    botName: (process.env.DISCORD_BOT_NAME || 'Dorashin User Bot').trim(),
    botStatusText: (process.env.DISCORD_BOT_STATUS_TEXT || 'userbot.dorashin.my.id').trim(),
    inviteUrl: (process.env.DISCORD_INVITE_URL || '').trim(),
    domainVerification: (process.env.DISCORD_DOMAIN_VERIFICATION || '').trim(),
    get isConfigured(): boolean {
      return (
        this.clientId.length > 5 &&
        this.clientSecret.length > 5 &&
        !this.clientId.includes('your_discord_') &&
        !this.clientSecret.includes('your_discord_')
      );
    },
    get isBotConfigured(): boolean {
      return (
        this.botToken.length > 10 &&
        !this.botToken.includes('your_discord_')
      );
    },
  },

  allowDemoLogin: process.env.ALLOW_DEMO_LOGIN === 'true',

  limits: {
    maxUserbotsPerUser: parseIntSafe(process.env.MAX_USERBOTS_PER_USER, 5, 1),
    maxRulesPerBot: parseIntSafe(process.env.MAX_RULES_PER_BOT, 25, 1),
    maxSchedulesPerBot: parseIntSafe(process.env.MAX_SCHEDULES_PER_BOT, 15, 1),
    minCheckIntervalSec: parseIntSafe(process.env.MIN_CHECK_INTERVAL_SEC, 15, 5),
  },

  dbPath: path.resolve(rootDir, process.env.DB_PATH || './data/dorashin-userbot.sqlite'),

  owner: {
    discordIds: new Set(parseList(process.env.OWNER_DISCORD_IDS)),
    pin: (process.env.OWNER_PIN || 'dorashin_owner_2026').trim(),
  },
} as const;
