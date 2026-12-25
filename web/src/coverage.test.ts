import { utcDate } from "./Evidence"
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

it("converts date boundaries across time zones before labeling a review", () => {
  expect(utcDate("2025-03-01T23:00:00-05:00")).toBe("2025-03-02")
  expect(utcDate("2025-03-01T01:00:00+08:00")).toBe("2025-02-28")
})
