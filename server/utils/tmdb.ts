import { attemptAsync } from "es-toolkit"
import { useRuntimeConfig } from "nuxt/server"
import { FetchError, ofetch } from "ofetch"

import type { Match } from "#shared/schemas/match"
import type { MustProduct } from "#shared/utils/must"

interface TmdbDetails {
  external_ids: { imdb_id: null | string }
  seasons?: { id: number; season_number: number }[]
}

interface TmdbSearchResult {
  first_air_date?: string
  id: number
  name?: string
  original_name?: string
  original_title?: string
  poster_path: null | string
  release_date?: string
  title?: string
}

const tmdbFetch = ofetch.create({
  baseURL: "https://api.themoviedb.org/3",
  onRequest: ({ options }) => {
    options.headers.set("Authorization", `Bearer ${useRuntimeConfig().tmdbToken}`)
  },
  retry: 2,
  retryDelay: 1000,
})

/**
 * Finds a movie or a show in TMDB. Sends up to 3 requests.
 *
 * @param product - Movie or show from Must
 * @returns IDs in other services, if the title was found
 */
export async function findTmdbMatch(product: MustProduct): Promise<Match | undefined> {
  const type = product.type === "show" ? "tv" : "movie"
  const year = product.release_date?.slice(0, 4)

  const search = async (query: Record<string, string>) => {
    const { results } = await tmdbFetch<{ results: TmdbSearchResult[] }>(`/search/${type}`, {
      query: { include_adult: true, query: product.title, ...query },
    })

    return pickSearchResult(product, results)
  }

  const yearParameter = type === "tv" ? "first_air_date_year" : "year"
  const result = (year ? await search({ [yearParameter]: year }) : undefined) ?? (await search({}))

  if (!result) return undefined

  const [error, details] = await attemptAsync(() =>
    tmdbFetch<TmdbDetails>(`/${type}/${result.id}`, {
      query: { append_to_response: "external_ids" },
    }),
  )

  // The search can still return a title that is already deleted
  if (error instanceof FetchError && error.status === 404) return undefined
  if (!details) throw error

  return {
    id: product.id,
    imdbId: details.external_ids.imdb_id,
    seasons: (details.seasons ?? []).map((season) => ({
      number: season.season_number,
      tmdbId: season.id,
    })),
    tmdbId: result.id,
  }
}

/**
 * Picks the search result that is certainly the same title. A similar title is not enough: a wrong
 * movie in the history is worse than a missing one.
 *
 * @param product - Movie or show from Must
 * @param results - Search results from TMDB
 * @returns The same title in TMDB, if it is there
 */
export function pickSearchResult(product: MustProduct, results: TmdbSearchResult[]) {
  const { poster_file_path: poster, release_date: releaseDate, title } = product
  // Must takes posters from TMDB, so the file name is almost an ID
  const samePoster = results.find((result) => poster && result.poster_path === poster)

  if (samePoster || !releaseDate) return samePoster

  const getDate = (result: TmdbSearchResult) => result.release_date ?? result.first_air_date
  const getTitles = (result: TmdbSearchResult) => [
    result.title,
    result.name,
    result.original_title,
    result.original_name,
  ]

  return (
    results.find((result) => getDate(result) === releaseDate) ??
    results.find(
      (result) =>
        getDate(result)?.slice(0, 4) === releaseDate.slice(0, 4) &&
        getTitles(result).includes(title),
    )
  )
}
