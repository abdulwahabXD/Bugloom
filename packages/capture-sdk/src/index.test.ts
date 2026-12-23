import { afterEach, describe, expect, it } from "vitest";
import { buildElementSelector, BugloomClient, parseStackTrace } from "./index.js";

const globals = globalThis as unknown as {
  window?: unknown;
  document?: unknown;
  XMLHttpRequest?: unknown;
};

const originalWindow = globals.window;
const originalDocument = globals.document;
const originalXHR = globals.XMLHttpRequest;

afterEach(() => {
  globals.window = originalWindow;
  globals.document = originalDocument;
  globals.XMLHttpRequest = originalXHR;
});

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

  it("builds stable selectors from id, test id and sibling position", () => {
    const makeEl = (overrides: Record<string, unknown>) =>
      ({
        tagName: "BUTTON",
        id: "",
        classList: [],
        getAttribute: () => null,
        parentElement: null,
        ...overrides,
      }) as unknown as Element;

    expect(buildElementSelector(makeEl({ id: "pay-now" }))).toBe("#pay-now");
    expect(
      buildElementSelector(makeEl({ getAttribute: () => "checkout-submit" }))
    ).toBe('button[data-testid="checkout-submit"]');
  });

  it("captures click events with selector, redacted text and coordinates", () => {
    const listeners: Record<string, (event: unknown) => void> = {};
    globals.window = { location: { href: "https://app.example.com/checkout?token=query_secret" } };
    globals.document = {
      addEventListener: (type: string, fn: (event: unknown) => void) => {
        listeners[type] = fn;
      },
      removeEventListener: () => {},
    };

    const client = new BugloomClient({ sdkKey: "bl_ingest_test_1234567890" });
    const internal = client as unknown as {
      installClickCapture: () => void;
      state: { buffer: Array<{ type: string; url: string; payload: Record<string, unknown> }> };
    };
    internal.installClickCapture();

    const button = {
      tagName: "BUTTON",
      id: "complete-order",
      classList: [],
      getAttribute: (name: string) =>
        name === "aria-label" ? "Pay with sk_live_supersecret9876543210" : null,
      textContent: "Complete order",
      closest: () => null,
      parentElement: null,
    };
    listeners.click?.({ target: button, clientX: 12.4, clientY: 88.6 });

    const event = internal.state.buffer.find((entry) => entry.type === "interaction.click");
    expect(event).toBeDefined();
    expect(event?.payload.selector).toBe("#complete-order");
    expect(event?.payload.tagName).toBe("button");
    expect(String(event?.payload.text)).not.toContain("sk_live_supersecret");
    expect(event?.url).not.toContain("query_secret");
    expect(event?.payload.x).toBe(12);
    expect(event?.payload.y).toBe(89);
  });

  it("captures XHR requests with redacted URL, status and resource type", () => {
    globals.window = { location: { href: "https://app.example.com/checkout" } };

    class FakeXHR {
      status = 0;
      listeners: Record<string, Array<() => void>> = {};
      openCalledWith: unknown[] = [];
      sendBody: unknown;

      open(...args: unknown[]) {
        this.openCalledWith = args;
      }

      send(body?: unknown) {
        this.sendBody = body;
        this.status = 503;
        for (const fn of this.listeners.loadend ?? []) fn();
      }

      addEventListener(type: string, fn: () => void) {
        (this.listeners[type] ??= []).push(fn);
      }
    }
    globals.XMLHttpRequest = FakeXHR;

    const client = new BugloomClient({ sdkKey: "bl_ingest_test_1234567890" });
    const internal = client as unknown as {
      installXhrCapture: () => void;
      state: { buffer: Array<{ type: string; payload: Record<string, unknown> }> };
    };
    internal.installXhrCapture();

    const xhr = new FakeXHR() as unknown as {
      open: (method: string, url: string) => void;
      send: (body?: string) => void;
    };
    xhr.open("post", "https://api.example.com/orders?token=abc123&page=2");
    xhr.send('{"qty":1}');

    const event = internal.state.buffer.find((entry) => entry.type === "network.request");
    expect(event).toBeDefined();
    expect(event?.payload.method).toBe("POST");
    expect(event?.payload.status).toBe(503);
    expect(event?.payload.resourceType).toBe("xhr");
    expect(event?.payload.failureReason).toBe("HTTP 503");
    expect(String(event?.payload.url)).not.toContain("abc123");
    expect(String(event?.payload.url)).toContain("page=2");
    expect(typeof event?.payload.durationMs).toBe("number");
  });
});
