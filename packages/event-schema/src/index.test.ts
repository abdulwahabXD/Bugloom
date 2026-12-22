import { describe, expect, it } from "vitest";
import {
  IngestBatchRequestSchema,
  SCHEMA_VERSION,
  validateEventPayload,
} from "./index.js";

describe("@bugloom/event-schema", () => {
  it("validates a well-formed ingestion batch", () => {
    const batch = {
      schemaVersion: SCHEMA_VERSION,
      sessionId: "sess_123",
      environment: "production",
      events: [
        {
          schemaVersion: SCHEMA_VERSION,
          eventId: "evt_1",
          sessionId: "sess_123",
          sequence: 0,
          timestamp: Date.now(),
          type: "session.meta" as const,
          url: "https://example.com/checkout",
          payload: {
            userAgent: "Mozilla/5.0",
            viewport: { width: 1440, height: 900 },
            environment: "production",
            sdkVersion: "0.1.0",
          },
        },
      ],
    };

    const parsed = IngestBatchRequestSchema.safeParse(batch);
    expect(parsed.success).toBe(true);
    expect(validateEventPayload(batch.events[0]!).valid).toBe(true);
  });

  it("rejects negative sequence numbers and empty event arrays", () => {
    const invalid = IngestBatchRequestSchema.safeParse({
      schemaVersion: SCHEMA_VERSION,
      sessionId: "sess_123",
      events: [],
    });
    expect(invalid.success).toBe(false);

    const negativeSeq = IngestBatchRequestSchema.safeParse({
      schemaVersion: SCHEMA_VERSION,
      sessionId: "sess_123",
      events: [
        {
          schemaVersion: SCHEMA_VERSION,
          eventId: "evt_1",
          sessionId: "sess_123",
          sequence: -1,
          timestamp: Date.now(),
          type: "custom",
          url: "https://example.com",
          payload: { name: "test" },
        },
      ],
    });
    expect(negativeSeq.success).toBe(false);
  });
});
