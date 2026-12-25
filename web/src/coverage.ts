import type { Explanation } from "./data"

export function applicable(
  rows: Explanation[],
  issue: string,
  edition: string | undefined,
  state: string,
  county: string,
  now = Date.now(),
  city = "",
) {
  const scopes = ["US", state, county, city].filter(Boolean)
  return rows
    .filter(
      (r) =>
        r.edition === edition &&
        r.issue === issue &&
        scopes.includes(r.area) &&
        Date.parse(r.effective) <= now &&
        now < Date.parse(r.expires_at) &&
        (r.sunset === null || now < Date.parse(r.sunset)),
    )
    .sort((a, b) => scopes.indexOf(a.area) - scopes.indexOf(b.area))
}
