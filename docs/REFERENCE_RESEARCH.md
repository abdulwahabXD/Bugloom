# Reference Repository Research & Recording Library Comparison

This document records our Phase 0 research across the seven reference repositories and browser session-recording libraries specified in `GOAL.md`.

---

## 1. Reference Repositories

### 1.1 Astryx (`meta/astryx`)
- **Repository:** https://github.com/meta/astryx
- **Focus:** Production-ready React 19+ design system built by Meta using StyleX, exposing pre-built CSS and cleanly typed components.
- **Key Takeaways for Bugloom:**
  - **CSS Cascade Theming:** Manage light/dark mode and surface tokens via CSS custom property overrides on `:root` / `[data-theme="dark"]` rather than heavy React context re-renders.
  - **Clean Component APIs:** Keep primitive components (`Button`, `Badge`, `Input`, `Tabs`, `Panel`) composable with explicit `className` override support and strict TypeScript props.
  - **Accessibility by Default:** Bake keyboard navigation, focus rings, ARIA roles, and reduced-motion support into the base `@bugloom/ui` primitives.
- **Adoption Decision:** Adopt CSS custom property theming architecture and accessible primitive patterns in `packages/ui`. Do not adopt StyleX; use Tailwind CSS + CSS variables for ecosystem compatibility with Next.js App Router.

### 1.2 Hairline (`lucasmarkes/hairline`)
- **Repository:** https://github.com/lucasmarkes/hairline
- **Focus:** Zero-dependency interactive, pointer-reactive isometric SVG line illustrations driven by inline SVG geometry and CSS custom properties.
- **Key Takeaways for Bugloom:**
  - **Zero-Runtime Visuals:** Technical illustrations (e.g., SDK-to-Replay pipeline diagrams, empty states) should use crisp inline SVG + CSS custom properties rather than heavy WebGL/Canvas runtimes.
  - **Subtle Pointer Reactivity:** Restraint matters—pointer-reactive tilt/highlight works best on focused technical diagrams and interactive cards, respecting `prefers-reduced-motion`.
- **Adoption Decision:** Adopt the inline SVG + CSS variable technique for Bugloom's brand mark, architecture visuals, and the `LiftAndTilt` micro-interaction.

### 1.3 Unslop (`heydamir/unslop`)
- **Repository:** https://github.com/heydamir/unslop
- **Focus:** Systematic 9-pass UI refinement methodology (Spacing → Color → Icons → Copy → Typography → Layout → Details → Visuals → Motion) to eliminate generic "AI-generated SaaS" aesthetics.
- **Key Takeaways for Bugloom:**
  - **Anti-Slop Discipline:** Avoid gratuitous purple gradients, glowing decorative blobs, generic rounded feature-card grids, random emoji labels, and inflated placeholder metrics.
  - **Editorial & Developer-Tool Restraint:** Use fine `1px` hairline borders, high-contrast typographic hierarchy, monospace technical metadata, and purposeful whitespace.
  - **Order of Operations:** Nail spacing, alignment, and typography *before* adding motion.
- **Adoption Decision:** Apply the 9-pass audit checklist to every public page and application workspace view.

### 1.4 Hallmark (`nutlope/hallmark`)
- **Repository:** https://github.com/nutlope/hallmark
- **Focus:** Anti-AI-slop design framework with `sloplint` rules and multi-viewport visual verification.
- **Key Takeaways for Bugloom:**
  - **Avoid Cliché Copy & Layout Patterns:** No eyebrow pills above every heading, no single-word colored headline gimmicks, no fake customer testimonials or invented usage numbers.
  - **Multi-Viewport Verification:** Verify layouts across desktop (`1440px`), laptop (`1280px`), tablet (`768px`), and mobile (`375px`) using Playwright.
- **Adoption Decision:** Adopt Hallmark's anti-cliché copy/layout rules and multi-viewport Playwright checks in our QA workflow.

### 1.5 Magic MCP (`21st-dev/magic-mcp`)
- **Repository:** https://github.com/21st-dev/magic-mcp` (transitioned to 21st MCP)
- **Focus:** Component discovery and Tailwind/React UI scaffolding via MCP.
- **Key Takeaways for Bugloom:**
  - **No External Runtime Dependency:** Bugloom must own its own `@bugloom/ui` component library and never depend on external component registries at runtime.
  - **Composable Primitives:** Structure UI primitives cleanly so pages assemble from tested, consistent building blocks.
- **Adoption Decision:** Reference only; build all Bugloom UI components directly in `packages/ui` to match Bugloom's exact visual identity.

### 1.6 Mobile Agent Testers (`pierridotite/mobile-agent-testers`)
- **Repository:** https://github.com/pierridotite/mobile-agent-testers
- **Focus:** Persona-driven, scenario-based interaction testing across viewports, locales, and accessibility settings.
- **Key Takeaways for Bugloom:**
  - **Scenario-Based E2E Testing:** Test real user journeys (e.g., *first-time developer creates project → embeds SDK in example app → triggers failed fetch + uncaught exception → opens replay → jumps to error → creates shareable investigation*).
  - **Viewport & Accessibility Coverage:** Run Playwright tests across desktop and mobile viewports, verifying keyboard-only navigation and reduced-motion behavior.
- **Adoption Decision:** Structure `tests/e2e` around realistic developer personas and end-to-end reproduction scenarios.

### 1.7 Everything Claude Code (`affaan-m/everything-claude-code`)
- **Repository:** https://github.com/affaan-m/everything-claude-code
- **Focus:** Disciplined engineering harness, modular task organization, verification gates, and continuous documentation.
- **Key Takeaways for Bugloom:**
  - **Verification Before Completion:** Every feature requires real data, loading/empty/error states, unit/integration tests, and typecheck/lint passes before marking done.
  - **Living Engineering Log:** Maintain `docs/DEVELOPMENT_LOG.md` with architectural decisions, test results, and known limitations.
- **Adoption Decision:** Adopt the verification-first workflow, strict TypeScript/ESLint/Vitest/Playwright CI gates, and `docs/DEVELOPMENT_LOG.md`.

---

## 2. Recording Library Comparison (`rrweb` vs. Custom DOM Recorder)

| Criterion | `rrweb` (`rrweb-snapshot` + `rrweb`) | Custom Minimal DOM Recorder |
|---|---|---|
| **License** | MIT (permissive, compatible with Bugloom MIT) | MIT (self-authored) |
| **DOM Serialization** | Mature `rrweb-snapshot` handles Shadow DOM, adopted stylesheets, canvas, SVG, `<input>` masking | High risk of edge-case bugs in CSS/SVG/Shadow DOM |
| **Bundle Size** | ~35–45 KB gzipped for core `record` (fits under 60 KB budget) | Smaller (~15–20 KB), but grows as edge cases are fixed |
| **Privacy Hooks** | Built-in `maskAllInputs`, `maskInputOptions`, `blockClass`, `ignoreClass`, `maskTextClass` | Must implement and maintain all masking hooks manually |
| **Replay Isolation** | Replays inside a sandboxed `<iframe>` with `scripts` disabled | Same sandboxed iframe model required |
| **Extensibility** | Emits structured JSON events (`FullSnapshot`, `IncrementalSnapshot`, `Custom`, `Plugin`) | Full control over event envelope |

### Decision
Use **`rrweb`** (MIT) as the underlying DOM snapshot & mutation engine, wrapped inside **`@bugloom/capture-sdk`** and **`@bugloom/replay-engine`** with:
1. A strict **versioned `@bugloom/event-schema` (`v1`)** envelope that wraps DOM events alongside Bugloom-native **console**, **network**, **exception**, **navigation**, and **custom** events.
2. **Default-on privacy sanitization** (`@bugloom/privacy`) that masks all inputs by default, redacts secrets from URLs/messages/headers before leaving the browser, and enforces blocked/masked DOM selectors.
3. **Sandboxed replay iframe** (`sandbox="allow-same-origin"` without `allow-scripts`) and strict CSP so untrusted recorded DOM can never execute scripts during replay.
