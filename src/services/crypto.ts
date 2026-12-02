import crypto from 'node:crypto';
import { config } from '../config.ts';
import type { CredentialType, ParsedCookieResult } from '../types/index.ts';

function getAesKey(): Buffer {
  return crypto.createHash('sha256').update(config.encryptionKey).digest();
}

function getHmacKey(): Buffer {
  return crypto.createHash('sha256').update(config.sessionSecret).digest();
}

export interface EncryptedPayload {
  ciphertext: string;
  iv: string;
  authTag: string;
}

/**
 * Encrypt sensitive cookies, tokens, or session strings using AES-256-GCM.
 */
export function encryptSecret(plaintext: string): EncryptedPayload {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', getAesKey(), iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();

  return {
    ciphertext: encrypted.toString('base64'),
    iv: iv.toString('base64'),
    authTag: authTag.toString('base64'),
  };
}

/**
 * Decrypt AES-256-GCM payload back to plaintext.
 */
export function decryptSecret(ciphertext: string, iv: string, authTag: string): string {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    getAesKey(),
    Buffer.from(iv, 'base64')
  );
  decipher.setAuthTag(Buffer.from(authTag, 'base64'));
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(ciphertext, 'base64')),
    decipher.final(),
  ]);
  return decrypted.toString('utf8');
}

/**
 * Generate a cryptographically random opaque ID.
 */
export function randomId(prefix = '', bytes = 16): string {
  const hex = crypto.randomBytes(bytes).toString('hex');
  return prefix ? `${prefix}_${hex}` : hex;
}

/**
 * Sign a session ID with HMAC-SHA256 for tamper-proof HTTP-only cookies.
 */
export function signValue(rawValue: string): string {
  const sig = crypto
    .createHmac('sha256', getHmacKey())
    .update(rawValue)
    .digest('base64url');
  return `${rawValue}.${sig}`;
}

/**
 * Verify HMAC-SHA256 signed value using constant-time comparison.
 */
export function verifySignedValue(signedValue: string | undefined | null): string | null {
  if (!signedValue || typeof signedValue !== 'string') return null;
  const dotIdx = signedValue.lastIndexOf('.');
  if (dotIdx <= 0) return null;

  const raw = signedValue.slice(0, dotIdx);
  const sig = signedValue.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', getHmacKey())
    .update(raw)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length) return null;

  return crypto.timingSafeEqual(sigBuf, expBuf) ? raw : null;
}

/**
 * Mask a secret string safely for UI display without exposing full credentials.
 */
export function maskSecret(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '••••';
  if (trimmed.length <= 10) {
    return `${trimmed.slice(0, 2)}••••${trimmed.slice(-2)}`;
  }
  return `${trimmed.slice(0, 6)}••••••${trimmed.slice(-4)}`;
}

/**
 * Mask credentials inside a proxy URL (e.g. http://user:pass@1.2.3.4:8080 -> http://•••@1.2.3.4:8080).
 */
export function maskProxyUrl(rawProxy: string | null | undefined): string | null {
  if (!rawProxy || !rawProxy.trim()) return null;
  try {
    const parsed = new URL(rawProxy.trim());
    if (parsed.username || parsed.password) {
      parsed.username = '•••';
      parsed.password = '•••';
    }
    return parsed.toString();
  } catch {
    return maskSecret(rawProxy);
  }
}

interface JsonCookieEntry {
  name?: unknown;
  value?: unknown;
  domain?: unknown;
  expirationDate?: unknown;
  expires?: unknown;
}

function detectDiscordNonAuthCookies(keys: string[], domainHint: string | null): string | null {
  const lowerKeys = new Set(keys.map((k) => k.toLowerCase()));
  const hasDiscordFingerprint =
    lowerKeys.has('__dcfduid') ||
    lowerKeys.has('__sdcfduid') ||
    (lowerKeys.has('_cfuvid') && lowerKeys.has('dbind'));

  if (hasDiscordFingerprint || (domainHint && domainHint.toLowerCase().includes('discord.com'))) {
    return 'DISCORD_COOKIE_NOT_AUTH';
  }
  return null;
}

/**
 * Parse single or comma/newline-separated tokens, stripping optional
 * `DISCORD_USER_TOKEN=`, `Authorization:`, `Bearer`, and quotes.
 */
export function parseTokenList(rawInput: string): string[] {
  const withoutEnvPrefix = rawInput
    .trim()
    .replace(/^(?:DISCORD_USER_TOKEN|DISCORD_TOKEN|USER_TOKEN|TOKEN)\s*=\s*/i, '');

  const parts = withoutEnvPrefix
    .split(/[\r\n,]+/)
    .map((part) =>
      part
        .trim()
        .replace(/^authorization\s*:\s*/i, '')
        .replace(/^Bearer\s+/i, '')
        .replace(/^["']+|["']+$/g, '')
        .trim()
    )
    .filter((t) => t.length > 0);

  return Array.from(new Set(parts));
}

/**
 * Parse and normalize multi-format userbot credentials:
 * - Cookie-Editor / EditThisCookie JSON array
 * - Standard HTTP Cookie header (`key1=val1; key2=val2`)
 * - Multiline `KEY=VALUE` pairs
 * - Raw Bearer/Userbot token (single or comma/newline-separated) or Session String
 */
export function parseCredentialInput(
  rawInput: string,
  credType: CredentialType
): ParsedCookieResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error('Credential payload cannot be empty.');
  }

  // Raw token or session string mode (supports single or comma/newline list)
  if (credType === 'token' || credType === 'session_string') {
    if (credType === 'token') {
      const tokens = parseTokenList(trimmed);
      if (tokens.length === 0) {
        throw new Error('Token payload cannot be empty.');
      }
      if (tokens.length === 1) {
        return {
          normalizedHeader: tokens[0],
          pairs: [{ name: 'token', value: tokens[0] }],
          cookieCount: 1,
          keys: ['token'],
          domainHint: 'api-token',
          expiresHint: null,
          maskedPreview: maskSecret(tokens[0]),
          formatDetected: 'raw_token',
          warning: null,
        };
      }
      const preview =
        tokens.slice(0, 3).map((t) => maskSecret(t)).join(', ') +
        (tokens.length > 3 ? ` (+${tokens.length - 3} more)` : '');
      return {
        normalizedHeader: tokens.join(','),
        pairs: tokens.map((t, i) => ({ name: `token_${i + 1}`, value: t })),
        cookieCount: tokens.length,
        keys: tokens.map((_, i) => `token_${i + 1}`),
        domainHint: 'multi-token',
        expiresHint: null,
        maskedPreview: preview,
        formatDetected: 'raw_token',
        warning: null,
      };
    }

    const cleaned = trimmed
      .replace(/^authorization\s*:\s*/i, '')
      .replace(/^Bearer\s+/i, '')
      .replace(/^["']+|["']+$/g, '')
      .trim();
    return {
      normalizedHeader: cleaned,
      pairs: [{ name: credType, value: cleaned }],
      cookieCount: 1,
      keys: [credType],
      domainHint: 'session-string',
      expiresHint: null,
      maskedPreview: maskSecret(cleaned),
      formatDetected: 'raw_token',
      warning: null,
    };
  }

  // JSON array or JSON key-value map
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      const pairs: Array<{ name: string; value: string; domain?: string; expires?: string }> = [];

      if (Array.isArray(parsed)) {
        for (const item of parsed as JsonCookieEntry[]) {
          if (item && typeof item.name === 'string' && item.value !== undefined) {
            const name = item.name.trim();
            const value = String(item.value).trim();
            if (!name) continue;
            const domain = typeof item.domain === 'string' ? item.domain.trim() : undefined;
            let expires: string | undefined;
            if (typeof item.expirationDate === 'number' && Number.isFinite(item.expirationDate)) {
              expires = new Date(item.expirationDate * 1000).toISOString();
            } else if (typeof item.expires === 'string' && item.expires.trim()) {
              expires = item.expires.trim();
            }
            pairs.push({ name, value, domain, expires });
          }
        }
      } else if (parsed && typeof parsed === 'object') {
        if (credType === 'header_json') {
          const entries = Object.entries(parsed as Record<string, unknown>);
          for (const [k, v] of entries) {
            if (k.trim() && v !== undefined && v !== null) {
              pairs.push({ name: k.trim(), value: String(v).trim() });
            }
          }
        } else {
          for (const [k, v] of Object.entries(parsed as Record<string, unknown>)) {
            if (k.trim() && v !== undefined && v !== null) {
              pairs.push({ name: k.trim(), value: String(v).trim() });
            }
          }
        }
      }

      if (pairs.length > 0) {
        const normalizedHeader =
          credType === 'header_json'
            ? JSON.stringify(Object.fromEntries(pairs.map((p) => [p.name, p.value])))
            : pairs.map((p) => `${p.name}=${p.value}`).join('; ');
        const keys = pairs.map((p) => p.name);
        const domainHint = pairs.find((p) => p.domain)?.domain ?? null;
        const expiresHint = pairs.find((p) => p.expires)?.expires ?? null;
        const previewKeys = keys.slice(0, 3).map((k, idx) => `${k}=${maskSecret(pairs[idx].value)}`);
        const suffix = keys.length > 3 ? ` (+${keys.length - 3} more)` : '';

        return {
          normalizedHeader,
          pairs,
          cookieCount: pairs.length,
          keys,
          domainHint,
          expiresHint,
          maskedPreview: `${previewKeys.join('; ')}${suffix}`,
          formatDetected: 'json_array',
          warning: detectDiscordNonAuthCookies(keys, domainHint),
        };
      }
    } catch {
      // Fall through to header/line parser if not valid JSON
    }
  }

  // Strip optional "Cookie:" prefix
  const withoutPrefix = trimmed.replace(/^cookie\s*:\s*/i, '');

  // Support either semicolon-separated header or newline-separated pairs
  const isMultiline = withoutPrefix.includes('\n') && !withoutPrefix.includes('; ');
  const chunks = (isMultiline ? withoutPrefix.split(/\r?\n/) : withoutPrefix.split(';'))
    .map((c) => c.trim())
    .filter(Boolean);

  const pairs: Array<{ name: string; value: string }> = [];
  for (const chunk of chunks) {
    // Ignore Netscape comment lines
    if (chunk.startsWith('#')) continue;
    const eqIdx = chunk.indexOf('=');
    if (eqIdx > 0) {
      const name = chunk.slice(0, eqIdx).trim();
      const value = chunk.slice(eqIdx + 1).trim();
      if (name && value !== undefined) {
        pairs.push({ name, value });
      }
    }
  }

  if (pairs.length === 0) {
    // Accept single opaque cookie/session value if user pasted raw value
    return {
      normalizedHeader: trimmed,
      pairs: [{ name: 'session', value: trimmed }],
      cookieCount: 1,
      keys: ['session'],
      domainHint: null,
      expiresHint: null,
      maskedPreview: maskSecret(trimmed),
      formatDetected: 'raw_token',
    };
  }

  const normalizedHeader = pairs.map((p) => `${p.name}=${p.value}`).join('; ');
  const keys = pairs.map((p) => p.name);
  const previewKeys = keys.slice(0, 3).map((k, idx) => `${k}=${maskSecret(pairs[idx].value)}`);
  const suffix = keys.length > 3 ? ` (+${keys.length - 3} more)` : '';

  return {
    normalizedHeader,
    pairs,
    cookieCount: pairs.length,
    keys,
    domainHint: null,
    expiresHint: null,
    maskedPreview: `${previewKeys.join('; ')}${suffix}`,
    formatDetected: isMultiline ? 'multiline_kv' : 'cookie_header',
    warning: detectDiscordNonAuthCookies(keys, null),
  };
}
