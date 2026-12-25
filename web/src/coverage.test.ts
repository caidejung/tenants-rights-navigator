import { expect, it } from "vitest"
import type { Explanation } from "./data"
import { applicable } from "./coverage"
const rows = ["34013", "11", "US", "34"].map((area) => ({
  area,
  issue: "I17",
  edition: "2024",
  effective: "2025-01-01",
  expires_at: "2025-02-01",
  sunset: null,
})) as Explanation[]
it("limits each level to confirmed scope and active dates", () => {
  const find = (state = "", county = "", time = "2025-01-10") =>
    applicable(rows, "I17", "2024", state, county, Date.parse(time)).map((r) => r.area)
  expect(find()).toEqual(["US"])
  expect(find("34")).toEqual(["US", "34"])
  expect(find("34", "34013")).toEqual(["US", "34", "34013"])
  expect(find("34", "", "2025-02-01")).toEqual([])
  expect(find("34", "", "2024-12-31")).toEqual([])
})
