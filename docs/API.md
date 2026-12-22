# Bugloom HTTP API Reference

All endpoints are served by `@bugloom/web` (Next.js App Router) under `/api`.

## Health & Demo

- `GET /api/health` — Returns service health status.
- `GET /api/demo` — Returns synthetic demo session data for the public interactive demo.

## Ingestion (Write-Only SDK Key)

### `POST /api/v1/ingest`

Ingests a batch of captured events for a session.

- **Authentication:** `X-Bugloom-Key: bl_ingest_...` header (or `?key=` query parameter for `navigator.sendBeacon`).
- **Request Body (`IngestBatchRequest`):**
  ```json
  {
    "schemaVersion": 1,
    "sessionId": "sess_...",
    "environment": "production",
    "release": "1.0.0",
    "events": [
      {
        "schemaVersion": 1,
        "eventId": "evt_...",
        "sessionId": "sess_...",
        "sequence": 0,
        "timestamp": 1700000000000,
        "type": "session.meta",
        "url": "https://app.example.com/",
        "payload": {}
      }
    ]
  }
  ```
- **Supported `type` values:** `session.meta`, `dom.snapshot`, `dom.incremental`, `navigation`, `interaction.click`, `console`, `error.exception`, `network.request`, `custom`.
- **Limits:** `1` to `500` events per batch. Events are deduplicated by `sequence` and re-sanitized server-side via `@bugloom/privacy`.

### `POST /api/v1/sourcemaps`

Uploads source map artifacts associated with a release for stack trace symbolication.

## Authentication

- `POST /api/auth/register` — Register a local account.
- `POST /api/auth/login` — Authenticate with credentials or the synthetic demo account.
- `POST /api/auth/logout` — Clear the active session cookie.
- `GET /api/auth/me` — Return the currently authenticated user.
- `GET /api/auth/callback` — OAuth/auth callback handler.

## Projects, Sessions, Issues & Investigations

All `/api/projects/*` endpoints require an authenticated session and enforce project-level tenant isolation.

- `GET /api/projects` / `POST /api/projects` — List or create projects.
- `GET /api/projects/[projectId]` / `PATCH` / `DELETE` — Read, update, or delete a project.
- `GET /api/projects/[projectId]/sessions` — List recorded sessions for a project.
- `GET /api/projects/[projectId]/sessions/[sessionId]` — Fetch session metadata and normalized events.
- `GET /api/projects/[projectId]/issues` — List grouped error issues (`open`, `investigating`, `resolved`, `ignored`).
- `GET /api/projects/[projectId]/issues/[issueId]` / `PATCH` — Inspect or update issue status.
- `GET /api/projects/[projectId]/investigations` / `POST` — List or create investigation notes.

## Share Links

- `POST /api/projects/[projectId]/share` — Create an expiring, revocable share token for a session.
- `GET /api/share/[token]` — Resolve a public/shared session replay by token.
