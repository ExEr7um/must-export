import type { Exporter } from "~/exporters/context"

import { toCsv } from "~/exporters/csv"

/** Without it Excel does not show Cyrillic */
const BYTE_ORDER_MARK = "\u{FEFF}"

const COLUMNS = [
  "type",
  "status",
  "title",
  "release_date",
  "season",
  "episode",
  "episode_title",
  "watched_at",
  "added_at",
  "dropped_at",
  "rating",
  "disliked",
  "review",
  "reviewed_at",
  "tmdb_id",
  "imdb_id",
  "must_id",
] as const

/**
 * Creates a full copy of the library with everything Must stores.
 *
 * @param context - Library
 * @returns One JSON file
 */
export const exportToJson: Exporter = (context) => ({
  files: [
    {
      content: JSON.stringify(
        { source: "mustapp.com", titles: context.titles, username: context.username, version: 1 },
        undefined,
        2,
      ),
      contentType: "application/json",
      kind: "library",
      name: `${context.username}-must.json`,
    },
  ],
  skipped: [],
})

/**
 * Creates the same copy as a table with a row for every movie, show, season and episode.
 *
 * @param context - Library
 * @returns One CSV file
 */
export const exportToTable: Exporter = (context) => {
  const rows = context.titles.flatMap((title) => {
    const common = {
      imdb_id: title.imdbId,
      release_date: title.releaseDate,
      status: title.status,
      title: title.title,
      tmdb_id: title.tmdbId,
    }

    return [
      {
        ...common,
        added_at: title.addedAt,
        disliked: title.isDisliked ? "true" : undefined,
        dropped_at: title.droppedAt,
        must_id: title.id,
        rating: title.rating,
        review: title.review,
        reviewed_at: title.reviewedAt,
        type: title.type,
        watched_at: title.watchedAt,
      },
      ...title.seasons.flatMap((season) => [
        {
          ...common,
          must_id: season.id,
          rating: season.rating,
          review: season.review,
          season: season.number,
          type: "season",
          watched_at: season.watchedAt,
        },
        ...season.episodes.map((episode) => ({
          ...common,
          episode: episode.number,
          episode_title: episode.title,
          season: season.number,
          type: "episode",
          watched_at: episode.watchedAt,
        })),
      ]),
    ]
  })

  return {
    files: toCsv(COLUMNS, rows).map((content) => ({
      content: BYTE_ORDER_MARK + content,
      contentType: "text/csv",
      kind: "library",
      name: `${context.username}-must.csv`,
    })),
    skipped: [],
  }
}
