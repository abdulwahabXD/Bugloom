import type { BugloomEventEnvelope } from "@bugloom/event-schema";

export type TimelineMarkerKind = "error" | "network_error" | "console_error" | "click" | "navigation";

export interface TimelineMarker {
  id: string;
  sequence: number;
  timestamp: number;
  offsetMs: number;
  kind: TimelineMarkerKind;
  label: string;
  detail?: string;
}

export interface NormalizedReplayData {
  sessionId: string;
  startTime: number;
  endTime: number;
  durationMs: number;
  events: BugloomEventEnvelope[];
  rrwebEvents: Array<{ type: number; data: unknown; timestamp: number }>;
  markers: TimelineMarker[];
  sequenceGaps: Array<{ afterSequence: number; missingCount: number }>;
}

/**
 * Sorts events deterministically by (sequence, timestamp), extracts rrweb DOM
 * events, indexes timeline markers, and detects any sequence gaps honestly.
 */
export function buildReplayTimeline(rawEvents: BugloomEventEnvelope[]): NormalizedReplayData {
  if (rawEvents.length === 0) {
    return {
      sessionId: "",
      startTime: 0,
      endTime: 0,
      durationMs: 0,
      events: [],
      rrwebEvents: [],
      markers: [],
      sequenceGaps: [],
    };
  }

  const dedupedMap = new Map<number, BugloomEventEnvelope>();
  for (const evt of rawEvents) {
    if (!dedupedMap.has(evt.sequence)) {
      dedupedMap.set(evt.sequence, evt);
    }
  }

  const events = Array.from(dedupedMap.values()).sort(
    (a, b) => a.sequence - b.sequence || a.timestamp - b.timestamp
  );

  const startTime = events[0]!.timestamp;
  const endTime = events[events.length - 1]!.timestamp;
  const durationMs = Math.max(0, endTime - startTime);

  const rrwebEvents: Array<{ type: number; data: unknown; timestamp: number }> = [];
  const markers: TimelineMarker[] = [];
  const sequenceGaps: Array<{ afterSequence: number; missingCount: number }> = [];

  for (let i = 0; i < events.length; i++) {
    const evt = events[i]!;
    if (i > 0) {
      const prev = events[i - 1]!;
      const delta = evt.sequence - prev.sequence;
      if (delta > 1) {
        sequenceGaps.push({ afterSequence: prev.sequence, missingCount: delta - 1 });
      }
    }

    const offsetMs = Math.max(0, evt.timestamp - startTime);

    if (evt.type === "dom.snapshot" || evt.type === "dom.incremental") {
      const payload = evt.payload as { rrwebType?: number; data?: unknown };
      if (typeof payload?.rrwebType === "number") {
        rrwebEvents.push({
          type: payload.rrwebType,
          data: payload.data,
          timestamp: evt.timestamp,
        });
      }
    } else if (evt.type === "error.exception") {
      const payload = evt.payload as { name?: string; message?: string };
      markers.push({
        id: evt.eventId,
        sequence: evt.sequence,
        timestamp: evt.timestamp,
        offsetMs,
        kind: "error",
        label: payload.name ?? "Exception",
        detail: payload.message,
      });
    } else if (evt.type === "network.request") {
      const payload = evt.payload as { method?: string; url?: string; status?: number };
      if ((payload.status ?? 0) === 0 || (payload.status ?? 0) >= 400) {
        markers.push({
          id: evt.eventId,
          sequence: evt.sequence,
          timestamp: evt.timestamp,
          offsetMs,
          kind: "network_error",
          label: `${payload.method ?? "HTTP"} ${payload.status ?? 0}`,
          detail: payload.url,
        });
      }
    } else if (evt.type === "console") {
      const payload = evt.payload as { level?: string; message?: string };
      if (payload.level === "error") {
        markers.push({
          id: evt.eventId,
          sequence: evt.sequence,
          timestamp: evt.timestamp,
          offsetMs,
          kind: "console_error",
          label: "console.error",
          detail: payload.message,
        });
      }
    } else if (evt.type === "interaction.click") {
      const payload = evt.payload as { selector?: string; text?: string };
      markers.push({
        id: evt.eventId,
        sequence: evt.sequence,
        timestamp: evt.timestamp,
        offsetMs,
        kind: "click",
        label: payload.text || payload.selector || "Click",
      });
    } else if (evt.type === "navigation") {
      const payload = evt.payload as { to?: string };
      markers.push({
        id: evt.eventId,
        sequence: evt.sequence,
        timestamp: evt.timestamp,
        offsetMs,
        kind: "navigation",
        label: "Navigate",
        detail: payload.to,
      });
    }
  }

  return {
    sessionId: events[0]!.sessionId,
    startTime,
    endTime,
    durationMs,
    events,
    rrwebEvents,
    markers,
    sequenceGaps,
  };
}

/**
 * Finds the next or previous error/failure marker relative to the current offset.
 */
export function findAdjacentErrorMarker(
  markers: TimelineMarker[],
  currentOffsetMs: number,
  direction: "next" | "prev"
): TimelineMarker | null {
  const errorMarkers = markers.filter(
    (m) => m.kind === "error" || m.kind === "network_error" || m.kind === "console_error"
  );
  if (errorMarkers.length === 0) return null;

  if (direction === "next") {
    return errorMarkers.find((m) => m.offsetMs > currentOffsetMs + 10) ?? errorMarkers[0] ?? null;
  }
  const reversed = [...errorMarkers].reverse();
  return (
    reversed.find((m) => m.offsetMs < currentOffsetMs - 10) ??
    errorMarkers[errorMarkers.length - 1] ??
    null
  );
}
