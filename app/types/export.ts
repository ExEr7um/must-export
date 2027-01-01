import type { LibraryTitle } from "~/types/library"

/** Turns a library into files */
export type Exporter = (library: Library) => ExportResult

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

/** Result of an export */
export interface ExportResult {
  files: ExportFile[]
  /** Titles not found in TMDB */
  unmatched?: LibraryTitle[]
  /** Titles the service does not accept */
  unsupported?: LibraryTitle[]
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

/** Library of a profile */
export interface Library {
  titles: LibraryTitle[]
  username: string
}
