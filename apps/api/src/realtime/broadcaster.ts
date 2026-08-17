import type { Server as HttpServer } from "node:http";
import { WebSocketServer } from "ws";
import type { RealtimeEnvelope, RealtimeEventName } from "@mdebator/shared";

export class RealtimeBroadcaster {
  private readonly wss: WebSocketServer;

  constructor(server: HttpServer) {
    this.wss = new WebSocketServer({ server });
    this.wss.on("connection", (socket) => {
      socket.send(JSON.stringify({ type: "connected", at: new Date().toISOString() }));
    });
  }

  publish<T>(type: RealtimeEventName, sessionId: string, payload: T): void {
    const envelope: RealtimeEnvelope<T> = {
      type,
      sessionId,
      at: new Date().toISOString(),
      payload
    };
    const serialized = JSON.stringify(envelope);
    this.wss.clients.forEach((client) => {
      if (client.readyState === client.OPEN) {
        client.send(serialized);
      }
    });
  }
}
