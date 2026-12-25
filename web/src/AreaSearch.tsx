import { useMemo, useState } from "react"
import { useText } from "./language"
import { normalize } from "./filter"
import type { City, Place } from "./data"

export function AreaSearch({
  areas,
  cities,
  choose,
}: {
  areas: Place[]
  cities: City[]
  choose: (state: string, county: string, city: string) => void
}) {
  const { t } = useText()
  const [query, setQuery] = useState("")
  const phrase = normalize(query)
  const index = useMemo(() => {
    const states = new Map(areas.filter((a) => !a.state).map((a) => [a.code, a]))
    return [...areas.filter((a) => a.state), ...cities].map(({ name, code }) => {
      const state = states.get(code.slice(0, 2))
      return {
        code,
        label: name + ", " + state?.name,
        name: normalize(name),
        state: normalize(state?.name ?? ""),
        abbr: state?.abbreviation.toLowerCase(),
      }
    })
  }, [areas, cities])
  const words = phrase.split(" ")
  const matches =
    phrase.length < 2
      ? []
      : index.filter(
          (row) =>
            row.name.includes(words[0]) &&
            words.every(
              (word) =>
                row.name.includes(word) || row.state.split(" ").includes(word) || word === row.abbr,
            ),
        )
  return (
    <details className="lookup">
      <summary>{t("Find a city or county by name")}</summary>
      <label>
        {t("City or county name")}
        <input
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-describedby="place-help"
        />
      </label>
      <p role="status" id="place-help">
        {phrase.length < 2
          ? t(
              "Use at least 2 letters. Add the state to narrow results. Leave out your street address.",
            )
          : matches.length
            ? matches.length + " " + t("matches. Choose a place, then apply your location.")
            : t("No matches. Try a shorter name or use the lists below.")}{" "}
        {matches.length > 12 && t("Showing the first 12. Add more letters to narrow results.")}
      </p>
      {matches.length > 0 && (
        <ul>
          {matches.slice(0, 12).map(({ code, label }) => (
            <li key={code}>
              <button
                className="text-link"
                lang="en"
                onClick={(e) => {
                  choose(
                    code.slice(0, 2),
                    code.length === 5 ? code : "",
                    code.length === 7 ? code : "",
                  )
                  const details = e.currentTarget.closest("details")!
                  details.open = false
                  details.querySelector("summary")?.focus()
                  setQuery("")
                }}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </details>
  )
}
