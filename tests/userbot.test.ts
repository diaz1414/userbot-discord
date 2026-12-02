import { describe, expect, test } from 'bun:test';
import {
  decryptSecret,
  encryptSecret,
  maskProxyUrl,
  parseCredentialInput,
  parseTokenList,
  signValue,
  verifySignedValue,
} from '../src/services/crypto.ts';
import { db } from '../src/db/database.ts';
import { detectActiveRealDevices } from '../src/engine/discordGateway.ts';
import { handleRequest } from '../src/server.ts';

describe('Crypto & Cookie Vault', () => {
  test('AES-256-GCM encrypts and decrypts secrets accurately', () => {
    const raw = 'session_id=super_secret_cookie_value_12345; csrf=abcdef';
    const enc = encryptSecret(raw);
    expect(enc.ciphertext).not.toContain('super_secret_cookie_value_12345');
    const dec = decryptSecret(enc.ciphertext, enc.iv, enc.authTag);
    expect(dec).toBe(raw);
  });

  test('HMAC signed session cookies reject tampering', () => {
    const signed = signValue('sid_abc123');
    expect(verifySignedValue(signed)).toBe('sid_abc123');
    expect(verifySignedValue(signed + 'x')).toBeNull();
    expect(verifySignedValue('sid_abc123.invalidsig')).toBeNull();
  });

  test('Parses Cookie-Editor JSON array, HTTP header, and multiline formats', () => {
    const jsonCookies = JSON.stringify([
      { name: 'sessionid', value: 'xyz123456789', domain: '.example.com' },
      { name: 'csrftoken', value: 'token987654' },
    ]);
    const parsedJson = parseCredentialInput(jsonCookies, 'cookie');
    expect(parsedJson.formatDetected).toBe('json_array');
    expect(parsedJson.cookieCount).toBe(2);
    expect(parsedJson.domainHint).toBe('.example.com');
    expect(parsedJson.normalizedHeader).toBe('sessionid=xyz123456789; csrftoken=token987654');

    const parsedHeader = parseCredentialInput('Cookie: a=11111111111; b=22222222222', 'cookie');
    expect(parsedHeader.formatDetected).toBe('cookie_header');
    expect(parsedHeader.cookieCount).toBe(2);
    expect(parsedHeader.keys).toEqual(['a', 'b']);

    const parsedMulti = parseCredentialInput('TOKEN_A=alpha12345\nTOKEN_B=beta67890', 'cookie');
    expect(parsedMulti.formatDetected).toBe('multiline_kv');
    expect(parsedMulti.cookieCount).toBe(2);

    // Detects Discord non-auth device cookies (_cfuvid, __dcfduid, dbind, __sdcfduid)
    const discordCookies = JSON.stringify([
      { domain: '.discord.com', name: '_cfuvid', value: 'abc' },
      { domain: 'discord.com', name: '__dcfduid', value: 'def' },
      { domain: 'discord.com', name: 'dbind', value: 'ghi' },
      { domain: 'discord.com', name: '__sdcfduid', value: 'jkl' },
    ]);
    const parsedDiscordCookies = parseCredentialInput(discordCookies, 'cookie');
    expect(parsedDiscordCookies.cookieCount).toBe(4);
    expect(parsedDiscordCookies.warning).toBe('DISCORD_COOKIE_NOT_AUTH');

    // Strips Authorization / Bearer / quotes cleanly for Discord tokens
    const cleanedToken = parseCredentialInput('Authorization: "MTIzNDU2Nzg5.abcdef.xyz"', 'token');
    expect(cleanedToken.normalizedHeader).toBe('MTIzNDU2Nzg5.abcdef.xyz');

    // Supports DISCORD_USER_TOKEN=t1, t2, t3 multi-token list
    const multiTokens = parseTokenList('DISCORD_USER_TOKEN=tok111111, tok222222, "tok333333"');
    expect(multiTokens).toEqual(['tok111111', 'tok222222', 'tok333333']);
    const parsedMultiTok = parseCredentialInput('DISCORD_USER_TOKEN=tok111111, tok222222', 'token');
    expect(parsedMultiTok.cookieCount).toBe(2);
  });

  test('Masks proxy credentials safely', () => {
    const masked = maskProxyUrl('http://myuser:mypassword@10.20.30.40:8080');
    expect(masked).not.toContain('mypassword');
    expect(masked).toContain('10.20.30.40:8080');
  });
});

describe('Mandatory Discord Auth Gate & Tenant Isolation', () => {
  test('Unauthenticated /dashboard redirects to /login', async () => {
    const res = await handleRequest(new Request('http://localhost:3000/dashboard'));
    expect(res.status).toBe(302);
    expect(res.headers.get('location')).toBe('/login?next=/dashboard');
  });

  test('Unauthenticated /api/userbots and /api/owner/overview return 401 DISCORD_AUTH_REQUIRED', async () => {
    const res = await handleRequest(new Request('http://localhost:3000/api/userbots'));
    expect(res.status).toBe(401);
    const body = (await res.json()) as { ok: boolean; error: string };
    expect(body.ok).toBe(false);
    expect(body.error).toBe('DISCORD_AUTH_REQUIRED');

    const owRes = await handleRequest(new Request('http://localhost:3000/api/owner/overview'));
    expect(owRes.status).toBe(401);
  });

  test('Strict per-Discord-user tenant isolation in SQLite', () => {
    const userA = db.upsertDiscordUser({
      discordId: '100000000000000001',
      username: 'user_a',
      globalName: 'User A',
      avatarUrl: '/assets/avatar.jpg',
    });
    const userB = db.upsertDiscordUser({
      discordId: '100000000000000002',
      username: 'user_b',
      globalName: 'User B',
      avatarUrl: '/assets/avatar.jpg',
    });

    const botA = db.createUserbot({
      ownerDiscordId: userA.discord_id,
      name: 'User A Private Bot',
      platform: 'cookie_web',
    });

    db.saveCredential({
      userbotId: botA.id,
      ownerDiscordId: userA.discord_id,
      label: 'Secret Cookie',
      credType: 'cookie',
      rawPayload: 'auth_token=very_secret_cookie_value_999',
    });

    // User B cannot see or delete User A's bot or credentials
    expect(db.getUserbotPublic(botA.id, userB.discord_id)).toBeNull();
    expect(db.listCredentialsPublic(botA.id, userB.discord_id)).toEqual([]);
    expect(db.deleteUserbot(botA.id, userB.discord_id)).toBe(false);

    // Public DTO never exposes plaintext secret
    const credsA = db.listCredentialsPublic(botA.id, userA.discord_id);
    expect(credsA.length).toBe(1);
    expect(credsA[0].masked_preview).not.toContain('very_secret_cookie_value_999');

    // Update Presence, AFK, and Scheduled Discord Channel Message
    const updatedBot = db.updateUserbot(botA.id, userA.discord_id, {
      platform: 'discord_user',
      presenceStatus: 'dnd',
      presenceActivityType: 4,
      presenceActivityText: 'Always Online 24/7',
      afkEnabled: true,
      afkMessage: 'Hey {user}, currently sleeping!',
      afkCooldownSec: 180,
    });
    expect(updatedBot?.presence_status).toBe('dnd');
    expect(updatedBot?.afk_enabled).toBe(1);
    expect(updatedBot?.afk_cooldown_sec).toBe(180);

    const sched = db.createSchedule({
      userbotId: botA.id,
      ownerDiscordId: userA.discord_id,
      name: '2h Channel Reminder',
      scheduleType: 'interval',
      intervalMinutes: 120,
      actionType: 'discord_channel_message',
      targetUrl: '123456789012345678',
      payloadJson: JSON.stringify({ channelId: '123456789012345678', content: 'Bump!' }),
    });
    expect(sched.action_type).toBe('discord_channel_message');
    expect(sched.interval_minutes).toBe(120);

    // Smart Auto-Standby defaults ON (1) and can be toggled OFF
    expect(botA.auto_standby_on_real_device).toBe(1);
    const toggledOff = db.updateUserbot(botA.id, userA.discord_id, {
      autoStandbyOnRealDevice: false,
      standbyPauseSchedules: true,
    });
    expect(toggledOff?.auto_standby_on_real_device).toBe(0);
    expect(toggledOff?.standby_pause_schedules).toBe(1);

    // Detects active real sessions excluding bot's own session_id
    const realDevices = detectActiveRealDevices(
      [
        { session_id: 'bot_sess_1', status: 'online', client_info: { os: 'linux', client: 'web' } },
        { session_id: 'phone_sess', status: 'online', client_info: { os: 'android', client: 'mobile' } },
        { session_id: 'old_sess', status: 'offline', client_info: { os: 'windows', client: 'desktop' } },
      ],
      'bot_sess_1'
    );
    expect(realDevices).toEqual(['android/mobile']);

    // Legal Discord modes: Official Discord Bot & Webhook scheduled message
    const legalBot = db.createUserbot({
      ownerDiscordId: userA.discord_id,
      name: 'Official Legal Bot',
      platform: 'discord_bot',
    });
    expect(legalBot.platform).toBe('discord_bot');

    const webhookSched = db.createSchedule({
      userbotId: legalBot.id,
      ownerDiscordId: userA.discord_id,
      name: 'Legal Webhook Digest',
      scheduleType: 'interval',
      intervalMinutes: 60,
      actionType: 'discord_webhook_message',
      targetUrl: 'https://discord.com/api/webhooks/123/abc',
      payloadJson: JSON.stringify({ content: 'Official webhook update!', username: 'Dorashin' }),
    });
    expect(webhookSched.action_type).toBe('discord_webhook_message');
    expect(webhookSched.interval_minutes).toBe(60);

    // Clean up test userbots
    db.deleteUserbot(legalBot.id, userA.discord_id);
    db.deleteUserbot(botA.id, userA.discord_id);
  });
});
