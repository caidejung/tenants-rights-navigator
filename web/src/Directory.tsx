import { Sources } from "./Sources"
import { Print } from "./Print"
import { Referral } from "./Referral"
import { useState } from "react"
import { Search } from "lucide-react"
import { usePublication } from "./data"
import { type Choices, IssueChoice, MoreIssues, LocationChoice } from "./Choices"
import { findResources, miles } from "./filter"
import { External, NationalLinks, Status } from "./ui"

export function Directory({ choices }: { choices: Choices }) {
  const records = usePublication("resources")
  const [near, sortNear] = useState("")
  const [query, setQuery] = useState("")
  const [service, setService] = useState("")
  const [language, setLanguage] = useState("")
  const [access, setAccess] = useState("")
  const available = (records.data ?? []).filter(
    (r) => r.edition === choices.places.data?.edition && Date.parse(r.expires_at) > Date.now(),
  )
  const results = findResources(available, {
    ...choices,
    catalog: choices.topics.data,
    origin: near === choices.city ? choices.locality : undefined,
    query,
    service,
    language,
    access,
  })
  const statePage = choices.sources.data?.find(
    ({ reference }) =>
      reference.area === choices.state && reference.url.startsWith("https://www.hud.gov/states/"),
  )?.reference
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
        {available.length > 0 && (
          <>
            <Facet
              label="Service"
              items={available.map((r) => r.service)}
              value={service}
              change={setService}
            />
            <Facet
              label="Language"
              items={available.flatMap((r) => r.languages)}
              value={language}
              change={setLanguage}
            />
            <Facet
              label="Access option"
              items={available.flatMap((r) => r.access)}
              value={access}
              change={setAccess}
            />
          </>
        )}
      </div>
      <MoreIssues choices={choices} />
      {choices.locality && available.some((r) => r.office) && (
        <label className="browse-all controls">
          <input
            type="checkbox"
            checked={near === choices.city}
            onChange={(e) => sortNear(e.target.checked ? choices.city : "")}
          />{" "}
          Sort equally relevant results by straight-line distance from the Census reference point
          for {choices.locality.name}. Travel distances vary.
        </label>
      )}
      <div className="columns">
        <section className="result">
          <h2>{choices.location ?? "All service areas"}</h2>
          {available.length > 0 && !choices.location && (
            <p>You’re browsing all locations. Choose the rental area to check service coverage.</p>
          )}
          {!results.length && (
            <div>
              <External href={statePage?.url ?? "https://www.hud.gov/states"}>
                {statePage
                  ? statePage.title + " · HUD"
                  : "Find your state’s housing resources · HUD"}
              </External>
              <p className="small">
                This federal directory is a separate starting point. Ask the provider which areas it
                serves and whether it has openings.
              </p>
            </div>
          )}
          {!records.data ? (
            <Status label="the directory" {...records} />
          ) : !choices.places.data ? (
            <Status label="service areas" {...choices.places} />
          ) : records.data.some((r) => r.edition !== choices.places.data?.edition) ? (
            <p role="alert">Location data changed. Reload before checking service coverage.</p>
          ) : (
            <>
              <p role="status">
                {records.data.length === 0
                  ? "There are no verified listings in this directory yet. National links are available separately."
                  : results.length
                    ? results.length + (results.length === 1 ? " listing found" : " listings found")
                    : "No verified listings match these filters. Try removing a filter."}
              </p>
              {(access || language) && (
                <p>
                  Only confirmed options are shown. Other providers may offer support. Clear the
                  filters to ask them directly.
                </p>
              )}
              <button
                className="text-link"
                onClick={() => {
                  setQuery("")
                  setService("")
                  setAccess("")
                  setLanguage("")
                  choices.clearIssues()
                }}
              >
                Clear search and issue
              </button>
              {results.map((r) => (
                <Referral
                  key={r.key + "/" + r.version}
                  r={r}
                  distance={
                    near && near === choices.city ? miles(choices.locality, r.office) : undefined
                  }
                  areas={areas}
                  catalog={choices.topics.data ?? []}
                  selected={choices.selected}
                />
              ))}
            </>
          )}
        </section>
        <div className="result">
          <NationalLinks selected={choices.selected} query={query} />
          <Sources choices={choices} />
        </div>
      </div>
      {results.length > 0 && <Print feed="resources" rows={records.data} retry={records.retry} />}
    </div>
  )
}

function Facet({
  label,
  items,
  value,
  change,
}: {
  label: string
  items: string[]
  value: string
  change: (value: string) => void
}) {
  const options = Array.from(new Set(items)).sort()
  if (!options.length && !value) return null
  return (
    <label>
      {label}
      <select autoComplete="off" value={value} onChange={(e) => change(e.target.value)}>
        <option value="">Any</option>
        {value && !options.includes(value) && <option value={value}>No longer listed</option>}
        {options.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </label>
  )
}
