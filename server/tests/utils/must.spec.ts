// @vitest-environment node
import { FetchError } from "ofetch"
import { describe, expect, test, vi } from "vitest"
import { isMustUp } from "~~/server/utils/must"

const { mustFetch } = vi.hoisted(() => ({ mustFetch: vi.fn<() => Promise<unknown>>() }))

vi.mock("#shared/utils/must", () => ({ mustFetch }))

describe("isMustUp", () => {
  test("is true when Must responds", async () => {
    mustFetch.mockResolvedValueOnce({})

    await expect(isMustUp()).resolves.toBeTruthy()
  })

  test.each([
    [404, true],
    [500, false],
    [undefined, false],
  ])("status %s of an error gives %s", async (status, isUp) => {
    mustFetch.mockRejectedValueOnce(Object.assign(new FetchError("Error"), { status }))

    await expect(isMustUp()).resolves.toBe(isUp)
  })
})
