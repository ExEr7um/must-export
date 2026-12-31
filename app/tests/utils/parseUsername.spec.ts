// @vitest-environment node
import parseUsername from "~/utils/parseUsername"

describe("parseUsername", () => {
  test.each([
    ["https://mustapp.com/@user.name", "user.name"],
    ["mustapp.com/user", "user"],
    ["https://www.mustapp.com/@user/watched?a=1", "user"],
    [" @user ", "user"],
    ["user", "user"],
  ])("finds a username in %s", (value, username) => {
    expect(parseUsername(value)).toBe(username)
  })

  test.each(["", "https://example.com/@user", "two words"])("rejects %s", (value) => {
    expect(parseUsername(value)).toBeUndefined()
  })
})
