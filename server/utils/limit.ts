import type { RequestEvent } from "nuxt/server"

import { getRequestIP } from "nuxt/server"

/** https://developers.cloudflare.com/workers/runtime-apis/bindings/rate-limit/ */
interface RateLimiter {
  limit: (options: { delta: number; key: string }) => Promise<{ success: boolean }>
}

/** Request inside a Cloudflare Worker. In development there is no limiter */
interface WorkerRequest extends Request {
  runtime?: { cloudflare?: { env: { MATCHES_LIMIT?: RateLimiter } } }
}

/**
 * Checks whether an address asks for too many titles. One address can ask for 3000 a minute, see
 * `wrangler.jsonc`, so it cannot use up the daily limits of D1 alone.
 *
 * @param event - Request
 * @param count - How many titles are requested
 * @returns Whether to reject the request
 */
export async function isLimitExceeded(event: RequestEvent, count: number) {
  const { runtime }: WorkerRequest = event.req
  const limiter = runtime?.cloudflare?.env.MATCHES_LIMIT
  const result = await limiter?.limit({ delta: count, key: getRequestIP(event) ?? "" })

  return result?.success === false
}
