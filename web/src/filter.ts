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
  const phrase = normalize(query)
  if (!phrase) return topics.slice()
  const ranked = topics.flatMap((topic) => {
    const labels = [topic.title, topic.example, ...topic.terms].filter(Boolean)
    if (!matches(phrase, [...labels, topic.group, topic.description])) return []
    const aliases = labels.flatMap((label) => label.split("/").map(normalize))
    const priority = aliases.includes(phrase)
      ? 2
      : Number(aliases.some((alias) => alias.includes(phrase)))
    return [{ topic, priority }]
  })
  return ranked.sort((a, b) => b.priority - a.priority).map(({ topic }) => topic)
}
export function findResources(
  records: Resource[],
  filters: {
    query: string
    selected?: string[]
    catalog?: Topic[]
    issue: string
    state: string
    city?: string
    origin?: Point
    county: string
    service: string
    language?: string
    contact?: string
    access?: string
  },
) {
  const { query, issue, state, county, service } = filters
  const topicMatches = new Set(
    normalize(query) ? findTopics(filters.catalog ?? [], query).map((t) => t.code) : [],
  )
  const selected = filters.selected ?? (issue ? [issue] : [])
  function matchesPart(row: Resource) {
    return Boolean(filters.city && county && row.county_limits?.[filters.city]?.includes(county))
  }
  function score(row: Resource) {
    const direct = selected.filter((id) => row.issues.includes(id)).length
    const exact =
      !!normalize(query) &&
      [row.organization, row.service, row.title].some(
        (t) => normalize(t ?? "") === normalize(query),
      )
    const linked = row.issues.some((id) => topicMatches.has(id))
    return (
      16 * direct +
      8 * Number(exact) +
      4 * Number(linked) +
      (matchesPart(row)
        ? 3
        : county && row.areas.includes(county)
          ? 2
          : Number(!!filters.city && row.areas.includes(filters.city)))
    )
  }
  return records
    .filter(
      (r) =>
        (!issue || (filters.selected ?? [issue]).some((code) => r.issues.includes(code))) &&
        (!service || service === r.service) &&
        (!filters.language || r.languages.includes(filters.language)) &&
        (filters.contact !== "phone" || !!r.phone) &&
        (filters.contact !== "visit" || !!r.visit) &&
        (!filters.access || r.access.includes(filters.access)) &&
        (!state ||
          matchesPart(r) ||
          (!!filters.city && r.areas.includes(filters.city)) ||
          r.areas.includes(state) ||
          Boolean(county && r.areas.includes(county))) &&
        (matches(query, [r.title, r.organization, r.service, r.description]) ||
          r.issues.some((id) => topicMatches.has(id))),
    )
    .sort(
      (a, b) =>
        score(b) - score(a) ||
        miles(filters.origin, a.office) - miles(filters.origin, b.office) ||
        (a.title ?? "").localeCompare(b.title ?? "", "en") ||
        (a.key ?? "").localeCompare(b.key ?? "", "en"),
    )
}

type Point = { latitude: number; longitude: number }
export function miles(from?: Point, to?: Point | null) {
  if (!from || !to) return Infinity
  const rad = Math.PI / 180
  const a =
    Math.sin(((to.latitude - from.latitude) * rad) / 2) ** 2 +
    Math.cos(from.latitude * rad) *
      Math.cos(to.latitude * rad) *
      Math.sin(((to.longitude - from.longitude) * rad) / 2) ** 2
  return 2 * 3958.8 * Math.asin(Math.sqrt(Math.min(1, a)))
}

// Permit one insertion, deletion, substitution, or adjacent transposition.
function nearWord(a: string, b: string) {
  if (a === b) return true
  if (Math.min(a.length, b.length) < 4 || Math.abs(a.length - b.length) > 1) return false
  let i = 0
  while (i < a.length && a[i] === b[i]) i++
  if (a.length !== b.length)
    return a.length > b.length ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1)
  return (
    a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2))
  )
}

export function suggestions(topics: Topic[], query: string) {
  const phrase = normalize(query)
  if (phrase.length < 3 || phrase.length > 80) return []
  const words = phrase.split(" ")
  return topics
    .filter((topic) =>
      [topic.title, topic.example, ...topic.terms].some((label) =>
        label?.split("/").some((alias) => {
          const value = normalize(alias)
          if (value.startsWith(phrase)) return true
          const tokens = value.split(" ")
          return words.every((word) => tokens.some((token) => nearWord(word, token)))
        }),
      ),
    )
    .slice(0, 4)
}
