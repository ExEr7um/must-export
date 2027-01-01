import { FetchError } from "ofetch"

import type { LibraryTitle, Profile } from "~/types/library"

import loadLibrary from "~/utils/loadLibrary"
import { fetchProfile } from "~/utils/must"

/** Why the library is not available */
export type LibraryError = "empty" | "failed" | "notFound" | "private"

/** How many posters are on the wall */
const MAX_POSTERS = 78

/**
 * Library of a Must profile. The state is shared, so it survives a change of language.
 *
 * @returns Profile, its titles, loading progress and a function that loads all of this
 */
export default function () {
  const profile = useState<Profile | undefined>("profile")
  /** `undefined` until everything is loaded */
  const titles = useState<LibraryTitle[] | undefined>("titles")
  /** Whether titles were searched for in TMDB. If not, only copies can be created */
  const isMatched = useState("isMatched", () => true)
  const error = useState<LibraryError | undefined>("error")
  /** Paths of posters for the wall. Appear while the library is still loading */
  const posters = useState<string[]>("posters", () => [])
  const isLoading = useState("isLoading", () => false)
  /** Finished share, from 0 to 1 */
  const progress = useState("progress", () => 0)

  /** Returns to the state before loading */
  function reset() {
    profile.value = undefined
    titles.value = undefined
    error.value = undefined
    posters.value = []
    progress.value = 0
  }

  /**
   * Loads a profile and its library. Errors get into `error`.
   *
   * @param username - Username in Must
   */
  async function load(username: string) {
    reset()
    isLoading.value = true

    try {
      profile.value = await fetchProfile(username)

      if (profile.value.isPrivate) {
        error.value = "private"
        return
      }

      if (Object.values(profile.value.lists).every((ids) => ids.length === 0)) {
        error.value = "empty"
        return
      }

      const library = await loadLibrary(
        profile.value,
        (share) => {
          progress.value = share
        },
        (loaded) => {
          const paths = loaded.flatMap(({ posterPath }) => posterPath ?? [])
          posters.value = [...posters.value, ...paths].slice(0, MAX_POSTERS)
        },
      )
      isMatched.value = library.isMatched
      titles.value = library.titles
    } catch (loadError) {
      // A single title can be missing in Must too, this does not mean that there is no profile
      const isNotFound =
        !profile.value && loadError instanceof FetchError && loadError.status === 404
      error.value = isNotFound ? "notFound" : "failed"
    } finally {
      isLoading.value = false
    }
  }

  return { error, isLoading, isMatched, load, posters, profile, progress, reset, titles }
}
