// @vitest-environment node
import type { RequestEvent } from "nuxt/server"

import { describe, expect, test, vi } from "vitest"
import { isLimitExceeded } from "~~/server/utils/limit"

const limit = vi.fn<(options: object) => Promise<{ success: boolean }>>()

/**
 * Creates a request.
 *
 * @param runtime - What Cloudflare adds to it
 * @returns Event with the request
 */
function createEvent(runtime?: object) {
  const req = Object.assign(new Request("https://example.com"), { ip: "192.0.2.1", runtime })

  return { req } as unknown as RequestEvent
}

describe("isLimitExceeded", () => {
  test.each([true, false])("asks Cloudflare about the address, success: %s", async (success) => {
    limit.mockResolvedValue({ success })
    const event = createEvent({ cloudflare: { env: { MATCHES_LIMIT: { limit } } } })

    await expect(isLimitExceeded(event, 500)).resolves.toBe(!success)
    expect(limit).toHaveBeenCalledWith({ delta: 500, key: "192.0.2.1" })
  })

  test("does not limit anything in development", async () => {
    await expect(isLimitExceeded(createEvent(), 500)).resolves.toBeFalsy()
  })
})
