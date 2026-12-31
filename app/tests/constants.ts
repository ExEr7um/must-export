import type { LibraryTitle, Profile } from "~/types/library"

/** Watched movie with a rating and a review */
export const MOVIE: LibraryTitle = {
  id: 1,
  imdbId: "tt0000001",
  rating: 8,
  releaseDate: "2001-05-04",
  review: 'Good, "very" good',
  reviewedAt: "2024-03-01T21:30:00.000Z",
  seasons: [],
  status: "watched",
  title: "First Movie",
  tmdbId: 101,
  type: "movie",
  watchedAt: "2024-03-01T21:30:00.000Z",
}

/** Movie from the watchlist */
export const WANTED_MOVIE: LibraryTitle = {
  addedAt: "2024-04-01T10:00:00.000Z",
  id: 2,
  imdbId: "tt0000002",
  releaseDate: "2002-05-04",
  seasons: [],
  status: "want",
  title: "Second Movie",
  tmdbId: 102,
  type: "movie",
}

/** Show with one rated season */
export const SHOW: LibraryTitle = {
  id: 3,
  imdbId: "tt0000003",
  releaseDate: "2003-05-04",
  seasons: [
    {
      episodes: [
        { number: 1, title: "Pilot", watchedAt: "2024-01-01T10:00:00.000Z" },
        { number: 2, title: "Finale", watchedAt: "2024-01-05T10:00:00.000Z" },
      ],
      id: 31,
      number: 1,
      rating: 9,
      status: "watched",
      tmdbId: 1031,
      watchedAt: "2024-01-05T10:00:00.000Z",
    },
  ],
  status: "watching",
  title: "First Show",
  tmdbId: 103,
  type: "show",
  watchedAt: "2024-01-05T10:00:00.000Z",
}

/** Movie that is not in TMDB and has no release date */
export const UNKNOWN_MOVIE: LibraryTitle = {
  id: 4,
  seasons: [],
  status: "watched",
  title: "Unknown Movie",
  type: "movie",
  watchedAt: "2024-05-01T10:00:00.000Z",
}

/** Public profile with one movie and one show */
export const PROFILE: Profile = {
  id: 5,
  isPrivate: false,
  lists: { shows: [3], want: [], watched: [1] },
  name: "Jane Doe",
  username: "user",
}
