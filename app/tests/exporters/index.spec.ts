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
      "episode,watching,First Show,2003-05-04,1,2,Finale,2024-01-05T10:00:00.000Z,,,,,103,tt0000003,",
    )
  })
})
