import type { Publication } from "./data"
import { External } from "./ui"
export function utcDate(value: string) {
  return new Date(value).toISOString().slice(0, 10)
}
export function Evidence({ record }: { record: Publication }) {
  return (
    <div className="evidence">
      <p>
        Reviewed {utcDate(record.checked_at)} · Check again by {utcDate(record.expires_at)} (UTC)
      </p>
      {record.sources.map((source, index) => (
        <External key={index} href={source.url}>
          {source.issuer} — {source.title}, {source.pinpoint}
        </External>
      ))}
    </div>
  )
}
