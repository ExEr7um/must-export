import { MOVIE, PROFILE, SHOW } from "#tests/constants"
import loadLibrary from "~/utils/loadLibrary"

const { fetchTitles, fetchWatchedSeasons } = vi.hoisted(() => ({
  fetchTitles: vi.fn<() => unknown>(),
  fetchWatchedSeasons: vi.fn<() => unknown>(),
}))

vi.mock("~/utils/must", () => ({ fetchTitles, fetchWatchedSeasons }))

describe("loadLibrary", () => {
  test("asks for pending titles again and joins everything", async () => {
    const { seasons: showSeasons, ...show } = SHOW
    const seasons = showSeasons.map(({ tmdbId, ...season }) => season)
    fetchTitles.mockResolvedValue([MOVIE, { ...show, imdbId: undefined, tmdbId: undefined }])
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
    registerEndpoint("/api/v1/matches", { handler: () => responses.shift(), method: "POST" })

    const onProgress = vi.fn<(progress: number) => void>()

    const onTitles = vi.fn<(titles: object[]) => void>()

    await expect(loadLibrary(PROFILE, onProgress, onTitles)).resolves.toStrictEqual([MOVIE, SHOW])
    expect(onProgress).toHaveBeenLastCalledWith(1)
    expect(onTitles).toHaveBeenCalledOnce()
  })
})
