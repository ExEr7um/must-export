import preview from "#storybook/preview"
import { MOVIE, PROFILE, SHOW, WANTED_MOVIE } from "#tests/constants"
import ProfileSummary from "~/components/(profile)/ProfileSummary.vue"

const meta = preview.meta({
  args: { profile: PROFILE, titles: [MOVIE, WANTED_MOVIE, SHOW] },
  component: ProfileSummary,
  title: "Profile/ProfileSummary",
})

export const Default = meta.story()
