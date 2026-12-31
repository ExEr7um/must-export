import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core"

import type { Match } from "#shared/schemas/match"

/** Titles already found in TMDB */
export const matches = sqliteTable("matches", {
  id: integer("id").primaryKey(),
  imdbId: text("imdb_id"),
  matchedAt: integer("matched_at", { mode: "timestamp" }).notNull(),
  seasons: text("seasons", { mode: "json" }).$type<Match["seasons"]>().notNull(),
  tmdbId: integer("tmdb_id").notNull(),
})
