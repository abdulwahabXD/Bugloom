# BUGLOOM — GOAL.md

> **Every bug has a story. Capture it. Replay it. Resolve it.**

**Project:** Bugloom  
**Category:** Open-source developer experience / debugging / session replay  
**Primary deployment:** Vercel  
**Repository target:** `bugloom`  
**Development target:** 200+ meaningful commits  
**Product philosophy:** Premium engineering, exceptional usability, privacy-first capture, and evidence-backed debugging.

---

# 1. THE MISSION

Build Bugloom, a premium, open-source bug investigation and browser session replay platform.

Bugloom helps developers understand what actually happened when a user encountered a problem.

Developers should not have to ask users:

- What were you doing before the error?
- Which button did you click?
- Can you reproduce it?
- What browser were you using?
- Can you send a screenshot?
- What happened immediately before the page crashed?

Bugloom should capture the relevant evidence and turn it into an understandable, reproducible investigation.

The ultimate objective is to create a developer tool that teams genuinely use in their everyday development workflow.

This must not be another superficial dashboard with charts and decorative cards.

**Build a functioning product with a premium interface.**

# 2. PRODUCT VISION

Bugloom consists of four interconnected experiences:

1. **Bugloom Web:** The main platform for inspecting projects, sessions, errors, timelines, and investigations.
2. **Bugloom Capture SDK:** A lightweight JavaScript/TypeScript SDK embedded in websites.
3. **Bugloom Browser Extension:** An optional companion for inspecting, recording, and submitting debugging evidence.
4. **Bugloom Replay Engine:** A system that reconstructs recorded browser sessions and lets developers investigate them.

The platform should eventually support a complete workflow:

`User encounters bug → Session captured → Error detected → Investigation created → Evidence inspected → Bug reproduced → Issue resolved`

# 3. CORE PRODUCT FEATURES

## 3.1 Project Management

Users must be able to create and manage multiple projects.

Each project should have:

- Project name and description.
- Project-specific API key.
- Environment configuration.
- Allowed domains.
- SDK installation instructions.
- Session retention settings.
- Project-level privacy settings.
- Error and session activity.
- Project members and access permissions.

Provide a functional onboarding experience.

A developer should be able to create a project and integrate Bugloom into an existing application without unnecessary configuration.

## 3.2 Session Recording

Create a robust browser session recording system.

Capture relevant information:

- Page navigation.
- Click events.
- Input interactions, without recording sensitive values.
- Scroll activity.
- DOM mutations.
- Console errors.
- Unhandled JavaScript exceptions.
- Failed network requests.
- Browser and device information.
- Viewport dimensions.
- Relevant timestamps.
- Custom application events.

Use an event-based recording architecture.

Prefer DOM-based recording and replay rather than recording a video of the user's screen.

Session recordings should be compact, efficient, and capable of being reconstructed in a dedicated replay interface.

Implement:

- Recording start and stop.
- Session identifiers.
- Event batching.
- Event timestamps.
- Sequence ordering.
- Session metadata.
- Reconnection handling.
- Buffer management.
- Sampling configuration.
- Configurable recording limits.

Recording must not significantly degrade the host application's performance.

## 3.3 Session Replay

This is one of the most important parts of Bugloom.

Create an exceptional replay interface.

It should include:

- Reconstructed browser viewport.
- Playback and pause.
- Playback speed controls.
- Interactive timeline.
- Event markers.
- Error markers.
- Network failure markers.
- Console error markers.
- Click indicators.
- Scroll position tracking.
- Session start and end.
- Event-by-event navigation.
- Jump to the next error.
- Jump to the previous error.
- Current event details.
- Browser and device metadata.

The replay timeline must be synchronized with the event inspector.

Selecting an event should move the replay to the corresponding point in time.

Provide a clear distinction between recorded evidence and reconstructed or derived information.

Never invent missing browser states or imply that a reconstructed state is an original screenshot.

## 3.4 Error Monitoring

Build a dedicated error monitoring system.

Capture:

- Unhandled exceptions.
- Unhandled promise rejections.
- Console errors.
- Failed network requests.
- HTTP response failures.
- Stack traces.
- Browser information.
- Release information.
- Environment information.

Group similar errors into issues using normalized error fingerprints.

An error issue should show:

- Error title.
- Error message.
- First occurrence.
- Most recent occurrence.
- Number of occurrences.
- Affected sessions.
- Affected pages.
- Stack trace.
- Associated replay sessions.
- Error frequency over time.

Support issue states:

- Open.
- Investigating.
- Resolved.
- Ignored.

Add filters and sorting.

## 3.5 Network Inspector

Provide a network inspector synchronized with session replay.

Show:

- Request URL.
- HTTP method.
- Status code.
- Duration.
- Request timestamp.
- Failure reason where available.
- Resource type.
- Associated session event.

Do not collect request or response bodies by default.

Never capture authorization headers, cookies, API keys, or other credentials.

Allow explicitly configured, narrowly scoped collection only where appropriate and safe.

## 3.6 Console Inspector

Display captured console events.

Support:

- Log.
- Info.
- Warning.
- Error.
- Debug.

Each console event should include:

- Timestamp.
- Message.
- Source location when available.
- Associated session.
- Related error.

Allow developers to filter and search events.

## 3.7 Bug Investigation Workspace

This should become Bugloom's defining experience.

When a developer opens an error or session, provide a unified investigation workspace.

Organize it into:

**Replay**

The actual recorded browser experience.

**Timeline**

A chronological view of user actions and application events.

**Console**

Captured console output.

**Network**

Relevant HTTP activity.

**Environment**

Browser, operating system, viewport, device, URL and application version.

**Evidence**

Screenshots or explicitly captured attachments, when available.

**Investigation Notes**

Developer notes and findings.

**Resolution**

Issue status, resolution summary and external references.

The objective is to eliminate the need to switch between multiple tools to understand one bug.

## 3.8 Shareable Investigations

Allow developers to generate read-only investigation links.

Support:

- Expiring links.
- Revocable links.
- Project-level access controls.
- Optional password protection.
- Restricted session visibility.

Sharing must never expose private session data unintentionally.

# 4. PRIVACY AND SECURITY — NON-NEGOTIABLE

Privacy is a core feature, not a future enhancement.

Implement:

- Password-field masking.
- Sensitive-input masking.
- Configurable element masking.
- Blocked DOM regions.
- URL query-string redaction.
- Header and credential redaction.
- Configurable network capture.
- Consent-aware recording.
- Domain allowlists.
- Configurable retention.
- Deletion of recordings.
- Secure API authentication.
- Rate limiting.
- Input validation.

Use privacy-safe defaults.

The SDK must never record passwords, authentication tokens, payment information, or sensitive personal information by default.

Sensitive values must be filtered before leaving the user's browser.

The backend must independently validate and enforce applicable capture and access policies.

Do not rely exclusively on frontend validation for security.

Document exactly what is captured, what is excluded, and what leaves the browser.

# 5. WEBSITE EXPERIENCE AND DESIGN DIRECTION

The website must look like a carefully designed, premium developer product.

Avoid generic AI-generated SaaS aesthetics.

Do not produce a template dashboard with:

- Excessive rounded cards.
- Unnecessary gradients.
- Random decorative graphics.
- Oversized headings everywhere.
- Excessive empty whitespace.
- Repeated feature-card layouts.
- Unnecessary icons.
- Inconsistent spacing.
- Unnecessary animations.

The interface should feel like a sophisticated developer application.

Take inspiration from exceptional developer tools, editorial layouts, modern technical products, and carefully designed desktop software.

## 5.1 Visual Identity

Initial palette:

| Token | Color | Purpose |
|---|---|---|
| Ice Blue | `#BFDDEB` | Secondary surfaces |
| Deep Navy | `#0F1F3D` | Primary brand |
| Coral | `#FF6B4A` | Accent and important actions |
| White | `#FFFFFF` | Primary surfaces |
| Slate | `#64748B` | Secondary text |

You may refine the palette and introduce additional supporting shades.

Do not force every color into every component.

Use a restrained visual hierarchy.

Recommended direction:

- Warm, clean light-mode interface.
- Deep navy typography.
- Subtle blue-tinted backgrounds.
- Coral used selectively for important actions and event indicators.
- Fine borders.
- Carefully controlled shadows.
- Strong typographic hierarchy.
- Consistent spacing.
- Precise alignment.

Dark mode should also be supported with a separately considered palette, not a simple inversion.

## 5.2 Typography

Choose a coherent typography system.

Use a strong sans-serif for interface typography and a readable monospace font for:

- Stack traces.
- Code.
- Console messages.
- Event identifiers.
- Timestamps.
- Technical metadata.

Typography should establish hierarchy without making the interface unnecessarily large.

## 5.3 Responsive Design

The platform must work across:

- Large desktop screens.
- Standard laptops.
- Tablets.
- Mobile devices.

The replay and investigation workspace should receive particular attention.

On small screens, reorganize the workspace instead of shrinking the desktop layout.

# 6. MICRO-INTERACTIONS

Implement the following eleven micro-interactions as intentional, reusable interactions.

They should improve the interface rather than exist merely as animation demonstrations.

1. **Arrow Relay:** An arrow transfers or shifts position on hover, communicating navigation.
2. **Letter Roll:** Text characters roll into their new positions during state transitions.
3. **Square Fill:** A square or surface fills progressively to indicate activation.
4. **Tracing Line:** A line traces across an element to reveal focus or progression.
5. **Lift and Tilt:** Interactive elements lift slightly and tilt on pointer interaction.
6. **Brackets:** Decorative brackets expand around an active item.
7. **To Sent:** A send action transitions into a successfully sent state.
8. **Selection Hop:** A selection indicator moves between options with a spring-like transition.
9. **Plus to Cross:** A plus icon transforms into a cross when toggling.
10. **Pen Underline:** An underline draws beneath text during interaction.
11. **Cursor Ring:** A subtle cursor-following ring responds to interactive elements.

Implementation requirements:

- Use Motion for React or an equivalent suitable animation library.
- Keep animation durations consistent.
- Respect reduced-motion preferences.
- Support touch devices.
- Avoid unnecessary continuous animations.
- Ensure animations do not block interactions.
- Avoid excessive GPU-intensive effects.

Create reusable animation components rather than implementing every effect independently throughout the application.

# 7. REQUIRED WEBSITE PAGES

## Public Website

### Landing Page

A premium, memorable landing page that explains Bugloom immediately.

Include:

- Strong product introduction.
- A convincing replay demonstration.
- The problem Bugloom solves.
- How it works.
- Core capabilities.
- SDK integration example.
- Privacy positioning.
- Open-source positioning.
- GitHub repository link.
- Documentation link.
- Call to action.

Do not rely on a collection of generic feature cards.

The replay demonstration should be the visual centerpiece.

### Features

Explain session recording, replay, error monitoring, network inspection and investigations.

### Documentation

Provide organized technical documentation.

### Changelog

Display meaningful releases and improvements.

### GitHub / Community

Make it easy to contribute, report problems and participate.

## Application

Implement these application routes:

- `/app`
- `/app/projects`
- `/app/projects/new`
- `/app/projects/[projectId]`
- `/app/projects/[projectId]/sessions`
- `/app/projects/[projectId]/sessions/[sessionId]`
- `/app/projects/[projectId]/errors`
- `/app/projects/[projectId]/errors/[issueId]`
- `/app/projects/[projectId]/settings`
- `/app/settings`
- `/app/onboarding`

Use a coherent navigation architecture.

Do not create empty pages just to satisfy the route list.

Every implemented page must have meaningful functionality, loading states, empty states and error handling.

# 8. APPLICATION ARCHITECTURE

Build Bugloom as a maintainable monorepo.

Suggested structure:

```text
bugloom/
├── apps/
│   ├── web/
│   └── extension/
├── packages/
│   ├── capture-sdk/
│   ├── replay-engine/
│   ├── event-schema/
│   ├── privacy/
│   ├── ui/
│   └── shared/
├── docs/
├── examples/
├── scripts/
├── tests/
├── .github/
├── GOAL.md
├── README.md
├── CONTRIBUTING.md
├── SECURITY.md
├── LICENSE
└── package.json
```

Adapt this structure when implementation evidence justifies a different organization.

## Recommended Technology Stack

### Frontend

- Next.js with App Router.
- React.
- TypeScript with strict mode.
- Tailwind CSS.
- A carefully customized component system.
- Motion for React.
- Lucide icons.

### Backend

- Next.js Route Handlers for appropriate application APIs.
- Supabase Auth.
- PostgreSQL.
- Supabase Storage or another suitable object storage solution.
- Background processing for ingestion and event processing where needed.

### Recording and Replay

- rrweb as a candidate recording foundation.
- A dedicated replay package.
- A versioned event schema.
- Browser-native APIs where appropriate.

Investigate rrweb's architecture and license before deciding how to integrate it.

Do not reinvent proven browser-recording infrastructure unnecessarily.

### Deployment

- Vercel for the web application.
- Supabase for authentication and PostgreSQL.
- Object storage for larger recording payloads.
- Appropriate background processing infrastructure for ingestion and processing workloads.

Do not assume Vercel serverless functions are suitable for every long-running or streaming workload.

Choose infrastructure based on actual technical requirements.

### Quality

- Vitest.
- Playwright.
- ESLint.
- Prettier.
- TypeScript checks.
- GitHub Actions.

# 9. REFERENCE REPOSITORIES — REQUIRED RESEARCH

The following repositories must be studied before and during implementation.

Do not simply install everything or blindly copy their code.

Inspect their READMEs, architecture, source structure, examples, design patterns, supported capabilities and licenses.

Document the useful findings in `docs/REFERENCE_RESEARCH.md`.

## 9.1 Astryx

https://github.com/meta/astryx

Study:

- Design system architecture.
- Component consistency.
- Design tokens.
- Accessibility.
- Reusable UI patterns.
- Agent-friendly design conventions.

Use the relevant principles to establish a consistent design foundation.

## 9.2 Hairline

https://github.com/lucasmarkes/hairline

Study the actual project and identify relevant implementation techniques.

Evaluate its component structure, visual treatment and reusable patterns.

Adopt only what is relevant to Bugloom.

## 9.3 Unslop

https://github.com/heydamir/unslop

Use as a design-quality reference.

Pay particular attention to:

- Avoiding generic generated interfaces.
- Visual hierarchy.
- Spacing.
- Typography.
- Layout decisions.
- Consistent design language.

The goal is to make Bugloom look intentionally designed.

## 9.4 Hallmark

https://github.com/nutlope/hallmark

Study its design workflow and quality checks.

Use it as a design review tool where compatible.

Do not let automated design tooling dictate every design decision.

## 9.5 Magic MCP

https://github.com/21st-dev/magic-mcp

Investigate its component discovery and UI development workflow.

Use it when it genuinely improves implementation quality and productivity.

Do not make the project dependent on an unavailable external service.

## 9.6 Mobile Agent Testers

https://github.com/pierridotite/mobile-agent-testers

Study its approach to automated testing and interaction verification.

Extract relevant ideas for:

- Browser interaction testing.
- Reproducible test scenarios.
- Mobile viewport testing.
- Interaction verification.
- Automated regression testing.

Adapt the techniques to Bugloom's web application and browser extension.

## 9.7 Everything Claude Code

https://github.com/affaan-m/everything-claude-code

Study:

- Agent workflows.
- Development commands.
- Code review practices.
- Testing workflows.
- Project conventions.
- Task organization.
- Development automation.

Use suitable practices to maintain a disciplined development process.

## Repository Research Rules

1. Inspect every listed repository.
2. Understand the actual implementation before adopting it.
3. Record findings and useful references.
4. Check licenses before copying or adapting code.
5. Preserve required attribution.
6. Do not duplicate entire repositories unnecessarily.
7. Do not introduce unnecessary dependencies.
8. Do not claim an integration exists until it actually works.

# 10. PRODUCT ENGINEERING STANDARDS

## Performance

The recording SDK must be lightweight.

Requirements:

- Asynchronous event processing where appropriate.
- Efficient event batching.
- Avoid excessive DOM observation.
- Avoid blocking the main thread.
- Configurable recording limits.
- Efficient replay rendering.
- Lazy-loaded application modules.
- Proper caching.
- Optimized production builds.

## Reliability

Handle:

- Network disconnections.
- Partial event batches.
- Invalid events.
- Duplicate event delivery.
- Missing timestamps.
- Out-of-order events.
- Session termination.
- Replay reconstruction failures.

Use explicit event identifiers and sequence information.

Design ingestion to be idempotent where possible.

## Accessibility

Implement:

- Keyboard navigation.
- Semantic HTML.
- Visible focus states.
- Appropriate ARIA attributes.
- Sufficient contrast.
- Reduced-motion support.
- Accessible forms and dialogs.

## Security

Implement:

- Server-side authorization.
- Project-scoped API keys.
- Secure session access.
- Input validation.
- Rate limiting.
- Safe rendering of untrusted content.
- Secret redaction.
- Audit-friendly administrative operations.

Never expose service-role credentials in frontend code.

# 11. DEMONSTRATION EXPERIENCE

A visitor should understand Bugloom within 30 seconds.

Create a realistic interactive demonstration.

Use a clearly labeled synthetic project with realistic sample sessions.

Demonstrate:

1. A user navigating a website.
2. A button interaction.
3. A failed API request.
4. A JavaScript exception.
5. An error marker appearing on the timeline.
6. The developer opening the associated session.
7. The developer navigating to the failure.
8. The developer inspecting the console and network event.
9. The developer creating an investigation.

The demonstration must use real functioning UI interactions.

Sample data must be explicitly identified as demonstration data.

Never present fabricated customer metrics or synthetic activity as real product usage.

# 12. DEVELOPMENT PHASES

Follow these phases in order.

## Phase 0 — Research and Planning

- Inspect all seven reference repositories.
- Document findings.
- Compare recording libraries.
- Establish the architecture.
- Define the event schema.
- Establish design tokens.
- Define the privacy model.
- Create the implementation roadmap.

Deliverable: `docs/REFERENCE_RESEARCH.md` and architecture documentation.

## Phase 1 — Foundation

- Initialize monorepo.
- Configure Next.js.
- Configure TypeScript.
- Configure Tailwind.
- Establish UI package.
- Set up authentication.
- Configure database.
- Create project schema.
- Configure testing and linting.
- Establish CI.

Deliverable: a working deployed foundation.

## Phase 2 — Design System and Public Website

- Implement brand identity.
- Build responsive navigation.
- Build landing page.
- Build replay demonstration.
- Implement all eleven micro-interactions.
- Build feature pages.
- Build documentation shell.
- Add dark mode.
- Implement accessibility.

Deliverable: polished public website deployed on Vercel.

## Phase 3 — Project Management

- Project creation.
- Project listing.
- Project settings.
- API key management.
- Onboarding.
- SDK integration guide.
- Environment management.

Deliverable: functioning application workspace.

## Phase 4 — Capture SDK

- Browser initialization.
- Event schema.
- DOM recording.
- Interaction tracking.
- Console capture.
- Exception capture.
- Network monitoring.
- Privacy filtering.
- Event batching.
- Ingestion API.

Deliverable: a working SDK tested in a separate example application.

## Phase 5 — Replay Engine

- Event reconstruction.
- Playback controls.
- Timeline synchronization.
- Event markers.
- Error navigation.
- Network event integration.
- Replay performance optimization.

Deliverable: genuine session replay.

## Phase 6 — Error Monitoring

- Error ingestion.
- Fingerprinting.
- Issue grouping.
- Error detail pages.
- Stack trace display.
- Session association.
- Filtering and search.

Deliverable: functioning error monitoring.

## Phase 7 — Investigation Workspace

- Unified investigation interface.
- Timeline.
- Console inspector.
- Network inspector.
- Environment inspector.
- Notes.
- Resolution workflow.
- Shareable investigations.

Deliverable: complete debugging workflow.

## Phase 8 — Browser Extension

- Extension architecture.
- Capture controls.
- Session inspection.
- Privacy controls.
- Submission workflow.
- Browser compatibility tests.

Deliverable: working browser extension.

## Phase 9 — Hardening and Release

- Security review.
- Privacy audit.
- Performance tests.
- Browser compatibility.
- Responsive QA.
- Accessibility audit.
- Documentation.
- Release automation.
- Final Vercel deployment.

Deliverable: production-quality open-source release.

# 13. THE 200+ COMMIT REQUIREMENT

Target at least **220 meaningful commits** across the project.

This is a development milestone, not permission to create artificial commit history.

Never:

- Generate empty commits.
- Split trivial formatting changes into fake commits.
- Repeat meaningless changes.
- Manipulate commit history to inflate activity.
- Claim features were completed when they were not.

Each commit should represent a coherent, reviewable improvement.

Suggested allocation:

| Area | Target commits |
|---|---:|
| Research and architecture | 12 |
| Monorepo and engineering foundation | 18 |
| Design system | 20 |
| Public website | 22 |
| Application shell and authentication | 18 |
| Project management | 14 |
| Capture SDK | 28 |
| Ingestion and event processing | 18 |
| Replay engine | 24 |
| Error monitoring | 14 |
| Investigation workspace | 12 |
| Browser extension | 8 |
| Security and privacy | 6 |
| Testing, documentation and deployment | 6 |
| **Total** | **220** |

The allocation is a planning target. Adjust it when actual engineering complexity requires it.

Maintain a development log in `docs/DEVELOPMENT_LOG.md`.

Record:

- Completed work.
- Important architectural decisions.
- Tests executed.
- Known limitations.
- Next milestones.

# 14. TESTING AND ACCEPTANCE CRITERIA

A feature is not complete merely because its interface looks correct.

Every important workflow must be tested.

## SDK

- SDK initializes successfully.
- Events are recorded.
- Sensitive fields are masked.
- Events are delivered to the backend.
- Failed ingestion is handled safely.
- Recording does not noticeably block application interactions.

## Replay

- A recorded session can be loaded.
- Playback controls work.
- Timeline markers correspond to recorded events.
- Selecting events changes replay position.
- Errors are associated with the correct session.
- Missing data is handled without crashing.

## Error Monitoring

- Exceptions are ingested.
- Duplicate errors are grouped correctly.
- Stack traces are displayed.
- Error status updates persist.
- Associated sessions are accessible.

## Application

- Authentication works.
- Project creation works.
- Project isolation is enforced.
- Application navigation works.
- Search and filters work.
- Empty states are useful.
- Forms validate correctly.

## Security

- Unauthorized project access is rejected.
- Sensitive information is redacted.
- API credentials are protected.
- Shared links respect their permissions.
- Deletion and retention behavior are verified.

## Deployment

- Production build succeeds.
- Vercel deployment succeeds.
- Environment variables are documented.
- Database migrations are reproducible.
- Production errors are observable.

# 15. DEPLOYMENT ON VERCEL

The public website and main application must be deployable on Vercel.

Requirements:

- Production-ready Next.js build.
- Correct environment configuration.
- Production database connection.
- Secure authentication callbacks.
- Proper route handling.
- No hardcoded development URLs.
- No secrets committed to Git.
- Preview deployments.
- Production deployment.
- Custom-domain compatibility.

Include:

- `.env.example`
- `vercel.json` only where necessary.
- Deployment documentation.
- Database migration instructions.
- Production setup instructions.

Do not claim production deployment is complete until a real deployment has been verified.

# 16. OPEN-SOURCE QUALITY

Bugloom must be welcoming to external contributors.

Provide:

- README.md
- CONTRIBUTING.md
- CODE_OF_CONDUCT.md
- SECURITY.md
- LICENSE
- CHANGELOG.md
- ROADMAP.md
- Architecture documentation.
- SDK documentation.
- API documentation.
- Example applications.
- GitHub issue templates.
- Pull request template.
- CI workflows.

Prefer an OSI-approved permissive license such as MIT, subject to dependency and third-party license review.

Document how developers can run Bugloom locally without needing paid services for the core development workflow.

# 17. PRODUCT ROADMAP BEYOND THE MVP

Only pursue these after the core product works reliably.

Potential extensions:

- React integration helpers.
- Vue integration helpers.
- Next.js integration helpers.
- Mobile web support.
- Additional browser support.
- GitHub issue creation.
- Slack notifications.
- Release tracking.
- Custom events.
- Team collaboration.
- Advanced search.
- Session comparison.
- Replay annotations.
- Automated reproduction assistance.
- Self-hosted deployment.
- Additional storage backends.
- OpenTelemetry integration.

AI-assisted investigation may be explored later.

If introduced, it must explain its findings using actual captured evidence and link to the relevant events.

Do not make Bugloom dependent on an LLM.

# 18. WHAT NOT TO BUILD

Do not turn Bugloom into:

- A generic analytics platform.
- A generic project management tool.
- A chatbot.
- An AI-generated bug-fixing service.
- A screenshot gallery.
- A decorative dashboard.
- A complex enterprise platform before the core experience works.

Do not prioritize animations over working features.

Do not add technologies merely because they are trending.

Do not add unnecessary microservices.

Do not invent usage metrics, integrations, or completed functionality.

# 19. FINAL DEFINITION OF SUCCESS

Bugloom is successful when an independent developer can:

1. Create an account.
2. Create a project.
3. Integrate the capture SDK.
4. Open their website.
5. Perform real interactions.
6. Trigger an application error.
7. See the session appear in Bugloom.
8. Replay the actual recorded session.
9. Inspect the timeline.
10. Identify the failed interaction.
11. Inspect associated console and network events.
12. Create an investigation.
13. Share the investigation securely.
14. Resolve the issue.

All of this must work with actual data.

The product should also have a polished public website, excellent documentation, meaningful automated tests, and a reproducible deployment process.

---

# 20. FINAL INSTRUCTIONS TO THE CODING AGENT

You are responsible for engineering Bugloom from initial setup through production deployment.

Treat this document as the product specification and source of truth.

**Your operating principles:**

1. Research before implementing.
2. Inspect all supplied reference repositories.
3. Design before building pages.
4. Build real functionality, not mock-only interfaces.
5. Maintain a consistent architecture.
6. Prioritize privacy and security.
7. Test important workflows.
8. Keep the interface polished and uncluttered.
9. Commit meaningful work regularly.
10. Maintain documentation throughout development.
11. Verify production deployment.
12. Never claim unimplemented features are complete.

Work incrementally, but do not stop after creating a landing page or dashboard shell.

Do not sacrifice engineering quality to reach the 220-commit target.

When a feature cannot be implemented reliably, document the limitation and provide a realistic implementation plan rather than pretending it works.

**The final result must feel like a mature developer tool that people would genuinely want to install, recommend, contribute to, and use every day.**

**Build Bugloom to be useful first, beautiful second, and exceptional in both.**

---

# 21. IMPROVEMENTS AND CLARIFICATIONS

These sections add to sections 1–20. They do not remove or replace any requirement.

## 21.1 MVP Milestone

Within the phases in section 12, reach this working path as early as possible:

`Create project → install SDK → record → ingest → replay → see the grouped error`

Deploy it, and test it with a separate example application, before expanding any one part of it.

## 21.2 Performance Budgets

These are starting targets. Measure them in CI or a benchmark script and revise them with evidence.

| Measure | Target |
|---|---|
| SDK initial script, gzipped | under 60 KB |
| Main-thread tasks caused by the SDK | none over 50 ms |
| Event batch, compressed | under 512 KB |
| Flush interval | 5 s or less, and on page hide |
| Replay of a 5-minute session, first frame | under 2 s on a laptop |

## 21.3 Ingestion Constraints

- Vercel Functions limit request body size (4.5 MB). Upload large snapshots directly to object storage with short-lived signed URLs.
- `sendBeacon` and `fetch` with `keepalive` allow only about 64 KB, so flush regularly and never rely on one final upload.
- Deduplicate on `(sessionId, sequence)`.
- Retry with exponential backoff and a bounded buffer. Drop data visibly rather than growing memory without limit.

## 21.4 SDK Key Model

- Any key shipped in a browser is public. The SDK key must be **write-only**: it can submit events and can never read them.
- Management keys are separate, server-side only, and revocable.
- Domain allowlists reduce misuse but can be spoofed outside a browser, so also apply rate limits and per-project quotas.

## 21.5 Source Maps

Production stack traces are usually minified. Add authenticated source-map upload per release, resolve traces on the server, and never expose source maps publicly.

## 21.6 Privacy Verification

- Mask all input values by default; unmasking is an explicit opt-in per element.
- Keep an automated test that types known fake secrets into the example app and fails if any of them appear in a payload, database row or storage object.
- Redact secrets found in console messages, error messages and URL paths, not only in headers and query strings.

## 21.7 Threats to Test

| Threat | Required defence |
|---|---|
| Malicious recorded DOM runs script in replay | Sandboxed iframe with scripts disabled, strict CSP |
| One project reads another's data | Row-level security plus cross-tenant tests |
| Event flooding | Rate limits, size limits, quotas |
| Leaked share link | Expiry, revocation, unguessable tokens |

## 21.8 Definition of Done (every feature)

- Works with real data.
- Has loading, empty and error states.
- Has tests for the main path and at least one failure.
- Is keyboard accessible.
- Is documented, with known limitations recorded in `docs/DEVELOPMENT_LOG.md`.

## 21.9 Commit Discipline

The 220 figure in section 13 never outranks its own honesty rules. If coherent work ends at a lower number, report the real number.

---

# 22. README AND REPOSITORY PRESENTATION

The GitHub repository must make an exceptional first impression.

The README is not an afterthought or a basic documentation file. It is Bugloom's primary introduction, product presentation, installation guide and entry point for the developer community.

Treat it as a carefully designed product experience.

## 22.1 README Design

Create a premium, professionally structured README.md.

The visual identity must match the actual Bugloom website.

Include:

### A. Brand Header

- Distinctive Bugloom logo or wordmark.
- Strong, memorable tagline.
- Carefully designed visual header.
- Concise product description.
- Relevant badges.
- Primary links to documentation, demo and repository.

Avoid excessive badges and decorative elements.

### B. Product Demonstration

The README must demonstrate the actual product.

Include:

- High-quality application screenshots.
- Session replay interface.
- Investigation workspace.
- Error monitoring interface.
- Timeline and event inspection.
- A short product demonstration GIF or video.

Images must represent real implemented functionality.

Use optimized images and avoid unnecessarily large GIFs.

### C. Clear Product Introduction

Explain:

- What Bugloom is.
- What problem it solves.
- Why developers need it.
- How it differs from existing alternatives.
- Who should use it.

A visitor should understand the product within seconds.

### D. Key Capabilities

Present the most important capabilities using concise descriptions and carefully selected visuals.

Cover:

- Browser session recording.
- Session replay.
- Error monitoring.
- Network inspection.
- Console inspection.
- Bug investigation.
- Privacy-first capture.
- Developer integrations.

Only advertise functionality that has actually been implemented.

### E. Quick Start

Provide a genuinely working installation guide.

Include:

- Prerequisites.
- Installation commands.
- SDK initialization.
- Environment configuration.
- Project setup.
- Running the application locally.
- A minimal integration example.

Every command must be tested against the actual repository.

### F. Architecture

Include a clear architecture diagram.

Explain the relationships between:

- Capture SDK.
- Event ingestion.
- Event processing.
- Storage.
- Replay engine.
- Web application.

Explain important technical decisions without overwhelming readers.

### G. Screenshots and Feature Documentation

Organize screenshots into meaningful sections.

Use consistent dimensions, carefully chosen crops and readable content.

Do not fill the README with repetitive screenshots.

### H. Privacy and Security

Clearly explain:

- What is captured.
- What is excluded.
- How sensitive information is masked.
- How recordings are stored.
- How data can be deleted.
- How access is controlled.

Link to SECURITY.md and the detailed privacy documentation.

### I. Technology Stack

List the actual technologies used, with links to their official projects.

Avoid listing technologies that are merely planned.

### J. Roadmap

Provide a concise, maintained roadmap.

Separate:

- Completed features.
- In-progress features.
- Planned features.

Never present planned functionality as completed.

### K. Community and Contributions

Include:

- Contribution instructions.
- Issue reporting.
- Feature requests.
- Development setup.
- Code of conduct.
- Security reporting.
- Discussions or community links.

Make the first contribution approachable.

### L. License and Footer

Include the project's actual license, attribution and relevant links.

Finish with a clean, memorable closing statement.

## 22.2 README Quality Requirements

The README must:

- Render correctly on GitHub.
- Be visually consistent with Bugloom's branding.
- Use meaningful headings and navigation.
- Include a table of contents where appropriate.
- Use readable code blocks.
- Avoid unnecessarily long paragraphs.
- Avoid excessive emoji.
- Avoid broken links and images.
- Avoid fabricated metrics or testimonials.
- Avoid unsupported feature claims.
- Work on both desktop and mobile GitHub interfaces.

## 22.3 Supporting Repository Documentation

Maintain a coherent documentation ecosystem:

- README.md — Main project introduction.
- GOAL.md — Product and engineering specification.
- CONTRIBUTING.md — Contribution workflow.
- CODE_OF_CONDUCT.md — Community standards.
- SECURITY.md — Security reporting.
- LICENSE — Open-source license.
- CHANGELOG.md — Release history.
- ROADMAP.md — Product direction.
- docs/ARCHITECTURE.md — Technical architecture.
- docs/GETTING_STARTED.md — Development setup.
- docs/PRIVACY.md — Data capture and privacy.
- docs/SDK.md — SDK integration.
- docs/API.md — API documentation.

Avoid duplicating the same information across documents. Use links to keep documentation maintainable.

## 22.4 README Implementation Workflow

Do not write the final README using assumptions before the product exists.

Follow this order:

1. Establish brand identity.
2. Build the actual application interface.
3. Implement the main product workflows.
4. Capture genuine product screenshots.
5. Verify installation and quick-start commands.
6. Create the architecture diagram.
7. Document implemented capabilities.
8. Write the final README.
9. Test all links, images and commands.
10. Review the README as if encountering Bugloom for the first time.

The README should evolve alongside the implementation.

**Final standard:** A developer visiting Bugloom's GitHub repository should immediately understand its value, see the quality of the product, trust its engineering, and know exactly how to try it or contribute.
