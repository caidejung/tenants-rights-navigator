import { useState } from "react"
import { normalize } from "./filter"
import type { Place } from "./data"

export function CountySearch({
  areas,
  choose,
}: {
  areas: Place[]
  choose: (state: string, county: string) => void
}) {
  const [query, setQuery] = useState("")
  const phrase = normalize(query)
  const names = new Map(areas.filter((a) => !a.state).map((a) => [a.code, a.name]))
  const matches = phrase ? areas.filter((a) => a.state && normalize(a.name).includes(phrase)) : []
  return (
    <details className="lookup">
      <summary>Find a county by name</summary>
      <label>
        County name
        <input
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <p role="status">
        {phrase
          ? matches.length === 0
            ? "No county match. Try a shorter name, or use the lists below."
            : matches.length + " matches. Select a county, then apply your location."
          : "Search across all states. Leave out your street address."}
      </p>
      {matches.length > 0 && (
        <ul>
          {matches.map((a) => (
            <li key={a.code}>
              <button
                className="text-link"
                onClick={(e) => {
                  choose(a.state!, a.code)
                  const details = e.currentTarget.closest("details")!
                  details.open = false
                  details.querySelector("summary")?.focus()
                  setQuery("")
                }}
              >
                {a.name}, {names.get(a.state!)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </details>
  )
}
