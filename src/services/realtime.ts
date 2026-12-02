import type { RealtimeEvent } from '../types/index.ts';

interface StreamSubscriber {
  id: string;
  controller: ReadableStreamDefaultController<Uint8Array>;
}

const encoder = new TextEncoder();

class RealtimeHub {
  private userStreams = new Map<string, Map<string, StreamSubscriber>>();
  private publicStreams = new Map<string, StreamSubscriber>();

  subscribeUser(discordId: string): {
    stream: ReadableStream<Uint8Array>;
    unsubscribe: () => void;
  } {
    const subId = crypto.randomUUID();
    let cleanup = () => {};

    const stream = new ReadableStream<Uint8Array>({
      start: (controller) => {
        if (!this.userStreams.has(discordId)) {
          this.userStreams.set(discordId, new Map());
        }
        this.userStreams.get(discordId)!.set(subId, { id: subId, controller });

        const hello: RealtimeEvent = {
          type: 'connected',
          payload: { discordId, message: 'Dorashin Userbot SSE stream connected' },
          timestamp: Date.now(),
        };
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(hello)}\n\n`));

        const heartbeat = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(`: keepalive ${Date.now()}\n\n`));
          } catch {
            cleanup();
          }
        }, 25_000);

        cleanup = () => {
          clearInterval(heartbeat);
          const group = this.userStreams.get(discordId);
          if (group) {
            group.delete(subId);
            if (group.size === 0) {
              this.userStreams.delete(discordId);
            }
          }
        };
      },
      cancel: () => {
        cleanup();
      },
    });

    return { stream, unsubscribe: cleanup };
  }

  emitToUser(discordId: string, event: Omit<RealtimeEvent, 'timestamp'>): void {
    const group = this.userStreams.get(discordId);
    if (!group || group.size === 0) return;

    const fullEvent: RealtimeEvent = {
      ...event,
      timestamp: Date.now(),
    };
    const chunk = encoder.encode(`data: ${JSON.stringify(fullEvent)}\n\n`);

    for (const [subId, sub] of group.entries()) {
      try {
        sub.controller.enqueue(chunk);
      } catch {
        group.delete(subId);
      }
    }
  }

  subscribePublic(): ReadableStream<Uint8Array> {
    const subId = crypto.randomUUID();
    let heartbeat: ReturnType<typeof setInterval> | null = null;

    return new ReadableStream<Uint8Array>({
      start: (controller) => {
        this.publicStreams.set(subId, { id: subId, controller });
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: 'connected', ts: Date.now() })}\n\n`)
        );
        heartbeat = setInterval(() => {
          try {
            controller.enqueue(encoder.encode(`: ping ${Date.now()}\n\n`));
          } catch {
            if (heartbeat) clearInterval(heartbeat);
            this.publicStreams.delete(subId);
          }
        }, 25_000);
      },
      cancel: () => {
        if (heartbeat) clearInterval(heartbeat);
        this.publicStreams.delete(subId);
      },
    });
  }

  emitPublic(type: string, payload: Record<string, unknown>): void {
    if (this.publicStreams.size === 0) return;
    const chunk = encoder.encode(
      `data: ${JSON.stringify({ type, payload, timestamp: Date.now() })}\n\n`
    );
    for (const [subId, sub] of this.publicStreams.entries()) {
      try {
        sub.controller.enqueue(chunk);
      } catch {
        this.publicStreams.delete(subId);
      }
    }
  }

  getConnectedUserStreamCount(): number {
    let total = 0;
    for (const group of this.userStreams.values()) {
      total += group.size;
    }
    return total;
  }
}

export const realtimeHub = new RealtimeHub();
