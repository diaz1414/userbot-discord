import path from 'node:path';
import { assertProductionSecurity, config } from './config.ts';
import { db } from './db/database.ts';
import { companionBot } from './engine/companionBot.ts';
import { userbotManager } from './engine/userbotManager.ts';
import { getAuthContext, jsonResponse } from './middleware/auth.ts';
import { handleApiAndAuth } from './routes/api.ts';

const MIME_TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8',
};

function withSecurityHeaders(res: Response): Response {
  const headers = new Headers(res.headers);
  headers.set('X-Content-Type-Options', 'nosniff');
  headers.set('X-Frame-Options', 'SAMEORIGIN');
  headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  return new Response(res.body, {
    status: res.status,
    statusText: res.statusText,
    headers,
  });
}

async function serveStaticFile(filePath: string): Promise<Response> {
  const file = Bun.file(filePath);
  if (!(await file.exists())) {
    return new Response('404 Not Found', { status: 404 });
  }
  const ext = path.extname(filePath).toLowerCase();
  const mime = MIME_TYPES[ext] || 'application/octet-stream';
  return new Response(file, {
    headers: {
      'Content-Type': mime,
      'Cache-Control': ext === '.html' ? 'no-cache' : 'public, max-age=86400',
    },
  });
}

export async function handleRequest(req: Request): Promise<Response> {
  const url = new URL(req.url);
  const pathname = url.pathname;

  // 1. API & Auth routes
  const apiRes = await handleApiAndAuth(req, url);
  if (apiRes) {
    return withSecurityHeaders(apiRes);
  }

  // 2. Mandatory Discord Login Gate for Dashboard routes
  if (pathname === '/dashboard' || pathname === '/dashboard.html') {
    const auth = getAuthContext(req);
    if (!auth) {
      return new Response(null, {
        status: 302,
        headers: {
          Location: '/login?next=/dashboard',
          'Cache-Control': 'no-store',
        },
      });
    }
    return withSecurityHeaders(
      await serveStaticFile(path.join(config.publicDir, 'dashboard.html'))
    );
  }

  // 3. Friendly HTML routes
  const pageMap: Record<string, string> = {
    '/': 'index.html',
    '/index.html': 'index.html',
    '/login': 'login.html',
    '/login.html': 'login.html',
    '/tutorial': 'tutorial.html',
    '/tutorial.html': 'tutorial.html',
    '/guide': 'tutorial.html',
    '/ownerpanel': 'ownerpanel.html',
    '/ownerpanel.html': 'ownerpanel.html',
    '/privacy': 'privacy.html',
    '/privacy.html': 'privacy.html',
    '/terms': 'terms.html',
    '/terms.html': 'terms.html',
  };

  if (pageMap[pathname]) {
    return withSecurityHeaders(
      await serveStaticFile(path.join(config.publicDir, pageMap[pathname]))
    );
  }

  // 4. Static assets under public/ (with path traversal guard)
  const safeRelative = path.normalize(pathname).replace(/^(\.\.(\/|\\|$))+/, '');
  const resolved = path.join(config.publicDir, safeRelative);
  if (resolved.startsWith(config.publicDir)) {
    const file = Bun.file(resolved);
    if (await file.exists()) {
      return withSecurityHeaders(await serveStaticFile(resolved));
    }
  }

  if (pathname.startsWith('/api/')) {
    return withSecurityHeaders(jsonResponse({ ok: false, error: 'NOT_FOUND' }, 404));
  }

  return withSecurityHeaders(new Response('404 Not Found', { status: 404 }));
}

export function startServer() {
  assertProductionSecurity();
  // Ensure DB initialized and start worker engine + optional Dorashin User Bot companion
  db.getPublicTelemetry();
  userbotManager.startEngine();
  companionBot.start();

  const server = Bun.serve({
    port: config.port,
    hostname: config.host,
    fetch: handleRequest,
    error(err) {
      console.error('[Bun Server Error]', err);
      return jsonResponse({ ok: false, error: 'INTERNAL_SERVER_ERROR' }, 500);
    },
  });

  console.log('====================================================');
  console.log(`  ${config.discord.botName} (TypeScript + Bun)`);
  console.log(`  Domain: ${config.dashboardUrl}`);
  console.log(`  Listening on http://${server.hostname}:${server.port}`);
  console.log(
    `  Discord OAuth2: ${config.discord.isConfigured ? 'CONFIGURED' : 'NOT CONFIGURED'}`
  );
  console.log(
    `  Companion Bot: ${config.discord.isBotConfigured ? 'ENABLED' : 'NOT SET (optional)'}`
  );
  console.log(`  Demo Login: ${config.allowDemoLogin ? 'ENABLED (dev)' : 'DISABLED'}`);
  console.log(`  Default Language: ${config.defaultLang.toUpperCase()}`);
  console.log('====================================================');

  const shutdown = () => {
    console.log('\n[Shutdown] Stopping all userbot workers...');
    companionBot.stop();
    userbotManager.stopEngine();
    server.stop(true);
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  return server;
}

if (import.meta.main) {
  startServer();
}
