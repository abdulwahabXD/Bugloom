# Bugloom Roadmap

## Completed
- [x] **Phase 0 — Research & Planning:** Reference repository analysis, `rrweb` evaluation, architecture, `v1` event schema, privacy model, and design system specification.
- [x] **Phase 1 — Monorepo & Engineering Foundation:** npm workspaces, TypeScript strict mode, Vitest, Prettier, GitHub Actions CI, PostgreSQL/Supabase RLS migration, and local file-backed store.
- [x] **Phase 2 — Design System & Public Website:** `@bugloom/ui` tokens, 11 micro-interactions, dark mode, landing page with live synthetic replay demo, features, docs, changelog, and community pages.
- [x] **Phase 3 — Project Management & Auth:** Account registration/login, project CRUD, write-only SDK keys (`bl_ingest_...`), domain allowlists, retention settings, and onboarding.
- [x] **Phase 4 — Capture SDK & Ingestion:** `@bugloom/capture-sdk` (`rrweb` + console + network + errors + privacy redaction + batching), `/api/v1/ingest`, and `examples/demo-store`.
- [x] **Phase 5 — Replay Engine:** `@bugloom/replay-engine`, sandboxed iframe playback (`allow-same-origin` without `allow-scripts`), speed controls, synchronized timeline, and error navigation.
- [x] **Phase 6 — Error Monitoring:** Normalized fingerprinting, issue grouping, stack trace display, status workflow, and session association.
- [x] **Phase 7 — Investigation Workspace & Sharing:** Unified Replay/Timeline/Console/Network/Environment/Investigation workspace + expiring/revocable/password-protected share links.
- [x] **Phase 8 — Browser Extension:** Manifest V3 companion extension (`apps/extension`) with capture arming and default input masking.

## Planned (Next Iterations)
- [ ] **Phase 9 — Production Cloud & QA:** Live Supabase + Vercel deployment verification, source-map upload & server-side stack symbolication, and full Playwright E2E CI suite.
