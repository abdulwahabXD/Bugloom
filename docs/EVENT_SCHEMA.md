# Bugloom Event Schema (`v1`)

All events emitted by `@bugloom/capture-sdk` and ingested by Bugloom conform to the versioned `@bugloom/event-schema` (`schemaVersion: 1`).

## 1. Event Envelope

```ts
export interface BugloomEventEnvelope<TType extends BugloomEventType = BugloomEventType, TPayload = unknown> {
  schemaVersion: 1;
  eventId: string;          // UUID v4 or deterministic client ID
  sessionId: string;        // Session UUID
  sequence: number;         // Monotonically increasing per-session integer (0, 1, 2, ...)
  timestamp: number;        // Epoch milliseconds (Date.now())
  type: TType;
  url: string;              // Redacted page URL (query secrets stripped)
  payload: TPayload;
}
```

## 2. Event Types

| `type` | Source | Purpose |
|---|---|---|
| `session.meta` | SDK | Viewport, user-agent, OS/browser summary, release, environment, SDK version |
| `dom.snapshot` | rrweb | Full serialized DOM tree (inputs masked by default) |
| `dom.incremental` | rrweb | DOM mutations, mouse/click/scroll/viewport incremental deltas |
| `navigation` | SDK | History pushState/replaceState, popstate, hashchange |
| `interaction.click` | SDK | High-level semantic click target (tag, redacted selector, text label) |
| `console` | SDK | `log`, `info`, `warn`, `error`, `debug` with redacted arguments & source location |
| `error.exception` | SDK | `window.onerror` & `unhandledrejection` with parsed stack frames |
| `network.request` | SDK | `fetch` / `XMLHttpRequest` method, redacted URL, status, duration, resourceType, failureReason |
| `custom` | SDK | Explicit developer-emitted breadcrumb (`bugloom.track(...)`) |

## 3. Ingestion Batch Payload

```ts
export interface IngestBatchRequest {
  schemaVersion: 1;
  sessionId: string;
  projectId?: string;       // Optional; derived server-side from SDK key
  environment: string;      // e.g. "production", "staging", "development"
  release?: string;
  events: BugloomEventEnvelope[];
}
```

## 4. Deduplication & Ordering

- Primary deduplication key: `(sessionId, sequence)`.
- Replay ordering: Sort by `(sequence ASC, timestamp ASC)` so clock skew on the client never scrambles causal order.
- Missing sequence gaps are surfaced explicitly in the replay timeline as a "Missing event gap" indicator—never silently fabricated.
