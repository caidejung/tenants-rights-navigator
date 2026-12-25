import { useState } from "react"
import { Search } from "lucide-react"
import { usePublication } from "./data"
import { type Choices, IssueChoice, LocationChoice } from "./Choices"
import { findResources } from "./filter"
import { External, NationalLinks, Status } from "./ui"

export function Directory({ choices }: { choices: Choices }) {
  const records = usePublication("resources")
  const [query, setQuery] = useState("")
  const [service, setService] = useState("")
  const results = findResources(
    (records.data ?? []).filter(
      (r) => r.edition === choices.places.data?.edition && Date.parse(r.expires_at) > Date.now(),
    ),
    { ...choices, query, service },
  )
  const areas = new Map(
    choices.places.data?.areas.map((a) => [
      a.code,
      a.name + (a.state ? ", " + a.abbreviation : ""),
    ]),
  )
  return (
    <div className="wrap page">
      <h1>Resource directory</h1>
      <p>
        Search by service or organization. Leave out names of individuals, addresses, and personal
        details.
      </p>
      <div className="fields controls">
        <LocationChoice choices={choices} />
        <IssueChoice choices={choices} />
        <label>
          Search resources
          <div className="input">
            <Search aria-hidden="true" />
            <input
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </label>
        {records.data?.length ? (
          <label>
            Service
            <select value={service} onChange={(e) => setService(e.target.value)}>
              <option value="">All services</option>
              {Array.from(new Set(records.data.map((r) => r.service))).map((type) => (
                <option key={type}>{type}</option>
              ))}
            </select>
          </label>
        ) : null}
      </div>
      <div className="columns">
        <section className="result">
          <h2>{choices.location ?? "All service areas"}</h2>
          {!records.data ? (
            <Status label="the directory" {...records} />
          ) : (
            <>
              <p role="status">
                {records.data.length === 0
                  ? "There are no verified listings in this directory yet. National links are available separately."
                  : results.length
                    ? results.length + " listings found"
                    : "No verified listings match these filters. Try removing a filter."}
              </p>
              <button
                className="text-link"
                onClick={() => {
                  setQuery("")
                  setService("")
                  choices.setIssue("")
                }}
              >
                Clear search and issue
              </button>
              {results.map((r, index) => (
                <article key={index}>
                  <h3>{r.title}</h3>
                  <p>
                    {r.organization} · {r.service}
                  </p>
                  <p>{r.description}</p>
                  <p>
                    Service area —{" "}
                    {r.areas.map((code) => areas.get(code) ?? "Check with provider").join(" · ")}
                  </p>
                  <p>Eligibility — {r.eligibility ?? "Unknown"}. Confirm with the provider.</p>
                  <p>Verified on {r.checked_at.slice(0, 10)}</p>
                  <External href={r.intake}>Contact the program</External>
                  <External href={r.website}>Organization website</External>
                  <External href={r.source}>Review source</External>
                </article>
              ))}
            </>
          )}
        </section>
        <NationalLinks query={query} />
      </div>
    </div>
  )
}
