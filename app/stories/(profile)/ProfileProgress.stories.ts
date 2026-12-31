import preview from "#storybook/preview"
import { PROFILE } from "#tests/constants"
import ProfileProgress from "~/components/(profile)/ProfileProgress.vue"

const meta = preview.meta({
  args: { profile: PROFILE, progress: 0.4 },
  component: ProfileProgress,
  title: "Profile/ProfileProgress",
})

export const Default = meta.story()
