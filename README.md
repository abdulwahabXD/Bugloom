<div align="center">

# Bugloom

**Every bug has a story. Capture it. Replay it. Resolve it.**

Privacy-first browser session replay, error monitoring, and unified bug investigation — open source under the MIT License.

[Documentation](./docs/ARCHITECTURE.md) · [Privacy Model](./docs/PRIVACY.md) · [Roadmap](./ROADMAP.md) · [Contributing](./CONTRIBUTING.md)

</div>

---

## What Is Bugloom?

Bugloom helps engineering teams understand what actually happened when a user encountered a bug—without asking for screenshots, reproduction steps, or console dumps.

It combines four interconnected pieces in a single TypeScript monorepo:

1. **`@bugloom/capture-sdk`** — Lightweight browser SDK built on `rrweb` DOM snapshots/mutations plus console, network, navigation, and exception capture, with inputs masked and secrets redacted before leaving the browser.
2. **`@bugloom/replay-engine`** — Timeline builder, deterministic `(sequence, timestamp)` ordering, gap detection, and error/network marker indexing.
3. **`@bugloom/web`** — Next.js App Router platform featuring a public site with an interactive synthetic demo, project management, write-only SDK keys, sandboxed iframe replay, grouped error issues, investigation notes, and expiring/revocable share links.
4. **`apps/extension`** — Manifest V3 companion browser extension for arming capture on active tabs with default input masking.

---

## Key Capabilities

- **Privacy-First Capture (`@bugloom/privacy`):** All `<input>` and `<textarea>` values are masked by default (`data-bugloom-unmask` required for explicit opt-in; passwords are never unmasked). Sensitive query parameters, JWTs, Bearer tokens, API keys, and `Authorization`/`Cookie` headers are scrubbed before leaving the browser and re-validated on the server.
- **Sandboxed Session Replay:** Recorded DOM snapshots are reconstructed inside `<iframe sandbox="allow-same-origin">` (with `allow-scripts` omitted and inline scripts/handlers stripped).
- **Synchronized Investigation Workspace:** Inspect Replay, Timeline markers, Console logs, Network requests, Environment metadata, Investigation notes, and Resolution status in one view.
- **Error Grouping & Fingerprinting (`@bugloom/shared`):** Normalizes dynamic numbers, UUIDs, and hex IDs in exception messages to group recurring errors into `open`, `investigating`, `resolved`, or `ignored` issues.
- **Write-Only SDK Keys & Tenant Isolation:** Browser keys (`bl_ingest_...`) can only `POST` to `/api/v1/ingest` and cannot read session data.

---

## Quick Start (Local Development)

Bugloom runs locally with zero paid external services using a local file-backed store (`.bugloom-data/store.json`), seeded with an explicitly labeled **synthetic demo project**.

### Prerequisites
- Node.js `>= 20`
- npm `>= 10`

### Installation & Run

```bash
git clone https://github.com/abdulwahabXD/Bugloom.git
cd Bugloom
npm install
npm run build
npm run dev
```

Open `http://localhost:3000`:
- Explore the **interactive synthetic demo** directly on the landing page.
- Click **Open Workspace** (`/app`) and choose **Continue with Synthetic Demo Account** (or register a new local account).

### Verification Commands

```bash
npm run typecheck
npm run lint
npm run test
```

---

## Architecture

```text
+-----------------------+   POST /api/v1/ingest (X-Bugloom-Key)   +------------------------+
|  Host Web Application | --------------------------------------> |  Next.js Ingestion API |
|  @bugloom/capture-sdk |   Redacted, batched, (sessionId, seq)   |  Rate limit + Privacy  |
+-----------------------+                                         +-----------+------------+
                                                                              |
                                                                              v
+-----------------------+   Project-isolated queries / Share URL  +------------------------+
|  Investigation UI     | <-------------------------------------- |  Local Store /         |
|  @bugloom/replay-eng  |   Sandboxed iframe (no allow-scripts)   |  Supabase Postgres+RLS |
+-----------------------+                                         +------------------------+
```

See [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md), [docs/EVENT_SCHEMA.md](./docs/EVENT_SCHEMA.md), and [docs/PRIVACY.md](./docs/PRIVACY.md) for full technical details.

---

## Technology Stack

- **Web & API:** [Next.js](https://nextjs.org/) (App Router), [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Tailwind CSS](https://tailwindcss.com/)
- **Motion & Icons:** [Motion](https://motion.dev/), [Lucide](https://lucide.dev/)
- **Recording:** [rrweb](https://www.rrweb.io/) (MIT)
- **Validation & Testing:** [Zod](https://zod.dev/), [Vitest](https://vitest.dev/)
- **Production Database Schema:** PostgreSQL + Row-Level Security (`supabase/migrations/0001_initial_schema.sql`)

---

## Contributing & License

Contributions are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md) and [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).  
Report security or privacy vulnerabilities privately per [SECURITY.md](./SECURITY.md).

Licensed under the [MIT License](./LICENSE).
