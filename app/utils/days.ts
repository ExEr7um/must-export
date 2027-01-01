import { compact, countBy } from "es-toolkit"

import type { LibraryTitle } from "~/types/library"

/** How many movies and seasons marked in one day look like a transfer of an old list */
const BULK_DAY_THRESHOLD = 10

// This locale formats dates as `YYYY-MM-DD`
const dayFormatter = new Intl.DateTimeFormat("en-CA", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
})

/**
 * Finds days when too many movies and seasons were marked as watched to be real watch dates.
 *
 * @param titles - Titles of the library
 * @returns Days as `YYYY-MM-DD`
 */
export function findBulkDays(titles: LibraryTitle[]) {
  const dates = titles.flatMap(({ seasons, type, watchedAt }) =>
    type === "movie" ? [watchedAt] : seasons.map((season) => season.watchedAt),
  )
  const marksByDay = countBy(compact(dates.map((date) => toDay(date))), (day) => day)

  return new Set(Object.keys(marksByDay).filter((day) => marksByDay[day]! >= BULK_DAY_THRESHOLD))
}

/**
 * Removes watch dates that fall on some days.
 *
 * @param titles - Titles of the library
 * @param days - Days as `YYYY-MM-DD`
 * @returns Titles where such dates are unknown
 */
export function omitDays(titles: LibraryTitle[], days: Set<string>) {
  const omit = <Item extends { watchedAt?: string }>(item: Item) =>
    days.has(toDay(item.watchedAt) ?? "") ? { ...item, watchedAt: undefined } : item

  return titles.map((title) => ({
    ...omit(title),
    seasons: title.seasons.map((season) => ({
      ...omit(season),
      episodes: season.episodes.map((episode) => omit(episode)),
    })),
  }))
}

/**
 * Turns a date into a calendar day in the time zone of the user.
 *
 * @param date - Date in ISO 8601
 * @returns Day as `YYYY-MM-DD`
 */
export function toDay(date?: string) {
  return date && dayFormatter.format(new Date(date))
}
