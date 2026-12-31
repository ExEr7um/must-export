import { z } from "zod"

/** How many titles one request accepts */
export const MAX_IDS = 500

const id = z.int().positive()
const idsSchema = z.array(id)
const seasonSchema = z.object({ number: z.int().nonnegative(), tmdbId: id })

const matchSchema = z.object({
  id: id.meta({ description: "ID in Must" }),
  imdbId: z.string().nullable(),
  seasons: z.array(seasonSchema),
  tmdbId: id,
})

export const matchesRequestSchema = z.object({
  ids: idsSchema.min(1).max(MAX_IDS).meta({ description: "IDs of movies and shows in Must" }),
})

export const matchesResponseSchema = z.object({
  matches: z.array(matchSchema).meta({ description: "Only titles that were found" }),
  pendingIds: idsSchema.meta({
    description: "Titles that did not fit into this request. Send them again",
  }),
})

/** Title from Must found in other services */
export type Match = z.infer<typeof matchSchema>

export type MatchesResponse = z.infer<typeof matchesResponseSchema>
