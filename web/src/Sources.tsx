import { useText } from "./language"
import { useEffect, useState } from "react"
import { type Choices, LocationChoice } from "./Choices"
import { usePublicData, type SourcePage } from "./data"
import { External, Status } from "./ui"
import { normalize } from "./filter"
import "./sources.css"

function Entry({ page }: { page: SourcePage }) {
  const { t } = useText()
  const { reference: r, observed, outcome, last_change, currency } = page
  return (
    <li>
      <p className="source-label">
        {r.area === "US"
          ? t("Federal statute")
          : r.area.length === 7
            ? t("City office")
            : r.area.length === 2 && r.issuer.includes("Judiciary")
              ? t("State court")
              : t("Government information")}
      </p>
      <External href={r.url}>
        <span lang="en">
          {r.title} · {r.citation}
        </span>
      </External>
      <p lang="en">{r.issuer}</p>
      {currency && (
        <p lang="en" className="small">
          {currency}
        </p>
      )}
      {r.area === "US" && page.credits?.length ? (
        <details>
          <summary>{t("Public laws cited for this section")}</summary>
          <p>
            {t(
              "Numbers found in the publisher’s source credit for the full section. Check the original for dates and amendments.",
            )}
          </p>
          <p>{page.credits.map((id) => "Pub. L. " + id).join(", ")}</p>
          <External href={r.url.split("#")[0] + "#sourcecredit"}>
            {t("Read the full source credit")}
          </External>
        </details>
      ) : null}
      {last_change && (
        <p>
          {t("Page change detected")} {last_change.slice(0, 10)}.{" "}
          {t("Check directly with the publisher.")}
        </p>
      )}
      <p className="small">
        {outcome === "manual"
          ? t("Check directly with the publisher.")
          : outcome === "stale"
            ? t("Automatic check overdue. Confirm with the publisher.")
            : outcome === "unavailable"
              ? t("Automatic check unavailable. Open the official site to confirm.")
              : observed
                ? t("Automated check on") + " " + observed.slice(0, 10) + " (UTC)"
                : t("No automated check yet.")}
      </p>
    </li>
  )
}

export function Sources({ choices, full = false }: { choices: Choices; full?: boolean }) {
  const { t } = useText()
  const { sources, state, selected } = choices
  const [q, search] = useState("")
  const [all, browse] = useState(false)
  const { refresh } = sources
  useSourceRefresh(refresh)
  const specificity = (entry: SourcePage) =>
    entry.reference.area === "US" ? 0 : entry.reference.area.length
  const direct = (entry: SourcePage) =>
    Number(entry.reference.issues.some((id) => selected.includes(id)))
  const query = normalize(q)
  const matches = (sources.data ?? [])
    .filter(({ reference: r, credits }) => {
      const scope =
        r.area === "US" || r.area === choices.city || r.area === choices.county || r.area === state
      return (
        (all ||
          (scope &&
            (!r.issues.length ||
              !selected.length ||
              r.issues.some((id) => selected.includes(id))))) &&
        query
          .split(" ")
          .every((term) =>
            normalize(
              [
                r.title,
                r.issuer,
                r.citation,
                ...(credits ?? []).map((id) => "Public Law Pub L " + id),
                ...(choices.topics.data ?? [])
                  .filter((t) => r.issues.includes(t.code))
                  .flatMap((t) => [t.title, ...t.terms]),
              ].join(" "),
            ).includes(term),
          )
      )
    })
    .sort((a, b) => direct(b) - direct(a) || specificity(b) - specificity(a))
  return (
    <section className="source-list">
      {full ? <h1>{t("Official sources")}</h1> : <h2>{t("Official sources")}</h2>}
      <p>
        {t(
          "Read the original documents. These links are for research. An automated check cannot establish which law applies or whether assistance is available.",
        )}
      </p>
      {full && (
        <>
          <Publications />
          {!all && <LocationChoice choices={choices} />}
          <label>
            {t("Search by topic, publisher, or citation")}
            <input
              type="search"
              autoComplete="off"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <label className="browse-all">
            <input type="checkbox" checked={all} onChange={(e) => browse(e.target.checked)} />{" "}
            {t("Search all locations and issues")}
          </label>
          {!all && (
            <p>
              {choices.location ?? t("Federal sources only")} ·{" "}
              {choices.selected.length
                ? choices.selected
                    .map((id) => choices.topics.data?.find((t) => t.code === id)?.title)
                    .join(" · ")
                : t("All issues")}
              . <a href="#navigator">{t("Change choices")}</a>
            </p>
          )}
        </>
      )}
      {!sources.data ? (
        <Status {...sources} label="official sources" />
      ) : (
        <>
          {full && (
            <p role="status">
              {matches.length} {t("sources found")}
            </p>
          )}
          {matches.length === 0 && (
            <p>{t("No source matches these choices. Try a broader search.")}</p>
          )}
          <ul>
            {matches.slice(0, full ? undefined : 3).map((page) => (
              <Entry key={page.reference.url} page={page} />
            ))}
          </ul>
        </>
      )}
      {!full && (
        <a className="text-link" href="#sources">
          {t("Search all official sources")} →
        </a>
      )}
    </section>
  )
}

function Publications() {
  const { t } = useText()
  const feed = usePublicData("publications")
  const [type, filter] = useState("")
  const [query, search] = useState("")
  const { refresh } = feed
  useSourceRefresh(refresh)
  const rows = feed.data?.documents?.filter(
    (d) =>
      (!type || d.type === type) &&
      normalize(d.title + " " + d.document_number).includes(normalize(query)),
  )
  return (
    <details className="bulletins">
      <summary>{t("Recent HUD publications from the Federal Register")}</summary>
      <p>
        {t(
          "These federal documents cover many housing topics. They are separate from your issue and location choices. A proposed rule may change or never take effect. Look inside the document for dates, scope, and later corrections.",
        )}
      </p>
      <External href="https://www.federalregister.gov/agencies/housing-and-urban-development-department">
        {t("Check the full Federal Register index")}
      </External>
      {!feed.data ? (
        <Status {...feed} label="recent publications" />
      ) : !rows ? (
        <p role="status">{t("Recent publications are unavailable. Check the full index above.")}</p>
      ) : (
        <>
          <p className="small">
            {feed.data.documents?.length} · {t("Retrieved")} {feed.data.observed?.slice(0, 10)}{" "}
            (UTC)
          </p>
          <label>
            {t("Document type")}
            <select value={type} onChange={(e) => filter(e.target.value)}>
              <option value="">{t("All types")}</option>
              {(["Rule", "Proposed Rule", "Notice"] as const).map((kind) => (
                <option key={kind} value={kind}>
                  {t(kind)}
                </option>
              ))}
            </select>
          </label>
          <label>
            {t("Title or document number")}
            <input autoComplete="off" value={query} onChange={(e) => search(e.target.value)} />
          </label>
          <p role="status">
            {rows.length} {t("documents found")}
          </p>
          <ul>
            {rows.map((d) => (
              <li key={d.document_number}>
                <p className="source-label">
                  {t(d.type)} · {t("Published")} {d.publication_date} · {d.document_number}
                </p>
                <External href={d.pdf_url}>
                  <span lang="en">{d.title} (PDF)</span>
                </External>
              </li>
            ))}
          </ul>
        </>
      )}
    </details>
  )
}

function useSourceRefresh(refresh: () => void) {
  useEffect(() => {
    const timer = window.setInterval(refresh, 15 * 60 * 1000)
    const resume = () => {
      if (document.visibilityState === "visible") refresh()
    }
    document.addEventListener("visibilitychange", resume)
    return () => {
      clearInterval(timer)
      document.removeEventListener("visibilitychange", resume)
    }
  }, [refresh])
}
