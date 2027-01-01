import { partition } from "es-toolkit"

import type { Exporter } from "~/types/export"
import type { LibraryTitle } from "~/types/library"

import { toCsv } from "~/exporters/csv"
import { toDay } from "~/utils/days"
import getYear from "~/utils/getYear"

/** Letterboxd accepts files up to 1 MB */
const MAX_FILE_BYTES = 1_000_000

const WATCHLIST_COLUMNS = ["tmdbID", "imdbID", "Title", "Year"] as const
const WATCHED_COLUMNS = [...WATCHLIST_COLUMNS, "Rating10", "WatchedDate", "Review"] as const

/**
 * Creates a row for a movie.
 *
 * @param movie - Movie of the library
 * @returns Values by column name
 */
function toRow(movie: LibraryTitle) {
  return {
    imdbID: movie.imdbId,
    Rating10: movie.rating,
    Review: movie.review,
    Title: movie.title,
    tmdbID: movie.tmdbId,
    WatchedDate: toDay(movie.watchedAt),
    Year: getYear(movie),
  }
}

/**
 * Creates files for the CSV import of Letterboxd: https://letterboxd.com/about/importing-data/
 *
 * @param library - Titles and the username
 * @returns Files with watched movies and the watchlist
 */
const exportToLetterboxd: Exporter = (library) => {
  const { titles, username } = library
  const name = `${username}-letterboxd`
  const [movies, unsupported] = partition(titles, ({ type }) => type === "movie")
  const [watchlist, watched] = partition(movies, ({ status }) => status === "want")

  return {
    files: [
      ...toCsv(
        { kind: "watched", name: `${name}-watched` },
        WATCHED_COLUMNS,
        watched.map((movie) => toRow(movie)),
        MAX_FILE_BYTES,
      ),
      ...toCsv(
        { kind: "watchlist", name: `${name}-watchlist` },
        WATCHLIST_COLUMNS,
        watchlist.map((movie) => toRow(movie)),
        MAX_FILE_BYTES,
      ),
    ],
    unsupported,
  }
}

export default exportToLetterboxd
