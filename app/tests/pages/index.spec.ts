import { FetchError } from "ofetch"

import type { ExportTarget } from "~/types/export"

import { MOVIE, PROFILE, SHOW } from "#tests/constants"
import Index from "~/pages/index.vue"

const { fetchProfile, loadLibrary } = vi.hoisted(() => ({
  fetchProfile: vi.fn<() => Promise<unknown>>(),
  loadLibrary: vi.fn<() => Promise<unknown>>(),
}))

vi.mock("~/utils/must", () => ({ fetchProfile }))
vi.mock("~/utils/loadLibrary", () => ({ default: loadLibrary }))

describe("main page", () => {
  let wrapper: VueWrapper

  /**
   * Selects a service.
   *
   * @param target - Service to export to
   */
  async function selectTarget(target: ExportTarget) {
    await wrapper.find(`[data-testid=targets] [value=${target}]`).setValue()
  }

  /**
   * Fills the form and waits for the result.
   *
   * @param link - Text for the field
   */
  async function submit(link: string) {
    await wrapper.find("[data-testid=link]").setValue(link)
    await wrapper.find("form").trigger("submit")
    await flushPromises()
  }

  beforeEach(async () => {
    clearNuxtState()
    vi.resetAllMocks()
    fetchProfile.mockResolvedValue(PROFILE)
    loadLibrary.mockResolvedValue({ isMatched: true, titles: [MOVIE, SHOW] })
    wrapper = await mountSuspended(Index, { attachTo: document.body })
  })

  afterEach(() => wrapper.unmount())

  test("does not send a request without a username", async () => {
    await submit("https://example.com/")

    expect(fetchProfile).not.toHaveBeenCalled()
    expect(wrapper.text()).toContain("Paste mustapp.com/@username")
  })

  test("goes from a link to files", async () => {
    await submit("https://mustapp.com/@user")

    expect(fetchProfile).toHaveBeenCalledWith("user")
    expect(wrapper.findAll("[data-testid=stat]").map((stat) => stat.text())).toStrictEqual([
      "0",
      "1",
      "1",
      "2",
    ])
    expect(wrapper.find("[data-testid=files]").text()).toContain("for Trakt")

    await selectTarget("letterboxd")

    expect(wrapper.findAll("[data-testid=download]").map((button) => button.text())).toStrictEqual([
      "Download Watched",
    ])
    expect(wrapper.find("[data-testid=unsupported]").text()).toContain("left out: 1")
  })

  test("returns to the field from a library", async () => {
    await submit("user")
    await wrapper.find("[data-testid=reset]").trigger("click")
    await flushPromises()

    expect(document.activeElement).toBe(wrapper.find("[data-testid=link]").element)
  })

  test("offers to omit dates only when there are bulk marks", async () => {
    await submit("user")
    expect(wrapper.find("[data-testid=bulk]").exists()).toBeFalsy()

    loadLibrary.mockResolvedValue({
      isMatched: true,
      titles: Array.from({ length: 10 }, (_, id) => ({ ...MOVIE, id })),
    })
    await wrapper.find("[data-testid=reset]").trigger("click")
    await submit("user")

    expect(wrapper.find("[data-testid=bulk]").exists()).toBeTruthy()

    await selectTarget("json")

    expect(wrapper.find("[data-testid=bulk]").exists()).toBeFalsy()
  })

  test("offers only copies when the search in TMDB does not work", async () => {
    loadLibrary.mockResolvedValue({ isMatched: false, titles: [MOVIE] })
    await submit("user")

    expect(wrapper.find("[data-testid=download]").exists()).toBeFalsy()
    expect(wrapper.find("[data-testid=unmatched-library]").text()).toContain("did not respond")

    await selectTarget("json")

    expect(wrapper.find("[data-testid=download]").exists()).toBeTruthy()
  })

  test("explains that there is no such profile", async () => {
    fetchProfile.mockRejectedValue(Object.assign(new FetchError("Error"), { status: 404 }))
    await submit("user")

    expect(wrapper.find("[data-testid=error]").text()).toContain("There is no such profile")
  })

  test("does not call a profile missing because of its titles", async () => {
    loadLibrary.mockRejectedValue(Object.assign(new FetchError("Error"), { status: 404 }))
    await submit("user")

    expect(wrapper.find("[data-testid=error]").text()).toContain("The profile did not load")
  })

  test("explains that the profile is empty", async () => {
    fetchProfile.mockResolvedValue({ ...PROFILE, lists: { shows: [], want: [], watched: [] } })
    await submit("user")

    expect(wrapper.find("[data-testid=error]").text()).toContain("The profile is empty")
    expect(loadLibrary).not.toHaveBeenCalled()
  })

  test("explains that the profile is private", async () => {
    fetchProfile.mockResolvedValue({ ...PROFILE, isPrivate: true })
    await submit("user")

    expect(wrapper.find("[data-testid=error]").text()).toContain("The profile is private")
    expect(loadLibrary).not.toHaveBeenCalled()
  })

  test("loads the profile again after an error", async () => {
    loadLibrary.mockRejectedValueOnce(new Error("Network"))
    await submit("user")

    expect(wrapper.find("[data-testid=error]").text()).toContain("did not load")

    await submit("user")

    expect(wrapper.find("[data-testid=error]").exists()).toBeFalsy()
    expect(wrapper.find("[data-testid=targets]").exists()).toBeTruthy()
  })
})
