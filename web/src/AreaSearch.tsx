import { useLayoutEffect, useMemo, useRef, useState } from "react"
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
  const [offset, setOffset] = useState(0)
  const firstResult = useRef<HTMLButtonElement>(null)
  const paging = useRef(false)
  const pageSize = 12

  function changePage(nextOffset: number) {
    paging.current = true
    setOffset(nextOffset)
  }

  useLayoutEffect(() => {
    if (paging.current) {
      firstResult.current?.focus()
      paging.current = false
    }
  }, [offset])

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
  const matches =
    phrase.length < 2
      ? []
      : index.filter((row) => {
          // Strip only an explicit state qualifier so city words also found in the state
          // name still have to match the place itself.
          const qualifiers = [row.abbr ?? "", row.state].filter(Boolean)
          let place = phrase
          for (const state of qualifiers) {
            if (phrase.endsWith(" " + state)) {
              place = phrase.slice(0, -(state.length + 1))
              break
            }
            if (phrase.startsWith(state + " ")) {
              place = phrase.slice(state.length + 1)
              break
            }
          }
          return place.split(" ").every((word) => row.name.includes(word))
        })
  return (
    <details className="lookup">
      <summary>{t("Find a city or county by name")}</summary>
      <label>
        {t("City or county name")}
        <input
          type="search"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            setOffset(0)
            setQuery(e.target.value)
          }}
          aria-describedby="place-help"
        />
      </label>
      <p role="status" aria-label={t("City or county name")} id="place-help">
        {phrase.length < 2
          ? t(
              "Use at least 2 letters. Add the state to narrow results. Leave out your street address.",
            )
          : matches.length
            ? matches.length + " " + t("matches. Choose a place, then apply your location.")
            : t("No matches. Try a shorter name or use the lists below.")}{" "}
        {matches.length > pageSize && (
          <>
            {t("Results")} {offset + 1}–{Math.min(offset + pageSize, matches.length)}
          </>
        )}
      </p>
      {matches.length > 0 && (
        <ul>
          {matches.slice(offset, offset + pageSize).map(({ code, label }, index) => (
            <li key={code}>
              <button
                ref={index === 0 ? firstResult : undefined}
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
                  setOffset(0)
                  setQuery("")
                }}
              >
                {label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {matches.length > pageSize && (
        <div>
          <button
            type="button"
            disabled={offset === 0}
            onClick={() => changePage(offset - pageSize)}
          >
            {t("Previous places")}
          </button>
          <button
            type="button"
            disabled={offset + pageSize >= matches.length}
            onClick={() => changePage(offset + pageSize)}
          >
            {t("Next places")}
          </button>
        </div>
      )}
    </details>
  )
}
