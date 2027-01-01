import type { LibraryTitle } from "~/types/library"

/**
 * Gets the year of release.
 *
 * @param title - Title of the library
 * @returns Year, if the release date is known
 */
export default function (title: LibraryTitle) {
  return title.releaseDate ? Number(title.releaseDate.slice(0, 4)) : undefined
}
