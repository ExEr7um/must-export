import { chunk, limitAsync } from "es-toolkit"

import type { Match, MatchesResponse } from "#shared/schemas/match"

import { MATCHES_MAX_IDS } from "#shared/utils/matches"

/** How many titles the server searches for at a time */
const SEARCHES_PER_REQUEST = 6

/** How many requests are sent at the same time */
const CONCURRENCY = 8

/**
 * Finds IDs of titles in TMDB and IMDb.
 *
 * @param ids - IDs of titles in Must
 * @param onProgress - Called after every request with the number of processed titles
 * @returns Found titles
 */
export default async function (ids: number[], onProgress: (count: number) => void) {
  const matches: Match[] = []

  const request = limitAsync(async (part: number[]) => {
    const response = await $fetch<MatchesResponse>("/api/matches", {
      body: { ids: part },
      method: "POST",
      retry: 2,
      // The server accepts a limited number of titles per minute, so a big library has to wait
      retryDelay: ({ response }) => (response?.status === 429 ? 60 * 1000 : 1000), // A minute or a second
    })

    matches.push(...response.matches)
    onProgress(part.length - response.pendingIds.length)

    return response.pendingIds
  }, CONCURRENCY)

  // The first requests return everything already known, the next ones search for the rest
  let parts = chunk(ids, MATCHES_MAX_IDS)

  while (parts.length > 0) {
    const pendingIds = await Promise.all(parts.map((part) => request(part)))
    parts = chunk(pendingIds.flat(), SEARCHES_PER_REQUEST)
  }

  return matches
}
