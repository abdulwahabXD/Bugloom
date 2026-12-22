# Contributing to Bugloom

Thank you for your interest in contributing to Bugloom!

## Getting Started

1. Fork and clone the repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev
   ```
4. Run tests and typechecks before opening a pull request:
   ```bash
   npm run typecheck
   npm run lint
   npm run test
   ```

## Engineering Standards

- **Privacy first:** Never weaken default input masking, URL redaction, or header stripping.
- **No mock-only features:** Every UI feature should connect to real data/state with loading, empty, and error states.
- **Tests required:** Include unit or integration tests for new functionality and at least one failure/edge case.
- **Accessible by default:** All interactive components must support keyboard navigation and respect `prefers-reduced-motion`.

## Pull Request Process

1. Create a focused branch (`feat/...`, `fix/...`, `docs/...`).
2. Keep commits coherent and descriptive.
3. Update `docs/DEVELOPMENT_LOG.md` for significant architectural changes.
4. Ensure all CI checks pass.
