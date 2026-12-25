import { useEffect, useState } from "react"
import type { Choices } from "./Choices"
import { usePublicData, type SourcePage } from "./data"
import { External, Status } from "./ui"
import { normalize } from "./filter"
import "./sources.css"

function Entry({ page }: { page: SourcePage }) {
  const { reference: r, observed, outcome, last_change, currency } = page
  return (
    <li>
      <p className="source-label">
        {r.area === "US"
          ? "Federal statute"
          : r.area.length === 7
            ? "City office"
            : r.issuer.includes("Judiciary")
              ? "State court"
              : "Government information"}
      </p>
      <External href={r.url}>
        {r.title} · {r.citation}
      </External>
      <p>{r.issuer}</p>
      {currency && <p className="small">{currency}</p>}
      {r.area === "US" && page.credits?.length ? (
        <details>
          <summary>Public laws cited for this section</summary>
          <p>
            Numbers found in the publisher’s source credit for the full section. Check the original
            for dates and amendments.
          </p>
          <p>{page.credits.map((id) => "Pub. L. " + id).join(", ")}</p>
          <External href={r.url.split("#")[0] + "#sourcecredit"}>
            Read the full source credit
          </External>
        </details>
      ) : null}
      {last_change && (
        <p>Page change detected {last_change.slice(0, 10)}. Check the original for updates.</p>
      )}
      <p className="small">
        {outcome === "manual"
          ? "Check directly with the publisher."
          : outcome === "stale"
            ? "Automatic check overdue. Confirm with the publisher."
            : outcome === "unavailable"
              ? "Automatic check unavailable. Open the official site to confirm."
              : observed
                ? "Automated check on " + observed.slice(0, 10) + " (UTC)"
                : "No automated check yet."}
      </p>
    </li>
  )
}

export function Sources({ choices, full = false }: { choices: Choices; full?: boolean }) {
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
      const scope = r.area === "US" || r.area === choices.city || r.area === state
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
      {full ? <h1>Official sources</h1> : <h2>Official sources</h2>}
      <p>
        Read the original documents. These links are for research. An automated check cannot
        establish which law applies or whether assistance is available.
      </p>
      {full && (
        <>
          <Publications />
          <label>
            Search by topic, publisher, or citation
            <input
              type="search"
              autoComplete="off"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
          </label>
          <label className="browse-all">
            <input type="checkbox" checked={all} onChange={(e) => browse(e.target.checked)} />{" "}
            Search all locations and issues
          </label>
          {!all && (
            <p>
              {choices.location ?? "Federal sources only"} ·{" "}
              {choices.selected.length
                ? choices.selected
                    .map((id) => choices.topics.data?.find((t) => t.code === id)?.title)
                    .join(" · ")
                : "All issues"}
              . <a href="#navigator">Change choices</a>
            </p>
          )}
        </>
      )}
      {!sources.data ? (
        <Status {...sources} label="official sources" />
      ) : (
        <>
          {full && <p role="status">{matches.length} sources found</p>}
          {matches.length === 0 && <p>No source matches these choices. Try a broader search.</p>}
          <ul>
            {matches.slice(0, full ? undefined : 3).map((page) => (
              <Entry key={page.reference.url} page={page} />
            ))}
          </ul>
        </>
      )}
      {!full && (
        <a className="text-link" href="#sources">
          Search all official sources →
        </a>
      )}
    </section>
  )
}

function Publications() {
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
      <summary>Recent HUD publications from the Federal Register</summary>
      <p>
        These federal documents cover many housing topics. They are separate from your issue and
        location choices. A proposed rule may change or never take effect. Look inside the document
        for dates, scope, and later corrections.
      </p>
      <External href="https://www.federalregister.gov/agencies/housing-and-urban-development-department">
        Check the full Federal Register index
      </External>
      {!feed.data ? (
        <Status {...feed} label="recent publications" />
      ) : !rows ? (
        <p role="status">Recent publications are unavailable. Check the full index above.</p>
      ) : (
        <>
          <p className="small">
            Latest {feed.data.documents?.length} documents retrieved{" "}
            {feed.data.observed?.slice(0, 10)} (UTC)
          </p>
          <label>
            Document type
            <select value={type} onChange={(e) => filter(e.target.value)}>
              <option value="">All types</option>
              {["Rule", "Proposed Rule", "Notice"].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label>
            Title or document number
            <input autoComplete="off" value={query} onChange={(e) => search(e.target.value)} />
          </label>
          <p role="status">
            {rows.length} {rows.length === 1 ? "document" : "documents"} found
          </p>
          <ul>
            {rows.map((d) => (
              <li key={d.document_number}>
                <p className="source-label">
                  {d.type} · Published {d.publication_date} · {d.document_number}
                </p>
                <External href={d.pdf_url}>{d.title} (PDF)</External>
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
