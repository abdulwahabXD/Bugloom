import {
  SCHEMA_VERSION,
  type BugloomEventEnvelope,
  type BugloomEventType,
  type ConsoleLevel,
  type IngestBatchRequest,
  type StackFrame,
} from "@bugloom/event-schema";
import {
  DEFAULT_PRIVACY_SELECTORS,
  redactText,
  redactUrl,
} from "@bugloom/privacy";
import { generatePrefixedToken } from "@bugloom/shared";
import { record } from "rrweb";

export interface BugloomCaptureConfig {
  sdkKey: string;
  endpoint?: string;
  environment?: string;
  release?: string;
  flushIntervalMs?: number;
  maxBufferSize?: number;
  requireConsent?: boolean;
  maskAllInputs?: boolean;
  sampleRate?: number;
}

interface InternalState {
  sessionId: string;
  sequence: number;
  buffer: BugloomEventEnvelope[];
  droppedCount: number;
  consentGranted: boolean;
  started: boolean;
  flushing: boolean;
  retryAttempt: number;
  stopRrweb?: () => void;
  flushTimer?: ReturnType<typeof setInterval>;
  restoreFns: Array<() => void>;
}

const SDK_VERSION = "0.1.0";
const DEFAULT_FLUSH_MS = 5000;
const DEFAULT_MAX_BUFFER = 400;
const MAX_BEACON_BYTES = 60_000;

export function buildElementSelector(el: Element): string {
  const tag = el.tagName.toLowerCase();
  const rawId = el.id;
  if (rawId) return `#${rawId.replace(/[^a-zA-Z0-9_-]/g, "\\$&")}`;
  const testId = el.getAttribute("data-testid");
  if (testId) return `${tag}[data-testid="${testId.replace(/["\\]/g, "\\$&")}"]`;
  const classNames = Array.from(el.classList)
    .filter((name) => !name.startsWith("bugloom-"))
    .slice(0, 2);
  let selector = tag + classNames.map((name) => `.${name}`).join("");
  const parent = el.parentElement;
  if (parent) {
    const sameTag = Array.from(parent.children).filter((child) => child.tagName === el.tagName);
    if (sameTag.length > 1) selector += `:nth-of-type(${sameTag.indexOf(el) + 1})`;
  }
  return selector;
}

export function parseStackTrace(stack?: string): StackFrame[] {
  if (!stack) return [];
  const lines = stack.split("\n").slice(0, 12);
  const frames: StackFrame[] = [];
  for (const line of lines) {
    const match = line.match(/at\s+(?:(.+?)\s+\()?(.+?):(\d+):(\d+)\)?/);
    if (match) {
      frames.push({
        functionName: match[1]?.trim() || "<anonymous>",
        fileName: redactUrl(match[2] ?? ""),
        lineNumber: Number(match[3]),
        columnNumber: Number(match[4]),
      });
    }
  }
  return frames;
}

export class BugloomClient {
  private readonly config: Required<
    Pick<
      BugloomCaptureConfig,
      | "sdkKey"
      | "endpoint"
      | "environment"
      | "flushIntervalMs"
      | "maxBufferSize"
      | "requireConsent"
      | "maskAllInputs"
      | "sampleRate"
    >
  > &
    Pick<BugloomCaptureConfig, "release">;

  private state: InternalState;

  constructor(config: BugloomCaptureConfig) {
    this.config = {
      sdkKey: config.sdkKey,
      endpoint: config.endpoint ?? "/api/v1/ingest",
      environment: config.environment ?? "production",
      release: config.release,
      flushIntervalMs: Math.min(config.flushIntervalMs ?? DEFAULT_FLUSH_MS, 5000),
      maxBufferSize: config.maxBufferSize ?? DEFAULT_MAX_BUFFER,
      requireConsent: config.requireConsent ?? false,
      maskAllInputs: config.maskAllInputs ?? true,
      sampleRate: config.sampleRate ?? 1,
    };

    this.state = {
      sessionId: generatePrefixedToken("sess", 12),
      sequence: 0,
      buffer: [],
      droppedCount: 0,
      consentGranted: !this.config.requireConsent,
      started: false,
      flushing: false,
      retryAttempt: 0,
      restoreFns: [],
    };
  }

  get sessionId(): string {
    return this.state.sessionId;
  }

  get droppedEventsCount(): number {
    return this.state.droppedCount;
  }

  start(): void {
    if (this.state.started || typeof window === "undefined") return;
    if (Math.random() > this.config.sampleRate) return;

    this.state.started = true;
    if (!this.state.consentGranted) return;

    this.beginCapture();
  }

  grantConsent(): void {
    this.state.consentGranted = true;
    if (this.state.started && !this.state.stopRrweb) {
      this.beginCapture();
    }
  }

  revokeConsent(): void {
    this.state.consentGranted = false;
    this.stop();
    this.state.buffer = [];
  }

  track(
    name: string,
    attributes?: Record<string, string | number | boolean | null>
  ): void {
    if (!this.state.started || !this.state.consentGranted) return;
    this.enqueue("custom", { name, attributes });
  }

  captureException(err: unknown, mechanism: "onerror" | "unhandledrejection" | "manual" = "manual"): void {
    const error = err instanceof Error ? err : new Error(String(err));
    this.enqueue("error.exception", {
      name: error.name || "Error",
      message: redactText(error.message || "Unknown error"),
      stack: error.stack ? redactText(error.stack) : undefined,
      frames: parseStackTrace(error.stack),
      mechanism,
    });
  }

  async flush(useBeacon = false): Promise<void> {
    if (this.state.buffer.length === 0 || this.state.flushing) return;
    if (typeof fetch === "undefined") return;

    const batchEvents = this.state.buffer.splice(0, 100);
    const body: IngestBatchRequest = {
      schemaVersion: SCHEMA_VERSION,
      sessionId: this.state.sessionId,
      environment: this.config.environment,
      release: this.config.release,
      events: batchEvents,
    };

    const json = JSON.stringify(body);

    if (
      useBeacon &&
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function" &&
      json.length < MAX_BEACON_BYTES
    ) {
      const blob = new Blob([json], { type: "application/json" });
      const ok = navigator.sendBeacon(
        `${this.config.endpoint}?key=${encodeURIComponent(this.config.sdkKey)}`,
        blob
      );
      if (ok) return;
    }

    this.state.flushing = true;
    try {
      const res = await fetch(this.config.endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-Bugloom-Key": this.config.sdkKey,
        },
        body: json,
        keepalive: json.length < MAX_BEACON_BYTES,
      });

      if (!res.ok) {
        throw new Error(`Ingestion failed with status ${res.status}`);
      }
      this.state.retryAttempt = 0;
    } catch {
      this.state.retryAttempt = Math.min(this.state.retryAttempt + 1, 5);
      // Re-queue up to buffer capacity on transient failure
      const available = this.config.maxBufferSize - this.state.buffer.length;
      if (available > 0) {
        this.state.buffer.unshift(...batchEvents.slice(0, available));
      }
      const dropped = batchEvents.length - Math.max(0, available);
      if (dropped > 0) {
        this.state.droppedCount += dropped;
      }
    } finally {
      this.state.flushing = false;
    }
  }

  stop(): void {
    this.state.started = false;
    this.state.stopRrweb?.();
    this.state.stopRrweb = undefined;
    if (this.state.flushTimer) {
      clearInterval(this.state.flushTimer);
      this.state.flushTimer = undefined;
    }
    for (const restore of this.state.restoreFns) {
      restore();
    }
    this.state.restoreFns = [];
  }

  private beginCapture(): void {
    this.enqueue("session.meta", {
      userAgent: navigator.userAgent,
      viewport: {
        width: window.innerWidth,
        height: window.innerHeight,
      },
      devicePixelRatio: window.devicePixelRatio || 1,
      locale: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      environment: this.config.environment,
      release: this.config.release,
      sdkVersion: SDK_VERSION,
    });

    this.state.stopRrweb = record({
      emit: (event) => {
        const type: BugloomEventType = event.type === 2 ? "dom.snapshot" : "dom.incremental";
        this.enqueue(type, {
          rrwebType: event.type,
          data: event.data,
        });
      },
      maskAllInputs: this.config.maskAllInputs,
      blockClass: DEFAULT_PRIVACY_SELECTORS.blockClass,
      blockSelector: DEFAULT_PRIVACY_SELECTORS.blockSelector,
      maskTextClass: DEFAULT_PRIVACY_SELECTORS.maskTextClass,
      maskTextSelector: DEFAULT_PRIVACY_SELECTORS.maskTextSelector,
      ignoreClass: DEFAULT_PRIVACY_SELECTORS.ignoreClass,
      maskInputFn: (text, element) => {
        const el = element as HTMLElement | null;
        const inputType = el?.getAttribute("type")?.toLowerCase();
        if (inputType === "password" || inputType === "hidden") {
          return "*".repeat(Math.min(Math.max(text.length, 3), 12));
        }
        if (el?.hasAttribute(DEFAULT_PRIVACY_SELECTORS.unmaskAttr)) {
          return redactText(text);
        }
        return "*".repeat(Math.min(Math.max(text.length, 3), 12));
      },
    });

    this.installConsoleCapture();
    this.installErrorCapture();
    this.installNetworkCapture();
    this.installXhrCapture();
    this.installClickCapture();
    this.installNavigationCapture();

    this.state.flushTimer = setInterval(() => {
      void this.flush(false);
    }, this.config.flushIntervalMs);

    const onVisibility = () => {
      if (document.visibilityState === "hidden") {
        void this.flush(true);
      }
    };
    const onPageHide = () => {
      void this.flush(true);
    };

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", onPageHide);
    this.state.restoreFns.push(() => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", onPageHide);
    });
  }

  private enqueue(type: BugloomEventType, payload: unknown): void {
    if (this.state.buffer.length >= this.config.maxBufferSize) {
      this.state.buffer.shift();
      this.state.droppedCount += 1;
    }

    const envelope: BugloomEventEnvelope = {
      schemaVersion: SCHEMA_VERSION,
      eventId: generatePrefixedToken("evt", 8),
      sessionId: this.state.sessionId,
      sequence: this.state.sequence++,
      timestamp: Date.now(),
      type,
      url: typeof window !== "undefined" ? redactUrl(window.location.href) : "",
      payload,
    };

    this.state.buffer.push(envelope);
  }

  private installConsoleCapture(): void {
    const levels: ConsoleLevel[] = ["log", "info", "warn", "error", "debug"];
    for (const level of levels) {
      const original = console[level];
      console[level] = (...args: unknown[]) => {
        try {
          const message = args
            .map((arg) => {
              if (typeof arg === "string") return arg;
              if (arg instanceof Error) return `${arg.name}: ${arg.message}`;
              try {
                return JSON.stringify(arg);
              } catch {
                return String(arg);
              }
            })
            .join(" ");

          this.enqueue("console", {
            level,
            message: redactText(message).slice(0, 16_000),
          });
        } catch {
          // Never break host console
        }
        original.apply(console, args);
      };

      this.state.restoreFns.push(() => {
        console[level] = original;
      });
    }
  }

  private installErrorCapture(): void {
    const onError = (event: ErrorEvent) => {
      this.captureException(event.error ?? new Error(event.message), "onerror");
    };
    const onRejection = (event: PromiseRejectionEvent) => {
      this.captureException(event.reason, "unhandledrejection");
    };
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    this.state.restoreFns.push(() => {
      window.removeEventListener("error", onError);
      window.removeEventListener("unhandledrejection", onRejection);
    });
  }

  private installNetworkCapture(): void {
    const originalFetch = window.fetch.bind(window);
    window.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
      const rawUrl = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
      if (rawUrl.includes(this.config.endpoint)) {
        return originalFetch(input, init);
      }

      const method = (init?.method ?? (input instanceof Request ? input.method : "GET")).toUpperCase();
      const startedAt = performance.now();
      try {
        const response = await originalFetch(input, init);
        this.enqueue("network.request", {
          method,
          url: redactUrl(rawUrl),
          status: response.status,
          durationMs: Math.round(performance.now() - startedAt),
          resourceType: "fetch",
          failureReason: response.ok ? undefined : `HTTP ${response.status}`,
        });
        return response;
      } catch (err) {
        this.enqueue("network.request", {
          method,
          url: redactUrl(rawUrl),
          status: 0,
          durationMs: Math.round(performance.now() - startedAt),
          resourceType: "fetch",
          failureReason: redactText(err instanceof Error ? err.message : "Network error"),
        });
        throw err;
      }
    };

    this.state.restoreFns.push(() => {
      window.fetch = originalFetch;
    });
  }

  private installXhrCapture(): void {
    if (typeof XMLHttpRequest === "undefined") return;
    const proto = XMLHttpRequest.prototype;
    const originalOpen = proto.open as (
      this: XMLHttpRequest,
      method: string,
      url: string | URL,
      async?: boolean,
      username?: string | null,
      password?: string | null
    ) => void;
    const originalSend = proto.send;
    const meta = new WeakMap<XMLHttpRequest, { method: string; url: string; startedAt: number }>();
    const client = this;

    proto.open = function (
      this: XMLHttpRequest,
      method: string,
      url: string | URL,
      async: boolean = true,
      username?: string | null,
      password?: string | null
    ) {
      meta.set(this, { method: method.toUpperCase(), url: String(url), startedAt: 0 });
      return originalOpen.call(this, method, url, async, username, password);
    } as typeof proto.open;

    proto.send = function (this: XMLHttpRequest, body?: Document | XMLHttpRequestBodyInit | null) {
      const info = meta.get(this);
      if (info && !info.url.includes(client.config.endpoint)) {
        info.startedAt = performance.now();
        const onDone = () => {
          if (!info.startedAt) return;
          const durationMs = Math.round(performance.now() - info.startedAt);
          info.startedAt = 0;
          client.enqueue("network.request", {
            method: info.method,
            url: redactUrl(info.url),
            status: this.status,
            durationMs,
            resourceType: "xhr",
            failureReason:
              this.status === 0
                ? "Network error"
                : this.status >= 400
                  ? `HTTP ${this.status}`
                  : undefined,
          });
        };
        this.addEventListener("loadend", onDone, { once: true });
      }
      return originalSend.call(this, body);
    } as typeof proto.send;

    this.state.restoreFns.push(() => {
      proto.open = originalOpen;
      proto.send = originalSend;
    });
  }

  private installClickCapture(): void {
    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!target || typeof target.closest !== "function") return;
      const interactive =
        target.closest("button, a, input, select, textarea, [role='button'], [data-bugloom-click]") ??
        target;
      const tagName = interactive.tagName.toLowerCase();
      let text: string | undefined;
      if (!["input", "textarea", "select"].includes(tagName)) {
        const raw = (interactive.getAttribute("aria-label") || interactive.textContent || "")
          .replace(/\s+/g, " ")
          .trim();
        if (raw) text = redactText(raw).slice(0, 120);
      }
      this.enqueue("interaction.click", {
        selector: buildElementSelector(interactive),
        tagName,
        text,
        x: Math.round(event.clientX),
        y: Math.round(event.clientY),
      });
    };
    document.addEventListener("click", onClick, true);
    this.state.restoreFns.push(() => document.removeEventListener("click", onClick, true));
  }

  private installNavigationCapture(): void {
    let lastUrl = redactUrl(window.location.href);
    const emitNav = (trigger: "pushState" | "replaceState" | "popstate" | "hashchange") => {
      const nextUrl = redactUrl(window.location.href);
      if (nextUrl === lastUrl) return;
      this.enqueue("navigation", { from: lastUrl, to: nextUrl, trigger });
      lastUrl = nextUrl;
    };

    const origPush = history.pushState.bind(history);
    const origReplace = history.replaceState.bind(history);
    history.pushState = (...args) => {
      origPush(...args);
      emitNav("pushState");
    };
    history.replaceState = (...args) => {
      origReplace(...args);
      emitNav("replaceState");
    };

    const onPop = () => emitNav("popstate");
    const onHash = () => emitNav("hashchange");
    window.addEventListener("popstate", onPop);
    window.addEventListener("hashchange", onHash);

    this.state.restoreFns.push(() => {
      history.pushState = origPush;
      history.replaceState = origReplace;
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("hashchange", onHash);
    });
  }
}

export function initBugloom(config: BugloomCaptureConfig): BugloomClient {
  const client = new BugloomClient(config);
  client.start();
  return client;
}
