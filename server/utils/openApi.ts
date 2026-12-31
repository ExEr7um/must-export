import { z } from "zod"

import { matchesRequestSchema, matchesResponseSchema } from "#shared/schemas/match"

/**
 * Describes a JSON body.
 *
 * @param schema - Schema of the body
 * @returns Part of the document
 */
const toJson = (schema: z.ZodType) => ({
  content: { "application/json": { schema: z.toJSONSchema(schema, { io: "input" }) } },
})

/**
 * Builds the OpenAPI document. Schemas are the ones the API itself is written with.
 *
 * @returns OpenAPI 3.1 document
 */
export function createOpenApiDocument() {
  return {
    info: {
      description:
        "Finds movies and shows from [Must](https://mustapp.com) in TMDB and IMDb. Everything else in Must Export runs in the browser: profiles are loaded straight from Must.",
      title: "Must Export API",
      version: "1.0.0",
    },
    openapi: "3.1.0",
    paths: {
      "/matches": {
        post: {
          description:
            "Returns all titles that were found before and searches for a part of the rest. Repeat the request with `pendingIds` until it is empty.",
          operationId: "findMatches",
          requestBody: { ...toJson(matchesRequestSchema), required: true },
          responses: {
            200: { ...toJson(matchesResponseSchema), description: "IDs in other services" },
            400: { description: "The request does not match the schema" },
            502: { description: "Must or TMDB did not respond" },
          },
          summary: "Find titles in TMDB and IMDb",
        },
      },
    },
    servers: [{ url: "/api/v1" }],
  }
}
