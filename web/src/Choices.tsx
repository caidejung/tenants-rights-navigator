import { CountySearch } from "./CountySearch"
import "./choices.css"
import { useState } from "react"
import { ChevronDown, MapPin, ClipboardList } from "lucide-react"
import { usePublicData, type Place, type Topic } from "./data"
import { Dialog, Status } from "./ui"

export function useChoices() {
  const places = usePublicData("locations")
  const topics = usePublicData("issues")
  const sources = usePublicData("sources")
  const [state, setState] = useState("")
  const [county, setCounty] = useState("")
  const [selected, select] = useState<string[]>([])
  const issue = selected[0] ?? ""
  const setIssue = (id: string) =>
    select((prev) => (id ? [id, ...prev.slice(1).filter((code) => code !== id)] : prev.slice(1)))
  const all = places.data?.areas ?? []
  const region = all.find((a) => a.code === state)
  const local = all.find((a) => a.code === county && a.state === state)
  const location = local ? local.name + ", " + local.abbreviation : region?.name
  const topic = topics.data?.find((t) => t.code === issue)
  return {
    places,
    topics,
    sources,
    state,
    county,
    issue,
    location,
    topic,
    setIssue,
    selected,
    clearIssues: () => select([]),
    add: (id: string) => select((prev) => (!id || prev.includes(id) ? prev : [...prev, id])),
    remove: (id: string) => select((prev) => prev.filter((code) => code !== id)),
    updateArea: (s: string, c: string) => {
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
  const [state, changeState] = useState(choices.state)
  const [county, changeCounty] = useState(choices.county)
  return (
    <>
      <p>
        Choose where you rent or rented. You can skip either field. No street address is needed.
      </p>
      <CountySearch
        areas={areas}
        choose={(s, c) => {
          changeState(s)
          changeCounty(c)
        }}
      />
      <label>
        State or district
        <select
          autoComplete="off"
          value={state}
          onChange={(e) => {
            changeState(e.target.value)
            changeCounty("")
          }}
        >
          <option value="">All states</option>
          {areas
            .filter((a) => !a.state)
            .map((a) => (
              <option value={a.code} key={a.code}>
                {a.name}
              </option>
            ))}
        </select>
      </label>
      <label>
        County or equivalent
        <select
          autoComplete="off"
          disabled={!state}
          value={county}
          onChange={(e) => changeCounty(e.target.value)}
        >
          <option value="">I’m not sure or prefer to skip</option>
          {areas
            .filter((a) => a.state === state)
            .map((a) => (
              <option value={a.code} key={a.code}>
                {a.name}
              </option>
            ))}
        </select>
      </label>
      <p className="small">
        Locations use the {choices.places.data?.edition} U.S. Census Gazetteer. Recognizing a
        location doesn’t mean we have reviewed its laws or services.
      </p>
      <div className="row">
        <button
          className="text-link"
          onClick={() => {
            choices.updateArea("", "")
            close()
          }}
        >
          Clear location
        </button>
        <button
          className="primary"
          onClick={() => {
            choices.updateArea(state, county)
            close()
          }}
        >
          Apply location
        </button>
      </div>
    </>
  )
}

export function LocationChoice({ choices }: { choices: Choices }) {
  const [open, toggle] = useState(false)
  const close = () => toggle(false)
  const { places, location } = choices
  return (
    <div className="choice">
      <span>Rental location</span>
      <button
        aria-haspopup="dialog"
        aria-label={"Rental location: " + (location ?? "Choose a location")}
        onClick={() => toggle(true)}
      >
        <MapPin aria-hidden="true" />
        <span>{location ?? "Choose a location"}</span>
        <ChevronDown aria-hidden="true" />
      </button>
      {open && (
        <Dialog title="Where is your rental?" close={close}>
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

export function IssueChoice({ choices }: { choices: Choices }) {
  const { topics, issue, setIssue } = choices
  return (
    <div className="choice">
      <label htmlFor="rental-issue">Rental issue</label>
      {topics.data ? (
        <span className="select-icon">
          <ClipboardList aria-hidden="true" />
          <select
            id="rental-issue"
            value={issue}
            autoComplete="off"
            onChange={(e) => setIssue(e.target.value)}
          >
            <option value="">Choose an issue</option>
            {Array.from(new Set(topics.data.map((t) => t.group))).map((g) => (
              <optgroup key={g} label={g}>
                {topics.data
                  ?.filter((t: Topic) => t.group === g)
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
      ) : (
        <Status label="issues" {...topics} />
      )}
    </div>
  )
}

export function MoreIssues({ choices }: { choices: Choices }) {
  const { topics, selected, remove, add } = choices
  if (!selected.length || !topics.data) return null
  return (
    <div className="more-issues controls">
      <label>
        Add another issue
        <select autoComplete="off" value="" onChange={(e) => add(e.target.value)}>
          <option value="">Choose another topic</option>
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
        <ul aria-label="Selected topics">
          {selected.map((id) => {
            const title = topics.data?.find((t) => t.code === id)?.title
            return (
              <li key={id}>
                {title}{" "}
                <button
                  className="text-link"
                  aria-label={"Remove " + title}
                  onClick={() => remove(id)}
                >
                  Remove
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
