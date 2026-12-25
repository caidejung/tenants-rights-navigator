import type { Publication } from "./data"
import { External } from "./ui"
export function Evidence({ record }: { record: Publication }) {
  return (
    <div className="evidence">
      <p>
        Reviewed {record.checked_at.slice(0, 10)} · Check again by {record.expires_at.slice(0, 10)}{" "}
        (UTC)
      </p>
      {record.sources.map((source, index) => (
        <External key={index} href={source.url}>
          {source.issuer} — {source.title}, {source.pinpoint}
        </External>
      ))}
    </div>
  )
}
