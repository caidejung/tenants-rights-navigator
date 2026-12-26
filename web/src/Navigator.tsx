import { useLayoutEffect, useRef } from "react"
import { Checklist } from "./Checklist"
import { PlanLinks, BackToTop, jump } from "./PlanLinks"
import { useText } from "./language"
import { Sources } from "./Sources"
import { Print } from "./Print"
import { Preparation } from "./Preparation"
import { Guidance } from "./Guidance"
import { usePublication } from "./data"
import { MapPin } from "lucide-react"
import { IssueChoice, MoreIssues, LocationChoice, type Choices } from "./Choices"
import { NationalLinks } from "./ui"

export function Navigator({ choices }: { choices: Choices }) {
  const { t, lang } = useText()
  const { topic, topics, location, selected } = choices
  const previous = useRef(selected)
  useLayoutEffect(() => {
    if (selected.length > previous.current.length && previous.current.length > 0) {
      document.getElementById("plan-" + selected.at(-1))?.focus()
    }
    previous.current = selected
  }, [selected])
  const related = new Set(
    topics.data?.filter((item) => selected.includes(item.code)).flatMap((item) => item.related),
  )
  const suggestions =
    topics.data?.filter((item) => related.has(item.code) && !selected.includes(item.code)) ?? []
  const feed = usePublication("guidance")
  return (
    <div className="wrap page">
      <h1>{t("Tenant navigator")}</h1>
      <p>{t("Choose an issue and where the rental is or was. Change either choice as you go.")}</p>
      {topic && (
        <PlanLinks>
          <Print
            key={JSON.stringify([selected, choices.state, choices.county, choices.city, lang])}
            feed="guidance"
            rows={feed.data}
            retry={feed.retry}
          />
        </PlanLinks>
      )}
      <div className="fields controls">
        <LocationChoice choices={choices} />
        <IssueChoice choices={choices} />
      </div>
      <MoreIssues choices={choices} />
      {selected.length > 1 && (
        <div className="controls examples" role="group" aria-label={t("My questions")}>
          {selected.map((id) => (
            <button key={id} onClick={() => jump("plan-" + id)}>
              {topics.data?.find((item) => item.code === id)?.title}
            </button>
          ))}
        </div>
      )}
      <div className="columns">
        <section id="questions" tabIndex={-1} aria-label={t("My questions")} className="result">
          <p className="context" aria-live="polite">
            <MapPin size={18} aria-hidden="true" />{" "}
            {location ?? t("United States · No location selected")}
          </p>

          {topic ? (
            <>
              {selected.map((id) => {
                const current = topics.data?.find((t) => t.code === id)
                return (
                  current && (
                    <section
                      className="result topic-plan"
                      key={id}
                      id={"plan-" + id}
                      tabIndex={-1}
                      aria-labelledby={"title-" + id}
                    >
                      <h2 id={"title-" + id}>{current.title}</h2>
                      {lang === "en" && <p>{current.description}</p>}
                      <Guidance choices={choices} feed={feed} issue={id} />
                      <Preparation topic={current} choices={choices} />
                    </section>
                  )
                )
              })}
              <Checklist choices={choices} />
              {suggestions.length > 0 && (
                <section className="related">
                  <h3>{t("Related issues")}</h3>
                  <div className="related">
                    {suggestions.map(({ code, title }) => (
                      <button className="text-link" key={code} onClick={() => choices.add(code)}>
                        {t("Add another issue")} · {title}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </>
          ) : (
            <p>
              {t("Not sure which issue fits?")}{" "}
              <a href="#issues">{t("Search the issue library")}</a>
            </p>
          )}
          <a href="#resources" className="primary">
            {t("Check the resource directory")} →
          </a>
        </section>
        <div className="result">
          <div
            className="plan-target"
            id="citations"
            tabIndex={-1}
            role="region"
            aria-label={t("Citations")}
          >
            <Sources choices={choices} />
          </div>
          <div
            className="plan-target"
            id="contacts"
            tabIndex={-1}
            role="region"
            aria-label={t("Contacts")}
          >
            <NationalLinks selected={choices.selected} />
          </div>
        </div>
      </div>
      <BackToTop />
    </div>
  )
}
