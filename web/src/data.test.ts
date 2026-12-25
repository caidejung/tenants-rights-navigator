import { afterEach, expect, it, vi } from "vitest"
import { read } from "./data"
afterEach(() => {
  vi.unstubAllGlobals()
})
it("loads public choices without credentials or tenant inputs", async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json([]))
  vi.stubGlobal("fetch", fetcher)
  await expect(read("issues", new AbortController().signal)).resolves.toEqual([])
  expect(fetcher).toHaveBeenCalledWith(
    "/api/issues",
    expect.objectContaining({
      credentials: "omit",
      cache: "no-store",
      referrerPolicy: "no-referrer",
    }),
  )
})
it("separates failure from empty results", async () => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response(null, { status: 503 })))
  await expect(read("resources", new AbortController().signal)).rejects.toThrow()
})
