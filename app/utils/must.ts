import { chunk, keyBy } from "es-toolkit"

import type { MustProduct } from "#shared/utils/must"
import type { Profile, Season, Title } from "~/types/library"

import { MUST_MAX_IDS, mustFetch } from "#shared/utils/must"

interface MustProfile {
  id: number
  is_private: boolean
  lists?: { shows?: number[]; want?: number[]; watched?: number[] }
  name: string
  uri: string
  user_image: null | string
}

interface MustSeason {
  episodes: number[]
  number: number
  season_id: number
}

interface MustShow {
  show: null | { seasons: MustSeason[] }
}

interface MustUserProduct {
  product: MustProduct
  user_product_info: {
    is_disliked: boolean
    modified_at: null | string
    rate: null | number
    review: null | { body: string; reviewed_at: null | string }
    /** `removed`: the user has stopped watching the show */
    status: "removed" | "want" | "watched" | "watching" | null
    user_season_info?: { episodes_watched: number }
    user_show_info?: { episodes_watched: number }
  }
}

/** Which date `modified_at` is and how the status is called in the library */
const STATUSES = {
  removed: { date: "droppedAt", status: "dropped" },
  want: { date: "addedAt", status: "want" },
  watched: { date: "watchedAt", status: "watched" },
  watching: { date: "watchedAt", status: "watching" },
} as const

/**
 * Loads a public profile.
 *
 * @param username - Username in Must
 * @returns Profile with IDs of all titles
 */
export async function fetchProfile(username: string): Promise<Profile> {
  const profile = await mustFetch<MustProfile>(`/users/uri/${encodeURIComponent(username)}`)
  const { shows = [], want = [], watched = [] } = profile.lists ?? {}
  const droppedShows = profile.is_private ? [] : await fetchDroppedShows(profile.id)
  const showIds = [...shows, ...droppedShows]

  return {
    avatarUrl: profile.user_image
      ? `https://media.mustapp.me/must/account/photo/w128${profile.user_image}`
      : undefined,
    id: profile.id,
    isPrivate: profile.is_private,
    name: profile.name,
    showIds,
    titleIds: [...new Set([...showIds, ...watched, ...want])],
    username: profile.uri,
  }
}

/**
 * Loads movies and shows with the marks of the user.
 *
 * @param userId - ID of the user
 * @param ids - IDs of movies and shows
 * @returns Titles the user has marked
 */
export async function fetchTitles(userId: number, ids: number[]): Promise<Title[]> {
  const userProducts = await fetchUserProducts(userId, ids)

  return userProducts.flatMap(({ product, user_product_info: info }) => {
    if ((product.type !== "movie" && product.type !== "show") || !info.status) return []

    const { date, status } = STATUSES[info.status]

    return {
      [date]: toDateTime(info.modified_at),
      id: product.id,
      isDisliked: info.is_disliked || undefined,
      posterPath: product.poster_file_path ?? undefined,
      rating: info.rate ?? undefined,
      releaseDate: product.release_date ?? undefined,
      review: info.review?.body,
      reviewedAt: toDateTime(info.review?.reviewed_at),
      status,
      title: product.title,
      type: product.type,
    }
  })
}

/**
 * Loads watched seasons and episodes of shows.
 *
 * @param userId - ID of the user
 * @param ids - IDs of shows
 * @returns Pairs of a show ID and its seasons with watched episodes
 */
export async function fetchWatchedSeasons(
  userId: number,
  ids: number[],
): Promise<[id: number, seasons: Season[]][]> {
  const shows = await Promise.all(
    ids.map(async (id) => {
      const { show } = await mustFetch<MustShow>(`/products/${id}`)

      return { id, seasons: show?.seasons ?? [] }
    }),
  )

  const seasonMarks = await fetchUserProducts(
    userId,
    shows.flatMap(({ seasons }) => seasons.map((season) => season.season_id)),
  )

  const seasonMarksById = keyBy(seasonMarks, ({ product }) => product.id)

  const watchedShows = shows.map(({ id, seasons }) => ({
    id,
    seasons: seasons.flatMap((season) => {
      const info = seasonMarksById[season.season_id]?.user_product_info

      return info?.user_season_info?.episodes_watched ? { ...season, info } : []
    }),
  }))

  const episodeMarks = await fetchUserProducts(
    userId,
    watchedShows.flatMap(({ seasons }) => seasons.flatMap(({ episodes }) => episodes)),
  )

  const episodeMarksById = keyBy(episodeMarks, ({ product }) => product.id)

  return Promise.all(
    watchedShows.map(async ({ id, seasons }): Promise<[number, Season[]]> => [
      id,
      await Promise.all(
        seasons.map(async ({ episodes, info, number, season_id: seasonId }) => {
          const watchedEpisodes = episodes.flatMap((episodeId) => {
            const mark = episodeMarksById[episodeId]

            return mark?.user_product_info.status === "watched" ? mark : []
          })

          const numbers = await fetchEpisodeNumbers(
            watchedEpisodes.map(({ product }) => product.id),
          )

          return {
            episodes: watchedEpisodes.map(({ product, user_product_info: episodeInfo }, index) => ({
              number: numbers[index]!,
              title: product.title,
              watchedAt: getEpisodeDate(episodeInfo.modified_at, info.modified_at),
            })),
            id: seasonId,
            number,
            rating: info.rate ?? undefined,
            review: info.review?.body,
            status: info.status === "watched" ? "watched" : "watching",
            watchedAt: toDateTime(info.modified_at),
          }
        }),
      ),
    ]),
  )
}

/**
 * Finds shows the user has stopped watching. Must removes them from the lists of the profile but
 * keeps the marks, so the marks of popular shows are checked. Rare shows are not found this way.
 *
 * @param userId - ID of the user
 * @returns IDs of shows with watched episodes
 */
async function fetchDroppedShows(userId: number) {
  const { default: popularShows } = await import("~/constants/popularShows.json")
  const marks = await fetchUserProducts(userId, popularShows)

  return marks
    .filter(({ user_product_info: info }) => info.status === "removed")
    .filter(({ user_product_info: info }) => info.user_show_info?.episodes_watched)
    .map(({ product }) => product.id)
}

/**
 * Loads the number of an episode in its season.
 *
 * @param id - ID of the episode
 * @returns Number
 */
async function fetchEpisodeNumber(id: number) {
  const { episode } = await mustFetch<{ episode: { number: number } }>(`/products/${id}`)

  return episode.number
}

/**
 * Loads numbers of episodes. Must returns them only one by one, so as few as possible are requested.
 * They are not positions in the season: some anime count episodes through all seasons, and some
 * seasons have gaps, for example after a double episode.
 *
 * @param ids - IDs of episodes of one season, in order
 * @returns Numbers in the same order
 */
async function fetchEpisodeNumbers(ids: number[]) {
  if (ids.length === 0) return []

  const lastNumber = await fetchEpisodeNumber(ids.at(-1)!)
  // Most seasons are watched from the first episode without gaps
  const firstNumber = lastNumber === ids.length ? 1 : await fetchEpisodeNumber(ids[0]!)

  return lastNumber - firstNumber + 1 === ids.length
    ? ids.map((_, index) => firstNumber + index)
    : Promise.all(ids.map((id) => fetchEpisodeNumber(id)))
}

/**
 * Loads the marks of the user on movies, shows, seasons or episodes.
 *
 * @param userId - ID of the user
 * @param ids - IDs of anything that can be marked
 * @returns Marks
 */
async function fetchUserProducts(userId: number, ids: number[]) {
  const responses = await Promise.all(
    chunk(ids, MUST_MAX_IDS).map((part) =>
      mustFetch<MustUserProduct[]>(`/users/id/${userId}/products`, {
        body: { ids: part },
        method: "POST",
        query: { embed: "product,review" },
      }),
    ),
  )

  return responses.flat()
}

/**
 * Picks the watch date of an episode. On 2 April 2019 Must put that day on many episodes watched
 * before, but kept the dates of their seasons. An episode cannot be watched later than its season,
 * so the earlier date is the right one. If the season was marked again after that day, the real date
 * is lost.
 *
 * @param episodeDate - Date of the episode from Must
 * @param seasonDate - Date of its season from Must
 * @returns Watch date, if it is known
 */
function getEpisodeDate(episodeDate: null | string, seasonDate: null | string) {
  const isAfterSeason =
    episodeDate && seasonDate && Date.parse(episodeDate) > Date.parse(seasonDate)

  if (isAfterSeason) return toDateTime(seasonDate)

  return episodeDate?.startsWith("2019-04-02") ? undefined : toDateTime(episodeDate ?? seasonDate)
}

/**
 * Drops microseconds, which not every service can read.
 *
 * @param date - Date from Must
 * @returns Date with milliseconds
 */
function toDateTime(date: null | string | undefined) {
  return date ? new Date(date).toISOString() : undefined
}
