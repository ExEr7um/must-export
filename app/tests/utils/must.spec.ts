// @vitest-environment node

const { mustFetch } = vi.hoisted(() => ({ mustFetch: vi.fn<(url: string) => unknown>() }))

vi.mock("#shared/utils/must", () => ({ MUST_MAX_IDS: 100, mustFetch }))
vi.mock("~/utils/popularShows.json", () => ({ default: [1, 2, 3] }))

const mark = (id: number, extra: object = {}) => ({
  product: { id, title: `Title ${id}` },
  user_product_info: { modified_at: "2024-01-01T10:00:00.123456Z", status: "watched", ...extra },
})

/**
 * Answers like Must for a show with one season, where the first episode is not watched.
 *
 * @param numbers - Numbers of its episodes
 * @param episodeDate - Date of every watched episode
 */
function mockShow(numbers: number[], episodeDate = "2024-01-01T10:00:00.123456Z") {
  const episodes = numbers.map((_, index) => 101 + index)

  mustFetch.mockImplementation((url) => {
    if (url === "/products/1") {
      return {
        show: {
          seasons: [
            { episodes: [91], number: 0, season_id: 10 },
            { episodes, number: 1, season_id: 11 },
          ],
        },
      }
    }

    if (url.startsWith("/products/")) {
      return { episode: { number: numbers[episodes.indexOf(Number(url.split("/").at(-1)))] } }
    }

    return [
      mark(10, { user_season_info: { episodes_watched: 0 } }),
      mark(11, { rate: 7, user_season_info: { episodes_watched: 1 } }),
      ...episodes.map((id, index) =>
        mark(id, index === 0 ? { status: undefined } : { modified_at: episodeDate }),
      ),
    ]
  })
}

describe("fetchDroppedShows", () => {
  test("finds shows the user has stopped watching", async () => {
    mustFetch.mockResolvedValue([
      mark(1, { status: "removed", user_show_info: { episodes_watched: 8 } }),
      mark(2, { status: "removed", user_show_info: { episodes_watched: 0 } }),
      mark(3, { status: undefined }),
    ])

    await expect(fetchDroppedShows(5)).resolves.toStrictEqual([1])
  })
})

describe("fetchProfile", () => {
  test("collects IDs from all lists", async () => {
    mustFetch.mockResolvedValue({
      id: 5,
      is_private: false,
      lists: { shows: [4], want: [6, 7], watched: [4, 8] },
      name: "Jane",
      uri: "user",
      user_image: "/photo.jpg",
    })

    await expect(fetchProfile("user")).resolves.toStrictEqual({
      avatarUrl: "https://media.mustapp.me/must/account/photo/w128/photo.jpg",
      id: 5,
      isPrivate: false,
      name: "Jane",
      showIds: [4],
      titleIds: [4, 8, 6, 7],
      username: "user",
    })
  })

  test("accepts a private profile without lists", async () => {
    mustFetch.mockResolvedValue({ id: 5, is_private: true, name: "Jane", uri: "user" })

    await expect(fetchProfile("user")).resolves.toMatchObject({ isPrivate: true, titleIds: [] })
  })
})

describe("fetchTitles", () => {
  test("keeps the date when the user stopped watching apart from watch dates", async () => {
    const { product, user_product_info: info } = mark(1, { status: "removed" })
    mustFetch.mockResolvedValue([
      { product: { ...product, type: "show" }, user_product_info: info },
    ])

    const [title] = await fetchTitles(5, [1])

    expect(title).toMatchObject({ droppedAt: "2024-01-01T10:00:00.123Z", status: "dropped" })
    expect(title).not.toHaveProperty("watchedAt")
  })
})

describe("fetchWatchedSeasons", () => {
  test("returns only watched seasons and episodes with dates", async () => {
    mockShow([1, 2])

    await expect(fetchWatchedSeasons(5, [1])).resolves.toMatchObject([
      [
        1,
        [
          {
            episodes: [{ number: 2, title: "Title 102", watchedAt: "2024-01-01T10:00:00.123Z" }],
            number: 1,
            rating: 7,
          },
        ],
      ],
    ])
  })

  test.each([
    { name: "continue from the previous season", numbers: [53, 54, 55] },
    { name: "have a gap", numbers: [1, 3, 4, 6] },
  ])("keeps numbers of episodes that $name", async ({ numbers }) => {
    mockShow(numbers)

    const [show] = await fetchWatchedSeasons(5, [1])

    expect(show?.[1][0]?.episodes.map(({ number }) => number)).toStrictEqual(numbers.slice(1))
  })

  test("does not date an episode later than its season", async () => {
    mockShow([1, 2], "2024-04-02T18:15:19.413Z")

    await expect(fetchWatchedSeasons(5, [1])).resolves.toMatchObject([
      [1, [{ episodes: [{ watchedAt: "2024-01-01T10:00:00.123Z" }] }]],
    ])
  })

  test("does not use the day when Must lost the dates", async () => {
    mockShow([1, 2], "2019-04-02T18:15:19.413Z")

    await expect(fetchWatchedSeasons(5, [1])).resolves.toMatchObject([
      [1, [{ episodes: [{ watchedAt: undefined }] }]],
    ])
  })
})
