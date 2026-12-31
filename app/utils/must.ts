import { chunk, keyBy } from "es-toolkit"

import type { MustProduct } from "#shared/utils/must"
import type { Profile, Season, Title } from "~/types/library"

import { MUST_MAX_IDS, mustFetch } from "#shared/utils/must"

interface MustProductDetails {
  episode: null | { number: number }
  show: null | { seasons: MustSeason[] }
}

interface MustProfile {
  id: number
  is_private: boolean
  lists?: Profile["lists"]
  name: string
  uri: string
  user_image: null | string
}

interface MustSeason {
  episodes: number[]
  number: number
  season_id: number
}

interface MustUserProduct {
  product: MustProduct
  user_product_info: {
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
  const lists = { shows: [], want: [], watched: [], ...profile.lists }
  const droppedShows = profile.is_private ? [] : await fetchDroppedShows(profile.id)

  return {
    avatarUrl: profile.user_image
      ? `https://media.mustapp.me/must/account/photo/w128${profile.user_image}`
      : undefined,
    id: profile.id,
    isPrivate: profile.is_private,
    lists: { ...lists, shows: [...lists.shows, ...droppedShows] },
    name: profile.name,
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
  const shows = await Promise.all(ids.map(async (id) => ({ id, seasons: await fetchSeasons(id) })))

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

  return watchedShows.map(({ id, seasons }) => [
    id,
    seasons.map(({ episodes, firstEpisodeNumber, info, number, season_id: seasonId }) => ({
      episodes: episodes.flatMap((episodeId, index) => {
        const episode = episodeMarksById[episodeId]

        if (episode?.user_product_info.status !== "watched") return []

        return {
          number: firstEpisodeNumber + index,
          title: episode.product.title,
          watchedAt: getEpisodeDate(episode.user_product_info.modified_at, info.modified_at),
        }
      }),
      id: seasonId,
      number,
      rating: info.rate ?? undefined,
      review: info.review?.body,
      status: info.status === "watched" ? "watched" : "watching",
      watchedAt: toDateTime(info.modified_at),
    })),
  ])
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
 * Loads seasons of a show with the number of the first episode in each.
 *
 * Some shows, mostly anime, count episodes through all seasons: season 2 of Naruto starts with
 * episode 53. Must returns only IDs of episodes, so the first episode of the second season is
 * requested to find out which way the show is numbered.
 *
 * @param showId - ID of the show
 * @returns All seasons of the show
 */
async function fetchSeasons(showId: number) {
  const { show } = await mustFetch<MustProductDetails>(`/products/${showId}`)
  const seasons = (show?.seasons ?? []).filter(({ episodes }) => episodes.length > 0)
  // Specials are season 0 and have their own numbers
  const secondSeason = seasons.filter(({ number }) => number > 0)[1]
  const secondSeasonStart =
    secondSeason && (await mustFetch<MustProductDetails>(`/products/${secondSeason.episodes[0]}`))
  const isNumberedThrough = secondSeasonStart ? secondSeasonStart.episode?.number !== 1 : false

  let nextNumber = 1

  return seasons.map((season) => {
    if (!isNumberedThrough || season.number === 0) return { ...season, firstEpisodeNumber: 1 }

    const firstEpisodeNumber = nextNumber
    nextNumber += season.episodes.length

    return { ...season, firstEpisodeNumber }
  })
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
 * so the earlier date is the right one.
 *
 * @param episodeDate - Date of the episode from Must
 * @param seasonDate - Date of its season from Must
 * @returns Watch date
 */
function getEpisodeDate(episodeDate: null | string, seasonDate: null | string) {
  const isAfterSeason =
    episodeDate && seasonDate && Date.parse(episodeDate) > Date.parse(seasonDate)

  return toDateTime(isAfterSeason ? seasonDate : (episodeDate ?? seasonDate))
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
