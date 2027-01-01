import { partition } from "es-toolkit"

import type { Exporter } from "~/types/export"
import type { LibraryTitle } from "~/types/library"

import { toCsv } from "~/exporters/csv"
import { toDay } from "~/utils/days"
import getYear from "~/utils/getYear"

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
 * @param library - Titles and the username
 * @returns Files with ratings and the watchlist
 */
const exportToImdb: Exporter = (library) => {
  const { titles, username } = library
  const [matched, unmatched] = partition(titles, ({ imdbId }) => imdbId !== undefined)

  const ratings = matched
    .filter(({ rating }) => rating)
    .map((title) => ({
      ...toTitleCells(title),
      "Date Rated": toDay(title.watchedAt),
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

  return {
    files: [
      ...toCsv({ kind: "ratings", name: `${username}-imdb-ratings` }, RATINGS_COLUMNS, ratings),
      ...toCsv(
        { kind: "watchlist", name: `${username}-imdb-watchlist` },
        WATCHLIST_COLUMNS,
        watchlist,
      ),
    ],
    unmatched,
    unsupported: matched.filter(({ rating, status }) => status !== "want" && !rating),
  }
}

export default exportToImdb
