# Bugloom Technical Architecture

## 1. System Overview

Bugloom is a privacy-first browser session replay and bug investigation platform structured as a TypeScript monorepo.

```text
+-----------------------+       HTTPS (Write-Only SDK Key)       +------------------------+
|  Host Web Application | -------------------------------------> |   Bugloom Ingestion    |
|  + @bugloom/capture-  |   Batched, compressed, redacted        |   API (/api/v1/ingest) |
|    sdk                |   events + (sessionId, seq) dedup      +-----------+------------+
+-----------------------+                                                    |
                                                                             v
+-----------------------+       Read-Only Share / Auth           +------------------------+
|  Bugloom Web App      | <------------------------------------- |  PostgreSQL + Storage  |
|  (Next.js App Router) |   RLS-enforced project isolation       |  (Supabase / Local DB) |
|  + @bugloom/replay-   |                                        +------------------------+
|    engine             |
+-----------------------+
```

## 2. Monorepo Structure

```text
bugloom/
├── apps/
│   ├── web/                 # Next.js App Router (Public site, App workspace, API routes)
│   └── extension/           # Companion browser extension (Manifest V3)
├── packages/
│   ├── event-schema/        # Versioned v1 event schemas, Zod validators, TypeScript types
│   ├── privacy/             # Secret redaction, URL/header sanitization, input masking rules
│   ├── capture-sdk/         # Lightweight browser SDK (rrweb + console/net/error + batcher)
│   ├── replay-engine/       # Sandboxed DOM replayer, timeline sync, marker indexing
│   ├── ui/                  # Shared accessible UI primitives + 11 micro-interactions
│   └── shared/              # Fingerprinting, formatting, env helpers, constants
├── examples/
│   └── demo-store/          # Standalone example app for end-to-end SDK & privacy testing
├── docs/                    # Architecture, schema, privacy, SDK, API, and dev log
├── tests/                   # Cross-package integration and E2E Playwright suites
└── scripts/                 # Size budget checks, DB seed/migration helpers
```

## 3. Core Architectural Decisions

### 3.1 Write-Only SDK Keys vs. Management Keys
- **SDK Ingestion Keys (`bl_ingest_...`)**: Safe to embed in client-side JavaScript. Validated server-side against project `allowedDomains`, rate limits, and payload quotas. They can **only** submit events (`POST /api/v1/ingest`) and can **never** read sessions, errors, or project settings.
- **Management / User Auth**: Handled via Supabase Auth (with a local/dev mode fallback for running locally without paid services) and server-side Row-Level Security (RLS) / project membership checks.

### 3.2 Ingestion Reliability & Vercel Constraints
- **Batching & Flush**: SDK flushes every `<= 5s` or when reaching `250 KB` compressed, and uses `navigator.sendBeacon` / `fetch(..., { keepalive: true })` (capped safely under `64 KB` per beacon chunk) on `visibilitychange` / `pagehide`.
- **Idempotency**: Every event carries `(sessionId, sequence)`. The ingestion endpoint deduplicates on `(session_id, sequence)` so retries with exponential backoff never create duplicate timeline entries.
- **Large Payloads**: Vercel Functions cap request bodies at `4.5 MB`. Large full-DOM snapshots (> `1 MB`) can be uploaded via short-lived signed object storage URLs or chunked batches, with metadata indexed in PostgreSQL.

### 3.3 Error Fingerprinting & Grouping
- Unhandled exceptions, unhandled promise rejections, console errors, and HTTP `>= 500` / network failures are normalized by `@bugloom/shared` into deterministic SHA-256 fingerprints (`errorName + normalizedMessage + topFrames`).
- Similar errors group into a single **Issue** (`open`, `investigating`, `resolved`, `ignored`) while linking to every affected **Session** and exact **timestamp offset** in the replay timeline.

### 3.4 Sandboxed Replay Engine
- `@bugloom/replay-engine` reconstructs DOM snapshots inside an `<iframe sandbox="allow-same-origin">` (explicitly omitting `allow-scripts` and `allow-top-navigation`).
- Inline `<script>` tags and `on*` event handler attributes are stripped during both capture and replay reconstruction as defense-in-depth.

### 3.5 Local-First Development Mode
- Developers can run Bugloom locally with zero paid external services: SQLite/local JSON or local Postgres + local filesystem blob storage, while production uses Supabase (Auth + PostgreSQL + Storage) and Vercel.
