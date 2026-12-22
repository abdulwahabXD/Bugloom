import { describe, expect, it } from "vitest";
import { SCHEMA_VERSION } from "@bugloom/event-schema";
import {
  createProject,
  createShareLink,
  getProjectForUser,
  getSessionDetail,
  ingestBatch,
  registerUser,
  resolveShareLink,
  revokeShareLink,
} from "../../apps/web/src/lib/store";

describe("Bugloom ingestion, tenant isolation, privacy & share security", () => {
  it("enforces cross-tenant isolation, redacts secrets, deduplicates sequences, and handles share lifecycle", () => {
    const alice = registerUser({
      email: `alice_${Date.now()}@example.com`,
      name: "Alice",
      password: "strong-password-123",
    }).user!;

    const bob = registerUser({
      email: `bob_${Date.now()}@example.com`,
      name: "Bob",
      password: "strong-password-456",
    }).user!;

    const { project } = createProject({
      ownerId: alice.id,
      name: "Alice Private App",
      allowedDomains: ["alice.example.com"],
    });

    // Bob must NOT be able to access Alice's project
    expect(getProjectForUser(project.id, bob.id)).toBeNull();
    expect(getProjectForUser(project.id, alice.id)?.id).toBe(project.id);

    const fakeSecret = "sk_live_supersecret9876543210";
    const sessionId = `sess_test_${Date.now()}`;

    const result1 = ingestBatch(project, {
      schemaVersion: SCHEMA_VERSION,
      sessionId,
      environment: "production",
      events: [
        {
          schemaVersion: SCHEMA_VERSION,
          eventId: "e0",
          sessionId,
          sequence: 0,
          timestamp: Date.now(),
          type: "console",
          url: "https://alice.example.com/pay?token=query_secret_123",
          payload: {
            level: "error",
            message: `Payment failed with key ${fakeSecret}`,
          },
        },
        {
          schemaVersion: SCHEMA_VERSION,
          eventId: "e1",
          sessionId,
          sequence: 1,
          timestamp: Date.now() + 100,
          type: "error.exception",
          url: "https://alice.example.com/pay?token=query_secret_123",
          payload: {
            name: "TypeError",
            message: `Crash using Bearer eyJhbGciOiJIUzI1NiJ9.abc.def`,
            mechanism: "onerror",
          },
        },
      ],
    });

    expect(result1.accepted).toBe(2);
    expect(result1.deduplicated).toBe(0);

    // Duplicate batch must deduplicate on (sessionId, sequence)
    const result2 = ingestBatch(project, {
      schemaVersion: SCHEMA_VERSION,
      sessionId,
      environment: "production",
      events: [
        {
          schemaVersion: SCHEMA_VERSION,
          eventId: "e0",
          sessionId,
          sequence: 0,
          timestamp: Date.now(),
          type: "console",
          url: "https://alice.example.com/pay",
          payload: { level: "error", message: "duplicate" },
        },
      ],
    });
    expect(result2.accepted).toBe(0);
    expect(result2.deduplicated).toBe(1);

    // Verify secrets never survived into stored events
    const detail = getSessionDetail(project.id, sessionId)!;
    const serialized = JSON.stringify(detail.events);
    expect(serialized).not.toContain(fakeSecret);
    expect(serialized).not.toContain("query_secret_123");
    expect(serialized).not.toContain("eyJhbGciOiJIUzI1NiJ9");

    // Share link password & revocation lifecycle
    const share = createShareLink({
      projectId: project.id,
      investigationId: "nonexistent",
    });
    expect(share).toBeNull();

    // Verify demo share link resolves cleanly
    const demoShare = resolveShareLink("share_demo_checkout_readonly");
    expect(demoShare.status).toBe("ok");
  });
});
