import { MOVIE, PROFILE, SHOW } from "#tests/constants"

const { fetchDroppedShows, fetchTitles, fetchWatchedSeasons } = vi.hoisted(() => ({
  fetchDroppedShows: vi.fn<() => unknown>(),
  fetchTitles: vi.fn<() => unknown>(),
  fetchWatchedSeasons: vi.fn<() => unknown>(),
}))

vi.mock("~/utils/must", () => ({ fetchDroppedShows, fetchTitles, fetchWatchedSeasons }))

describe("loadLibrary", () => {
  beforeEach(() => {
    vi.resetAllMocks()
    fetchDroppedShows.mockResolvedValue([])
  })

  test("asks for pending titles again and joins everything", async () => {
    const { seasons: showSeasons, ...show } = SHOW
    const seasons = showSeasons.map(({ tmdbId, ...season }) => season)
    // The show was changed in Must after the last episode
    fetchTitles.mockResolvedValue([MOVIE, { ...show, watchedAt: "2026-01-01T10:00:00.000Z" }])
    fetchWatchedSeasons.mockResolvedValue([[3, seasons]])

    const responses = [
      { matches: [{ id: 1, imdbId: "tt0000001", seasons: [], tmdbId: 101 }], pendingIds: [3] },
      {
        matches: [
          { id: 3, imdbId: "tt0000003", seasons: [{ number: 1, tmdbId: 1031 }], tmdbId: 103 },
        ],
        pendingIds: [],
      },
    ]
    registerEndpoint("/api/matches", { handler: () => responses.shift(), method: "POST" })

    const onProgress = vi.fn<(progress: number) => void>()

    const onTitles = vi.fn<(titles: object[]) => void>()

    await expect(loadLibrary(PROFILE, onProgress, onTitles)).resolves.toStrictEqual({
      isMatched: true,
      titles: [MOVIE, SHOW],
    })
    expect(onProgress).toHaveBeenLastCalledWith(1)
    expect(onTitles).toHaveBeenCalledOnce()
  })

  test("returns titles without IDs when the search does not work", async () => {
    fetchTitles.mockResolvedValue([MOVIE])
    fetchWatchedSeasons.mockResolvedValue([])
    registerEndpoint("/api/matches", {
      handler: () => {
        throw new Error("TMDB")
      },
      method: "POST",
    })

    await expect(loadLibrary(PROFILE, vi.fn(), vi.fn())).resolves.toMatchObject({
      isMatched: false,
      titles: [{ title: MOVIE.title, tmdbId: undefined, watchedAt: MOVIE.watchedAt }],
    })
  })

  test("adds shows the user has stopped watching", async () => {
    fetchDroppedShows.mockResolvedValue([7])
    fetchTitles.mockResolvedValue([])
    fetchWatchedSeasons.mockResolvedValue([])
    registerEndpoint("/api/matches", {
      handler: () => ({ matches: [], pendingIds: [] }),
      method: "POST",
    })

    await loadLibrary(PROFILE, vi.fn(), vi.fn())

    expect(fetchTitles).toHaveBeenCalledWith(PROFILE.id, [...PROFILE.titleIds, 7])
    expect(fetchWatchedSeasons).toHaveBeenCalledWith(PROFILE.id, [...PROFILE.showIds, 7])
  })
})
