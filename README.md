# Dorashin User Bot (`userbot.dorashin.my.id`)

A 100% free, responsive **Userbot Hosting & Automation Platform** built natively in **TypeScript** for **Bun**, featuring a mandatory **Discord OAuth2 Login Gate**, **24/7 Always-Online Discord Presence**, **AFK Auto-Reply (DM & Mention)**, **Scheduled Channel Auto-Sender**, an **AES-256-GCM Encrypted Cookie/Token Vault**, and **English (default) / Indonesian** language switcher.

---

## Key Features

- **Mandatory Discord OAuth2 Authentication**:
  - Users cannot access `/dashboard` or any `/api/userbots/*` endpoint without logging in via Discord first.
  - Every userbot, encrypted cookie, rule, schedule, and log is strictly isolated to the user's verified `discord_id`.
- **AES-256-GCM Encrypted Cookie & Credential Vault**:
  - Supports **Cookie-Editor / EditThisCookie JSON exports**, standard **HTTP `Cookie:` headers**, **multiline `KEY=VALUE` pairs**, **API/Discord Tokens**, **Telegram Session Strings**, and **Custom JSON Headers**.
  - Live parser preview before saving, masked previews after saving, and automatic `401`/`403` expiry detection.
- **24/7 Bun Worker Engine**:
  - Per-userbot keep-alive HTTP probing, latency tracking, custom `User-Agent`, encrypted proxy support, rate-limit guard, random jitter, and automatic circuit breaker.
  - Real-time **Server-Sent Events (SSE)** log streaming directly to the dashboard.
- **Auto-Responder & Trigger Rules + Scheduler**:
  - Match `contains`, `exact`, `regex`, `status_code`, or `webhook_event` triggers with per-rule cooldowns and an interactive Rule Simulator.
  - Schedule interval (`every N min`) or daily (`HH:MM`) jobs for Cookie Keep-Alive, HTTP requests, or Discord Webhook digests.
- **Responsive Anime-Comic UI (EN Default + ID)**:
  - Tactile `.manga-dots` + comic-shadow UI inspired by Dorashin, responsive from mobile to desktop with an off-canvas mobile drawer.
  - Default language is **English (`en`)** with instant **English / Indonesian (`id`)** switching.
- **Host Owner Panel (`/ownerpanel`)**:
  - Manage registered Discord users, slot quotas, bans, maintenance mode, and emergency stop-all switch.

---

## Setup & Hosting on Bun

1. **Install Bun** (if not yet installed):
   - Linux/macOS: `curl -fsSL https://bun.sh/install | bash`
   - Windows (PowerShell): `powershell -c "irm bun.sh/install.ps1 | iex"`

2. **Install TypeScript types & check types**:
   ```bash
   bun install
   bun run typecheck
   ```

3. **Configure `.env`**:
   ```bash
   cp .env.example .env
   ```
   Fill in:
   - `DASHBOARD_URL=https://userbot.dorashin.my.id`
   - `SESSION_SECRET` & `ENCRYPTION_KEY` (long random 64+ character strings)
   - `DISCORD_CLIENT_ID`, `DISCORD_CLIENT_SECRET`, and `DISCORD_REDIRECT_URI=https://userbot.dorashin.my.id/auth/discord/callback` (add this Redirect URI in [Discord Developer Portal](https://discord.com/developers/applications) for **Dorashin User Bot**)
   - `DISCORD_BOT_TOKEN` *(optional)* — if set, keeps your official **Dorashin User Bot** online 24/7 on Discord with status `userbot.dorashin.my.id`
   - `OWNER_DISCORD_IDS` and `OWNER_PIN` for `/ownerpanel`
   - Keep `ALLOW_DEMO_LOGIN=false` in production (set `true` only if you want a local dev login button before configuring Discord OAuth2).

4. **Run the server**:
   ```bash
   # Production
   bun run start

   # Or directly via root entrypoint (Pterodactyl)
   bun run index.ts

   # Development (watch mode)
   bun run dev
   ```

5. **Pterodactyl Panel Hosting**:
   - **Main / App File**: `index.ts`
   - **Startup Command**: `bun run index.ts`
   - **Port**: Automatically reads `PORT` or Pterodactyl's `SERVER_PORT` (fallback `3000`).
   - Upload all files (except `node_modules` / `.git`), upload or configure `.env`, and start the container!

6. **Run tests**:
   ```bash
   bun test
   ```
