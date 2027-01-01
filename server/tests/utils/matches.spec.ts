// @vitest-environment node
import { db, schema } from "@nuxthub/db"
import { FetchError } from "ofetch"
import { beforeEach, describe, expect, test, vi } from "vitest"
import { findMatches } from "~~/server/utils/matches"

const { mustFetch } = vi.hoisted(() => ({ mustFetch: vi.fn<() => Promise<unknown>>() }))
const findTmdbMatch = vi.fn<(product: { id: number }) => Promise<Match | undefined>>()

vi.mock("#shared/utils/must", () => ({ mustFetch }))

// A real database in memory, because most of the logic is in SQL
vi.mock("@nuxthub/db", async () => {
  const { createClient } = await import("@libsql/client")
  const { drizzle } = await import("drizzle-orm/libsql")
  const { migrate } = await import("drizzle-orm/libsql/migrator")
  const database = drizzle(createClient({ url: "file::memory:?cache=shared" }))
  await migrate(database, { migrationsFolder: "server/db/migrations/sqlite" })

  return { db: database, schema: await import("~~/server/db/schema/match") }
})

const DAY = 24 * 60 * 60 * 1000
const SEASONS = [{ number: 1, tmdbId: 11 }]

const match = (id: number, seasons: Match["seasons"] = []) => ({
  id,
  imdbId: `tt${id}`,
  seasons,
  tmdbId: id * 10,
})

/**
 * Stores a title found before.
 *
 * @param title - Title
 * @param days - How many days ago it was found
 */
async function store(title: Match, days: number) {
  await db.insert(schema.matches).values({ ...title, matchedAt: new Date(Date.now() - days * DAY) })
}

describe("findMatches", () => {
  beforeEach(async () => {
    vi.resetAllMocks()
    vi.stubGlobal("findTmdbMatch", findTmdbMatch)
    mustFetch.mockImplementation(
      (...[, { body }]: [string, { body: { ids: number[] } }] & unknown[]) =>
        Promise.resolve(body.ids.map((id) => ({ id }))),
    )
    findTmdbMatch.mockImplementation(({ id }) => Promise.resolve(match(id)))
    await db.delete(schema.matches)
  })

  test("takes known titles from the database", async () => {
    await store(match(1), 80)
    await store(match(2, SEASONS), 6)

    await expect(findMatches([1, 2])).resolves.toStrictEqual({
      matches: [match(1), match(2, SEASONS)],
      pendingIds: [],
    })
    expect(mustFetch).not.toHaveBeenCalled()
  })

  test("searches again for old titles, for shows earlier than for movies", async () => {
    await store(match(1), 91)
    await store(match(2, SEASONS), 8)
    await store(match(3), 8)
    await findMatches([1, 2, 3])

    expect(findTmdbMatch.mock.calls.map(([{ id }]) => id)).toStrictEqual([1, 2])

    // The result replaced the old one
    findTmdbMatch.mockClear()
    await findMatches([1, 2, 3])

    expect(findTmdbMatch).not.toHaveBeenCalled()
  })

  test("searches for 6 titles and returns the rest", async () => {
    const { matches, pendingIds } = await findMatches([1, 2, 3, 4, 5, 6, 7, 8, 8])

    expect(matches.map(({ id }) => id)).toStrictEqual([1, 2, 3, 4, 5, 6])
    expect(pendingIds).toStrictEqual([7, 8])
  })

  test("leaves out titles that are not in TMDB", async () => {
    findTmdbMatch.mockResolvedValue(undefined)

    await expect(findMatches([1])).resolves.toStrictEqual({ matches: [], pendingIds: [] })
  })

  test("responds with 502 when Must or TMDB is down", async () => {
    findTmdbMatch.mockRejectedValue(new FetchError("Error"))

    await expect(findMatches([1])).rejects.toMatchObject({ status: 502 })
  })
})
