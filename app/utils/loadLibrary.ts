import { attemptAsync, chunk, limitAsync, maxBy } from "es-toolkit"

import type { LibraryTitle, Profile, Title } from "~/types/library"

import { MUST_MAX_IDS } from "#shared/utils/must"
import fetchMatches from "~/utils/fetchMatches"
import { fetchTitles, fetchWatchedSeasons } from "~/utils/must"

/** Every show needs its own requests, so shows are loaded in small parts */
const SHOWS_PER_PART = 5

/** How many parts are loaded from Must at the same time */
const CONCURRENCY = 4

/**
 * Loads everything about the titles of a profile: marks, episodes and IDs in other services.
 *
 * @param profile - Profile in Must
 * @param onProgress - Called with the finished share, from 0 to 1
 * @param onTitles - Called when a part of titles is loaded, long before everything else
 * @returns All titles of the profile, and whether they were searched for in TMDB. Without IDs from
 * TMDB a copy of the history can still be saved
 */
export default async function (
  profile: Profile,
  onProgress: (progress: number) => void,
  onTitles: (titles: Title[]) => void,
): Promise<{ isMatched: boolean; titles: LibraryTitle[] }> {
  const { id: userId, lists } = profile
  const ids = [...new Set([...lists.shows, ...lists.watched, ...lists.want])]
  const total = ids.length * 2 + lists.shows.length
  let finished = 0

  /**
   * Counts loaded titles.
   *
   * @param count - How many titles were loaded
   */
  function addProgress(count: number) {
    finished += count
    onProgress(finished / total)
  }

  /**
   * Loads a list in parts.
   *
   * @template Item - What a part consists of
   * @param list - IDs of titles
   * @param size - How many titles are in a part
   * @param load - Loads one part
   * @returns Items of all parts
   */
  async function loadParts<Item>(
    list: number[],
    size: number,
    load: (userId: number, part: number[]) => Promise<Item[]>,
  ) {
    const loadPart = limitAsync(async (part: number[]) => {
      const items = await load(userId, part)
      addProgress(part.length)

      return items
    }, CONCURRENCY)

    const parts = await Promise.all(chunk(list, size).map((part) => loadPart(part)))

    return parts.flat()
  }

  const [titles, seasons, [matchesError, matches]] = await Promise.all([
    loadParts(ids, MUST_MAX_IDS, async (id, part) => {
      const loaded = await fetchTitles(id, part)
      onTitles(loaded)

      return loaded
    }),
    loadParts(lists.shows, SHOWS_PER_PART, fetchWatchedSeasons),
    attemptAsync(() => fetchMatches(ids, addProgress)),
  ])

  const seasonsById = new Map(seasons)
  const matchesById = new Map(matches?.map((match) => [match.id, match]))

  return {
    isMatched: !matchesError,
    titles: titles.map((title) => {
      const match = matchesById.get(title.id)
      const seasonIds = new Map(match?.seasons.map(({ number, tmdbId }) => [number, tmdbId]))
      const watchedSeasons = seasonsById.get(title.id) ?? []
      const lastEpisode = maxBy(
        watchedSeasons.flatMap(({ episodes }) => episodes),
        ({ watchedAt }) => (watchedAt ? Date.parse(watchedAt) : 0),
      )

      return {
        ...title,
        imdbId: match?.imdbId ?? undefined,
        seasons: watchedSeasons.map((season) => ({
          ...season,
          tmdbId: seasonIds.get(season.number),
        })),
        tmdbId: match?.tmdbId,
        // The date of a show in Must also changes without watching anything
        watchedAt: lastEpisode?.watchedAt ?? title.watchedAt,
      }
    }),
  }
}
