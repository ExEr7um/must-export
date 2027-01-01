import MustDown from "~/pages/must-down.vue"

describe("page about outages of Must", () => {
  const handler = vi.fn<() => { isUp: boolean }>()
  let wrapper: VueWrapper

  registerEndpoint("/api/status", () => handler())

  /** Waits for the end of the check */
  async function waitForCheck() {
    await vi.waitFor(() => {
      expect(wrapper.find("[data-testid=refresh]").attributes("disabled")).toBeUndefined()
    })
  }

  /** Opens the page and waits for the check */
  async function open() {
    wrapper = await mountSuspended(MustDown)
    await waitForCheck()
  }

  /** Checks again */
  async function refresh() {
    await wrapper.find("[data-testid=refresh]").trigger("click")
    await waitForCheck()
  }

  beforeEach(() => {
    clearNuxtData()
    handler.mockReset()
  })

  afterEach(() => wrapper.unmount())

  test("shows that Must responds", async () => {
    handler.mockReturnValue({ isUp: true })
    await open()

    expect(wrapper.find("[data-testid=status]").text()).toContain("Must responds")
  })

  test("checks again after an outage", async () => {
    handler.mockReturnValue({ isUp: false })
    await open()

    expect(wrapper.find("[data-testid=status]").text()).toContain("does not respond")

    handler.mockReturnValue({ isUp: true })
    await refresh()

    expect(wrapper.find("[data-testid=status]").text()).toContain("Must responds")
  })

  test("does not blame Must when the check itself failed", async () => {
    handler.mockImplementation(() => {
      throw createError({ status: 400 })
    })
    await open()

    expect(wrapper.find("[data-testid=status]").text()).toContain("Could not check")
  })
})
