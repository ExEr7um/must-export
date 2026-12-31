// @vitest-environment happy-dom
import { strFromU8, unzipSync } from "fflate"

import downloadFile from "~/utils/downloadFile"

const FILE = { content: "{}", contentType: "text/plain", kind: "library", name: "file" } as const

/**
 * Downloads a file and reads what was saved.
 *
 * @param file - File from an exporter
 * @returns Saved bytes
 */
async function save(file: Parameters<typeof downloadFile>[0]) {
  const createObjectURL = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:file")
  await downloadFile(file)
  const [blob] = createObjectURL.mock.lastCall!

  return new Uint8Array(await (blob as Blob).arrayBuffer())
}

describe("downloadFile", () => {
  test("saves the content as it is", async () => {
    expect(strFromU8(await save(FILE))).toBe("{}")
  })

  test("packs the content into an archive when the service needs it", async () => {
    const files = unzipSync(await save({ ...FILE, archivedAs: "SimklBackup.json" }))

    expect(strFromU8(files["SimklBackup.json"]!)).toBe("{}")
  })
})
