/**
 * Root Entrypoint for Pterodactyl Panel & Bun Hosting
 * Startup command: bun run index.ts
 */
import { startServer } from './src/server.ts';

process.on('unhandledRejection', (reason) => {
  console.error('[Process] Unhandled Rejection:', reason);
});

process.on('uncaughtException', (err) => {
  console.error('[Process] Uncaught Exception:', err);
});

startServer();
