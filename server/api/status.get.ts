import { defineEventHandler } from "nuxt/server"

export default defineEventHandler(async () => ({ isUp: await isMustUp() }))
