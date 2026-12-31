import { defineEventHandler } from "nuxt/server"

const page = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Must Export API</title>
  </head>
  <body>
    <script id="api-reference" data-url="/api/v1/openapi"></script>
    <script src="https://cdn.jsdelivr.net/npm/@scalar/api-reference@1.89.0"></script>
  </body>
</html>`

export default defineEventHandler(
  () => new Response(page, { headers: { "Content-Type": "text/html; charset=utf-8" } }),
)
