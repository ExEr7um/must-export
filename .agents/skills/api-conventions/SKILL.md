---
name: api-conventions
description: Rules for the server of Must Export and requests to Must and TMDB. Use when you write or change code in `server/`, `shared/schemas`, or anything that sends requests.
---

# Server of Must Export

- A route is added only for what a browser cannot do. Routes are internal: no versions, no documentation, no CORS.
- Import helpers explicitly from `nuxt/server`, not from `h3` or `nitro`. Name the handler `defineEventHandler`.
- Validate the body with a Zod schema from `shared/schemas` through `readValidatedBody`.
- A route only validates and calls a function from `server/utils`.
- A failure of Must or TMDB is a `502` with a clear message. The browser repeats such requests itself.
- Count requests per call: Cloudflare allows 50 on the free plan. D1 allows 100 parameters per query, so pass lists as JSON through `json_each`.
- After a change in `server/db/schema`, run `bun run db:generate` and commit the migration.
