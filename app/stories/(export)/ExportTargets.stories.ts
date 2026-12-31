import preview from "#storybook/preview"
import ExportTargets from "~/components/(export)/ExportTargets.vue"

const meta = preview.meta({
  args: { modelValue: "trakt" },
  component: ExportTargets,
  title: "Export/ExportTargets",
})

export const Default = meta.story()
