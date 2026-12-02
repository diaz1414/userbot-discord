import { config } from '../config.ts';

interface GatewayFrame {
  op: number;
  d: unknown;
  s?: number | null;
  t?: string | null;
}

/**
 * Lightweight Bun-native Discord Bot Gateway runner for the host's
 * "Dorashin User Bot" (keeps the official bot Online 24/7 when DISCORD_BOT_TOKEN is set).
 */
class CompanionDiscordBot {
  private ws: WebSocket | null = null;
  private heartbeatTimer: ReturnType<typeof setInterval> | null = null;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private seq: number | null = null;
  private stopped = false;
  public online = false;
  public botTag: string | null = null;

  public start(): void {
    if (!config.discord.isBotConfigured) {
      return;
    }
    this.stopped = false;
    this.connect();
  }

  public stop(): void {
    this.stopped = true;
    this.online = false;
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
    if (this.ws) {
      try {
        this.ws.close(1000, 'Shutdown');
      } catch {}
      this.ws = null;
    }
  }

  private connect(): void {
    if (this.stopped) return;
    const ws = new WebSocket('wss://gateway.discord.gg/?v=10&encoding=json');
    this.ws = ws;

    ws.addEventListener('message', (evt) => {
      try {
        const frame = JSON.parse(String(evt.data)) as GatewayFrame;
        if (typeof frame.s === 'number') this.seq = frame.s;

        if (frame.op === 10) {
          const hello = frame.d as { heartbeat_interval?: number };
          const ms = Math.max(10_000, hello?.heartbeat_interval ?? 41_250);
          if (this.heartbeatTimer) clearInterval(this.heartbeatTimer);
          this.heartbeatTimer = setInterval(() => {
            if (ws.readyState === WebSocket.OPEN) {
              ws.send(JSON.stringify({ op: 1, d: this.seq }));
            }
          }, ms);

          ws.send(
            JSON.stringify({
              op: 2,
              d: {
                token: `Bot ${config.discord.botToken}`,
                intents: 513,
                properties: { os: 'linux', browser: 'dorashin-bun', device: 'dorashin-bun' },
                presence: {
                  since: null,
                  activities: [
                    {
                      name: `${config.discord.botName} • ${config.discord.botStatusText}`,
                      type: 3,
                    },
                  ],
                  status: 'online',
                  afk: false,
                },
              },
            })
          );
          return;
        }

        if (frame.op === 0 && frame.t === 'READY') {
          const ready = frame.d as { user?: { username?: string; discriminator?: string } };
          this.online = true;
          this.botTag = ready.user?.username || config.discord.botName;
          console.log(`[Companion Bot] ${config.discord.botName} is ONLINE as @${this.botTag}`);
        }
      } catch {}
    });

    ws.addEventListener('close', (evt) => {
      this.online = false;
      if (this.heartbeatTimer) {
        clearInterval(this.heartbeatTimer);
        this.heartbeatTimer = null;
      }
      if (this.stopped || evt.code === 4004) {
        if (evt.code === 4004) {
          console.error('[Companion Bot] Invalid DISCORD_BOT_TOKEN (4004).');
        }
        return;
      }
      this.reconnectTimer = setTimeout(() => this.connect(), 8_000);
    });
  }
}

export const companionBot = new CompanionDiscordBot();
