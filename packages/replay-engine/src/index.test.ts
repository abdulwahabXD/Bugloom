import { describe, expect, it } from "vitest";
import { SCHEMA_VERSION, type BugloomEventEnvelope } from "@bugloom/event-schema";
import { buildReplayTimeline, findAdjacentErrorMarker } from "./index.js";

describe("@bugloom/replay-engine", () => {
  it("deduplicates by sequence, detects gaps, and indexes error markers", () => {
    const base = 1_700_000_000_000;
    const events: BugloomEventEnvelope[] = [
      {
        schemaVersion: SCHEMA_VERSION,
        eventId: "e2",
        sessionId: "sess_1",
        sequence: 2,
        timestamp: base + 2000,
        type: "error.exception",
        url: "https://example.com/cart",
        payload: { name: "TypeError", message: "null total", mechanism: "onerror" },
      },
      {
        schemaVersion: SCHEMA_VERSION,
        eventId: "e0",
        sessionId: "sess_1",
        sequence: 0,
        timestamp: base,
        type: "navigation",
        url: "https://example.com",
        payload: { from: "/", to: "/cart", trigger: "pushState" },
      },
      {
        schemaVersion: SCHEMA_VERSION,
        eventId: "e2_dup",
        sessionId: "sess_1",
        sequence: 2,
        timestamp: base + 2000,
        type: "error.exception",
        url: "https://example.com/cart",
        payload: { name: "TypeError", message: "null total", mechanism: "onerror" },
      },
    ];

    const timeline = buildReplayTimeline(events);
    expect(timeline.events.length).toBe(2);
    expect(timeline.sequenceGaps).toEqual([{ afterSequence: 0, missingCount: 1 }]);
    expect(timeline.markers.length).toBe(2);

    const nextErr = findAdjacentErrorMarker(timeline.markers, 0, "next");
    expect(nextErr?.kind).toBe("error");
    expect(nextErr?.offsetMs).toBe(2000);
  });
});
