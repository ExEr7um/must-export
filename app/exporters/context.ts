import type { ExportRequest, ExportResult } from "~/types/export"
import type { LibraryTitle } from "~/types/library"

import { createDayFormatter, findBulkDays } from "~/utils/bulkDays"

/** What every exporter gets */
export interface ExportContext {
  /** Returns the watch date, or `undefined` if it is unknown or the user asked to omit it */
  resolveWatchedAt: (watchedAt?: string) => string | undefined
  titles: LibraryTitle[]
  /** Returns the calendar day of a date in the time zone of the user */
  toDay: (date?: string) => string | undefined
  username: string
}

/** Turns a library into files */
export type Exporter = (context: ExportContext) => ExportResult

/**
 * Prepares what exporters have in common.
 *
 * @param request - Library and options
 * @returns Context for an exporter
 */
export function createExportContext(request: ExportRequest): ExportContext {
  const { options, titles, username } = request
  const { isBulkOmitted, timeZone } = options
  const toDay = createDayFormatter(timeZone)
  const bulkDays = isBulkOmitted ? findBulkDays(titles, timeZone) : new Set<string>()

  return {
    resolveWatchedAt: (watchedAt) =>
      watchedAt && !bulkDays.has(toDay(watchedAt)) ? watchedAt : undefined,
    titles,
    toDay: (date) => (date ? toDay(date) : undefined),
    username,
  }
}

/**
 * Gets the year of release.
 *
 * @param title - Title of the library
 * @returns Year, if the release date is known
 */
export function getYear(title: LibraryTitle) {
  return title.releaseDate ? Number(title.releaseDate.slice(0, 4)) : undefined
}
