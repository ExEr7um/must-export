import type { Exporter } from "~/exporters/context"
import type { ExportFile } from "~/types/export"
import type { LibraryTitle } from "~/types/library"

import { getYear } from "~/exporters/context"
import { toCsv } from "~/exporters/csv"

const TITLE_COLUMNS = ["Title", "URL", "Title Type", "Year", "Release Date"] as const
const RATINGS_COLUMNS = ["Const", "Your Rating", "Date Rated", ...TITLE_COLUMNS] as const
const WATCHLIST_COLUMNS = ["Position", "Const", "Created", "Modified", ...TITLE_COLUMNS] as const

/**
 * Creates cells that describe a title.
 *
 * @param title - Title of the library
 * @returns Values by column name
 */
function toTitleCells(title: LibraryTitle) {
  return {
    Const: title.imdbId,
    "Release Date": title.releaseDate,
    Title: title.title,
    "Title Type": title.type === "movie" ? "Movie" : "TV Series",
    URL: `https://www.imdb.com/title/${title.imdbId}/`,
    Year: getYear(title),
  }
}

/**
 * Creates CSV files with the columns of an IMDb export. IMDb itself has no import, but other
 * services read this format. It has no place for a watched title without a rating.
 *
 * @param context - Library and helpers
 * @returns Files with ratings and the watchlist
 */
const exportToImdb: Exporter = (context) => {
  const { resolveWatchedAt, titles, toDay, username } = context
  const matched = titles.filter(({ imdbId }) => imdbId)

  const ratings = matched
    .filter(({ rating }) => rating)
    .map((title) => ({
      ...toTitleCells(title),
      "Date Rated": toDay(resolveWatchedAt(title.watchedAt)),
      "Your Rating": title.rating,
    }))

  const watchlist = matched
    .filter(({ status }) => status === "want")
    .map((title, index) => ({
      ...toTitleCells(title),
      Created: toDay(title.addedAt),
      Modified: toDay(title.addedAt),
      Position: index + 1,
    }))

  const toFiles = (kind: ExportFile["kind"], contents: string[]) =>
    contents.map((content) => ({
      content,
      contentType: "text/csv",
      kind,
      name: `${username}-imdb-${kind}.csv`,
    }))

  return {
    files: [
      ...toFiles("ratings", toCsv(RATINGS_COLUMNS, ratings)),
      ...toFiles("watchlist", toCsv(WATCHLIST_COLUMNS, watchlist)),
    ],
    skipped: titles
      .filter(({ imdbId, rating, status }) => !imdbId || (status !== "want" && !rating))
      .map(({ id, imdbId, title }) => ({
        id,
        reason: imdbId ? "unsupported" : "unmatched",
        title,
      })),
  }
}

export default exportToImdb
