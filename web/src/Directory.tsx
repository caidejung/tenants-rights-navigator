import { useText } from "./language"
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
  const { t, lang } = useText()
  const records = usePublication("resources")
  const [near, sortNear] = useState("")
  const [query, setQuery] = useState("")
  const [service, setService] = useState("")
  const [language, setLanguage] = useState("")
  const [contact, setContact] = useState("")
  const [access, setAccess] = useState("")
  function clearFilters() {
    setQuery("")
    setService("")
    setAccess("")
    setContact("")
    setLanguage("")
  }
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
    contact,
  })
  const { saved, save } = choices
  const comparison = results.filter((row) => saved.includes(row.key + "/" + row.version))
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
      <h1>{t("Resource directory")}</h1>
      <p>
        {t(
          "Search by service or organization. Leave out names of individuals, addresses, and personal details.",
        )}
      </p>
      <div className="fields controls">
        <LocationChoice choices={choices} />
        <IssueChoice choices={choices} />
        <label>
          {t("Search resources")}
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
              label={t("Service")}
              items={available.map((r) => r.service)}
              value={service}
              change={setService}
            />
            <Facet
              label={t("Language")}
              items={available.flatMap((r) => r.languages)}
              value={language}
              change={setLanguage}
            />
            <label>
              {t("Contact method")}
              <select
                autoComplete="off"
                value={contact}
                onChange={(event) => setContact(event.target.value)}
              >
                <option value="">{t("Any")}</option>
                <option value="phone">{t("Call")}</option>
                <option value="visit">{t("In person")}</option>
              </select>
            </label>
            <Facet
              label={t("Access option")}
              items={available.flatMap((r) => r.access)}
              value={access}
              change={setAccess}
            />
          </>
        )}
      </div>
      <MoreIssues choices={choices} />
      {choices.issue && (
        <a className="text-link controls" href="#navigator">
          {t("Open the navigator")} · {t("My questions")} →
        </a>
      )}
      {choices.locality && available.some((r) => r.office) && (
        <label className="browse-all controls">
          <input
            type="checkbox"
            checked={near === choices.city}
            onChange={(e) => sortNear(e.target.checked ? choices.city : "")}
          />{" "}
          {t(
            "Sort equally relevant results by straight-line distance from the Census reference point for",
          )}{" "}
          {choices.locality.name}. {t("Travel distances vary.")}
        </label>
      )}
      {saved.length > 0 &&
        records.data &&
        choices.places.data &&
        !records.data.some((r) => r.edition !== choices.places.data?.edition) && (
          <section className="controls compare">
            <h2>{t("Compare saved services")}</h2>
            <p role="status">
              {comparison.length} / {saved.length} ·{" "}
              {t("Only current matches appear. Reloading clears this list.")}
            </p>
            <div>
              {comparison.map((row) => (
                <section key={row.key}>
                  <h3 lang="en">{row.title}</h3>
                  <p>
                    {t("Cost")} — <span lang="en">{row.cost}</span>
                  </p>
                  <p>
                    {t("Languages")} — {row.languages.join(", ") || t("Check with the provider")}
                  </p>
                  <p>
                    {t("Access options")} — {row.access.join(", ") || t("Check with the provider")}
                  </p>
                  <button
                    className="text-link"
                    onClick={() => document.getElementById("result-" + row.key)?.focus()}
                  >
                    {t("How to ask for help")} · {row.title}
                  </button>
                </section>
              ))}
            </div>
            <button className="text-link" onClick={() => save([])}>
              {t("Clear comparison")}
            </button>
          </section>
        )}
      <div className="columns">
        <section className="result">
          <h2>{choices.location ?? t("All service areas")}</h2>
          {available.length > 0 && !choices.location && (
            <p>
              {t(
                "You’re browsing all locations. Choose the rental area to check service coverage.",
              )}
            </p>
          )}
          {!results.length && (
            <div>
              <External href={statePage?.url ?? "https://www.hud.gov/states"}>
                {statePage
                  ? lang === "en"
                    ? statePage.title + " · HUD"
                    : choices.places.data?.areas.find((a) => a.code === choices.state)?.name +
                      " · " +
                      t("Find your state’s housing resources · HUD")
                  : t("Find your state’s housing resources · HUD")}
              </External>
              <p className="small">
                {t(
                  "This federal directory is a separate starting point. Ask the provider which areas it serves and whether it has openings.",
                )}
              </p>
            </div>
          )}
          {!records.data ? (
            <Status label="the directory" {...records} />
          ) : !choices.places.data ? (
            <Status label="service areas" {...choices.places} />
          ) : records.data.some((r) => r.edition !== choices.places.data?.edition) ? (
            <p role="alert">
              {t("Location data changed. Reload before checking service coverage.")}
            </p>
          ) : (
            <>
              <p role="status">
                {records.data.length === 0
                  ? t(
                      "There are no verified listings in this directory yet. National links are available separately.",
                    )
                  : results.length
                    ? results.length +
                      " " +
                      (results.length === 1 ? t("listing found") : t("listings found"))
                    : t("No verified listings match these filters. Try removing a filter.")}
              </p>
              {(access || language || contact) && (
                <p>
                  {t(
                    "Only confirmed options are shown. Other providers may offer support. Clear the filters to ask them directly.",
                  )}
                </p>
              )}
              {choices.selected.length > 0 &&
                (query || service || access || contact || language) && (
                  <button className="text-link" onClick={clearFilters}>
                    {t("Clear filters and keep my issues")}
                  </button>
                )}
              <button
                className="text-link"
                onClick={() => {
                  clearFilters()
                  choices.clearIssues()
                }}
              >
                {t("Clear search and issue")}
              </button>
              {results.map((r) => {
                const id = r.key + "/" + r.version
                const active = saved.includes(id)
                return (
                  <div key={id} id={"result-" + r.key} tabIndex={-1}>
                    <label className="controls browse-all">
                      <input
                        type="checkbox"
                        autoComplete="off"
                        checked={active}
                        onChange={() =>
                          save(active ? saved.filter((key) => key !== id) : [...saved, id])
                        }
                      />
                      {t("Compare")} · {r.title}
                    </label>
                    <Referral
                      r={r}
                      distance={
                        near && near === choices.city
                          ? miles(choices.locality, r.office)
                          : undefined
                      }
                      areas={areas}
                      catalog={choices.topics.data ?? []}
                      selected={choices.selected}
                    />
                  </div>
                )
              })}
            </>
          )}
        </section>
        <div className="result">
          <NationalLinks selected={choices.selected} query={query} />
          <Sources choices={choices} />
        </div>
      </div>
      {results.length > 0 && (
        <Print
          key={JSON.stringify([
            results.map((r) => [r.key, r.version]),
            choices.selected,
            choices.location,
            lang,
            near,
          ])}
          feed="resources"
          rows={records.data}
          retry={records.retry}
        />
      )}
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
  const { t } = useText()
  const options = Array.from(new Set(items)).sort()
  if (!options.length && !value) return null
  return (
    <label>
      {label}
      <select autoComplete="off" value={value} onChange={(e) => change(e.target.value)}>
        <option value="">{t("Any")}</option>
        {value && !options.includes(value) && (
          <option value={value}>{t("No longer listed")}</option>
        )}
        {options.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </label>
  )
}
