/** Offline R22 evaluation against a frozen public directory export. */
import { readFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { findResources, normalize } from "./src/filter.ts"
import type { Resource, Topic } from "./src/data"

interface Benchmark {
  revision: string
  edition: string
  captured: string
  resources: Resource[]
  topics: Topic[]
  pairs: {
    id: string
    terms: [string, string]
    expected: string
    state?: string
    county?: string
    city?: string
    issue?: string
  }[]
}

function identifier(value: string) {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{1,64}$/.test(value)
}

function evaluate(input: Benchmark) {
  const { revision, edition, captured, resources, topics, pairs } = input
  const at = Date.parse(captured)
  if (
    !identifier(revision) ||
    !identifier(edition) ||
    !Number.isFinite(at) ||
    !captured.endsWith("Z") ||
    !Array.isArray(topics) ||
    !Array.isArray(resources) ||
    !Array.isArray(pairs)
  )
    throw Error()
  const eligible = resources.filter(
    (row) => row.edition === edition && Date.parse(row.expires_at) > at,
  )
  if (new Set(eligible.map((row) => row.key)).size !== eligible.length) throw Error()
  const seen = new Set<string>()
  let hits = 0
  let complete = 0
  const misses = []
  for (const pair of pairs) {
    const { id, terms, expected, state = "", county = "", city = "", issue = "" } = pair
    if (
      !identifier(id) ||
      seen.has(id) ||
      !identifier(expected) ||
      !Array.isArray(terms) ||
      terms.length !== 2 ||
      terms.some((term) => typeof term !== "string" || !normalize(term)) ||
      normalize(terms[0]) === normalize(terms[1]) ||
      (state && !/^\d{2}$/.test(state)) ||
      (county && (!state || !/^\d{5}$/.test(county) || !county.startsWith(state))) ||
      (city && (!state || !/^\d{7}$/.test(city) || !city.startsWith(state))) ||
      (issue && !topics.some((topic) => topic.code === issue))
    )
      throw Error()
    seen.add(id)
    const ranks = terms.map((query) => {
      const results = findResources(eligible, {
        catalog: topics,
        query,
        state,
        county,
        city,
        issue,
        service: "",
      })
      const position = results.findIndex((row) => row.key === expected) + 1
      if (position > 0 && position <= 5) hits++
      return position || null
    })
    if (ranks.every((rank) => rank !== null && rank <= 5)) complete++
    else misses.push({ id, ranks })
  }
  const queries = 2 * pairs.length
  return {
    revision,
    edition,
    captured,
    eligible: eligible.length,
    queries,
    hits,
    topFiveRate: queries ? hits / queries : null,
    pairs: pairs.length,
    complete,
    misses,
  }
}

try {
  const bytes = readFileSync(0)
  const report = evaluate(JSON.parse(bytes.toString("utf8")))
  console.log(
    JSON.stringify(
      { ...report, sha256: createHash("sha256").update(bytes).digest("hex") },
      null,
      2,
    ),
  )
  if (!report.queries || report.misses.length) process.exitCode = 1
} catch {
  console.error("Invalid benchmark. Check the snapshot, identifiers, and synonym pairs.")
  process.exitCode = 2
}
