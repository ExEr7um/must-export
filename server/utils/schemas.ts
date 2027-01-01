import { z } from "zod"

/** IDs of movies and shows in Must */
export const matchesRequestSchema = z.object({
  ids: z.array(z.int().positive()).min(1).max(MATCHES_MAX_IDS),
})
