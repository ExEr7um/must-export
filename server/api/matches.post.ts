import { defineEventHandler, readValidatedBody } from "nuxt/server"

import { matchesRequestSchema } from "#shared/schemas/match"

export default defineEventHandler(async (event) => {
  const { ids } = await readValidatedBody(event, matchesRequestSchema)

  return findMatches(ids)
})
