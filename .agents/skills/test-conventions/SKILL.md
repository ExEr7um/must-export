---
name: test-conventions
description: Rules for tests of Must Export with Vitest — where specs live, environment, mocks, what to check. Use when you write or edit `*.spec.ts` and test constants.
---

# Tests of Must Export

- Specs live in `app/tests/<kind>/` and `server/tests/<kind>/`, not next to the code.
- The environment is the lightest one of `node` → `happy-dom` → `nuxt` (default).
- Use `mount` if Nuxt plugins (i18n, router) are not needed, otherwise `mountSuspended`.
- Auto-imports, including Vitest and test utilities, work in every environment. Import by hand only components and constants of tests. In `server/tests` also import Vitest and what you test: auto-imports of the server do not work there.
- Find elements with `find` by `data-testid`. Import pages by path: `~/pages/...vue`.
- Shared data is in `app/tests/constants.ts` (`#tests`). Invent it: data of real profiles never gets into the repository.
- Mock only what is needed to control the result: requests, time, time zone (`vi.hoisted`).

## What to check

- For an exporter: what exactly gets into the file, what gets into `unmatched` and `unsupported`, and that no date is lost.
- For a screen: transitions between states (loading → error → retry) and what is visible at each step.
