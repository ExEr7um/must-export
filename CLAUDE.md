Must Export moves the history of a public [Must](https://mustapp.com) profile to other trackers, with the watch date of every movie and episode. Nuxt 4, Nitro 3, Nuxt UI, NuxtHub (D1), Bun, Cloudflare Workers. The repository is in English; the interface is in English and Russian.

Before finishing: `bun run check`, `bun run eslint`, `bun run typecheck`, `bunx vitest run`.

## Architecture

- **The browser does almost everything.** It loads the profile straight from Must (`app/utils/must.ts`) and creates files (`app/utils/exporters`). Exporters are pure functions.
- **The server has two methods.** `POST /api/matches`: IDs of titles in Must → IDs in TMDB and IMDb. It exists to hide the TMDB token and to share a cache (`matches` in D1) between everyone. `GET /api/status` checks whether Must is down, because a browser cannot tell it from a problem of its own network. Do not add routes for what a browser can do: every call counts towards the limits of Cloudflare.
- **A Worker on the free plan can send 50 requests and use 10 ms of CPU per call.** This is why the method searches for only 6 titles at a time and returns the rest in `pendingIds`.

### What is not obvious about Must

The API is not documented. All of this was checked on live profiles:

- `modified_at` of a watched movie or episode is its watch date. The date of a season is usually the date of its last marked episode.
- On 2 April 2019 Must put that day on many old episodes, but not on their seasons. Checked on 26 profiles. About 2% of these episodes have a later season, they are exported without a date, see `getEpisodeDate`.
- `modified_at` of a show also changes without watching anything, so its watch date is the date of the last episode.
- A show the user has stopped watching gets the status `removed` and disappears from the lists of the profile, but its marks stay. There is no list of such shows, so the marks of popular ones are checked, see `fetchDroppedShows`. `bun scripts/updatePopularShows.mjs` updates the popular ones.
- One request accepts up to 100 IDs, of movies, shows, seasons and episodes alike.
- A season has only IDs of its episodes, almost always in order. Their numbers can have gaps or continue from the previous season, and Must returns them only one by one, see `fetchEpisodeNumbers`.
- Must takes posters from TMDB, so the file name of a poster identifies a title better than its name.

### Adding a service

1. An exporter in `app/utils/exporters` and its name in `ExportTarget` and `exporters`.
2. A card in `ExportTargets.vue`, instructions in `ExportFiles.vue`.
3. If a service accepts only episodes, write the date to every episode. If it cannot store something, return it in `unsupported`, so the user sees it.
4. Check the format against the code or the documentation of the service, not against examples from the internet.

## Simplicity

Deliver the simplest solution that covers the main scenario.

- **Change the cause, do not work around it.** Any code can be rewritten. If an old rule needs `watch`, hooks and flags around it, change the rule.
- **Do not write code for a rare case with a small consequence:** an extra request, a skeleton, an extra click. Mention it in the answer. Loss of data and security are always covered.
- **Discuss a requirement that makes the code much more complex first:** what it costs and what happens without it.
- **Tests cover the behavior from the task.** Do not rewrite existing ones without a reason.

Before finishing, reread the diff and ask about every part: what breaks without it? If the answer is nothing or a rare trifle, remove it.

## Comments

Write for someone who opens the file in half a year, not for a reviewer.

Comment on:

- **blocks of markup and groups in code** with a short label: `<!-- Files -->`;
- **a reason the code does not show:** a constraint, an external effect;
- **a value that is hard to read:** `30 * 1000 // 30 seconds`;
- **props, types, constants and functions** with JSDoc.

Do not comment on what the next line does, on the choice of an API that is visible in the code, or on the edit itself.

## Variables and state

- One entity is one variable. Do not extract what is used once and reads well in place.
- Do not split the data of one object into a `ref` per field.
- Primitives go to `shallowRef`. Objects and arrays go to `ref` if their fields change separately.

## Names

- A component is a noun for what it shows, without extra suffixes: `ExportFiles`, not `ExportFilesList`.
- A variable is named after the subject, not the widget: `target`, not `selectedCard`.

## Imports

Rely on auto-imports. Functions and constants live in `app/utils` (subfolders too), `shared/utils` and `server/utils`, types in `app/types` and `shared/types`, so they need no imports. Import by hand only packages and what Nuxt does not see, by aliases: `~`, `~~`, `#shared`, `#tests`. No relative paths.

## Decisions

- Confirm anything unusual for Vue and Nuxt with the documentation first.
- Before writing your own logic, check VueUse and `es-toolkit` for a ready function.
