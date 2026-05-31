import { EventEmitter } from "events";

const globalForEventBus = globalThis as unknown as { __taskflowEventBus?: EventEmitter };

if (!globalForEventBus.__taskflowEventBus) {
  globalForEventBus.__taskflowEventBus = new EventEmitter();
  globalForEventBus.__taskflowEventBus.setMaxListeners(200);
}

export const eventBus = globalForEventBus.__taskflowEventBus;

export function emitTaskflowEvent(type: string, payload: Record<string, unknown>) {
  eventBus.emit("taskflow-event", { type, ...payload });
}
