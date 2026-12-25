import { useText } from "./language"
import type { Choices } from "./Choices"
import { usePublication } from "./data"
import { Referral } from "./Referral"
import { NationalLinks, Status } from "./ui"
export function Shared({ choices, reference }: { choices: Choices; reference: string }) {
  const { t } = useText()
  const feed = usePublication("resources")
  const row = feed.data?.find(
    (r) =>
      r.key + "/" + r.version === reference &&
      r.edition === choices.places.data?.edition &&
      Date.parse(r.expires_at) > Date.now(),
  )
  const areas = new Map(
    choices.places.data?.areas.map((a) => [a.code, a.name + ", " + a.abbreviation]),
  )
  return (
    <div className="wrap page">
      <h1>{t("Shared referral")}</h1>
      <p>{t("Check the service area and criteria before contacting this program.")}</p>
      <div className="columns">
        <section className="result">
          {!feed.data ? (
            <Status label="the directory" {...feed} />
          ) : !choices.places.data ? (
            <Status label="service areas" {...choices.places} />
          ) : row ? (
            <Referral
              r={row}
              shared
              selected={[]}
              areas={areas}
              catalog={choices.topics.data ?? []}
            />
          ) : (
            <p role="status">
              {t("This version is unavailable. Check the directory for current alternatives.")}
            </p>
          )}
          <a className="primary" href="#resources">
            {t("Open resource directory")}
          </a>
        </section>
        <NationalLinks />
      </div>
    </div>
  )
}
