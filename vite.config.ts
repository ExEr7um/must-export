import { defineCheckConfig, defineFmtConfig, defineStagedConfig } from "@exer7um/vp-config"
import { defineConfig } from "vite-plus"

export default defineConfig({
  check: defineCheckConfig(),
  fmt: defineFmtConfig({
    ignorePatterns: [".agents/skills", "**/migrations/**"],
    sortTailwindcss: { stylesheet: "./app/assets/css/main.css" },
  }),
  staged: defineStagedConfig({}, { eslint: "*.{vue,js,jsx,cjs,mjs,ts,json,yaml}" }),
})
