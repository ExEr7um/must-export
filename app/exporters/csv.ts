import type { ExportFile } from "~/types/export"

type CsvCell = number | string | undefined

const SPECIAL_CHARACTERS = /[",\n\r]/

/**
 * Builds CSV files. Starts a new file with the same header when the size limit is reached.
 *
 * @template Column - Name of a column
 * @param file - Name without an extension and what is inside
 * @param columns - Column names in order
 * @param rows - Values by column name
 * @param maxBytes - Size limit of one file
 * @returns Files, none if there are no rows
 */
export function toCsv<Column extends string>(
  file: Pick<ExportFile, "kind" | "name">,
  columns: readonly Column[],
  rows: Partial<Record<Column, CsvCell>>[],
  maxBytes = Infinity,
): ExportFile[] {
  const encoder = new TextEncoder()
  const header = `${columns.join(",")}\n`
  const contents: string[] = []
  let size = 0

  for (const row of rows) {
    const line = `${columns.map((column) => toCell(row[column])).join(",")}\n`
    const lineSize = encoder.encode(line).length

    if (contents.length === 0 || size + lineSize > maxBytes) {
      contents.push(header)
      size = encoder.encode(header).length
    }

    contents[contents.length - 1] += line
    size += lineSize
  }

  return contents.map((content, index) => {
    const part = contents.length > 1 ? `-${index + 1}` : ""

    return { content, contentType: "text/csv", kind: file.kind, name: `${file.name}${part}.csv` }
  })
}

/**
 * Prepares a value for a CSV file.
 *
 * @param value - Value of the cell
 * @returns Text of the cell, in quotes if needed
 */
function toCell(value: CsvCell) {
  const text = String(value ?? "")

  return SPECIAL_CHARACTERS.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}
