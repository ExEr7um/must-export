---
name: dependency-update
description: Update dependencies of Must Export to the latest versions, read changelogs and adopt what is new. Use when asked to update dependencies, the lockfile or a single package.
disable-model-invocation: true
---

# Dependency update

Update dependencies to the latest versions, including the lockfile. Read the changelog of every update, find what the project can use, and use it.

- Besides `bun outdated`: `overrides`, `packageManager`, the version of Scalar in `server/api/docs.get.ts` and reusable workflows in `.github/workflows`.
- Rebuild the lockfile after all edits of `package.json`, otherwise nested old copies stay in it.
- `.nuxtrc` is updated by `NODE_ENV=test bunx nuxt prepare`, then the usual `prepare`.
- Add `bun run build` and `bunx storybook build` to the checks from `CLAUDE.md`.
