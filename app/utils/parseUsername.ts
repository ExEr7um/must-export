const PROFILE_PATTERN =
  /^(?:(?:https?:\/\/)?(?:www\.)?mustapp\.com\/)?@?(?<username>[\w.-]+)(?:[/?#].*)?$/i

/**
 * Gets a username from anything people paste: a profile link, `@username` or the username itself.
 *
 * @param value - Text from the user
 * @returns Username, or `undefined` if there is none
 */
export default function (value: string) {
  return PROFILE_PATTERN.exec(value.trim())?.groups?.username
}
