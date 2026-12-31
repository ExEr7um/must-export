import { db, schema } from "@nuxthub/db"
import { and, eq, gt, or, sql } from "drizzle-orm"
import { compact, difference } from "es-toolkit"
import { createError } from "nuxt/server"
import { FetchError } from "ofetch"
import { findTmdbMatch } from "~~/server/utils/tmdb"

import type { MatchesResponse } from "#shared/schemas/match"
import type { MustProduct } from "#shared/utils/must"

import { mustFetch } from "#shared/utils/must"

/** New seasons appear in TMDB, so shows are searched again more often than movies */
const SHOW_LIFETIME = 7 * 24 * 60 * 60 * 1000 // 7 days
const MOVIE_LIFETIME = 90 * 24 * 60 * 60 * 1000 // 90 days

/**
 * How many titles are searched per request. A title takes about 1 ms of CPU, and a Cloudflare Worker
 * on the free plan has only 10 ms.
 */
const MAX_SEARCHES = 6

/**
 * Finds titles from Must in TMDB. Returns everything found before for anyone and searches for a part
 * of the rest.
 *
 * @param ids - IDs of titles in Must
 * @returns Matches and IDs to ask for again
 */
export async function findMatches(ids: number[]): Promise<MatchesResponse> {
  const { matchedAt, seasons } = schema.matches
  const now = Date.now()
  // Only movies have no seasons
  const isMovie = eq(seasons, [])
  const isFreshMovie = and(isMovie, gt(matchedAt, new Date(now - MOVIE_LIFETIME)))
  const isFresh = or(isFreshMovie, gt(matchedAt, new Date(now - SHOW_LIFETIME)))
  // D1 accepts only 100 parameters, so all IDs are one of them
  const isRequested = sql`${schema.matches.id} in (select value from json_each(${JSON.stringify(ids)}))`

  const stored = await db
    .select({
      id: schema.matches.id,
      imdbId: schema.matches.imdbId,
      seasons: schema.matches.seasons,
      tmdbId: schema.matches.tmdbId,
    })
    .from(schema.matches)
    .where(and(isRequested, isFresh))

  const missingIds = difference(
    [...new Set(ids)],
    stored.map(({ id }) => id),
  )

  if (missingIds.length === 0) return { matches: stored, pendingIds: [] }

  try {
    const found = await searchMatches(missingIds.slice(0, MAX_SEARCHES))

    return { matches: [...stored, ...found], pendingIds: missingIds.slice(MAX_SEARCHES) }
  } catch (error) {
    if (!(error instanceof FetchError)) throw error

    throw createError({ cause: error, message: "Must or TMDB did not respond", status: 502 })
  }
}

/**
 * Searches for titles in TMDB and stores what was found.
 *
 * @param ids - IDs of titles in Must
 * @returns Found titles
 */
async function searchMatches(ids: number[]) {
  const products = await mustFetch<MustProduct[]>("/products", { body: { ids }, method: "POST" })
  const results = await Promise.all(products.map((product) => findTmdbMatch(product)))
  const matches = compact(results)

  if (matches.length > 0) {
    const matchedAt = new Date()

    await db
      .insert(schema.matches)
      .values(matches.map((match) => ({ ...match, matchedAt })))
      .onConflictDoUpdate({
        set: {
          imdbId: sql`excluded.imdb_id`,
          matchedAt: sql`excluded.matched_at`,
          seasons: sql`excluded.seasons`,
          tmdbId: sql`excluded.tmdb_id`,
        },
        target: schema.matches.id,
      })
  }

  return matches
}
