import { FetchError } from "ofetch"

import { mustFetch } from "#shared/utils/must"

/**
 * Checks whether the server of Must responds.
 *
 * @returns Whether it responds
 */
export async function isMustUp() {
  try {
    // The official account of Must
    await mustFetch("/users/uri/must", { retry: 0, timeout: 15 * 1000 }) // 15 seconds
  } catch (error) {
    if (!(error instanceof FetchError)) throw error

    // Errors like 404 also mean that the server works
    return error.status !== undefined && error.status < 500
  }

  return true
}
