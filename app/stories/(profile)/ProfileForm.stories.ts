import preview from "#storybook/preview"
import ProfileForm from "~/components/(profile)/ProfileForm.vue"

const meta = preview.meta({
  args: { isLoading: false },
  component: ProfileForm,
  title: "Profile/ProfileForm",
})

export const Default = meta.story()

export const Loading = meta.story({ args: { isLoading: true } })
