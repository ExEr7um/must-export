import { createError, defineEventHandler, readValidatedBody } from "nuxt/server"

import { matchesRequestSchema } from "#shared/schemas/match"

export default defineEventHandler(async (event) => {
  const { ids } = await readValidatedBody(event, matchesRequestSchema)

  if (await isLimitExceeded(event, ids.length)) {
    throw createError({ message: "Too many titles", status: 429 })
  }

  return findMatches(ids)
})
