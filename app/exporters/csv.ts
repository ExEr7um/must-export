type CsvCell = number | string | undefined

const SPECIAL_CHARACTERS = /[",\n\r]/

/**
 * Builds CSV files. Starts a new file with the same header when the size limit is reached.
 *
 * @template Column - Name of a column
 * @param columns - Column names in order
 * @param rows - Values by column name
 * @param maxBytes - Size limit of one file
 * @returns Contents of the files, empty if there are no rows
 */
export function toCsv<Column extends string>(
  columns: readonly Column[],
  rows: Partial<Record<Column, CsvCell>>[],
  maxBytes = Infinity,
) {
  const encoder = new TextEncoder()
  const header = `${columns.join(",")}\n`
  const files: string[] = []
  let size = 0

  for (const row of rows) {
    const line = `${columns.map((column) => toCell(row[column])).join(",")}\n`
    const lineSize = encoder.encode(line).length

    if (files.length === 0 || size + lineSize > maxBytes) {
      files.push(header)
      size = encoder.encode(header).length
    }

    files[files.length - 1] += line
    size += lineSize
  }

  return files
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
