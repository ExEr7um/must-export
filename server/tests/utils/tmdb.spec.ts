// @vitest-environment node
import { describe, expect, test, vi } from "vitest"
import { findTmdbMatch, pickSearchResult } from "~~/server/utils/tmdb"

import type { MustProduct } from "#shared/utils/must"

vi.mock("nuxt/server", () => ({ useRuntimeConfig: () => ({}) }))

const PRODUCT = {
  id: 1,
  poster_file_path: "/poster.jpg",
  release_date: "2001-05-04",
  title: "Movie",
  type: "movie",
} satisfies MustProduct

const result = (id: number, extra: object = {}) => ({ id, poster_path: "/other.jpg", ...extra })

describe("pickSearchResult", () => {
  test("prefers the same poster", () => {
    const results = [
      result(1, { release_date: "2001-05-04", title: "Movie" }),
      result(2, { poster_path: "/poster.jpg" }),
    ]

    expect(pickSearchResult(PRODUCT, results)?.id).toBe(2)
  })

  test("uses the release date of movies and shows", () => {
    expect(
      pickSearchResult(PRODUCT, [result(1), result(2, { first_air_date: "2001-05-04" })])?.id,
    ).toBe(2)
  })

  test("uses the title together with the year", () => {
    const results = [
      result(1, { release_date: "1990-01-01", title: "Movie" }),
      result(2, { original_title: "Movie", release_date: "2001-01-01" }),
    ]

    expect(pickSearchResult(PRODUCT, results)?.id).toBe(2)
  })

  test("does not guess", () => {
    expect(pickSearchResult(PRODUCT, [result(1, { title: "Movie" })])).toBeUndefined()
  })
})

describe("findTmdbMatch", () => {
  test("does not find a title deleted from TMDB", async () => {
    vi.stubGlobal("fetch", (url: string) =>
      Promise.resolve(
        url.includes("/search/")
          ? Response.json({ results: [result(1, { release_date: "2001-05-04" })] })
          : Response.json({}, { status: 404 }),
      ),
    )

    await expect(findTmdbMatch(PRODUCT)).resolves.toBeUndefined()
  })
})
