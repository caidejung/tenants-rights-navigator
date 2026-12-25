import type { Topic, Resource } from "./data"
export function normalize(text: string) {
  return text
    .toLowerCase()
    .replace(/[’']/g, "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[^\p{L}\d]+/gu, " ")
    .trim()
}
function matches(query: string, fields: string[]) {
  const haystack = normalize(fields.join(" "))
  return normalize(query)
    .split(" ")
    .every((word) => haystack.includes(word))
}
export function findTopics(topics: Topic[], query: string) {
  return topics.filter((t) =>
    matches(query, [t.title, t.example, t.group, t.description, ...t.terms]),
  )
}
export function findResources(
  records: Resource[],
  filters: {
    query: string
    selected?: string[]
    catalog?: Topic[]
    issue: string
    state: string
    county: string
    service: string
    language?: string
    access?: string
  },
) {
  const { query, issue, state, county, service } = filters
  const topicMatches = new Set(
    normalize(query) ? findTopics(filters.catalog ?? [], query).map((t) => t.code) : [],
  )
  return records.filter(
    (r) =>
      (!issue || (filters.selected ?? [issue]).some((code) => r.issues.includes(code))) &&
      (!service || service === r.service) &&
      (!filters.language || r.languages.includes(filters.language)) &&
      (!filters.access || r.access.includes(filters.access)) &&
      (!state || r.areas.includes(state) || Boolean(county && r.areas.includes(county))) &&
      (matches(query, [r.title, r.organization, r.service, r.description]) ||
        r.issues.some((id) => topicMatches.has(id))),
  )
}
