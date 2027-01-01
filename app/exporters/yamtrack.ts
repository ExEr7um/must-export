import { partition } from "es-toolkit"

import type { Exporter } from "~/types/export"
import type { LibraryTitle } from "~/types/library"

import { toCsv } from "~/exporters/csv"

/** Yamtrack needs every column, and fills an empty `image` from TMDB itself */
const COLUMNS = [
  "media_id",
  "source",
  "media_type",
  "title",
  "image",
  "season_number",
  "episode_number",
  "score",
  "progress",
  "status",
  "start_date",
  "end_date",
  "notes",
  "progressed_at",
] as const

const STATUSES: Record<LibraryTitle["status"], string> = {
  dropped: "Dropped",
  want: "Planning",
  watched: "Completed",
  watching: "In progress",
}

/**
 * Creates rows for a title.
 *
 * @param title - Title with an ID in TMDB
 * @returns A row for the title and for each of its seasons and episodes
 */
function toRows(title: LibraryTitle) {
  const common = { media_id: title.tmdbId, source: "tmdb", title: title.title }

  return [
    {
      ...common,
      end_date: title.type === "movie" ? title.watchedAt : undefined,
      media_type: title.type === "movie" ? "movie" : "tv",
      notes: title.review,
      progressed_at: title.addedAt ?? title.watchedAt,
      score: title.rating,
      status: STATUSES[title.status],
    },
    ...title.seasons.flatMap((season) => [
      {
        ...common,
        media_type: "season",
        notes: season.review,
        progressed_at: season.watchedAt,
        score: season.rating,
        season_number: season.number,
        status: STATUSES[season.status],
      },
      ...season.episodes.map((episode) => ({
        ...common,
        end_date: episode.watchedAt,
        episode_number: episode.number,
        media_type: "episode",
        season_number: season.number,
      })),
    ]),
  ]
}

/**
 * Creates a file for the CSV import of Yamtrack. The format is defined by its importer:
 * https://github.com/FuzzyGrim/Yamtrack/blob/dev/src/integrations/imports/yamtrack.py
 *
 * @param library - Titles and the username
 * @returns One CSV file
 */
const exportToYamtrack: Exporter = (library) => {
  const { titles, username } = library
  const [matched, unmatched] = partition(titles, ({ tmdbId }) => tmdbId !== undefined)

  return {
    files: toCsv(
      { kind: "library", name: `${username}-yamtrack` },
      COLUMNS,
      matched.flatMap((title) => toRows(title)),
    ),
    unmatched,
  }
}

export default exportToYamtrack
