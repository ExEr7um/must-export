// @vitest-environment node
import type { ExportOptions, ExportTarget } from "~/types/export"
import type { LibraryTitle } from "~/types/library"

import { MOVIE, SHOW, UNKNOWN_MOVIE, WANTED_MOVIE } from "#tests/constants"
import createExport from "~/exporters/index"

const LIBRARY = [MOVIE, WANTED_MOVIE, SHOW, UNKNOWN_MOVIE]

const run = (
  target: ExportTarget,
  options: Partial<ExportOptions> = {},
  titles: LibraryTitle[] = LIBRARY,
) =>
  createExport(target, {
    options: { isBulkOmitted: false, timeZone: "UTC", ...options },
    titles,
    username: "user",
  })

const parse = (result: ReturnType<typeof run>) =>
  JSON.parse(result.files[0]!.content) as Record<string, unknown>[]

/** Ten movies marked in one day */
const BULK = Array.from({ length: 10 }, (_, index) => ({ ...MOVIE, id: index + 1 }))

const getBulkDates = (isBulkOmitted: boolean) =>
  parse(run("trakt", { isBulkOmitted }, [...BULK, SHOW])).map((entry) => entry.watched_at)

describe("trakt", () => {
  test("keeps the date of every movie and episode", () => {
    const entries = parse(run("trakt"))

    expect(entries).toContainEqual({
      imdb_id: "tt0000001",
      rated_at: MOVIE.watchedAt,
      rating: 8,
      title: "First Movie",
      tmdb_id: 101,
      type: "movie",
      watched_at: MOVIE.watchedAt,
      year: 2001,
    })
    expect(entries.filter(({ type }) => type === "episode")).toMatchObject([
      { episode: 1, season: 1, tmdb_id: 103, watched_at: "2024-01-01T10:00:00.000Z" },
      { episode: 2, season: 1, tmdb_id: 103, watched_at: "2024-01-05T10:00:00.000Z" },
    ])
  })

  test("exports ratings of seasons and shows", () => {
    const entries = parse(run("trakt", {}, [{ ...SHOW, rating: 10 }]))

    expect(entries).toContainEqual(
      expect.objectContaining({ rating: 9, season: { ids: { tmdb: 1031 }, number: 1 } }),
    )
    expect(entries).toContainEqual(expect.objectContaining({ rating: 10, type: "show" }))
  })

  test("puts wanted titles only in the watchlist", () => {
    const entry = parse(run("trakt")).find(({ tmdb_id: id }) => id === 102)

    expect(entry).toMatchObject({ watchlisted_at: WANTED_MOVIE.addedAt })
    expect(entry).not.toHaveProperty("watched_at")
  })

  test("reports titles Trakt cannot find", () => {
    expect(run("trakt").skipped).toStrictEqual([
      { id: 4, reason: "unmatched", title: "Unknown Movie" },
    ])
  })

  test("exports a movie without IDs when its year is known", () => {
    const movie = { ...UNKNOWN_MOVIE, releaseDate: "2020-01-01" }

    expect(run("trakt", {}, [movie]).skipped).toStrictEqual([])
  })

  test("replaces dates of bulk marks only when asked", () => {
    expect(getBulkDates(false)).not.toContain("unknown")
    expect(getBulkDates(true).filter((date) => date === "unknown")).toHaveLength(10)
    expect(getBulkDates(true)).toContain("2024-01-01T10:00:00.000Z")
  })
})

describe("letterboxd", () => {
  test("creates files for watched movies and the watchlist", () => {
    const { files, skipped } = run("letterboxd")

    expect(files.map(({ name }) => name)).toStrictEqual([
      "user-letterboxd-watched.csv",
      "user-letterboxd-watchlist.csv",
    ])
    expect(files[0]!.content).toBe(
      `tmdbID,imdbID,Title,Year,Rating10,WatchedDate,Review
101,tt0000001,First Movie,2001,8,2024-03-01,"Good, ""very"" good"
,,Unknown Movie,,,2024-05-01,
`,
    )
    expect(files[1]!.content).toContain("102,tt0000002,Second Movie,2002")
    expect(skipped).toStrictEqual([{ id: 3, reason: "unsupported", title: "First Show" }])
  })

  test("writes the day in the time zone of the user", () => {
    const { files } = run("letterboxd", { timeZone: "Europe/Moscow" })

    expect(files[0]!.content).toContain("2024-03-02")
  })

  test("splits files bigger than 1 MB", () => {
    const review = "a".repeat(600_000)
    const { files } = run("letterboxd", {}, [
      { ...MOVIE, review },
      { ...MOVIE, review },
    ])

    expect(files.map(({ name }) => name)).toStrictEqual([
      "user-letterboxd-watched-1.csv",
      "user-letterboxd-watched-2.csv",
    ])
    expect(files.every(({ content }) => content.startsWith("tmdbID,"))).toBeTruthy()
  })
})

describe("imdb", () => {
  test("creates files with ratings and the watchlist", () => {
    const { files, skipped } = run("imdb")

    expect(files[0]!.content).toContain("tt0000001,8,2024-03-01,First Movie")
    expect(files[1]!.content).toContain("1,tt0000002,2024-04-01,2024-04-01,Second Movie")
    expect(skipped.map(({ id, reason }) => [id, reason])).toStrictEqual([
      [3, "unsupported"],
      [4, "unmatched"],
    ])
  })
})

describe("simkl", () => {
  test("creates a CSV with the last episode of every show", () => {
    const { files, skipped } = run("simkl")

    expect(files[0]!.content).toBe(
      `Type,Title,Year,TMDB,IMDB_ID,Watchlist,LastEpWatched,WatchedDate,Rating
movie,First Movie,2001,101,tt0000001,completed,,2024-03-01,8
movie,Second Movie,2002,102,tt0000002,plan to watch,,,
tv,First Show,2003,103,tt0000003,watching,s1e2,2024-01-05,
movie,Unknown Movie,,,,completed,,2024-05-01,
`,
    )
    expect(skipped).toStrictEqual([])
  })

  test("creates a backup with the date of every episode", () => {
    const { archivedAs, content } = run("simkl").files[1]!

    expect(archivedAs).toBe("SimklBackup.json")
    expect(JSON.parse(content)).toMatchObject({
      movies: [
        { last_watched_at: MOVIE.watchedAt, status: "completed", user_rating: 8 },
        { added_to_watchlist_at: WANTED_MOVIE.addedAt, status: "plantowatch" },
        { movie: { title: "Unknown Movie" } },
      ],
      shows: [
        {
          seasons: [
            {
              episodes: [
                { number: 1, watched_at: "2024-01-01T10:00:00.000Z" },
                { number: 2, watched_at: "2024-01-05T10:00:00.000Z" },
              ],
              number: 1,
            },
          ],
          show: { ids: { imdb: "tt0000003", tmdb: "103" }, title: "First Show", year: 2003 },
          status: "watching",
        },
      ],
    })
  })

  test("writes unknown dates the way Simkl does", () => {
    const { files } = run("simkl", { isBulkOmitted: true }, BULK)

    expect(files[0]!.content).toContain("completed,,,8")
    expect(files[1]!.content).toContain('"last_watched_at":"1970-01-01T00:00:01Z"')
  })
})

describe("yamtrack", () => {
  test("has a row for every title, season and episode", () => {
    const { files, skipped } = run("yamtrack")

    expect(files[0]!.content).toBe(
      `media_id,source,media_type,title,image,season_number,episode_number,score,progress,status,start_date,end_date,notes,progressed_at
101,tmdb,movie,First Movie,,,,8,,Completed,,2024-03-01T21:30:00.000Z,"Good, ""very"" good",2024-03-01T21:30:00.000Z
102,tmdb,movie,Second Movie,,,,,,Planning,,,,2024-04-01T10:00:00.000Z
103,tmdb,tv,First Show,,,,,,In progress,,,,2024-01-05T10:00:00.000Z
103,tmdb,season,First Show,,1,,9,,Completed,,,,2024-01-05T10:00:00.000Z
103,tmdb,episode,First Show,,1,1,,,,,2024-01-01T10:00:00.000Z,,
103,tmdb,episode,First Show,,1,2,,,,,2024-01-05T10:00:00.000Z,,
`,
    )
    expect(skipped).toStrictEqual([{ id: 4, reason: "unmatched", title: "Unknown Movie" }])
  })
})

describe("ryot", () => {
  test("keeps the date of every movie and episode with ratings and reviews", () => {
    const result = run("ryot")

    expect(parse(result)).toStrictEqual([
      {
        entitySchemaSlug: "movie",
        events: [
          { eventSchemaSlug: "complete", occurredAt: MOVIE.watchedAt, properties: {} },
          {
            eventSchemaSlug: "review",
            occurredAt: MOVIE.reviewedAt,
            properties: { rating: 80, text: MOVIE.review },
          },
        ],
        externalId: "101",
        providerSlug: "movie.tmdb",
        title: "First Movie",
      },
      {
        entitySchemaSlug: "movie",
        events: [{ eventSchemaSlug: "backlog", occurredAt: WANTED_MOVIE.addedAt, properties: {} }],
        externalId: "102",
        providerSlug: "movie.tmdb",
        title: "Second Movie",
      },
      {
        entitySchemaSlug: "show",
        events: [
          {
            episode: { episodeNumber: 1, seasonNumber: 1, type: "show" },
            eventSchemaSlug: "progress",
            occurredAt: "2024-01-01T10:00:00.000Z",
            properties: { progressPercent: 100 },
          },
          {
            episode: { episodeNumber: 2, seasonNumber: 1, type: "show" },
            eventSchemaSlug: "progress",
            occurredAt: "2024-01-05T10:00:00.000Z",
            properties: { progressPercent: 100 },
          },
          {
            episode: { seasonNumber: 1, type: "show-season" },
            eventSchemaSlug: "review",
            occurredAt: "2024-01-05T10:00:00.000Z",
            properties: { rating: 90 },
          },
        ],
        externalId: "103",
        providerSlug: "show.tmdb",
        title: "First Show",
      },
    ])
    expect(result.skipped).toStrictEqual([{ id: 4, reason: "unmatched", title: "Unknown Movie" }])
  })

  test("marks dates of bulk marks as unknown", () => {
    const { content } = run("ryot", { isBulkOmitted: true }, BULK).files[0]!

    expect(content.match(/"dateUnknown": true/g)).toHaveLength(10)
  })
})

describe("copies", () => {
  test("keeps everything in JSON", () => {
    expect(parse(run("json"))).toMatchObject({ titles: LIBRARY, username: "user" })
  })

  test("has a row for every title, season and episode in CSV", () => {
    const { files } = run("csv", { isBulkOmitted: true })
    const rows = files[0]!.content.trim().split("\n")

    // Header, 4 titles, a season and 2 episodes
    expect(rows).toHaveLength(8)
    expect(rows).toContain(
      "episode,watching,First Show,2003-05-04,1,2,Finale,2024-01-05T10:00:00.000Z,,,,,,,103,tt0000003,",
    )
  })
})

describe("dropped shows", () => {
  const dropped = [
    { ...SHOW, droppedAt: "2024-02-01T10:00:00.000Z", status: "dropped" },
  ] satisfies LibraryTitle[]

  test("keep episodes and get their own status", () => {
    expect(parse(run("trakt", {}, dropped)).filter(({ type }) => type === "episode")).toHaveLength(
      2,
    )
    expect(JSON.parse(run("simkl", {}, dropped).files[1]!.content)).toMatchObject({
      shows: [{ last_watched_at: SHOW.watchedAt, status: "dropped" }],
    })
    expect(run("yamtrack", {}, dropped).files[0]!.content).toContain("First Show,,,,,,Dropped,")
    expect(parse(run("ryot", {}, dropped))[0]!.events).toContainEqual({
      eventSchemaSlug: "dropped",
      occurredAt: "2024-02-01T10:00:00.000Z",
      properties: {},
    })
  })
})
