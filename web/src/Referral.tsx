import { Report } from "./Report"
import { Eligibility } from "./Eligibility"
import { Evidence } from "./Evidence"
import { External } from "./ui"
import type { Resource, Topic } from "./data"
export function Referral({
  r,
  areas,
  catalog,
  selected,
  distance,
  shared = false,
}: {
  r: Resource
  areas: Map<string, string>
  catalog: Topic[]
  selected: string[]
  distance?: number
  shared?: boolean
}) {
  const Title = shared ? "h2" : "h3"
  const Contact = shared ? "h3" : "h4"
  return (
    <article>
      <Title>{r.title}</Title>
      <p>
        {r.organization} · {r.service}
      </p>
      <p>{r.description}</p>
      {distance !== undefined && (
        <p>
          {Number.isFinite(distance)
            ? "Estimated distance from the selected place reference point — " +
              distance.toFixed(1) +
              " mi"
            : "Distance unavailable"}
        </p>
      )}
      <p>
        {selected.length ? "Matching issues" : "Rental issues"} —{" "}
        {catalog
          .filter(
            (t) => r.issues.includes(t.code) && (!selected.length || selected.includes(t.code)),
          )
          .map((t) => t.title)
          .join(" · ") || "Check with the provider"}
      </p>
      <p>
        Service area —{" "}
        {r.areas
          .map((code) => r.area_names?.[code] ?? areas.get(code) ?? "Check with provider")
          .join(" · ")}
      </p>
      <Eligibility record={r} />
      <p>Cost — {r.cost}</p>
      <p>Limits — {r.exclusions}</p>
      <Contact>How to ask for help</Contact>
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
      {!shared && (
        <a
          aria-label={"Open this version to share — " + r.title}
          className="share"
          href={"#referral/" + r.key + "/" + r.version}
        >
          Open this version to share
        </a>
      )}
      <Report record={r} kind="program" />
    </article>
  )
}
