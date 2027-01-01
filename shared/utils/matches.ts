/** How many titles one request accepts. Not next to the schema, so the browser does not load Zod */
export const MATCHES_MAX_IDS = 500

/**
 * How many titles one request searches for. A title takes about 1 ms of CPU, and a Cloudflare Worker
 * on the free plan has only 10 ms.
 */
export const MATCHES_MAX_SEARCHES = 6
