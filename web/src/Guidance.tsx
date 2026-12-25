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
  return (
    <>
      {rows.map((r) => {
        const label =
          r.area === "US"
            ? "Federal"
            : r.area === state
              ? "State or district"
              : r.area === choices.city
                ? "City or place"
                : "County or equivalent"
        const area = places.data?.areas.find((a) => a.code === r.area)
        return (
          <article className="explanation" lang="en" key={r.key + "/" + r.version}>
            <h3>
              {label} ·{" "}
              {area?.name ??
                choices.cityList.find((c) => c.code === r.area)?.name ??
                "United States"}
            </h3>
            <p>{r.statement}</p>
            <p>
              <strong>When this applies</strong> — {r.conditions}
            </p>
            <p>
              <strong>Exceptions</strong> — {r.exceptions}
            </p>
            <p>
              <strong>Possible next step</strong> — {r.next_step}
            </p>
            <p>
              Effective from {utcDate(r.effective)} (UTC). Earlier events may follow different
              rules.
            </p>
            <Evidence record={r} />
            <Report record={r} kind="guidance" />
          </article>
        )
      })}
      {!rows.some((r) => r.area === (choices.city || county || state || "US")) && (
        <p>
          {location
            ? t("We haven’t verified local legal guidance for this issue.")
            : t("We haven’t verified national legal guidance for this issue.")}{" "}
          {t("This gap doesn’t tell you what protections apply.")}
        </p>
      )}
      {rows.length > 0 && (
        <p>
          General information only. A legal adviser can help you check which rules apply, including
          local rules we haven’t reviewed.
        </p>
      )}
    </>
  )
}
