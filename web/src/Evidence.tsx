import { useText } from "./language"
import type { Publication } from "./data"
import { External } from "./ui"
export function utcDate(value: string) {
  return new Date(value).toISOString().slice(0, 10)
}
export function Evidence({ record }: { record: Publication }) {
  const { t } = useText()
  return (
    <div className="evidence">
      <p>
        {t("Reviewed")} {utcDate(record.checked_at)} · {t("Check again by")}{" "}
        {utcDate(record.expires_at)} (UTC)
      </p>
      {record.sources.map((source, index) => (
        <External key={index} href={source.url}>
          <span lang="en">
            {source.issuer} — {source.title}, {source.pinpoint}
          </span>
          {Number.isFinite(Date.parse(source.retrieved)) && (
            <span>
              {" "}
              · {t("Source accessed")} {utcDate(source.retrieved)} (UTC)
            </span>
          )}
        </External>
      ))}
    </div>
  )
}
