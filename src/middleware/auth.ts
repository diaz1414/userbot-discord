import { config } from '../config.ts';
import { db } from '../db/database.ts';
import { signValue, verifySignedValue } from '../services/crypto.ts';
import type { AuthSessionContext, DiscordGuildSummary } from '../types/index.ts';

export const SESSION_COOKIE_NAME = 'dorashin_ub_sid';

export function parseCookieHeader(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = part.slice(idx + 1).trim();
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

export function buildSessionSetCookieHeader(sid: string, rememberMe: boolean): string {
  const signed = signValue(sid);
  const maxAge = rememberMe ? 30 * 24 * 60 * 60 : 12 * 60 * 60;
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(signed)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAge}`,
  ];
  if (config.nodeEnv === 'production' && config.dashboardUrl.startsWith('https://')) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function buildClearSessionCookieHeader(): string {
  return `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`;
}

export function getAuthContext(req: Request): AuthSessionContext | null {
  const cookies = parseCookieHeader(req.headers.get('cookie'));
  const rawSigned = cookies[SESSION_COOKIE_NAME];
  const sid = verifySignedValue(rawSigned);
  if (!sid) return null;

  const session = db.getSession(sid);
  if (!session) return null;

  const user = db.getUserById(session.discord_id);
  if (!user || user.is_banned === 1) {
    db.deleteSession(sid);
    return null;
  }

  let guilds: DiscordGuildSummary[] = [];
  try {
    const parsed = JSON.parse(session.guilds_json);
    if (Array.isArray(parsed)) guilds = parsed;
  } catch {
    guilds = [];
  }

  return {
    sid: session.sid,
    user,
    isOwnerAuthed: session.is_owner_authed === 1,
    isDemo: session.is_demo === 1,
    guilds,
    expiresAt: session.expires_at,
  };
}

export function jsonResponse(
  data: unknown,
  status = 200,
  extraHeaders: Record<string, string> = {}
): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}

export function requireDiscordAuth(req: Request):
  | { ok: true; ctx: AuthSessionContext }
  | { ok: false; response: Response } {
  const ctx = getAuthContext(req);
  if (!ctx) {
    return {
      ok: false,
      response: jsonResponse(
        {
          ok: false,
          error: 'DISCORD_AUTH_REQUIRED',
          message: 'Mandatory Discord login required before accessing userbot dashboard or APIs.',
        },
        401
      ),
    };
  }
  return { ok: true, ctx };
}
