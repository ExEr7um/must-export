import type { ExportFile } from "~/types/export"

/**
 * Saves a file to the device.
 *
 * @param file - File from an exporter
 */
export default function (file: ExportFile) {
  const url = URL.createObjectURL(new Blob([file.content], { type: file.contentType }))
  const link = document.createElement("a")

  link.href = url
  link.download = file.name
  link.click()

  URL.revokeObjectURL(url)
}
