// @vitest-environment node
import { fetchWatchedSeasons } from "~/utils/must"

const { mustFetch } = vi.hoisted(() => ({ mustFetch: vi.fn<(url: string) => unknown>() }))

vi.mock("#shared/utils/must", () => ({ MUST_MAX_IDS: 100, mustFetch }))

const mark = (id: number, extra: object = {}) => ({
  product: { id, title: `Title ${id}` },
  user_product_info: { modified_at: "2024-01-01T10:00:00.123456Z", status: "watched", ...extra },
})

/** Mark of the second season with one watched episode */
const SEASON_MARK = mark(12, { rate: 7, user_season_info: { episodes_watched: 1 } })

/**
 * Answers like Must for a show with two seasons, two episodes each.
 *
 * @param secondSeasonStart - Number of the first episode of the second season
 * @param episodeMark - Mark of the last episode
 */
function mockShow(secondSeasonStart: number, episodeMark = mark(202)) {
  mustFetch.mockImplementation((url) => {
    if (url === "/products/1") {
      return {
        show: {
          seasons: [
            { episodes: [101, 102], number: 1, season_id: 11 },
            { episodes: [201, 202], number: 2, season_id: 12 },
          ],
        },
      }
    }

    if (url === "/products/201") return { episode: { number: secondSeasonStart } }

    return [
      mark(11, { user_season_info: { episodes_watched: 0 } }),
      SEASON_MARK,
      mark(201, { status: undefined }),
      episodeMark,
    ]
  })
}

describe("fetchWatchedSeasons", () => {
  test("returns only watched seasons and episodes with dates", async () => {
    mockShow(1)

    await expect(fetchWatchedSeasons(5, [1])).resolves.toMatchObject([
      [
        1,
        [
          {
            episodes: [{ number: 2, title: "Title 202", watchedAt: "2024-01-01T10:00:00.123Z" }],
            number: 2,
            rating: 7,
          },
        ],
      ],
    ])
  })

  test("keeps numbers of shows that count episodes through all seasons", async () => {
    mockShow(3)

    await expect(fetchWatchedSeasons(5, [1])).resolves.toMatchObject([
      [1, [{ episodes: [{ number: 4 }] }]],
    ])
  })

  test("does not date an episode later than its season", async () => {
    mockShow(1, mark(202, { modified_at: "2024-04-02T18:15:19.413Z" }))

    await expect(fetchWatchedSeasons(5, [1])).resolves.toMatchObject([
      [1, [{ episodes: [{ watchedAt: "2024-01-01T10:00:00.123Z" }] }]],
    ])
  })
})
