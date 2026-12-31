// @vitest-environment node
import { describe, expect, test } from "vitest"
import { createOpenApiDocument } from "~~/server/utils/openApi"

import { MAX_IDS } from "#shared/schemas/match"

describe("createOpenApiDocument", () => {
  test("describes requests with the schemas of the API", () => {
    const { requestBody, responses } = createOpenApiDocument().paths["/matches"].post

    expect(requestBody.content["application/json"].schema).toMatchObject({
      properties: { ids: { maxItems: MAX_IDS } },
      required: ["ids"],
    })
    expect(responses[200].content["application/json"].schema).toMatchObject({
      required: ["matches", "pendingIds"],
    })
  })
})
