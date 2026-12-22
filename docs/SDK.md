# Bugloom SDK Guide

## Core Browser SDK (`@bugloom/capture-sdk`)

### Installation

```bash
npm install @bugloom/capture-sdk
```

### Quick Start

```ts
import { initBugloom } from "@bugloom/capture-sdk";

const client = initBugloom({
  sdkKey: "bl_ingest_your_key_here",
  endpoint: "/api/v1/ingest",
  environment: "production",
  release: "1.0.0",
});
```

### Configuration (`BugloomCaptureConfig`)

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `sdkKey` | `string` | **required** | Write-only project ingest key (`bl_ingest_...`) |
| `endpoint` | `string` | `"/api/v1/ingest"` | Ingestion API URL |
| `environment` | `string` | `"production"` | Deployment environment label |
| `release` | `string` | `undefined` | Release or git SHA identifier |
| `flushIntervalMs` | `number` | `5000` | Periodic flush interval (capped at `5000` ms) |
| `maxBufferSize` | `number` | `400` | Max queued events before oldest events are dropped |
| `requireConsent` | `boolean` | `false` | Defer capture until `client.grantConsent()` is called |
| `maskAllInputs` | `boolean` | `true` | Mask all `<input>` and `<textarea>` values by default |
| `sampleRate` | `number` | `1` | Session sampling rate between `0` and `1` |

### Client Methods

- `client.start()` — Starts DOM, console, error, network, and navigation capture.
- `client.stop()` — Stops recording and restores patched browser globals.
- `client.track(name, attributes?)` — Records a custom event when capture is active.
- `client.captureException(err, mechanism?)` — Captures an error with redacted message/stack.
- `client.flush(useBeacon?)` — Flushes buffered events (`navigator.sendBeacon` when `useBeacon` is `true` and payload `< 60KB`).
- `client.grantConsent()` / `client.revokeConsent()` — Opt-in consent controls.

---

## React 19 Integration (`@bugloom/react`)

```tsx
import { BugloomErrorBoundary, BugloomProvider, useBugloom } from "@bugloom/react";

export function App({ children }: { children: React.ReactNode }) {
  return (
    <BugloomProvider config={{ sdkKey: "bl_ingest_your_key_here" }}>
      <BugloomErrorBoundary fallback={<p>Something went wrong.</p>}>
        {children}
      </BugloomErrorBoundary>
    </BugloomProvider>
  );
}

function CheckoutButton() {
  const bugloom = useBugloom();
  return (
    <button onClick={() => bugloom?.track("checkout.clicked", { step: "confirm" })}>
      Pay Now
    </button>
  );
}
```

---

## Next.js Integration (`@bugloom/nextjs`)

```tsx
"use client";

import { BugloomNextProvider } from "@bugloom/nextjs";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <BugloomNextProvider
      config={{
        sdkKey: process.env.NEXT_PUBLIC_BUGLOOM_KEY ?? "",
        environment: process.env.NODE_ENV,
      }}
    >
      {children}
    </BugloomNextProvider>
  );
}
```

Use `reportNextError(client, error, digest)` inside Next.js `error.tsx` boundaries to forward Next.js error digests alongside exception capture.

---

## Privacy Controls

By default, `@bugloom/capture-sdk` masks all inputs and redacts secrets before leaving the browser:

- `class="bugloom-block"` or `data-bugloom-block` — Completely blocks an element from DOM capture.
- `class="bugloom-mask"` or `data-bugloom-mask` — Masks text content inside an element.
- `class="bugloom-ignore"` — Ignores input events on an element.
- `data-bugloom-unmask` — Explicitly unmasks a non-password input (still subject to secret pattern redaction).
