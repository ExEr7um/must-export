import { createError, defineEventHandler, readValidatedBody } from "nuxt/server"

export default defineEventHandler(async (event) => {
  const { ids } = await readValidatedBody(event, matchesRequestSchema)

  if (await isLimitExceeded(event, ids.length)) {
    throw createError({ message: "Too many titles", status: 429 })
  }

  return findMatches(ids)
})
