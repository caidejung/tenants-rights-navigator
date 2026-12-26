import { expect, it } from "vitest"
import { spawnSync } from "node:child_process"

const sample = {
  revision: "test",
  edition: "2024",
  captured: "2025-01-01T00:00:00Z",
  topics: [],
  resources: Array.from({ length: 6 }, (_, index) => ({
    key: "test" + index,
    edition: "2024",
    expires_at: "2025-01-02T00:00:00Z",
    title: "test" + index,
    description: "common",
    service: "",
    organization: "",
    issues: [],
    areas: ["34"],
  })),
  pairs: [{ id: "a", terms: ["test5", "common"], expected: "test5" }],
}
function run(data: unknown) {
  return spawnSync(process.execPath, ["evaluate.ts"], {
    input: JSON.stringify(data),
    encoding: "utf8",
  })
}
it("counts each query, including a result below the cutoff", () => {
  const result = run(sample)
  expect(result.status).toBe(1)
  expect(JSON.parse(result.stdout)).toMatchObject({
    queries: 2,
    hits: 1,
    complete: 0,
    topFiveRate: 0.5,
    misses: [{ id: "a", ranks: [1, 6] }],
  })
  expect(result.stdout).not.toContain("common")
})
it("requires both aliases and excludes expired and geographically unrelated records", () => {
  const pairs = [{ ...sample.pairs[0], expected: "test0", terms: ["test0", "common"] }]
  expect(run({ ...sample, pairs }).status).toBe(0)
  for (const input of [
    { ...sample, pairs, captured: "2025-01-02T00:00:00Z" },
    { ...sample, pairs: [{ ...pairs[0], state: "42" }] },
  ]) {
    expect(JSON.parse(run(input).stdout)).toMatchObject({
      hits: 0,
      queries: 2,
      misses: [{ id: "a", ranks: [null, null] }],
    })
  }
})
it("does not score empty sets or repeat identifiers", () => {
  expect(JSON.parse(run({ ...sample, pairs: [] }).stdout).topFiveRate).toBeNull()
  expect(run({ ...sample, pairs: sample.pairs.concat(sample.pairs) }).status).toBe(2)
})
