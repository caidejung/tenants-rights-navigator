import { it, expect } from "vitest"
import type { Resource, Topic } from "./data"
import { suggestions, findTopics, findResources } from "./filter"

it("matches rental phrases regardless of accents, order, and punctuation", () => {
  const topics: Topic[] = [
    {
      code: "I17",
      title: "I haven’t received my deposit",
      group: "Security deposits",
      example: "deposit missing",
      terms: ["deposit refund"],
      description: "",
      related: [],
    },
  ]
  expect(findTopics(topics, "REFUND déposit")).toEqual(topics)
  expect(findTopics(topics, "haven't")).toEqual(topics)
  expect(findTopics(topics, "lease")).toEqual([])
})
it("does not infer county reach from a state-only selection", () => {
  const items = [{ areas: ["34013"], issues: ["I17"], service: "" }] as Resource[]
  const filters = { query: "", issue: "I17", state: "34", county: "", service: "" }
  expect(findResources(items, filters)).toEqual([])
  expect(findResources(items, { ...filters, county: "34013" })).toEqual(items)
  expect(findResources(items, { ...filters, county: "34013", issue: "I01" })).toEqual([])
})

it("distinguishes independent browsing from an area match", () => {
  const rows = [
    { areas: ["34"], issues: ["I17"], service: "", title: "", description: "", organization: "" },
  ] as Resource[]
  const filters = { query: "", issue: "", state: "", county: "", service: "" }
  expect(findResources(rows, filters)).toHaveLength(1)
  expect(findResources(rows, { ...filters, state: "42" })).toHaveLength(0)
  expect(findResources(rows, { ...filters, state: "34", county: "34013" })).toHaveLength(1)
})
it("returns shared referrals once and excludes unrelated and out-of-state entries", () => {
  const rows = [["I17", "I18"], ["I18"], ["I01"]].map((issues) => ({
    issues,
    areas: ["34"],
  })) as Resource[]
  const filters = {
    issue: "I17",
    selected: ["I17", "I18"],
    state: "34",
    county: "",
    query: "",
    service: "",
  }
  expect(findResources(rows, filters)).toEqual(rows.slice(0, 2))
  expect(findResources(rows, { ...filters, state: "11" })).toEqual([])
})
it("uses an issue synonym only for services linked to the issue", () => {
  const catalog = [{ code: "I17", terms: ["deposit refund"] }] as Topic[]
  const rows = [{ issues: ["I17"] }, { issues: ["I18"] }] as Resource[]
  const filters = {
    catalog,
    state: "",
    county: "",
    issue: "",
    query: "refund deposit",
    service: "",
  }
  expect(findResources(rows, filters)).toEqual([rows[0]])
})
it("orders exact names before general descriptions and breaks ties by key", () => {
  const items = ["b", "a", "c"].map((key) => ({
    key,
    title: "Same",
    organization: key === "c" ? "Tenant help" : "Other",
    description: "Tenant help",
    issues: ["I17"],
    areas: ["34"],
  })) as Resource[]
  const search = (rows: Resource[]) =>
    findResources(rows, {
      state: "34",
      county: "",
      service: "",
      query: "tenant help",
      issue: "I17",
    }).map((r) => r.key)
  expect(search(items)).toEqual(["c", "a", "b"])
  expect(search(items.reverse())).toEqual(["c", "a", "b"])
})

it("keeps unknown distances last and excludes closer out-of-area offices", () => {
  const rows = [null, 2, 1, 0].map((longitude, index) => ({
    key: String(index),
    issues: ["I17"],
    areas: [index === 3 ? "11" : "34"],
    office: longitude === null ? null : { latitude: 0, longitude },
  })) as Resource[]
  const ordered = findResources(rows, {
    state: "34",
    county: "",
    issue: "I17",
    service: "",
    query: "",
    origin: { latitude: 0, longitude: 0 },
  })
  expect(ordered.map((r) => r.key)).toEqual(["2", "1", "0"])
})

it("prioritizes explicitly matched municipal and county services among equally relevant referrals", () => {
  const rows = ["34", "34013", "3451000", "36"].map((area) => ({
    key: area,
    title: area,
    issues: ["I17"],
    areas: [area],
  })) as Resource[]
  const filters = {
    query: "",
    issue: "",
    state: "34",
    county: "34013",
    city: "3451000",
    service: "",
  }
  expect(findResources(rows, filters).map((r) => r.key)).toEqual(["34013", "3451000", "34"])
  expect(findResources(rows, { ...filters, county: "" }).map((r) => r.key)).toEqual([
    "3451000",
    "34",
  ])
})

it("puts exact multilingual aliases before partial titles and descriptions", () => {
  const topics = [
    { title: "Other", description: "sin calor", terms: ["otro"] },
    { title: "Sigo sin calor", terms: ["frío"] },
    { title: "Heating", terms: ["sin calefacción/sin calor"] },
  ] as Topic[]
  expect(findTopics(topics, "SIN CALOR")).toEqual([...topics].reverse())
  expect(findTopics(topics, "")).toEqual(topics)
})

it("offers close spellings without changing search matches or guessing short acronyms", () => {
  const rows = [{ title: "Deposit refund", terms: ["fianza", "dépôt"] }] as Topic[]
  for (const q of ["depo", "deopsit", "depoosit", "deposi", "deposut", "fianxa", "deppt"])
    expect(suggestions(rows, q)).toEqual(rows)
  expect(suggestions(rows, "dog")).toEqual([])
  expect(findTopics(rows, "deopsit")).toEqual([])
})
