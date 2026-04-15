import { EventEmitter } from "events";

export type AppEvent = {
  type: "vital.created" | "activity.created" | "milestone.created" | "lab_report.created";
  patientId: string;
  at: string;
};

declare global {
  var appEventBus: EventEmitter | undefined;
}

const eventBus = global.appEventBus ?? new EventEmitter();
eventBus.setMaxListeners(100);

if (!global.appEventBus) {
  global.appEventBus = eventBus;
}

export function publishEvent(event: AppEvent) {
  eventBus.emit("event", event);
}

export function subscribeToEvents(listener: (event: AppEvent) => void) {
  eventBus.on("event", listener);
  return () => eventBus.off("event", listener);
}
