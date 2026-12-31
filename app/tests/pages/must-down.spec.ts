import { FetchError } from "ofetch"

import MustDown from "~/pages/must-down.vue"

const { mustFetch } = vi.hoisted(() => ({ mustFetch: vi.fn<() => Promise<unknown>>() }))

vi.mock("#shared/utils/must", () => ({ mustFetch }))

/**
 * Creates an error of a request.
 *
 * @param status - Status of the response
 * @returns Error with this status
 */
function createError(status: number) {
  return Object.assign(new FetchError("Error"), { status })
}

describe("page about outages of Must", () => {
  let wrapper: VueWrapper

  /** Opens the page and waits for the check */
  async function open() {
    wrapper = await mountSuspended(MustDown)
    await flushPromises()
  }

  beforeEach(() => {
    clearNuxtData()
    vi.resetAllMocks()
  })

  afterEach(() => wrapper.unmount())

  test("shows that Must responds", async () => {
    mustFetch.mockResolvedValue({})
    await open()

    expect(wrapper.find("[data-testid=status]").text()).toContain("Must responds")
  })

  test("counts an error of the client as a response", async () => {
    mustFetch.mockRejectedValue(createError(404))
    await open()

    expect(wrapper.find("[data-testid=status]").text()).toContain("Must responds")
  })

  test("checks again after an outage", async () => {
    mustFetch
      .mockRejectedValueOnce(createError(500))
      .mockRejectedValueOnce(new FetchError("Network"))
    await open()

    expect(wrapper.find("[data-testid=status]").text()).toContain("does not respond")

    await wrapper.find("[data-testid=refresh]").trigger("click")
    await flushPromises()

    expect(wrapper.find("[data-testid=status]").text()).toContain("does not respond")

    mustFetch.mockResolvedValue({})
    await wrapper.find("[data-testid=refresh]").trigger("click")
    await flushPromises()

    expect(wrapper.find("[data-testid=status]").text()).toContain("Must responds")
  })
})
