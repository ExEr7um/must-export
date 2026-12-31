import type { LibraryTitle } from "~/types/library"

/** File to download */
export interface ExportFile {
  /** Name inside a ZIP archive, for services that accept only archives */
  archivedAs?: string
  content: string
  contentType: string
  /** What is inside. `backup` and `table` hold the same library in two formats, for Simkl */
  kind: "backup" | "library" | "ratings" | "table" | "watched" | "watchlist"
  name: string
}

/** What the user chose before the export */
export interface ExportOptions {
  /**
   * Whether to export marks from days with 10 or more marks as watched on an unknown date. Copies
   * (`json` and `csv`) keep all dates anyway
   */
  isBulkOmitted: boolean
  /** IANA time zone. Used where a service accepts a date without time */
  timeZone: string
}

/** Everything needed to create files */
export interface ExportRequest {
  options: ExportOptions
  titles: LibraryTitle[]
  username: string
}

/** Result of an export */
export interface ExportResult {
  files: ExportFile[]
  skipped: SkippedTitle[]
}

/** Service or format to export to */
export type ExportTarget =
  | "csv"
  | "imdb"
  | "json"
  | "letterboxd"
  | "ryot"
  | "simkl"
  | "trakt"
  | "yamtrack"

/** Title missing from the files */
export interface SkippedTitle {
  id: number
  /** `unmatched`: not found in TMDB, `unsupported`: the service does not accept it */
  reason: "unmatched" | "unsupported"
  title: string
}
