import preview from "#storybook/preview"
import ExportFiles from "~/components/(export)/ExportFiles.vue"
import { POPULAR_POSTERS } from "~/constants/posters"

const meta = preview.meta({
  args: {
    posters: POPULAR_POSTERS,
    result: {
      files: [
        {
          content: "[]",
          contentType: "application/json",
          kind: "library",
          name: "jane-trakt.json",
        },
      ],
      skipped: [],
    },
    target: "trakt",
  },
  component: ExportFiles,
  title: "Export/ExportFiles",
})

export const Default = meta.story()

export const Skipped = meta.story({
  args: {
    result: {
      files: [
        { content: "", contentType: "text/csv", kind: "ratings", name: "jane-imdb-ratings.csv" },
      ],
      skipped: [
        { id: 1, reason: "unmatched", title: "Unknown Movie" },
        { id: 2, reason: "unsupported", title: "First Show" },
      ],
    },
    target: "imdb",
  },
})
