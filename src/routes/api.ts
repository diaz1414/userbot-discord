import { config } from '../config.ts';
import { db } from '../db/database.ts';
import { companionBot } from '../engine/companionBot.ts';
import { discordGateway } from '../engine/discordGateway.ts';
import { userbotManager } from '../engine/userbotManager.ts';
import {
  buildClearSessionCookieHeader,
  buildSessionSetCookieHeader,
  getAuthContext,
  jsonResponse,
  requireDiscordAuth,
} from '../middleware/auth.ts';
import { parseCredentialInput } from '../services/crypto.ts';
import { buildDiscordAuthorizeUrl, exchangeDiscordCode } from '../services/discordAuth.ts';
import { realtimeHub } from '../services/realtime.ts';
import type {
  CredentialType,
  DiscordActivityType,
  DiscordPresenceStatus,
  LanguageCode,
  RuleActionType,
  RuleTriggerType,
  ScheduleActionType,
  ScheduleType,
  UserbotPlatform,
} from '../types/index.ts';

async function readJsonBody<T = Record<string, unknown>>(req: Request): Promise<T | null> {
  try {
    const data = await req.json();
    if (data && typeof data === 'object') return data as T;
    return null;
  } catch {
    return null;
  }
}

function redirect(location: string, headers: Record<string, string> = {}): Response {
  return new Response(null, {
    status: 302,
    headers: {
      Location: location,
      'Cache-Control': 'no-store',
      ...headers,
    },
  });
}

function isValidPlatform(val: unknown): val is UserbotPlatform {
  return (
    val === 'discord_bot' ||
    val === 'discord_user' ||
    val === 'cookie_web' ||
    val === 'telegram_user' ||
    val === 'custom_webhook'
  );
}

function isValidPresenceStatus(val: unknown): val is DiscordPresenceStatus {
  return val === 'online' || val === 'idle' || val === 'dnd' || val === 'invisible';
}

function isValidActivityType(val: unknown): val is DiscordActivityType {
  return val === 0 || val === 1 || val === 2 || val === 3 || val === 4;
}

function isValidCredType(val: unknown): val is CredentialType {
  return (
    val === 'cookie' ||
    val === 'token' ||
    val === 'session_string' ||
    val === 'header_json'
  );
}

export async function handleApiAndAuth(req: Request, url: URL): Promise<Response | null> {
  const pathname = url.pathname;
  const method = req.method.toUpperCase();

  /* ==================== DISCORD DOMAIN VERIFICATION ==================== */
  if (method === 'GET' && pathname === '/.well-known/discord') {
    if (!config.discord.domainVerification) {
      return new Response('Not configured', { status: 404 });
    }
    return new Response(config.discord.domainVerification, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });
  }

  /* ==================== PUBLIC CONFIG & STATUS ==================== */
  if (method === 'GET' && pathname === '/api/public/status') {
    const telemetry = db.getPublicTelemetry();
    return jsonResponse({
      ok: true,
      status: telemetry.maintenanceMode ? 'Maintenance' : 'Operational',
      domain: config.dashboardUrl,
      companionBotName: config.discord.botName,
      companionBotOnline: companionBot.online,
      discordOAuthConfigured: config.discord.isConfigured,
      allowDemoLogin: config.allowDemoLogin,
      defaultLang: config.defaultLang,
      activeWorkers: userbotManager.getActiveWorkerCount(),
      sseSubscribers: realtimeHub.getConnectedUserStreamCount(),
      ...telemetry,
    });
  }

  if (method === 'GET' && pathname === '/api/public/events') {
    return new Response(realtimeHub.subscribePublic(), {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  }

  /* ==================== MANDATORY DISCORD AUTHENTICATION ==================== */
  if (method === 'GET' && pathname === '/auth/discord') {
    const remember = url.searchParams.get('remember') === '1' || url.searchParams.get('remember') === 'true';
    const nextPath = url.searchParams.get('next') || '/dashboard';
    const safeNext = nextPath.startsWith('/') && !nextPath.startsWith('//') ? nextPath : '/dashboard';

    if (!config.discord.isConfigured) {
      return redirect(
        `/login?error=oauth_not_configured${config.allowDemoLogin ? '&demo=1' : ''}`
      );
    }

    const state = db.createOAuthState(remember, safeNext);
    return redirect(buildDiscordAuthorizeUrl(state));
  }

  if (method === 'GET' && (pathname === '/auth/discord/callback' || pathname === '/oauth/callback')) {
    const errorParam = url.searchParams.get('error');
    if (errorParam) {
      return redirect(`/login?error=${encodeURIComponent(errorParam)}`);
    }

    const code = url.searchParams.get('code');
    const state = url.searchParams.get('state');
    if (!code || !state) {
      return redirect('/login?error=missing_oauth_params');
    }

    const stateData = db.consumeOAuthState(state);
    if (!stateData) {
      return redirect('/login?error=invalid_oauth_state');
    }

    try {
      const { user, guilds } = await exchangeDiscordCode(code);
      const existingUser = db.getUserById(user.discordId);
      if (
        !existingUser &&
        !config.owner.discordIds.has(user.discordId) &&
        db.getSetting('registration_open', 'true') !== 'true'
      ) {
        return redirect('/login?error=registration_closed');
      }
      const dbUser = db.upsertDiscordUser(user);

      if (dbUser.is_banned === 1) {
        return redirect('/login?error=account_banned');
      }

      const session = db.createSession({
        discordId: dbUser.discord_id,
        rememberMe: stateData.rememberMe,
        isDemo: false,
        isOwnerAuthed: dbUser.role === 'owner',
        guilds,
        userAgent: req.headers.get('user-agent'),
        ipAddress: req.headers.get('x-forwarded-for') || null,
      });

      return redirect(stateData.returnTo || '/dashboard', {
        'Set-Cookie': buildSessionSetCookieHeader(session.sid, stateData.rememberMe),
      });
    } catch (err) {
      console.error('[Discord OAuth2] Callback error:', err);
      return redirect('/login?error=discord_auth_failed');
    }
  }

  if ((method === 'GET' || method === 'POST') && pathname === '/auth/demo-discord') {
    if (!config.allowDemoLogin) {
      return jsonResponse(
        {
          ok: false,
          error: 'DEMO_DISABLED',
          message: 'Demo login is disabled. Configure Discord OAuth2 or set ALLOW_DEMO_LOGIN=true for local development.',
        },
        403
      );
    }

    const remember = url.searchParams.get('remember') === '1';
    const demoUser = db.upsertDiscordUser({
      discordId: '998877665544332211',
      username: 'dorashin_dev',
      globalName: 'Dorashin Demo User',
      avatarUrl: '/assets/avatar.jpg',
    });

    const session = db.createSession({
      discordId: demoUser.discord_id,
      rememberMe: remember,
      isDemo: true,
      isOwnerAuthed: demoUser.role === 'owner',
      guilds: [
        { id: '112233445566778899', name: 'Dorashin Userbot Lab', icon: null, owner: true, permissions: '8' },
      ],
      userAgent: req.headers.get('user-agent'),
      ipAddress: req.headers.get('x-forwarded-for') || null,
    });

    if (method === 'POST') {
      return jsonResponse(
        { ok: true, redirect: '/dashboard' },
        200,
        { 'Set-Cookie': buildSessionSetCookieHeader(session.sid, remember) }
      );
    }

    return redirect('/dashboard', {
      'Set-Cookie': buildSessionSetCookieHeader(session.sid, remember),
    });
  }

  if ((method === 'GET' || method === 'POST') && pathname === '/auth/logout') {
    const ctx = getAuthContext(req);
    if (ctx) {
      db.deleteSession(ctx.sid);
    }
    if (method === 'POST') {
      return jsonResponse(
        { ok: true, redirect: '/login' },
        200,
        { 'Set-Cookie': buildClearSessionCookieHeader() }
      );
    }
    return redirect('/login?logged_out=1', {
      'Set-Cookie': buildClearSessionCookieHeader(),
    });
  }

  if (method === 'GET' && pathname === '/api/auth/me') {
    const ctx = getAuthContext(req);
    if (!ctx) {
      return jsonResponse({
        ok: true,
        authenticated: false,
        discordOAuthConfigured: config.discord.isConfigured,
        allowDemoLogin: config.allowDemoLogin,
        user: null,
      });
    }

    const maxBots = db.getUserMaxBots(ctx.user.discord_id);
    return jsonResponse({
      ok: true,
      authenticated: true,
      isDemo: ctx.isDemo,
      isOwner: ctx.user.role === 'owner' || ctx.isOwnerAuthed,
      maxBots,
      guildsCount: ctx.guilds.length,
      user: {
        discordId: ctx.user.discord_id,
        username: ctx.user.username,
        globalName: ctx.user.global_name,
        avatarUrl: ctx.user.avatar_url,
        role: ctx.user.role,
        preferredLang: ctx.user.preferred_lang,
      },
    });
  }

  /* ==================== AUTHENTICATED USER ROUTES ==================== */
  if (method === 'POST' && pathname === '/api/me/language') {
    const auth = requireDiscordAuth(req);
    if (!auth.ok) return auth.response;

    const body = await readJsonBody<{ lang?: string }>(req);
    const lang: LanguageCode = body?.lang === 'id' ? 'id' : 'en';
    db.updateUserLanguage(auth.ctx.user.discord_id, lang);
    return jsonResponse({ ok: true, lang });
  }

  if (method === 'GET' && pathname === '/api/events') {
    const auth = requireDiscordAuth(req);
    if (!auth.ok) return auth.response;

    const { stream } = realtimeHub.subscribeUser(auth.ctx.user.discord_id);
    return new Response(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    });
  }

  if (method === 'POST' && pathname === '/api/vault/preview') {
    const auth = requireDiscordAuth(req);
    if (!auth.ok) return auth.response;

    const body = await readJsonBody<{ rawPayload?: string; credType?: string }>(req);
    if (!body?.rawPayload || typeof body.rawPayload !== 'string') {
      return jsonResponse({ ok: false, error: 'Missing rawPayload' }, 400);
    }

    const credType: CredentialType = isValidCredType(body.credType) ? body.credType : 'cookie';
    try {
      const parsed = parseCredentialInput(body.rawPayload, credType);
      return jsonResponse({
        ok: true,
        preview: {
          cookieCount: parsed.cookieCount,
          keys: parsed.keys,
          domainHint: parsed.domainHint,
          expiresHint: parsed.expiresHint,
          maskedPreview: parsed.maskedPreview,
          formatDetected: parsed.formatDetected,
          warning: parsed.warning ?? null,
        },
      });
    } catch (err) {
      return jsonResponse(
        { ok: false, error: err instanceof Error ? err.message : 'Invalid credential format' },
        400
      );
    }
  }

  /* ==================== USERBOT CRUD & LIFECYCLE ==================== */
  if (method === 'GET' && pathname === '/api/userbots') {
    const auth = requireDiscordAuth(req);
    if (!auth.ok) return auth.response;

    const bots = db.listUserbotsByOwner(auth.ctx.user.discord_id).map((b) => ({
      ...b,
      standby_active: discordGateway.isBotYielding(b.id),
      active_real_devices: discordGateway.getActiveRealDevices(b.id),
    }));
    const maxBots = db.getUserMaxBots(auth.ctx.user.discord_id);
    return jsonResponse({
      ok: true,
      maxBots,
      userbots: bots,
    });
  }

  if (method === 'POST' && pathname === '/api/userbots') {
    const auth = requireDiscordAuth(req);
    if (!auth.ok) return auth.response;

    if (db.getSetting('maintenance_mode', 'false') === 'true' && auth.ctx.user.role !== 'owner') {
      return jsonResponse(
        { ok: false, error: 'MAINTENANCE', message: 'System is currently in maintenance mode.' },
        503
      );
    }

    const ownerId = auth.ctx.user.discord_id;
    const maxBots = db.getUserMaxBots(ownerId);
    const currentCount = db.countUserbotsByOwner(ownerId);
    if (currentCount >= maxBots) {
      return jsonResponse(
        {
          ok: false,
          error: 'QUOTA_EXCEEDED',
          message: `You reached your userbot slot limit (${currentCount}/${maxBots}).`,
        },
        400
      );
    }

    const body = await readJsonBody<{
      name?: string;
      platform?: string;
      description?: string;
      targetUrl?: string;
      checkIntervalSec?: number;
      userAgent?: string;
      proxyUrl?: string;
      webhookUrl?: string;
      autoRestart?: boolean;
      autoStart?: boolean;
      rateLimitPerMin?: number;
      jitterMs?: number;
      presenceStatus?: string;
      presenceActivityType?: number;
      presenceActivityText?: string;
      autoStandbyOnRealDevice?: boolean;
      standbyPauseSchedules?: boolean;
      credential?: {
        label?: string;
        credType?: string;
        rawPayload?: string;
        domainHint?: string;
      };
    }>(req);

    if (!body?.name || typeof body.name !== 'string' || body.name.trim().length < 2) {
      return jsonResponse({ ok: false, error: 'Userbot name must be at least 2 characters.' }, 400);
    }

    const platform: UserbotPlatform = isValidPlatform(body.platform) ? body.platform : 'discord_user';
    const created = db.createUserbot({
      ownerDiscordId: ownerId,
      name: body.name,
      platform,
      description: body.description,
      targetUrl: body.targetUrl,
      checkIntervalSec: body.checkIntervalSec,
      userAgent: body.userAgent,
      proxyUrl: body.proxyUrl,
      webhookUrl: body.webhookUrl,
      autoRestart: body.autoRestart,
      rateLimitPerMin: body.rateLimitPerMin,
      jitterMs: body.jitterMs,
    });

    if (
      body.presenceStatus !== undefined ||
      body.presenceActivityText !== undefined ||
      body.presenceActivityType !== undefined ||
      body.autoStandbyOnRealDevice !== undefined ||
      body.standbyPauseSchedules !== undefined
    ) {
      db.updateUserbot(created.id, ownerId, {
        presenceStatus: isValidPresenceStatus(body.presenceStatus)
          ? body.presenceStatus
          : undefined,
        presenceActivityType: isValidActivityType(body.presenceActivityType)
          ? body.presenceActivityType
          : undefined,
        presenceActivityText:
          typeof body.presenceActivityText === 'string' ? body.presenceActivityText : undefined,
        autoStandbyOnRealDevice:
          typeof body.autoStandbyOnRealDevice === 'boolean'
            ? body.autoStandbyOnRealDevice
            : undefined,
        standbyPauseSchedules:
          typeof body.standbyPauseSchedules === 'boolean'
            ? body.standbyPauseSchedules
            : undefined,
      });
    }

    let hasCredential = false;
    if (body.credential?.rawPayload && body.credential.rawPayload.trim()) {
      const credType: CredentialType = isValidCredType(body.credential.credType)
        ? body.credential.credType
        : 'token';
      db.saveCredentialBatch({
        userbotId: created.id,
        ownerDiscordId: ownerId,
        label: body.credential.label || 'Primary Credential',
        credType,
        rawPayload: body.credential.rawPayload,
        domainHint: body.credential.domainHint,
      });
      hasCredential = true;
    }

    db.addLog({
      userbotId: created.id,
      ownerDiscordId: ownerId,
      level: 'success',
      category: 'worker',
      message: `Created userbot "${created.name}" (${created.platform}).`,
    });

    if (
      body.autoStart &&
      (hasCredential || (created.platform === 'custom_webhook' && Boolean(body.webhookUrl?.trim())))
    ) {
      userbotManager.startUserbot(created.id, ownerId);
    }

    return jsonResponse({ ok: true, userbot: db.getUserbotPublic(created.id, ownerId) }, 201);
  }

  // Match /api/userbots/:id and sub-routes
  const botMatch = pathname.match(/^\/api\/userbots\/([a-zA-Z0-9_-]+)(?:\/(.*))?$/);
  if (botMatch) {
    const auth = requireDiscordAuth(req);
    if (!auth.ok) return auth.response;

    const botId = botMatch[1];
    const subPath = botMatch[2] || '';
    const ownerId = auth.ctx.user.discord_id;
    const existingBot = db.getUserbotRaw(botId, ownerId);

    if (!existingBot) {
      return jsonResponse({ ok: false, error: 'USERBOT_NOT_FOUND' }, 404);
    }

    // GET /api/userbots/:id
    if (method === 'GET' && subPath === '') {
      const pub = db.getUserbotPublic(botId, ownerId);
      return jsonResponse({
        ok: true,
        userbot: pub
          ? {
              ...pub,
              standby_active: discordGateway.isBotYielding(botId),
              active_real_devices: discordGateway.getActiveRealDevices(botId),
            }
          : null,
        credentials: db.listCredentialsPublic(botId, ownerId),
        rules: db.listRules(botId, ownerId),
        schedules: db.listSchedules(botId, ownerId),
        logs: db.listLogs(botId, ownerId, 120),
      });
    }

    // PATCH /api/userbots/:id
    if (method === 'PATCH' && subPath === '') {
      const body = await readJsonBody<Record<string, unknown>>(req);
      if (!body) return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);

      const updated = db.updateUserbot(botId, ownerId, {
        name: typeof body.name === 'string' ? body.name : undefined,
        platform: isValidPlatform(body.platform) ? body.platform : undefined,
        description: typeof body.description === 'string' ? body.description : undefined,
        targetUrl: typeof body.targetUrl === 'string' ? body.targetUrl : undefined,
        checkIntervalSec:
          typeof body.checkIntervalSec === 'number' ? body.checkIntervalSec : undefined,
        userAgent: typeof body.userAgent === 'string' ? body.userAgent : undefined,
        customHeadersJson:
          typeof body.customHeadersJson === 'string' ? body.customHeadersJson : undefined,
        proxyUrl:
          body.proxyUrl === null || typeof body.proxyUrl === 'string'
            ? (body.proxyUrl as string | null)
            : undefined,
        webhookUrl:
          body.webhookUrl === null || typeof body.webhookUrl === 'string'
            ? (body.webhookUrl as string | null)
            : undefined,
        notifyOnExpire:
          typeof body.notifyOnExpire === 'boolean' ? body.notifyOnExpire : undefined,
        notifyOnTrigger:
          typeof body.notifyOnTrigger === 'boolean' ? body.notifyOnTrigger : undefined,
        autoRestart: typeof body.autoRestart === 'boolean' ? body.autoRestart : undefined,
        rateLimitPerMin:
          typeof body.rateLimitPerMin === 'number' ? body.rateLimitPerMin : undefined,
        jitterMs: typeof body.jitterMs === 'number' ? body.jitterMs : undefined,
        presenceStatus: isValidPresenceStatus(body.presenceStatus)
          ? body.presenceStatus
          : undefined,
        presenceActivityType: isValidActivityType(body.presenceActivityType)
          ? body.presenceActivityType
          : undefined,
        presenceActivityText:
          typeof body.presenceActivityText === 'string' ? body.presenceActivityText : undefined,
        afkEnabled: typeof body.afkEnabled === 'boolean' ? body.afkEnabled : undefined,
        afkMessage: typeof body.afkMessage === 'string' ? body.afkMessage : undefined,
        afkCooldownSec:
          typeof body.afkCooldownSec === 'number' ? body.afkCooldownSec : undefined,
        afkReplyDm: typeof body.afkReplyDm === 'boolean' ? body.afkReplyDm : undefined,
        afkReplyMention:
          typeof body.afkReplyMention === 'boolean' ? body.afkReplyMention : undefined,
        autoStandbyOnRealDevice:
          typeof body.autoStandbyOnRealDevice === 'boolean'
            ? body.autoStandbyOnRealDevice
            : undefined,
        standbyPauseSchedules:
          typeof body.standbyPauseSchedules === 'boolean'
            ? body.standbyPauseSchedules
            : undefined,
      });

      const refreshedRaw = db.getUserbotRaw(botId, ownerId);
      if (
        refreshedRaw &&
        refreshedRaw.status === 'running' &&
        (refreshedRaw.platform === 'discord_user' || refreshedRaw.platform === 'discord_bot')
      ) {
        discordGateway.reconcileStandby(refreshedRaw);
        discordGateway.updatePresence(refreshedRaw);
      }

      db.addLog({
        userbotId: botId,
        ownerDiscordId: ownerId,
        level: 'info',
        category: 'worker',
        message: 'Updated userbot worker configuration.',
      });

      return jsonResponse({
        ok: true,
        userbot: updated
          ? {
              ...updated,
              standby_active: discordGateway.isBotYielding(botId),
              active_real_devices: discordGateway.getActiveRealDevices(botId),
            }
          : null,
      });
    }

    // DELETE /api/userbots/:id
    if (method === 'DELETE' && subPath === '') {
      userbotManager.stopUserbot(botId, ownerId, 'Deleted by owner.');
      const deleted = db.deleteUserbot(botId, ownerId);
      return jsonResponse({ ok: deleted });
    }

    // Lifecycle actions
    if (method === 'POST' && subPath === 'start') {
      const res = userbotManager.startUserbot(botId, ownerId);
      return jsonResponse(res, res.ok ? 200 : 400);
    }

    if (method === 'POST' && subPath === 'stop') {
      const res = userbotManager.stopUserbot(botId, ownerId);
      return jsonResponse(res);
    }

    if (method === 'POST' && subPath === 'restart') {
      userbotManager.stopUserbot(botId, ownerId, 'Restarting userbot...');
      const res = userbotManager.startUserbot(botId, ownerId);
      return jsonResponse(res, res.ok ? 200 : 400);
    }

    if (method === 'POST' && subPath === 'verify') {
      const res = await userbotManager.verifyUserbotCookie(botId, ownerId);
      return jsonResponse({
        ok: true,
        result: res,
        userbot: db.getUserbotPublic(botId, ownerId),
        credentials: db.listCredentialsPublic(botId, ownerId),
      });
    }

    if (method === 'POST' && subPath === 'test-webhook') {
      const res = await userbotManager.testWebhook(botId, ownerId);
      return jsonResponse(res, res.ok ? 200 : 400);
    }

    /* ---------- CREDENTIALS VAULT ---------- */
    if (method === 'GET' && subPath === 'credentials') {
      return jsonResponse({
        ok: true,
        credentials: db.listCredentialsPublic(botId, ownerId),
      });
    }

    if (method === 'POST' && subPath === 'credentials') {
      const body = await readJsonBody<{
        label?: string;
        credType?: string;
        rawPayload?: string;
        domainHint?: string;
      }>(req);

      if (!body?.rawPayload || typeof body.rawPayload !== 'string' || !body.rawPayload.trim()) {
        return jsonResponse({ ok: false, error: 'Credential payload is required.' }, 400);
      }

      const credType: CredentialType = isValidCredType(body.credType) ? body.credType : 'cookie';
      const savedList = db.saveCredentialBatch({
        userbotId: botId,
        ownerDiscordId: ownerId,
        label: body.label || 'Primary Credential',
        credType,
        rawPayload: body.rawPayload,
        domainHint: body.domainHint,
      });
      const firstCred = savedList[0];

      db.addLog({
        userbotId: botId,
        ownerDiscordId: ownerId,
        level: 'success',
        category: 'cookie',
        message:
          savedList.length > 1
            ? `Stored ${savedList.length} encrypted tokens in Vault.`
            : `Stored encrypted ${firstCred.cred_type} "${firstCred.label}" (${firstCred.cookie_count} key(s)) in Vault.`,
      });

      return jsonResponse(
        {
          ok: true,
          credential: firstCred,
          addedCount: savedList.length,
          credentials: db.listCredentialsPublic(botId, ownerId),
        },
        201
      );
    }

    const credDelMatch = subPath.match(/^credentials\/([a-zA-Z0-9_-]+)$/);
    if (method === 'DELETE' && credDelMatch) {
      const ok = db.deleteCredential(credDelMatch[1], botId, ownerId);
      if (ok) {
        db.addLog({
          userbotId: botId,
          ownerDiscordId: ownerId,
          level: 'warn',
          category: 'cookie',
          message: `Revoked credential ${credDelMatch[1]} from Vault.`,
        });
      }
      return jsonResponse({ ok, credentials: db.listCredentialsPublic(botId, ownerId) });
    }

    /* ---------- AUTOMATION RULES ---------- */
    if (method === 'GET' && subPath === 'rules') {
      return jsonResponse({ ok: true, rules: db.listRules(botId, ownerId) });
    }

    if (method === 'POST' && subPath === 'rules') {
      const existing = db.listRules(botId, ownerId);
      if (existing.length >= config.limits.maxRulesPerBot) {
        return jsonResponse(
          { ok: false, error: `Maximum ${config.limits.maxRulesPerBot} rules per userbot.` },
          400
        );
      }
      const body = await readJsonBody<{
        name?: string;
        triggerType?: RuleTriggerType;
        pattern?: string;
        actionType?: RuleActionType;
        responseTemplate?: string;
        cooldownSec?: number;
        enabled?: boolean;
      }>(req);

      if (!body?.name?.trim() || !body?.pattern?.trim()) {
        return jsonResponse({ ok: false, error: 'Rule name and pattern are required.' }, 400);
      }

      const rule = db.createRule({
        userbotId: botId,
        ownerDiscordId: ownerId,
        name: body.name,
        triggerType: body.triggerType ?? 'contains',
        pattern: body.pattern,
        actionType: body.actionType ?? 'log_only',
        responseTemplate: body.responseTemplate,
        cooldownSec: body.cooldownSec,
        enabled: body.enabled,
      });

      return jsonResponse({ ok: true, rule, rules: db.listRules(botId, ownerId) }, 201);
    }

    if (method === 'POST' && subPath === 'rules/test') {
      const body = await readJsonBody<{ sampleInput?: string; httpStatus?: number }>(req);
      const matches = await userbotManager.evaluateRules(
        existingBot,
        body?.sampleInput ?? '',
        typeof body?.httpStatus === 'number' ? body.httpStatus : null,
        auth.ctx.user.username
      );
      return jsonResponse({
        ok: true,
        matchedCount: matches.length,
        matches: matches.map((m) => ({
          ruleId: m.rule.id,
          ruleName: m.rule.name,
          actionType: m.rule.action_type,
          rendered: m.response,
        })),
      });
    }

    const ruleSubMatch = subPath.match(/^rules\/([a-zA-Z0-9_-]+)$/);
    if (ruleSubMatch) {
      const ruleId = ruleSubMatch[1];
      if (method === 'PATCH') {
        const body = await readJsonBody<{ enabled?: boolean }>(req);
        const ok = db.toggleRule(ruleId, botId, ownerId, Boolean(body?.enabled));
        return jsonResponse({ ok, rules: db.listRules(botId, ownerId) });
      }
      if (method === 'DELETE') {
        const ok = db.deleteRule(ruleId, botId, ownerId);
        return jsonResponse({ ok, rules: db.listRules(botId, ownerId) });
      }
    }

    /* ---------- SCHEDULES ---------- */
    if (method === 'GET' && subPath === 'schedules') {
      return jsonResponse({ ok: true, schedules: db.listSchedules(botId, ownerId) });
    }

    if (method === 'POST' && subPath === 'schedules') {
      const existing = db.listSchedules(botId, ownerId);
      if (existing.length >= config.limits.maxSchedulesPerBot) {
        return jsonResponse(
          { ok: false, error: `Maximum ${config.limits.maxSchedulesPerBot} schedules per userbot.` },
          400
        );
      }
      const body = await readJsonBody<{
        name?: string;
        scheduleType?: ScheduleType;
        intervalMinutes?: number;
        dailyTimeHhmm?: string;
        actionType?: ScheduleActionType;
        targetUrl?: string;
        httpMethod?: string;
        payloadJson?: string;
        enabled?: boolean;
      }>(req);

      if (!body?.name?.trim()) {
        return jsonResponse({ ok: false, error: 'Schedule name is required.' }, 400);
      }

      const schedule = db.createSchedule({
        userbotId: botId,
        ownerDiscordId: ownerId,
        name: body.name,
        scheduleType: body.scheduleType ?? 'interval',
        intervalMinutes: body.intervalMinutes,
        dailyTimeHhmm: body.dailyTimeHhmm,
        actionType: body.actionType ?? 'cookie_keepalive',
        targetUrl: body.targetUrl,
        httpMethod: body.httpMethod,
        payloadJson: body.payloadJson,
        enabled: body.enabled,
      });

      return jsonResponse({ ok: true, schedule, schedules: db.listSchedules(botId, ownerId) }, 201);
    }

    const schedRunMatch = subPath.match(/^schedules\/([a-zA-Z0-9_-]+)\/run$/);
    if (method === 'POST' && schedRunMatch) {
      const sched = db
        .listSchedules(botId, ownerId)
        .find((s) => s.id === schedRunMatch[1]);
      if (!sched) return jsonResponse({ ok: false, error: 'Schedule not found' }, 404);
      const res = await userbotManager.executeScheduleNow(sched, existingBot);
      return jsonResponse({ ok: true, result: res, schedules: db.listSchedules(botId, ownerId) });
    }

    const schedSubMatch = subPath.match(/^schedules\/([a-zA-Z0-9_-]+)$/);
    if (schedSubMatch) {
      const schedId = schedSubMatch[1];
      if (method === 'PATCH') {
        const body = await readJsonBody<{ enabled?: boolean }>(req);
        const ok = db.toggleSchedule(schedId, botId, ownerId, Boolean(body?.enabled));
        return jsonResponse({ ok, schedules: db.listSchedules(botId, ownerId) });
      }
      if (method === 'DELETE') {
        const ok = db.deleteSchedule(schedId, botId, ownerId);
        return jsonResponse({ ok, schedules: db.listSchedules(botId, ownerId) });
      }
    }

    /* ---------- LOGS ---------- */
    if (method === 'GET' && subPath === 'logs') {
      const limit = Number.parseInt(url.searchParams.get('limit') || '120', 10) || 120;
      return jsonResponse({ ok: true, logs: db.listLogs(botId, ownerId, limit) });
    }

    if (method === 'DELETE' && subPath === 'logs') {
      db.clearLogs(botId, ownerId);
      return jsonResponse({ ok: true, logs: [] });
    }
  }

  /* ==================== OWNER / HOST ADMIN PANEL ==================== */
  if (method === 'POST' && pathname === '/api/owner/login') {
    const auth = requireDiscordAuth(req);
    if (!auth.ok) return auth.response;

    const body = await readJsonBody<{ pin?: string }>(req);
    const pinOk = Boolean(body?.pin && body.pin.trim() === config.owner.pin);
    const idOk = auth.ctx.user.role === 'owner';

    if (!pinOk && !idOk) {
      return jsonResponse({ ok: false, error: 'Invalid Owner PIN or unauthorized Discord ID.' }, 401);
    }

    db.setSessionOwnerAuthed(auth.ctx.sid, true);
    return jsonResponse({ ok: true });
  }

  if (pathname.startsWith('/api/owner/')) {
    const auth = requireDiscordAuth(req);
    if (!auth.ok) return auth.response;

    if (auth.ctx.user.role !== 'owner' && !auth.ctx.isOwnerAuthed) {
      return jsonResponse({ ok: false, error: 'OWNER_AUTH_REQUIRED' }, 403);
    }

    if (method === 'GET' && pathname === '/api/owner/overview') {
      const mem = process.memoryUsage();
      const users = db.listAllUsers();
      const userbots = db.listAllUserbotsForOwnerPanel();
      const recentErrors = db.listGlobalErrorAndWarnLogs(100);

      return jsonResponse({
        ok: true,
        telemetry: db.getPublicTelemetry(),
        activeWorkers: userbotManager.getActiveWorkerCount(),
        errorBotsCount: userbots.filter((b) => b.status === 'error' || b.consecutive_errors > 0).length,
        bannedUsersCount: users.filter((u) => u.is_banned === 1).length,
        companionBot: {
          configured: config.discord.isBotConfigured,
          name: config.discord.botName,
          online: companionBot.online,
          tag: companionBot.botTag,
        },
        processStats: {
          uptimeSec: Math.round(process.uptime()),
          rssMb: Math.round(mem.rss / 1024 / 1024),
          heapMb: Math.round(mem.heapUsed / 1024 / 1024),
          sseClients: realtimeHub.getConnectedUserStreamCount(),
        },
        settings: db.getAllSettings(),
        users,
        userbots,
        recentErrors,
      });
    }

    if (method === 'POST' && pathname === '/api/owner/settings') {
      const body = await readJsonBody<{
        maintenanceMode?: boolean;
        registrationOpen?: boolean;
        globalAnnouncement?: string;
        maxUserbotsGlobal?: number;
      }>(req);
      if (typeof body?.maintenanceMode === 'boolean') {
        db.setSetting('maintenance_mode', body.maintenanceMode ? 'true' : 'false');
      }
      if (typeof body?.registrationOpen === 'boolean') {
        db.setSetting('registration_open', body.registrationOpen ? 'true' : 'false');
      }
      if (typeof body?.globalAnnouncement === 'string') {
        db.setSetting('global_announcement', body.globalAnnouncement.trim());
      }
      if (typeof body?.maxUserbotsGlobal === 'number' && body.maxUserbotsGlobal >= 1) {
        db.setSetting('max_userbots_global', String(Math.min(50, body.maxUserbotsGlobal)));
      }
      realtimeHub.emitPublic('stats', db.getPublicTelemetry());
      return jsonResponse({ ok: true, settings: db.getAllSettings() });
    }

    if (method === 'POST' && pathname === '/api/owner/emergency-stop') {
      const stopped = userbotManager.stopAllGlobal();
      return jsonResponse({ ok: true, stoppedCount: stopped });
    }

    if (method === 'POST' && pathname === '/api/owner/boot-auto-restart') {
      const started = userbotManager.bootAutoRestartGlobal();
      return jsonResponse({ ok: true, startedCount: started });
    }

    if (method === 'POST' && pathname === '/api/owner/maintenance/cleanup') {
      const body = await readJsonBody<{ olderThanDays?: number }>(req);
      const purged = db.purgeLogsOlderThan(body?.olderThanDays ?? 7);
      db.optimizeDatabase();
      return jsonResponse({ ok: true, purgedLogs: purged });
    }

    /* ---------- OWNER PER-USERBOT CONTROLS ---------- */
    const ownerBotMatch = pathname.match(/^\/api\/owner\/userbots\/([a-zA-Z0-9_-]+)(?:\/(.*))?$/);
    if (ownerBotMatch) {
      const botId = ownerBotMatch[1];
      const sub = ownerBotMatch[2] || '';
      const targetBot = db.getUserbotByIdAdmin(botId);
      if (!targetBot) {
        return jsonResponse({ ok: false, error: 'USERBOT_NOT_FOUND' }, 404);
      }

      if (method === 'GET' && sub === 'logs') {
        return jsonResponse({
          ok: true,
          bot: db.getUserbotPublic(botId, targetBot.owner_discord_id),
          logs: db.listLogsAdmin(botId, 150),
        });
      }

      if (method === 'POST' && sub === 'start') {
        const res = userbotManager.startUserbot(botId, targetBot.owner_discord_id);
        return jsonResponse(res, res.ok ? 200 : 400);
      }

      if (method === 'POST' && sub === 'stop') {
        const res = userbotManager.stopUserbot(
          botId,
          targetBot.owner_discord_id,
          'Force stopped by Host Owner.'
        );
        return jsonResponse(res);
      }

      if (method === 'POST' && sub === 'restart') {
        userbotManager.stopUserbot(
          botId,
          targetBot.owner_discord_id,
          'Force restarted by Host Owner.'
        );
        const res = userbotManager.startUserbot(botId, targetBot.owner_discord_id);
        return jsonResponse(res, res.ok ? 200 : 400);
      }

      if (method === 'DELETE' && sub === '') {
        userbotManager.stopUserbot(
          botId,
          targetBot.owner_discord_id,
          'Deleted by Host Owner.'
        );
        const deleted = db.deleteUserbot(botId, targetBot.owner_discord_id);
        return jsonResponse({ ok: deleted });
      }
    }

    /* ---------- OWNER PER-USER CONTROLS ---------- */
    const banMatch = pathname.match(/^\/api\/owner\/users\/([0-9]+)\/ban$/);
    if (method === 'POST' && banMatch) {
      const targetId = banMatch[1];
      if (targetId === auth.ctx.user.discord_id) {
        return jsonResponse({ ok: false, error: 'Cannot ban your own active owner account.' }, 400);
      }
      const body = await readJsonBody<{ banned?: boolean }>(req);
      const banned = Boolean(body?.banned);
      db.setUserBan(targetId, banned);
      if (banned) {
        userbotManager.stopAllForOwner(targetId);
      }
      return jsonResponse({ ok: true });
    }

    const stopUserBotsMatch = pathname.match(/^\/api\/owner\/users\/([0-9]+)\/stop-bots$/);
    if (method === 'POST' && stopUserBotsMatch) {
      const stopped = userbotManager.stopAllForOwner(stopUserBotsMatch[1]);
      return jsonResponse({ ok: true, stoppedCount: stopped });
    }

    const quotaMatch = pathname.match(/^\/api\/owner\/users\/([0-9]+)\/quota$/);
    if (method === 'POST' && quotaMatch) {
      const targetId = quotaMatch[1];
      const body = await readJsonBody<{ maxBots?: number | null }>(req);
      const val =
        typeof body?.maxBots === 'number' && body.maxBots > 0
          ? Math.min(50, body.maxBots)
          : null;
      db.setUserMaxBotsOverride(targetId, val);
      return jsonResponse({ ok: true });
    }

    const roleMatch = pathname.match(/^\/api\/owner\/users\/([0-9]+)\/role$/);
    if (method === 'POST' && roleMatch) {
      const targetId = roleMatch[1];
      if (targetId === auth.ctx.user.discord_id) {
        return jsonResponse({ ok: false, error: 'Cannot demote yourself.' }, 400);
      }
      const body = await readJsonBody<{ role?: string }>(req);
      const nextRole = body?.role === 'owner' ? 'owner' : 'user';
      db.setUserRole(targetId, nextRole);
      return jsonResponse({ ok: true });
    }

    const delUserMatch = pathname.match(/^\/api\/owner\/users\/([0-9]+)$/);
    if (method === 'DELETE' && delUserMatch) {
      const targetId = delUserMatch[1];
      if (targetId === auth.ctx.user.discord_id) {
        return jsonResponse({ ok: false, error: 'Cannot delete your own owner account.' }, 400);
      }
      userbotManager.stopAllForOwner(targetId);
      const ok = db.deleteUserAccount(targetId);
      return jsonResponse({ ok });
    }
  }

  return null;
}
