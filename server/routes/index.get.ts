import { defineEventHandler, getCookie, getRequestHeader, sendRedirect } from "nuxt/server"

/** Languages of the site. Browsers list the preferred ones first */
const LOCALE = /\b(?:en|ru)\b/

/**
 * Redirects to the language that was chosen before or is preferred in the browser. The i18n module
 * can do this too, but it starts the whole Vue renderer, which does not fit into 10 ms of CPU.
 */
export default defineEventHandler((event) => {
  const languages =
    getCookie(event, "i18n_redirected") ?? getRequestHeader(event, "accept-language") ?? ""
  const locale = LOCALE.exec(languages)?.[0] ?? "en"

  return sendRedirect(event, `/${locale}/${event.url.search}`)
})
