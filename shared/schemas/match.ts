import { z } from "zod"

import { MATCHES_MAX_IDS } from "#shared/utils/matches"

/** Title from Must found in other services */
export interface Match {
  /** ID in Must */
  id: number
  imdbId: null | string
  seasons: { number: number; tmdbId: number }[]
  tmdbId: number
}

export interface MatchesResponse {
  /** Only titles that were found */
  matches: Match[]
  /** Titles that did not fit into this request. Send them again */
  pendingIds: number[]
}

/** IDs of movies and shows in Must */
export const matchesRequestSchema = z.object({
  ids: z.array(z.int().positive()).min(1).max(MATCHES_MAX_IDS),
})
