import { useText } from "./language"
import {
  ArrowRight,
  Wallet,
  BedDouble,
  Scale,
  LockKeyhole,
  KeyRound,
  FileText,
  House,
  HandCoins,
  Wrench,
  ChartNoAxesCombined,
  ShieldCheck,
} from "lucide-react"
import { LocationChoice, IssueChoice, type Choices } from "./Choices"
import "./home.css"

const common = [
  ["I02", "Help paying rent", Wallet],
  ["I50", "Emergency housing", BedDouble],
  ["I52", "Court papers", Scale],
  ["I01", "Rent increases", ChartNoAxesCombined],
  ["I17", "Security deposits", HandCoins],
  ["I26", "Repairs and maintenance", Wrench],
  ["I10", "Lease renewals", FileText],
  ["I48", "Eviction notices", House],
  ["I30", "Landlord entry", KeyRound],
] as const

export function Home({ choices }: { choices: Choices }) {
  const { t } = useText()
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="intro">
            <h1>
              {t("Find help with")}
              <br />
              <em>{t("your rental")}</em>
            </h1>
            <p>{t("Choose a problem, a location, or both. You can skip any question.")}</p>
            <div className="start">
              <LocationChoice choices={choices} />
              <IssueChoice choices={choices} />
            </div>
            <a href="#issues" className="text-link unsure">
              {t("Not sure which issue? Search in your own words")} →
            </a>
            <div className="actions">
              <a href="#navigator" className="primary">
                {t("Explore options")} <ArrowRight size={21} aria-hidden="true" />
              </a>
              <span>
                <LockKeyhole aria-hidden="true" size={16} /> {t("No account needed")}
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap common">
        <div className="row">
          <h2>{t("Common rental issues")}</h2>
          <a className="text-link" href="#issues">
            {t("View all issues")} <ArrowRight aria-hidden="true" />
          </a>
        </div>
        <div className="links">
          {common.map(([id, label, Icon]) => (
            <a
              key={id}
              href={choices.topics.data?.some((t) => t.code === id) ? "#navigator" : "#issues"}
              onClick={() => choices.setIssue(id)}
            >
              <span>
                <Icon aria-hidden="true" strokeWidth={1.7} />
              </span>
              {t(label)}
              <ArrowRight size={19} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
      <section className="wrap support">
        <ShieldCheck size={32} aria-hidden="true" />
        <div>
          <h2>{t("Looking for a place to get help?")}</h2>
          <p>{t("Check the directory or visit a national assistance website.")}</p>
        </div>
        <a href="#resources" className="text-link">
          {t("Browse resources")} <ArrowRight aria-hidden="true" />
        </a>
      </section>
    </>
  )
}
