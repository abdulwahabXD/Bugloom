# Bugloom Development Log

This log tracks completed engineering milestones, architectural decisions, test executions, known limitations, and next steps.

---

## 2026-12-22 — Phase 0: Research, Planning & Isolated Repository Setup

### Completed
- Initialized isolated local Git repository (`abdulwahabXD` local user config, `credential.useHttpPath = true`) without affecting global Git configuration.
- Studied all 7 reference repositories (`meta/astryx`, `lucasmarkes/hairline`, `heydamir/unslop`, `nutlope/hallmark`, `21st-dev/magic-mcp`, `pierridotite/mobile-agent-testers`, `affaan-m/everything-claude-code`) and `rrweb`.
- Documented findings in `docs/REFERENCE_RESEARCH.md`.
- Defined monorepo architecture (`docs/ARCHITECTURE.md`), versioned `v1` event schema (`docs/EVENT_SCHEMA.md`), privacy & security model (`docs/PRIVACY.md`), and design system (`docs/DESIGN_SYSTEM.md`).

### Key Architectural Decisions
- **DOM Recording Foundation:** Use `rrweb` (MIT) inside `@bugloom/capture-sdk` wrapped by a Bugloom `v1` event envelope with default-on input masking and pre-transmission secret redaction.
- **Replay Isolation:** Render reconstructed DOM inside `<iframe sandbox="allow-same-origin">` without `allow-scripts`, stripping inline scripts and `on*` handlers.
- **Local-First + Vercel/Supabase:** Support zero-config local development storage alongside production Supabase + Vercel deployment.

### Tests Executed
- N/A (Phase 0 documentation & architecture).

### Known Limitations
- Production Supabase/Vercel credentials are not configured yet; local development store will be built first in Phase 1.

### Next Milestones
- Phase 1: Initialize npm/pnpm monorepo, TypeScript strict config, Tailwind CSS, `@bugloom/event-schema`, `@bugloom/privacy`, `@bugloom/shared`, `@bugloom/ui`, Next.js web app, Vitest, ESLint, Prettier, and GitHub Actions CI.

---

## 2026-12-22 — Phases 1–8: Core Platform, SDK, Replay Engine, Workspace & Extension

### Completed
- Built npm workspaces monorepo with 6 packages (`@bugloom/event-schema`, `@bugloom/privacy`, `@bugloom/shared`, `@bugloom/ui`, `@bugloom/capture-sdk`, `@bugloom/replay-engine`), `apps/web` (Next.js 15 App Router), `apps/extension` (Manifest V3), and `examples/demo-store`.
- Implemented all 11 reusable micro-interactions in `@bugloom/ui` with `prefers-reduced-motion` and touch support.
- Implemented full public website (`/`, `/features`, `/docs`, `/changelog`, `/community`) with an interactive synthetic demo replay centerpiece.
- Implemented all `/app` workspace routes (`/app`, `/app/projects`, `/app/projects/new`, `/app/projects/[projectId]`, `sessions`, `sessions/[sessionId]`, `errors`, `errors/[issueId]`, `settings`, `/app/settings`, `/app/onboarding`) and `/share/[token]`.
- Implemented `POST /api/v1/ingest` with write-only SDK key validation, domain allowlist enforcement, rate limiting, `(sessionId, sequence)` deduplication, server-side secret redaction, and error fingerprinting.

### Known Limitations
- Local development uses `.bugloom-data/store.json` by default; `supabase/migrations/0001_initial_schema.sql` is provided for production Supabase deployment, which has not yet been provisioned/verified in this environment.
- Source-map upload and server-side stack symbolication are planned for Phase 9.
