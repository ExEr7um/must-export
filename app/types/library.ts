/** Watched episode */
export interface Episode {
  number: number
  title: string
  watchedAt?: string
}

/** Title with everything known about it: seasons and IDs in other services */
export interface LibraryTitle extends Title {
  imdbId?: string
  /** Empty for movies */
  seasons: (Season & { tmdbId?: number })[]
  tmdbId?: number
}

/** Public profile in Must */
export interface Profile {
  avatarUrl?: string
  id: number
  isPrivate: boolean
  name: string
  /** IDs of shows with watched episodes, without dropped ones */
  showIds: number[]
  /** IDs of titles from all lists. Empty when the profile is private */
  titleIds: number[]
  username: string
}

/** Season with watched episodes */
export interface Season {
  /** Only watched ones */
  episodes: Episode[]
  id: number
  number: number
  rating?: number
  review?: string
  /** `watched` if all episodes are watched */
  status: "watched" | "watching"
  watchedAt?: string
}

/** Movie or show with the marks of the user. All dates are ISO 8601 in UTC */
export interface Title {
  /** When the title was added to the watchlist. Only for `want` */
  addedAt?: string
  /** When the user decided to stop watching. Only for `dropped` */
  droppedAt?: string
  id: number
  isDisliked?: boolean
  /** Path of the poster in TMDB */
  posterPath?: string
  /** From 1 to 10 */
  rating?: number
  /** `YYYY-MM-DD` */
  releaseDate?: string
  review?: string
  reviewedAt?: string
  /** `dropped` only for shows */
  status: "dropped" | "want" | "watched" | "watching"
  title: string
  type: "movie" | "show"
  /** For shows, the date of the last watched episode */
  watchedAt?: string
}
