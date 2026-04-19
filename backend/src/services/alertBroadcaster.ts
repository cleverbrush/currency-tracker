import { EventEmitter } from "node:events";
import type { AlertTriggerMessage } from "shared";

export class AlertBroadcaster {
  private channels = new Map<string, EventEmitter>();

  register(userId: string): EventEmitter {
    let emitter = this.channels.get(userId);
    if (!emitter) {
      emitter = new EventEmitter();
      this.channels.set(userId, emitter);
    }
    return emitter;
  }

  unregister(userId: string): void {
    const emitter = this.channels.get(userId);
    if (emitter) {
      emitter.removeAllListeners();
      this.channels.delete(userId);
    }
  }

  broadcast(userId: string, message: AlertTriggerMessage): void {
    const emitter = this.channels.get(userId);
    if (emitter) {
      emitter.emit("alert", message);
    }
  }
}
