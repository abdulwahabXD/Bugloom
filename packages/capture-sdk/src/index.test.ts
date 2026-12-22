import { describe, expect, it } from "vitest";
import { BugloomClient, parseStackTrace } from "./index.js";

describe("@bugloom/capture-sdk", () => {
  it("parses stack traces and redacts sensitive URLs in frames", () => {
    const stack = [
      "TypeError: Cannot read properties of undefined",
      "    at checkoutSubmit (https://app.example.com/assets/app.js?token=secret123:42:17)",
      "    at HTMLButtonElement.onClick (https://app.example.com/assets/ui.js:10:5)",
    ].join("\n");

    const frames = parseStackTrace(stack);
    expect(frames.length).toBe(2);
    expect(frames[0]?.functionName).toBe("checkoutSubmit");
    expect(frames[0]?.fileName).not.toContain("secret123");
    expect(frames[0]?.lineNumber).toBe(42);
  });

  it("initializes with consent gating and generates a session ID", () => {
    const client = new BugloomClient({
      sdkKey: "bl_ingest_test_1234567890",
      requireConsent: true,
    });
    expect(client.sessionId.startsWith("sess_")).toBe(true);
    client.track("ignored_before_consent");
    expect(client.droppedEventsCount).toBe(0);
  });
});
