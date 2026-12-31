import { z } from "zod"

/** How many titles one request accepts */
export const MAX_IDS = 500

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
  ids: z.array(z.int().positive()).min(1).max(MAX_IDS),
})
