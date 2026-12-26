import { useText } from "./language"
import { Report } from "./Report"
import type { Choices } from "./Choices"
import { applicable } from "./coverage"
import { Evidence, utcDate } from "./Evidence"
import { Status } from "./ui"
import { usePublication } from "./data"

export function Guidance({
  choices,
  issue,
  feed,
}: {
  choices: Choices
  issue: string
  feed: ReturnType<typeof usePublication<"guidance">>
}) {
  const { t } = useText()
  const { places, state, county, location } = choices
  if (!feed.data) return <Status label="guidance" {...feed} />
  if (!places.data) return <Status label="locations" {...places} />
  if (feed.data.some((r) => r.edition !== places.data?.edition))
    return (
      <p role="alert">{t("Location data changed. Reload the page before checking guidance.")}</p>
    )
  const rows = applicable(
    feed.data,
    issue,
    places.data.edition,
    state,
    county,
    Date.now(),
    choices.city,
  )
  const missing = [
    ["US", t("Federal")],
    [state, t("State or district")],
    [county, t("County or equivalent")],
    [choices.city, t("City or place")],
  ].filter(([code]) => code && !rows.some((row) => row.area === code))
  return (
    <>
      {rows.map((r) => {
        const label =
          r.area === "US"
            ? t("Federal")
            : r.area === state
              ? t("State or district")
              : r.area === choices.city
                ? t("City or place")
                : t("County or equivalent")
        const area = places.data?.areas.find((a) => a.code === r.area)
        return (
          <article className="explanation" key={r.key + "/" + r.version}>
            <h3>
              {label} ·{" "}
              {area?.name ??
                choices.cityList.find((c) => c.code === r.area)?.name ??
                "United States"}
            </h3>
            <p>
              <span lang="en">{r.statement}</span>
            </p>
            <p>
              <strong>{t("When this applies")}</strong> — <span lang="en">{r.conditions}</span>
            </p>
            <p>
              <strong>{t("Exceptions")}</strong> — <span lang="en">{r.exceptions}</span>
            </p>
            <p>
              <strong>{t("Possible next step")}</strong> — <span lang="en">{r.next_step}</span>
            </p>
            <p>
              {t("Effective from")} {utcDate(r.effective)} (UTC).{" "}
              {t("Earlier events may follow different rules.")}
            </p>
            {r.sunset && (
              <p>
                {t("Scheduled end date")} · {utcDate(r.sunset)} (UTC)
              </p>
            )}
            <Evidence record={r} />
            <Report record={r} kind="guidance" />
          </article>
        )
      })}
      {rows.length > 0 && missing.length > 0 && (
        <p>
          {t("Guidance still unverified for this issue")} —{" "}
          {missing.map(([, label]) => label).join(" · ")}.{" "}
          {t("This gap doesn’t tell you what protections apply.")}
        </p>
      )}
      {rows.length === 0 && (
        <p>
          {location
            ? t("We haven’t verified local legal guidance for this issue.")
            : t("We haven’t verified national legal guidance for this issue.")}{" "}
          {t("This gap doesn’t tell you what protections apply.")}
        </p>
      )}
      {rows.length > 0 && (
        <p>
          {t(
            "General information only. For advice about your situation, speak with a qualified legal professional.",
          )}
        </p>
      )}
    </>
  )
}
