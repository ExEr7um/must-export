import { defineMain } from "@storybook-vue/nuxt/node"

export default defineMain({
  addons: ["@storybook/addon-a11y", "@storybook/addon-docs"],
  framework: "@storybook-vue/nuxt",
  stories: ["../app/**/*.stories.@(ts|mdx)"],
})
