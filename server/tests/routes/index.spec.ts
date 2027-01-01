// @vitest-environment node
import type { RequestEvent } from "nuxt/server"

import { describe, expect, test } from "vitest"
import redirect from "~~/server/routes/index.get"

/**
 * Opens the main address.
 *
 * @param headers - Headers of the browser
 * @returns Where it redirects to
 */
function open(headers: Record<string, string>) {
  const url = new URL("https://example.com/?from=test")
  const event = { req: new Request(url, { headers }), res: { headers: new Headers() }, url }
  redirect(event as unknown as RequestEvent)

  return event.res.headers.get("location")
}

describe("main address", () => {
  test.each<{ headers: Record<string, string>; locale: string }>([
    { headers: { "accept-language": "ru-RU,ru;q=0.9,en;q=0.8" }, locale: "ru" },
    { headers: { "accept-language": "de-DE,en;q=0.8,ru;q=0.7" }, locale: "en" },
    { headers: { "accept-language": "de-DE" }, locale: "en" },
    { headers: {}, locale: "en" },
    { headers: { "accept-language": "en-US", cookie: "i18n_redirected=ru" }, locale: "ru" },
  ])("redirects $headers to $locale", ({ headers, locale }) => {
    expect(open(headers)).toBe(`/${locale}/?from=test`)
  })
})
