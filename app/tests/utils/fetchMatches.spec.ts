import fetchMatches from "~/utils/fetchMatches"

describe("fetchMatches", () => {
  afterEach(() => vi.useRealTimers())

  test("waits for a minute when there are too many titles", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout"] })
    const handler = vi
      .fn<() => unknown>()
      .mockImplementationOnce(() => {
        throw createError({ status: 429 })
      })
      .mockReturnValue({ matches: [], pendingIds: [] })
    registerEndpoint("/api/matches", { handler, method: "POST" })

    const request = fetchMatches([1], vi.fn())
    await vi.waitFor(() => expect(handler).toHaveBeenCalledOnce())
    await vi.advanceTimersByTimeAsync(59 * 1000)

    expect(handler).toHaveBeenCalledOnce()

    await vi.advanceTimersByTimeAsync(1000)

    await expect(request).resolves.toStrictEqual([])
    expect(handler).toHaveBeenCalledTimes(2)
  })
})
