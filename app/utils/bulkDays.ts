import { compact, countBy } from "es-toolkit"

import type { LibraryTitle } from "~/types/library"

/** How many movies and seasons marked in one day look like a transfer of an old list */
const BULK_DAY_THRESHOLD = 10

/**
 * Creates a function that turns a date into a calendar day.
 *
 * @param timeZone - IANA time zone
 * @returns Function that returns a day as `YYYY-MM-DD`
 */
export function createDayFormatter(timeZone: string) {
  // This locale formats dates as `YYYY-MM-DD`
  const formatter = new Intl.DateTimeFormat("en-CA", {
    day: "2-digit",
    month: "2-digit",
    timeZone,
    year: "numeric",
  })

  return (date: string) => formatter.format(new Date(date))
}

/**
 * Finds days when too many movies and seasons were marked as watched to be real watch dates.
 *
 * @param titles - Titles of the library
 * @param timeZone - IANA time zone
 * @returns Days as `YYYY-MM-DD`
 */
export function findBulkDays(titles: LibraryTitle[], timeZone: string) {
  const toDay = createDayFormatter(timeZone)
  const dates = titles.flatMap(({ seasons, type, watchedAt }) =>
    type === "movie" ? [watchedAt] : seasons.map((season) => season.watchedAt),
  )
  const days = compact(dates).map((date) => toDay(date))
  const marksByDay = countBy(days, (day) => day)

  return new Set(Object.keys(marksByDay).filter((day) => marksByDay[day]! >= BULK_DAY_THRESHOLD))
}
