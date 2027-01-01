# Must Export

Export your [Must](https://mustapp.com) history to other trackers without losing dates. Paste a link to a public profile or its username, choose a service and download the files.

**[Open Must Export](https://must.exer7um.com)**

![The start page of Must Export](.github/preview.jpg)

## What goes where

| Target      | Movies | Episodes with dates                     | Ratings                   | Reviews | Watchlist |
| ----------- | ------ | --------------------------------------- | ------------------------- | ------- | --------- |
| Trakt       | Yes    | Yes                                     | Movies, shows and seasons | No      | Yes       |
| Letterboxd  | Yes    | No, movies only                         | Movies                    | Yes     | Yes       |
| Simkl       | Yes    | With PRO or VIP, otherwise the last one | Movies and shows          | No      | Yes       |
| Yamtrack    | Yes    | Yes                                     | Movies, shows and seasons | Yes     | Yes       |
| Ryot        | Yes    | Yes                                     | Movies, shows and seasons | Yes     | Yes       |
| IMDb format | Rated  | No                                      | Movies and shows          | No      | Yes       |
| JSON, CSV   | Yes    | Yes                                     | Everything                | Yes     | Yes       |

Must has no "unknown date", so people who moved an old list there have dozens of titles marked in one day. Such days are found, and you can export them without a date.

Shows you have stopped watching are exported too. Must hides them from the profile, so they are looked for among 2,500 popular shows, and a rare one may be missing.

## How it works

The browser loads the profile straight from Must and creates the files itself. The server finds titles in TMDB: it hides the token and keeps a cache, so popular titles are searched for once for everyone. It also checks whether Must is down.

## Development

You need [Bun](https://bun.sh) (the version is in `packageManager` of `package.json`) and a free [TMDB token](https://www.themoviedb.org/settings/api).

```bash
cp .env.example .env # put the token into NUXT_TMDB_TOKEN
bun install
bun run dev
```

| Command               | What it does                                     |
| --------------------- | ------------------------------------------------ |
| `bun run test`        | Tests                                            |
| `bun run check`       | Formatting                                       |
| `bun run eslint`      | Linting                                          |
| `bun run typecheck`   | Types                                            |
| `bun run db:generate` | A migration after a change in `server/db/schema` |

## Deployment

The app runs on Cloudflare Workers with a D1 database. The free plan is enough.

```bash
bunx wrangler d1 create must-export # put `database_id` and your domain into wrangler.jsonc
bun run build
bun run deploy
bunx wrangler secret put NUXT_TMDB_TOKEN --config .output/server/wrangler.json
```

New versions are released with the **Release** workflow on GitHub. It writes the changelog, creates a version and updates the `release` branch, which Cloudflare builds and deploys.

Restart the dev server after a build: NuxtHub keeps the connection to the database in `node_modules`, and the build replaces it with D1.

## Contributing

Issues and pull requests are welcome. [CLAUDE.md](CLAUDE.md) describes the architecture, what is known about the API of Must and [how to add a service](CLAUDE.md#adding-a-service).

## Credits

This product uses the TMDB API but is not endorsed or certified by TMDB. The project is not affiliated with Must or the services it exports to.

## License

[MIT](LICENSE)
