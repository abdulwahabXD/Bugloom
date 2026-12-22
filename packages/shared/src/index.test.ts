import { describe, expect, it } from "vitest";
import {
  computeErrorFingerprint,
  formatDuration,
  generatePrefixedToken,
  normalizeErrorMessage,
} from "./index.js";

describe("@bugloom/shared", () => {
  it("groups errors with different numeric/UUID IDs into the same fingerprint", () => {
    const fp1 = computeErrorFingerprint({
      name: "TypeError",
      message: "Cannot read order 550e8400-e29b-41d4-a716-446655440000 for user 42",
      topFrame: "checkout.ts:128",
    });
    const fp2 = computeErrorFingerprint({
      name: "TypeError",
      message: "Cannot read order 123e4567-e89b-12d3-a456-426614174000 for user 991",
      topFrame: "checkout.ts:128",
    });
    expect(fp1).toBe(fp2);
    expect(normalizeErrorMessage("User 42 failed")).toBe("User <num> failed");
  });

  it("formats durations cleanly", () => {
    expect(formatDuration(240)).toBe("240ms");
    expect(formatDuration(4500)).toBe("4s");
    expect(formatDuration(125_000)).toBe("2m 05s");
  });

  it("generates prefixed tokens with expected length", () => {
    const key = generatePrefixedToken("bl_ingest", 16);
    expect(key.startsWith("bl_ingest_")).toBe(true);
    expect(key.length).toBe("bl_ingest_".length + 32);
  });
});
