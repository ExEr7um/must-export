import { defineVitestConfig } from "@nuxt/test-utils/config"
import { configDefaults } from "vitest/config"

export default defineVitestConfig({
  test: {
    coverage: {
      exclude: ["app/app.vue", "**/*.config.ts", "**/*.css", "**/*.yaml", "**/*.md"],
      provider: "v8",
    },
    environment: "nuxt",
    environmentOptions: {
      // Turns animations off in tests
      happyDom: { settings: { device: { prefersReducedMotion: "reduce" } } },
    },
    // Claude Code worktrees hold a copy of the project with all its specs
    exclude: [...configDefaults.exclude, ".claude/**"],
    // The cache returns a stale virtual entry of `@nuxt/test-utils`, and the second run fails.
    // https://github.com/vitest-dev/vitest/issues/11575
    fsModuleCache: false,
    // Nuxt starts in `beforeAll`, and the default 10 seconds are not enough for a busy CI runner
    hookTimeout: 30 * 1000, // 30 seconds
    include: ["**/*.spec.ts"],
    // Hides Suspense warnings
    onConsoleLog: (line) => !line.startsWith("<Suspense>"),
  },
})
