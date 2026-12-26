import { useText } from "./language"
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
  const { t } = useText()
  const areaName = (code: string) =>
    r.area_names?.[code] ?? areas.get(code) ?? t("Check with provider")
  const Title = shared ? "h2" : "h3"
  const Contact = shared ? "h3" : "h4"
  return (
    <article>
      <Title>
        <span lang="en">{r.title}</span>
      </Title>
      <p>
        {r.organization} · {r.service}
      </p>
      <p>
        <span lang="en">{r.description}</span>
      </p>
      {distance !== undefined && (
        <p>
          {Number.isFinite(distance)
            ? t("Estimated distance from the selected place reference point") +
              " — " +
              distance.toFixed(1) +
              " mi"
            : t("Distance unavailable")}
        </p>
      )}
      <p>
        {selected.length ? t("Matching issues") : t("Rental issues")} —{" "}
        {catalog
          .filter(
            (t) => r.issues.includes(t.code) && (!selected.length || selected.includes(t.code)),
          )
          .map((t) => t.title)
          .join(" · ") || t("Check with the provider")}
      </p>
      <p>
        {t("Service area")} — {r.areas.map(areaName).join(" · ")}
        {Object.entries(r.county_limits ?? {}).map(([city, counties]) => (
          <span key={city}>
            <br />
            <strong>{areaName(city)}</strong> — {t("Only within these counties")} —{" "}
            {counties.map(areaName).join(" · ")}
          </span>
        ))}
      </p>
      <Eligibility record={r} />
      <p>
        {t("Cost")} — <span lang="en">{r.cost}</span>
      </p>
      <p>
        {t("Limits")} — <span lang="en">{r.exclusions}</span>
      </p>
      <Contact>{t("How to ask for help")}</Contact>
      <p>
        <span lang="en">{r.instructions}</span>
      </p>
      {r.phone && (
        <a className="text-link" href={"tel:" + r.phone}>
          {t("Call")} {r.phone}
        </a>
      )}
      {r.visit && (
        <p>
          {t("In person")} — <span lang="en">{r.visit}</span>
        </p>
      )}
      <External href={r.intake}>{t("Contact the program online")}</External>
      <p>
        {t("Languages")} — {r.languages.join(", ") || t("Check with the provider")}
      </p>
      <p>
        {t("Access options")} — {r.access.join(", ") || t("Check with the provider")}
      </p>
      <p>{t("Ask about current availability. A listing doesn’t guarantee help.")}</p>
      <External href={r.website}>{t("Organization website")}</External>
      <Evidence record={r} />
      {!shared && (
        <a
          aria-label={t("Open this version to share") + " — " + r.title}
          className="share"
          href={"#referral/" + r.key + "/" + r.version}
        >
          {t("Open this version to share")}
        </a>
      )}
      <Report record={r} kind="program" />
    </article>
  )
}
