import { partition } from "es-toolkit"

import type { ExportContext, Exporter } from "~/exporters/context"
import type { LibraryTitle } from "~/types/library"

import { getYear } from "~/exporters/context"

type ResolveWatchedAt = ExportContext["resolveWatchedAt"]

/**
 * Checks whether Trakt will find a title. It searches for movies by title and year on its own, but
 * needs an ID for shows.
 *
 * @param title - Title of the library
 * @returns Whether to export the title
 */
function isFindable(title: LibraryTitle) {
  const { releaseDate, tmdbId, type } = title

  return tmdbId !== undefined || (type === "movie" && releaseDate !== undefined)
}

/**
 * Creates fields that describe a title.
 *
 * @param title - Title of the library
 * @returns Fields of an entry
 */
function toMedia(title: LibraryTitle) {
  return {
    imdb_id: title.imdbId,
    title: title.title,
    tmdb_id: title.tmdbId,
    type: title.type,
    year: getYear(title),
  }
}

/**
 * Creates an entry for a watched movie.
 *
 * @param movie - Watched movie
 * @param resolveWatchedAt - Returns the date to export
 * @returns Entry with the date and the rating
 */
function toMovieEntry(movie: LibraryTitle, resolveWatchedAt: ResolveWatchedAt) {
  const watchedAt = resolveWatchedAt(movie.watchedAt)

  return {
    ...toMedia(movie),
    rated_at: movie.rating ? watchedAt : undefined,
    rating: movie.rating,
    watched_at: watchedAt ?? "unknown",
  }
}

/**
 * Creates entries for a watched show.
 *
 * @param show - Show with watched episodes
 * @param resolveWatchedAt - Returns the date to export
 * @returns An entry for every episode and for every rating of the show and its seasons
 */
function toShowEntries(show: LibraryTitle, resolveWatchedAt: ResolveWatchedAt) {
  const media = toMedia(show)

  const showRating = show.rating
    ? [{ ...media, rated_at: resolveWatchedAt(show.watchedAt), rating: show.rating }]
    : []

  // With numbers of the season and the episode Trakt reads IDs as IDs of the show
  const episodes = show.seasons.flatMap((season) =>
    season.episodes.map((episode) => ({
      ...media,
      episode: episode.number,
      season: season.number,
      type: "episode",
      watched_at: resolveWatchedAt(episode.watchedAt) ?? "unknown",
    })),
  )

  const seasonRatings = show.seasons
    .filter(({ rating, tmdbId }) => rating && tmdbId)
    .map((season) => ({
      rated_at: resolveWatchedAt(season.watchedAt),
      rating: season.rating,
      season: { ids: { tmdb: season.tmdbId }, number: season.number },
      show: {
        ids: { imdb: media.imdb_id, tmdb: media.tmdb_id },
        title: media.title,
        year: media.year,
      },
      type: "season",
    }))

  return [...showRating, ...episodes, ...seasonRatings]
}

/**
 * Creates a file for the JSON import of Trakt. The format is defined by the parser of Trakt itself:
 * https://github.com/trakt/trakt-web/blob/main/projects/client/src/lib/sections/settings/import/parsers/TraktJsonParser.ts
 *
 * @param context - Library and helpers
 * @returns One JSON file
 */
const exportToTrakt: Exporter = (context) => {
  const { resolveWatchedAt, titles, username } = context
  const [exported, unmatched] = partition(titles, (title) => isFindable(title))
  const entries = exported.flatMap<object>((title) => {
    if (title.status === "want") return { ...toMedia(title), watchlisted_at: title.addedAt }

    return title.type === "movie"
      ? toMovieEntry(title, resolveWatchedAt)
      : toShowEntries(title, resolveWatchedAt)
  })

  return {
    files: [
      {
        content: JSON.stringify(entries, undefined, 2),
        contentType: "application/json",
        kind: "library",
        name: `${username}-trakt.json`,
      },
    ],
    skipped: unmatched.map(({ id, title }) => ({ id, reason: "unmatched", title })),
  }
}

export default exportToTrakt
