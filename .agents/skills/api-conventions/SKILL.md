---
name: api-conventions
description: Rules for the open API of Must Export and requests to Must and TMDB. Use when you write or change code in `server/`, `shared/schemas`, or anything that sends requests.
---

# API of Must Export

- A route is added only for what a browser cannot do. The site itself must use every route.
- Import helpers explicitly from `nuxt/server`, not from `h3` or `nitro`. Name the handler `defineEventHandler`.
- Validate the body with a Zod schema from `shared/schemas` through `readValidatedBody`. The same schema goes to `server/utils/openApi.ts`.
- A route only validates and calls a function from `server/utils`.
- A failure of Must or TMDB is a `502` with a clear message. The browser repeats such requests itself.
- Count requests per call: Cloudflare allows 50 on the free plan. D1 allows 100 parameters per query, so pass lists as JSON through `json_each`.
- After a change in `server/db/schema`, run `bun run db:generate` and commit the migration.
