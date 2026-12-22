import { describe, expect, it } from "vitest";
import {
  computeErrorFingerprint,
  generatePrefixedToken,
  normalizeErrorMessage,
} from "./index.js";

describe("@bugloom/shared fingerprint & token edge cases", () => {
  it("normalizes hexadecimal memory addresses and pointer values", () => {
    expect(normalizeErrorMessage("Segfault at 0x7fff5fbff8a0")).toBe(
      "Segfault at <hex>"
    );

    const fp1 = computeErrorFingerprint({
      name: "RangeError",
      message: "Invalid pointer 0xDEADBEEF in buffer",
      topFrame: "wasm.ts:44",
    });
    const fp2 = computeErrorFingerprint({
      name: "RangeError",
      message: "Invalid pointer 0x00ff12a9 in buffer",
      topFrame: "wasm.ts:44",
    });
    expect(fp1).toBe(fp2);
    expect(fp1).toMatch(/^err_[0-9a-f]{16}$/);
  });

  it("handles long stack frames deterministically and distinguishes different frames", () => {
    const longPrefix = "https://cdn.example.com/assets/bundles/".repeat(12);
    const frameA = `${longPrefix}checkout-a1b2c3.js:1024:18`;
    const frameB = `${longPrefix}checkout-a1b2c3.js:1025:18`;

    const fpA1 = computeErrorFingerprint({
      name: "TypeError",
      message: "Cannot read properties of undefined",
      topFrame: frameA,
    });
    const fpA2 = computeErrorFingerprint({
      name: "TypeError",
      message: "Cannot read properties of undefined",
      topFrame: frameA,
    });
    const fpB = computeErrorFingerprint({
      name: "TypeError",
      message: "Cannot read properties of undefined",
      topFrame: frameB,
    });

    expect(fpA1).toBe(fpA2);
    expect(fpA1).toMatch(/^err_[0-9a-f]{16}$/);
    expect(fpA1).not.toBe(fpB);
  });

  it("generates unique prefixed tokens across repeated calls", () => {
    const count = 50;
    const tokens = new Set<string>();
    for (let i = 0; i < count; i++) {
      const token = generatePrefixedToken("sess", 12);
      expect(token.startsWith("sess_")).toBe(true);
      expect(token.length).toBe("sess_".length + 24);
      tokens.add(token);
    }
    expect(tokens.size).toBe(count);
  });
});
