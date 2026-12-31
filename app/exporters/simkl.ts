import { maxBy } from "es-toolkit"

import type { ExportContext, Exporter } from "~/exporters/context"
import type { LibraryTitle } from "~/types/library"

import { getYear } from "~/exporters/context"
import { toCsv } from "~/exporters/csv"

const COLUMNS = [
  "Type",
  "Title",
  "Year",
  "TMDB",
  "IMDB_ID",
  "Watchlist",
  "LastEpWatched",
  "WatchedDate",
  "Rating",
] as const

/** Names of lists in the CSV and in the backup */
const STATUSES: Record<LibraryTitle["status"], { backup: string; csv: string }> = {
  dropped: { backup: "dropped", csv: "dropped" },
  want: { backup: "plantowatch", csv: "plan to watch" },
  watched: { backup: "completed", csv: "completed" },
  watching: { backup: "watching", csv: "watching" },
}

/** What Simkl itself writes for "I don't remember when": https://api.simkl.org/conventions/dates */
const UNKNOWN_DATE = "1970-01-01T00:00:01Z"

/**
 * Finds the last watched episode.
 *
 * @param show - Title of the library
 * @returns Numbers of the season and the episode, or `undefined` for a movie or a show not started
 */
function findLastEpisode(show: LibraryTitle) {
  const season = maxBy(show.seasons, ({ number }) => number)
  const episode = maxBy(season?.episodes ?? [], ({ number }) => number)

  return season && episode ? { episode: episode.number, season: season.number } : undefined
}

/**
 * Creates an entry of the backup.
 *
 * @param title - Title of the library
 * @param resolveWatchedAt - Returns the date to export
 * @returns Entry with the date of every episode
 */
function toBackupEntry(title: LibraryTitle, resolveWatchedAt: ExportContext["resolveWatchedAt"]) {
  const toDate = (watchedAt?: string) => resolveWatchedAt(watchedAt) ?? UNKNOWN_DATE

  return {
    added_to_watchlist_at: title.addedAt,
    last_watched_at: title.status === "want" ? undefined : toDate(title.watchedAt),
    seasons:
      title.type === "show"
        ? title.seasons.map(({ episodes, number }) => ({
            episodes: episodes.map((episode) => ({
              number: episode.number,
              watched_at: toDate(episode.watchedAt),
            })),
            number,
          }))
        : undefined,
    status: STATUSES[title.status].backup,
    [title.type]: {
      ids: { imdb: title.imdbId, tmdb: title.tmdbId?.toString() },
      title: title.title,
      year: getYear(title),
    },
    user_rating: title.rating,
  }
}

/**
 * Creates a row of the CSV.
 *
 * @param title - Title of the library
 * @param context - Helpers
 * @returns Values by column name
 */
function toRow(title: LibraryTitle, context: ExportContext) {
  const lastEpisode = findLastEpisode(title)

  return {
    IMDB_ID: title.imdbId,
    LastEpWatched: lastEpisode && `s${lastEpisode.season}e${lastEpisode.episode}`,
    Rating: title.rating,
    Title: title.title,
    TMDB: title.tmdbId,
    Type: title.type === "movie" ? "movie" : "tv",
    WatchedDate: context.toDay(context.resolveWatchedAt(title.watchedAt)),
    Watchlist: STATUSES[title.status].csv,
    Year: getYear(title),
  }
}

/**
 * Creates files for both imports of Simkl. The CSV is free but has only the last episode of a show:
 * https://simkl.com/apps/import/csv/. A backup keeps the date of every episode but is only for PRO
 * and VIP: https://simkl.com/apps/import/json/. Its structure is the response of `/sync/all-items`:
 * https://api.simkl.org/api-reference/simkl/get-all-items
 *
 * @param context - Library and helpers
 * @returns The CSV and the backup
 */
const exportToSimkl: Exporter = (context) => {
  const { resolveWatchedAt, titles, username } = context
  const toEntries = (type: LibraryTitle["type"]) =>
    titles
      .filter((title) => title.type === type)
      .map((title) => toBackupEntry(title, resolveWatchedAt))

  return {
    files: [
      ...toCsv(
        COLUMNS,
        titles.map((title) => toRow(title, context)),
      ).map((content) => ({
        content,
        contentType: "text/csv",
        kind: "table" as const,
        name: `${username}-simkl.csv`,
      })),
      {
        archivedAs: "SimklBackup.json",
        content: JSON.stringify({ movies: toEntries("movie"), shows: toEntries("show") }),
        contentType: "application/zip",
        kind: "backup",
        name: `${username}-simkl.zip`,
      },
    ],
    // Simkl searches by title too and shows what it did not find after the import
    skipped: [],
  }
}

export default exportToSimkl
