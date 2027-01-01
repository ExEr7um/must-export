import { partition } from "es-toolkit"

import type { Exporter } from "~/types/export"
import type { LibraryTitle, Season } from "~/types/library"

/** Ryot needs a date in every event, even in one with `dateUnknown` */
const NO_DATE = new Date(0).toISOString()

/**
 * Creates everything that happened with a title.
 *
 * @param title - Title of the library
 * @returns Events
 */
function toEvents(title: LibraryTitle) {
  if (title.status === "want") {
    return [{ eventSchemaSlug: "backlog", occurredAt: title.addedAt ?? NO_DATE, properties: {} }]
  }

  return [
    ...(title.type === "movie" ? [toWatch("complete", title.watchedAt)] : []),
    ...title.seasons.flatMap((season) => [
      ...season.episodes.map((episode) => ({
        ...toWatch("progress", episode.watchedAt),
        episode: { episodeNumber: episode.number, seasonNumber: season.number, type: "show" },
      })),
      ...toReviews(season, season.watchedAt).map((review) => ({
        ...review,
        episode: { seasonNumber: season.number, type: "show-season" },
      })),
    ]),
    ...toReviews(title, title.reviewedAt ?? title.watchedAt),
    ...(title.status === "dropped"
      ? [{ eventSchemaSlug: "dropped", occurredAt: title.droppedAt ?? NO_DATE, properties: {} }]
      : []),
  ]
}

/**
 * Creates a review. Ryot keeps ratings in reviews too.
 *
 * @param subject - Title or season
 * @param date - Date of the review
 * @returns One event, or nothing if there is no rating and no text
 */
function toReviews(subject: LibraryTitle | Season, date?: string) {
  const { rating, review } = subject

  if (!rating && !review) return []

  return [
    {
      eventSchemaSlug: "review",
      occurredAt: date ?? NO_DATE,
      // Ratings of Ryot are from 0 to 100
      properties: { rating: rating && rating * 10, text: review },
    },
  ]
}

/**
 * Creates a mark about a movie or an episode.
 *
 * @param slug - Event of Ryot
 * @param watchedAt - Watch date
 * @returns Event with the date
 */
function toWatch(slug: "complete" | "progress", watchedAt?: string) {
  return {
    eventSchemaSlug: slug,
    occurredAt: watchedAt ?? NO_DATE,
    properties: {
      dateUnknown: watchedAt ? undefined : true,
      progressPercent: slug === "progress" ? 100 : undefined,
    },
  }
}

/**
 * Creates a file for the "Media history" import of Ryot:
 * https://github.com/IgnisDa/ryot/blob/main/apps/docs/src/content/docs/importing/media-history.mdx
 *
 * @param library - Titles and the username
 * @returns One JSON file
 */
const exportToRyot: Exporter = (library) => {
  const { titles, username } = library
  const [matched, unmatched] = partition(titles, ({ tmdbId }) => tmdbId !== undefined)
  const items = matched.map((title) => ({
    entitySchemaSlug: title.type,
    events: toEvents(title),
    externalId: String(title.tmdbId),
    providerSlug: `${title.type}.tmdb`,
    title: title.title,
  }))

  return {
    files: [
      {
        content: JSON.stringify(items, undefined, 2),
        contentType: "application/json",
        kind: "library",
        name: `${username}-ryot.json`,
      },
    ],
    unmatched,
  }
}

export default exportToRyot
