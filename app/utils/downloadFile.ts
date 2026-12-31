import type { ExportFile } from "~/types/export"

/**
 * Saves a file to the device.
 *
 * @param file - File from an exporter
 */
export default async function (file: ExportFile) {
  const url = URL.createObjectURL(new Blob([await getContent(file)], { type: file.contentType }))
  const link = document.createElement("a")

  link.href = url
  link.download = file.name
  link.click()

  URL.revokeObjectURL(url)
}

/**
 * Packs the content into a ZIP archive if the service accepts only archives.
 *
 * @param file - File from an exporter
 * @returns Content to save
 */
async function getContent(file: ExportFile) {
  if (!file.archivedAs) return file.content

  const { strToU8, zipSync } = await import("fflate")

  return zipSync({ [file.archivedAs]: strToU8(file.content) })
}
