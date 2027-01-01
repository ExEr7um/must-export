const exporters: Record<ExportTarget, Exporter> = {
  csv: exportToTable,
  imdb: exportToImdb,
  json: exportToJson,
  letterboxd: exportToLetterboxd,
  ryot: exportToRyot,
  simkl: exportToSimkl,
  trakt: exportToTrakt,
  yamtrack: exportToYamtrack,
}

/**
 * Turns a library into files for another service.
 *
 * @param target - Service to export to
 * @param library - Titles and the username
 * @returns Files and titles that did not get into them
 */
export default function createExport(target: ExportTarget, library: Library) {
  return exporters[target](library)
}
