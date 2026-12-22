# Bugloom Design System & Visual Identity

## 1. Design Philosophy

Bugloom is a precision developer tool—not a generic SaaS template.
- **Warm, crisp light mode** as the default experience, paired with a **purpose-built dark mode** (not a naive color inversion).
- **Fine `1px` hairline borders** over heavy drop shadows.
- **Restrained color usage:** Coral (`#FF6B4A`) is reserved strictly for primary CTAs, error markers, and active failure indicators.
- **High-density technical clarity:** Monospace typography for stack traces, timestamps, HTTP statuses, event IDs, and console output.

## 2. Color Tokens

### Light Mode
| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#FFFFFF` | Primary page & workspace surface |
| `--bg-subtle` | `#F4F8FB` | Secondary panels, inspector sidebars |
| `--bg-ice` | `#BFDDEB` | Highlighted technical surfaces, active timeline bands |
| `--text-primary` | `#0F1F3D` | Deep Navy — primary headings, body text, brand mark |
| `--text-secondary` | `#64748B` | Slate — metadata, timestamps, secondary labels |
| `--accent-coral` | `#FF6B4A` | Primary actions, error markers, failure states |
| `--border-hairline` | `#E2E8F0` | Crisp 1px structural dividers |

### Dark Mode (`[data-theme="dark"]`)
| Token | Hex | Usage |
|---|---|---|
| `--bg-canvas` | `#091121` | Deep Navy-Black primary workspace |
| `--bg-subtle` | `#0F1F3D` | Elevated inspector panels |
| `--bg-ice` | `#162B4D` | Subtle ice-tinted active surfaces |
| `--text-primary` | `#F1F5F9` | Crisp off-white text |
| `--text-secondary` | `#94A3B8` | Muted slate metadata |
| `--accent-coral` | `#FF7A5C` | Accessible coral on dark surfaces |
| `--border-hairline` | `#1E293B` | Subtle dark structural dividers |

## 3. Typography

- **Sans-serif (`--font-sans`):** `Inter` / `Plus Jakarta Sans` — clean, legible UI hierarchy.
- **Monospace (`--font-mono`):** `JetBrains Mono` — stack traces, console output, network URLs, timestamps, event IDs.

## 4. The 11 Intentional Micro-Interactions

Implemented as reusable components in `@bugloom/ui` using Motion for React, all respecting `prefers-reduced-motion` and touch devices:

1. `ArrowRelay` — Directional arrow shifts smoothly on hover to communicate navigation.
2. `LetterRoll` — Characters roll into new positions on state/tab transitions.
3. `SquareFill` — Progressive square fill indicating activation/recording state.
4. `TracingLine` — Precision line traces across an element to reveal focus or timeline progress.
5. `LiftAndTilt` — Subtle pointer-reactive elevation and tilt on interactive surfaces.
6. `Brackets` — Technical `[ ]` brackets expand around an active or focused item.
7. `ToSent` — Action button transitions cleanly into a confirmed sent/copied state.
8. `SelectionHop` — Spring-physics selection indicator hops between tab/filter options.
9. `PlusToCross` — `+` icon morphs into `×` when toggling drawers/modals/accordions.
10. `PenUnderline` — Crisp underline draws beneath interactive links/headings.
11. `CursorRing` — Subtle cursor-following ring responding to interactive targets (disabled on touch).
