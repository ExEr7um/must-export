import type { Exporter } from "~/exporters/context"
import type { ExportRequest, ExportTarget } from "~/types/export"

import { exportToJson, exportToTable } from "~/exporters/backup"
import { createExportContext } from "~/exporters/context"
import exportToImdb from "~/exporters/imdb"
import exportToLetterboxd from "~/exporters/letterboxd"
import exportToRyot from "~/exporters/ryot"
import exportToSimkl from "~/exporters/simkl"
import exportToTrakt from "~/exporters/trakt"
import exportToYamtrack from "~/exporters/yamtrack"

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
 * @param request - Library and options
 * @returns Files and titles that did not get into them
 */
export default function createExport(target: ExportTarget, request: ExportRequest) {
  return exporters[target](createExportContext(request))
}
