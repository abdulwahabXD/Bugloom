# Getting Started with Bugloom

Bugloom is a privacy-first browser session replay, error monitoring, and bug investigation platform. It runs locally with zero paid external services using a file-backed store (`.bugloom-data/store.json`) seeded with a synthetic demo project.

## Prerequisites

- **Node.js** `>= 20.0.0`
- **npm** `>= 10.0.0`

## Installation

```bash
git clone https://github.com/abdulwahabXD/Bugloom.git
cd Bugloom
npm install
npm run build
```

## Running Locally

Start the Next.js web application:

```bash
npm run dev
```

Open `http://localhost:3000` in your browser:

1. Explore the **interactive synthetic demo** on the landing page.
2. Click **Open Workspace** (`/app`) and select **Continue with Synthetic Demo Account** (or create a local account).
3. Copy your project's write-only ingest key (`bl_ingest_...`) from **Project Settings**.

## Verification

Run the monorepo typecheck, linter, and test suite:

```bash
npm run typecheck
npm run lint
npm run test
```

## Packages Overview

| Package | Description |
| --- | --- |
| `@bugloom/capture-sdk` | Browser session replay, console, network, navigation, and exception capture |
| `@bugloom/react` | React 19 provider, `useBugloom` hook, and `BugloomErrorBoundary` |
| `@bugloom/nextjs` | Next.js App Router provider (`BugloomNextProvider`) and `reportNextError` helper |
| `@bugloom/replay-engine` | Deterministic timeline builder, HTML node sanitizer, and playback reducer |
| `@bugloom/privacy` | URL, text, header, and input masking/redaction utilities |
| `@bugloom/event-schema` | Zod schemas and TypeScript types for `BugloomEventEnvelope` |
| `@bugloom/shared` | Error fingerprinting, duration formatting, and token generation |
| `@bugloom/ui` | Shared UI primitives |
