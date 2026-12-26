import { localTopic } from "./topics"
import { useText } from "./language"
import { PostalSearch } from "./PostalSearch"
import { AreaSearch } from "./AreaSearch"
import "./choices.css"
import { useMemo, useState } from "react"
import { ChevronDown, MapPin, ClipboardList } from "lucide-react"
import { usePublicData, type Place, type Topic } from "./data"
import { Dialog, Status } from "./ui"

declare const __ISSUE_INDEX__: Topic[]

export function useChoices() {
  const places = usePublicData("locations")
  const { lang } = useText()
  const issues = usePublicData("issues")
  const topics = {
    ...issues,
    data: useMemo(
      () => (issues.data ?? __ISSUE_INDEX__).map((topic) => localTopic(topic, lang)),
      [issues.data, lang],
    ),
  }
  const sources = usePublicData("sources")
  const [loadCities, startCities] = useState(false)
  const cities = usePublicData("municipalities", loadCities)
  const [city, setCity] = useState("")
  const cityList = cities.data?.edition === places.data?.edition ? (cities.data?.places ?? []) : []
  const locality = cityList.find((c) => c.code === city)
  const [state, setState] = useState("")
  const [county, setCounty] = useState("")
  const [selected, select] = useState<string[]>([])
  const [saved, save] = useState<string[]>([])
  const [checks, mark] = useState<string[]>([])
  const issue = selected[0] ?? ""
  const setIssue = (id: string) =>
    select((prev) => (id ? [id, ...prev.slice(1).filter((code) => code !== id)] : prev.slice(1)))
  const all = places.data?.areas ?? []
  const region = all.find((a) => a.code === state)
  const local = all.find((a) => a.code === county && a.state === state)
  const location = locality
    ? [locality.name, local?.name, region?.abbreviation].filter(Boolean).join(", ")
    : local
      ? local.name + ", " + local.abbreviation
      : region?.name
  const topic = topics.data?.find((t) => t.code === issue)
  return {
    places,
    topics,
    sources,
    city,
    locality,
    cityList,
    cities,
    startCities,
    state,
    county,
    issue,
    location,
    topic,
    setIssue,
    selected,
    saved,
    save,
    checks,
    mark,
    clearIssues: () => select([]),
    add: (id: string) => select((prev) => (!id || prev.includes(id) ? prev : [...prev, id])),
    remove: (id: string) => select((prev) => prev.filter((code) => code !== id)),
    updateArea: (s: string, c: string, municipality = "") => {
      setCity(municipality)
      setState(s)
      setCounty(c)
    },
  }
}
export type Choices = ReturnType<typeof useChoices>

function AreaFields({
  areas,
  choices,
  close,
}: {
  areas: Place[]
  choices: Choices
  close: () => void
}) {
  const { t } = useText()
  const [state, changeState] = useState(choices.state)
  const [city, changeCity] = useState(choices.city)
  const options = choices.cityList.filter((a) => a.code.startsWith(state))
  const selected = options.find((a) => a.code === city)
  const [county, changeCounty] = useState(choices.county)
  return (
    <>
      <PostalSearch choices={choices} close={close} />
      <h3>{t("Or choose manually")}</h3>
      <AreaSearch
        areas={areas}
        cities={choices.cityList}
        choose={(s, c, place) => {
          changeCity(place)
          changeState(s)
          changeCounty(c)
        }}
      />
      <label>
        {t("State or district")}
        <select
          autoComplete="off"
          value={state}
          onChange={(e) => {
            changeCity("")
            choices.startCities(true)
            changeState(e.target.value)
            changeCounty("")
          }}
        >
          <option value="">{t("All states")}</option>
          {areas
            .filter((a) => !a.state)
            .map((a) => (
              <option value={a.code} key={a.code}>
                {a.name}
              </option>
            ))}
        </select>
      </label>
      {state &&
        (!choices.cities.data ? (
          <Status label="optional city choices" {...choices.cities} />
        ) : (
          <label>
            {t("City or place (optional)")}
            <select
              value={city}
              autoComplete="off"
              onChange={(e) => {
                const id = e.target.value
                changeCity(id)
                const candidate = options.find((a) => a.code === id)
                if (candidate && !candidate.counties.includes(county)) changeCounty("")
              }}
            >
              <option value="">{t("Skip or place not listed")}</option>
              {options.map((a) => (
                <option key={a.code} value={a.code}>
                  {a.name}
                </option>
              ))}
            </select>
          </label>
        ))}
      {selected && (
        <p role="status">
          {selected.counties.length > 1 ? t("This place spans multiple counties.") + " " : ""}
          {t(
            "Choose a county only if you know it. A place name alone does not confirm local rules.",
          )}
        </p>
      )}
      <label>
        {t("County or equivalent")}
        <select
          autoComplete="off"
          disabled={!state}
          value={county}
          onChange={(e) => changeCounty(e.target.value)}
        >
          <option value="">{t("I’m not sure or prefer to skip")}</option>
          {areas
            .filter((a) => a.state === state && (!selected || selected.counties.includes(a.code)))
            .map((a) => (
              <option value={a.code} key={a.code}>
                {a.name}
              </option>
            ))}
        </select>
      </label>
      <div className="area-preview" role="status" aria-atomic="true">
        {state && (
          <>
            {t("Rental location")} —{" "}
            <span lang="en">
              {[
                selected?.name,
                areas.find((a) => a.code === county)?.name,
                areas.find((a) => a.code === state)?.name,
              ]
                .filter(Boolean)
                .join(", ")}
            </span>
          </>
        )}
      </div>
      <p className="small">
        {t("Locations use the")} {choices.places.data?.edition}{" "}
        {t(
          "U.S. Census Gazetteer. Recognizing a location doesn’t mean we have reviewed its laws or services.",
        )}
      </p>
      <div className="row">
        <button
          className="text-link"
          onClick={() => {
            choices.updateArea("", "")
            close()
          }}
        >
          {t("Clear location")}
        </button>
        <button
          className="primary"
          onClick={() => {
            choices.updateArea(state, county, city)
            close()
          }}
        >
          {t("Apply location")}
        </button>
      </div>
    </>
  )
}

export function LocationChoice({ choices }: { choices: Choices }) {
  const { t } = useText()
  const [open, toggle] = useState(false)
  const close = () => toggle(false)
  const { places, location } = choices
  return (
    <div className="choice">
      <span>{t("Rental location")}</span>
      <button
        aria-haspopup="dialog"
        aria-label={t("Rental location") + ": " + (location ?? t("ZIP code, city, or county"))}
        onClick={() => {
          choices.startCities(true)
          toggle(true)
        }}
      >
        <MapPin aria-hidden="true" />
        <span>{location ?? t("ZIP code, city, or county")}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <Dialog title={t("Where is your rental?")} close={close}>
          {places.data ? (
            <AreaFields areas={places.data.areas} choices={choices} close={close} />
          ) : (
            <Status {...places} label="locations" />
          )}
        </Dialog>
      )}
    </div>
  )
}

export function CatalogNotice({ choices, focusId }: { choices: Choices; focusId: string }) {
  const { t } = useText()
  if (!choices.topics.failed) return null
  return (
    <div className="status">
      <p role="status">
        {t(
          "The latest issue list couldn’t load. You can still search the included topics and prepare questions.",
        )}
      </p>
      <button
        type="button"
        className="text-link"
        onClick={() => {
          choices.topics.retry()
          document.getElementById(focusId)?.focus()
        }}
      >
        {t("Retry issue list")}
      </button>
    </div>
  )
}

export function IssueChoice({ choices }: { choices: Choices }) {
  const { t } = useText()
  const { topics, issue, setIssue } = choices
  return (
    <div className="choice">
      <label htmlFor="rental-issue">{t("Rental issue")}</label>
      <span className="select-icon">
        <ClipboardList aria-hidden="true" />
        <span className="issue-value" aria-hidden="true">
          {choices.topic?.title ?? t("Choose an issue")}
        </span>
        <select
          id="rental-issue"
          value={issue}
          autoComplete="off"
          onChange={(e) => setIssue(e.target.value)}
        >
          <option value="">{t("Choose an issue")}</option>
          {Array.from(new Set(topics.data.map((t) => t.group))).map((g) => (
            <optgroup key={g} label={g}>
              {topics.data
                .filter((t: Topic) => t.group === g)
                .map((t) => (
                  <option value={t.code} key={t.code}>
                    {t.title}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
        <ChevronDown aria-hidden="true" />
      </span>
      <CatalogNotice choices={choices} focusId="rental-issue" />
    </div>
  )
}

export function MoreIssues({ choices }: { choices: Choices }) {
  const { t } = useText()
  const { topics, selected, remove, add } = choices
  if (!selected.length) return null
  return (
    <div className="more-issues controls">
      <label>
        {t("Add another issue")}
        <select autoComplete="off" value="" onChange={(e) => add(e.target.value)}>
          <option value="">{t("Choose another topic")}</option>
          {topics.data
            .filter((t) => !selected.includes(t.code))
            .map((t) => (
              <option value={t.code} key={t.code}>
                {t.title}
              </option>
            ))}
        </select>
      </label>
      {selected.length > 1 && (
        <ul aria-label={t("Selected topics")}>
          {selected.map((id) => {
            const title = topics.data?.find((t) => t.code === id)?.title
            return (
              <li key={id}>
                {title}{" "}
                <button
                  className="text-link"
                  aria-label={t("Remove") + " " + title}
                  onClick={() => {
                    remove(id)
                    document.getElementById("rental-issue")?.focus()
                  }}
                >
                  {t("Remove")}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
