import { afterEach, expect, it, vi } from "vitest"
import { read } from "./data"
afterEach(() => {
  vi.unstubAllGlobals()
})
const topic = {
  code: "I17",
  title: "Deposit",
  group: "Deposits",
  example: "deposit refund",
  description: "Test topic",
  terms: [],
  related: [],
}

it("loads public choices without credentials or tenant inputs", async () => {
  const fetcher = vi.fn().mockResolvedValue(Response.json([topic]))
  vi.stubGlobal("fetch", fetcher)
  await expect(read("issues", new AbortController().signal)).resolves.toEqual([topic])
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

it("rejects unusable topic indexes without rejecting empty publication feeds", async () => {
  for (const rows of [
    [],
    null,
    [topic, topic],
    [{ ...topic, terms: null }],
    [{ ...topic, related: ["I99"] }],
    [{ ...topic, title: " " }],
  ]) {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(rows)))
    await expect(read("issues", new AbortController().signal)).rejects.toThrow(
      "Invalid issue catalog",
    )
  }
  for (const key of ["resources", "guidance"] as const) {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json([])))
    await expect(read(key, new AbortController().signal)).resolves.toEqual([])
  }
})
