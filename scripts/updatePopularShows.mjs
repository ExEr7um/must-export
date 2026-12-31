/**
 * Updates `app/constants/popularShows.json`: IDs in Must of the most popular shows in TMDB. Must does
 * not list shows the user has stopped watching, so the export looks for them among these ones.
 *
 * Run it once in a few months: `bun scripts/updatePopularShows.mjs`. It takes about 5 minutes.
 */
import { chunk, limitAsync, range } from "es-toolkit"
import { writeFile } from "node:fs/promises"
import { ofetch } from "ofetch"

/** Shows on a page of TMDB */
const PAGE_SIZE = 20

/** How many shows to take from the whole world and additionally from the ones in Russian */
const LISTS = [
  { count: 2000, query: {} },
  { count: 500, query: { with_original_language: "ru" } },
]

/** How many results of a search are compared with the show */
const MAX_RESULTS = 20

const mustFetch = ofetch.create({
  baseURL: "https://mustapp.com/api",
  method: "POST",
  retry: 3,
  retryDelay: 2000,
  timeout: 30 * 1000, // 30 seconds
})

const tmdbFetch = ofetch.create({
  baseURL: "https://api.themoviedb.org/3",
  headers: { Authorization: `Bearer ${process.env.NUXT_TMDB_TOKEN}` },
  retry: 3,
  retryDelay: 1000,
})

/** Finds the ID of a show from TMDB in Must */
const findShow = limitAsync(async (show) => {
  const queries = new Set([show.name, show.original_name])

  for (const query of queries) {
    const { ids } = await mustFetch("/search/products", { body: { query } })
    if (ids.length === 0) continue

    const products = await mustFetch("/products", { body: { ids: ids.slice(0, MAX_RESULTS) } })
    // Must takes posters from TMDB, so the file name is almost an ID
    const product = products.find(
      ({ poster_file_path: poster, release_date: releaseDate, type }) =>
        type === "show" &&
        ((poster && poster === show.poster_path) ||
          (releaseDate && releaseDate === show.first_air_date)),
    )

    if (product) return product.id
  }

  console.log(`Not found in Must: ${show.name}`)
}, 4)

const pages = LISTS.flatMap(({ count, query }) =>
  range(1, count / PAGE_SIZE + 1).map((page) => ({ ...query, page })),
)
const shows = new Map()

for (const part of chunk(pages, 10)) {
  const responses = await Promise.all(
    part.map((query) =>
      tmdbFetch("/discover/tv", { query: { sort_by: "vote_count.desc", ...query } }),
    ),
  )

  const results = responses.flatMap((response) => response.results)

  for (const show of results) shows.set(show.id, show)
}

const ids = await Promise.all(shows.values().map((show) => findShow(show)))
const uniqueIds = [...new Set(ids.filter(Boolean))].toSorted((first, second) => first - second)

await writeFile("app/constants/popularShows.json", `${JSON.stringify(uniqueIds)}\n`)
console.log(`Saved ${uniqueIds.length} of ${shows.size} shows`)
