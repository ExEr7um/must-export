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
