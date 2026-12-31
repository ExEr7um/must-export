import { ofetch } from "ofetch"

/** Must rejects requests with more IDs */
export const MUST_MAX_IDS = 100

/** Movie, show, season or episode in Must */
export interface MustProduct {
  id: number
  poster_file_path: null | string
  release_date: null | string
  title: string
  type: string
}

/** Requests to the API of Must. Public profiles need no token, and any site can send requests */
export const mustFetch = ofetch.create({
  baseURL: "https://mustapp.com/api",
  retry: 2,
  retryDelay: 1000,
  timeout: 30 * 1000, // 30 seconds
})
