import { fileURLToPath } from "node:url"
import { builtinPresets } from "unimport"

import removeTestId from "./app/utils/removeTestId.ts"

/** Modules used in every environment. They must be listed in `dependencies` */
const modules = ["@nuxt/ui", "@nuxthub/core", "@nuxtjs/i18n", "@nuxtjs/sitemap", "@vueuse/nuxt"]

/** Modules used only in development. They are listed in `devDependencies` and missing from the build */
const devModules = [...modules, "@nuxt/a11y", "@nuxt/hints"]

/** Modules used only in tests */
const testModules = [...modules, "@nuxt/test-utils/module"]

/** Public address of the site, for links in search results */
const url = "https://must-export.exer7um.workers.dev"

export default defineNuxtConfig({
  $development: { modules: devModules },
  $production: {
    modules,
    // With this preset the Nitro 3 dev server runs in `workerd` and crashes on start
    nitro: { preset: "cloudflare-module" },
    vite: { vue: { template: { compilerOptions: { nodeTransforms: [removeTestId] } } } },
  },
  $test: { modules: testModules, sitemap: { enabled: false }, ui: { colorMode: false } },
  alias: {
    "#storybook": fileURLToPath(new URL(".storybook", import.meta.url)),
    "#tests": fileURLToPath(new URL("app/tests", import.meta.url)),
  },
  app: { head: { link: [{ href: "/favicon.svg", rel: "icon", type: "image/svg+xml" }] } },
  compatibilityDate: "2026-12-01",
  css: ["~/assets/css/main.css"],
  devtools: { enabled: true },
  experimental: { prefetchPreloadTags: true, staticRoutes: true, typescriptPlugin: true },
  fonts: {
    families: [{ name: "Geist", preload: { styles: ["normal"], subsets: ["cyrillic", "latin"] } }],
  },
  future: { compatibilityVersion: 5 },
  hub: { db: "sqlite" },
  i18n: {
    baseUrl: url,
    // Pages are prerendered, so every language needs its own URL. Only `/` gets to the server, which
    // redirects to the language of the browser
    defaultLocale: "en",
    experimental: { typedOptionsAndMessages: "default" },
    locales: [
      { code: "ru", language: "ru-RU", name: "Русский" },
      { code: "en", language: "en-US", name: "English" },
    ],
    strategy: "prefix",
    trailingSlash: true,
  },
  icon: {
    clientBundle: { scan: true },
    // Logos that Simple Icons does not have
    customCollections: [{ dir: "./app/assets/icons", prefix: "service" }],
  },
  imports: {
    presets: [
      builtinPresets.vitest,
      {
        from: "@nuxt/test-utils/runtime",
        imports: ["mockNuxtImport", "mountSuspended", "registerEndpoint"],
      },
      {
        from: "@vue/test-utils",
        imports: ["flushPromises", "mount", "shallowMount", { name: "VueWrapper", type: true }],
      },
    ],
  },
  nitro: {
    cloudflare: { deployConfig: true, nodeCompat: true },
    // Cloudflare answers unknown addresses with this page without calling the Worker, so bots do not
    // spend the limits. The page is empty, `error.vue` is rendered in the browser
    prerender: { routes: ["/404.html"] },
  },
  routeRules: {
    "/en/": { prerender: true },
    "/en/must-down/": { prerender: true },
    "/ru/": { prerender: true },
    "/ru/must-down/": { prerender: true },
  },
  runtimeConfig: { tmdbToken: "" },
  site: { name: "Must Export", trailingSlash: true, url },
  sitemap: { zeroRuntime: true },
  ui: { colorMode: !process.env.STORYBOOK, experimental: { componentDetection: true } },
})
