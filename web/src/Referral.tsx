import { Evidence } from "./Evidence"
import { External } from "./ui"
import type { Resource } from "./data"
export function Referral({ r, areas }: { r: Resource; areas: Map<string, string> }) {
  return (
    <article>
      <h3>{r.title}</h3>
      <p>
        {r.organization} · {r.service}
      </p>
      <p>{r.description}</p>
      <p>
        Service area — {r.areas.map((code) => areas.get(code) ?? "Check with provider").join(" · ")}
      </p>
      <p>Eligibility — {r.eligibility ?? "Unknown"}. Confirm with the provider.</p>
      <p>Cost — {r.cost}</p>
      <p>Limits — {r.exclusions}</p>
      <h4>How to ask for help</h4>
      <p>{r.instructions}</p>
      {r.phone && (
        <a className="text-link" href={"tel:" + r.phone}>
          Call {r.phone}
        </a>
      )}
      {r.visit && <p>In person — {r.visit}</p>}
      <External href={r.intake}>Contact the program online</External>
      <p>Languages — {r.languages.join(", ") || "Check with the provider"}</p>
      <p>Access options — {r.access.join(", ") || "Check with the provider"}</p>
      <p>Ask about current availability. A listing doesn’t guarantee help.</p>
      <External href={r.website}>Organization website</External>
      <Evidence record={r} />
    </article>
  )
}
