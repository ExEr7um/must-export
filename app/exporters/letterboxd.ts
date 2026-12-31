import type { Exporter } from "~/exporters/context"
import type { ExportFile } from "~/types/export"

import { getYear } from "~/exporters/context"
import { toCsv } from "~/exporters/csv"

/** Letterboxd accepts files up to 1 MB */
const MAX_FILE_BYTES = 1_000_000

const WATCHLIST_COLUMNS = ["tmdbID", "imdbID", "Title", "Year"] as const
const WATCHED_COLUMNS = [...WATCHLIST_COLUMNS, "Rating10", "WatchedDate", "Review"] as const

/**
 * Creates files for the CSV import of Letterboxd: https://letterboxd.com/about/importing-data/
 *
 * @param context - Library and helpers
 * @returns Files with watched movies and the watchlist
 */
const exportToLetterboxd: Exporter = (context) => {
  const { resolveWatchedAt, titles, toDay, username } = context
  const rows = titles
    .filter(({ type }) => type === "movie")
    .map((movie) => ({
      imdbID: movie.imdbId,
      isWatched: movie.status !== "want",
      Rating10: movie.rating,
      Review: movie.review,
      Title: movie.title,
      tmdbID: movie.tmdbId,
      WatchedDate: toDay(resolveWatchedAt(movie.watchedAt)),
      Year: getYear(movie),
    }))

  const toFiles = (kind: ExportFile["kind"], contents: string[]) =>
    contents.map((content, index): ExportFile => {
      const part = contents.length > 1 ? `-${index + 1}` : ""

      return {
        content,
        contentType: "text/csv",
        kind,
        name: `${username}-letterboxd-${kind}${part}.csv`,
      }
    })

  const watched = rows.filter(({ isWatched }) => isWatched)
  const watchlist = rows.filter(({ isWatched }) => !isWatched)

  return {
    files: [
      ...toFiles("watched", toCsv(WATCHED_COLUMNS, watched, MAX_FILE_BYTES)),
      ...toFiles("watchlist", toCsv(WATCHLIST_COLUMNS, watchlist, MAX_FILE_BYTES)),
    ],
    skipped: titles
      .filter(({ type }) => type === "show")
      .map(({ id, title }) => ({ id, reason: "unsupported", title })),
  }
}

export default exportToLetterboxd
