import {
  ArrowRight,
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
  ["I01", "Rent increases", ChartNoAxesCombined],
  ["I17", "Security deposits", HandCoins],
  ["I26", "Repairs and maintenance", Wrench],
  ["I10", "Lease renewals", FileText],
  ["I48", "Eviction notices", House],
  ["I30", "Landlord entry", KeyRound],
] as const

export function Home({ choices }: { choices: Choices }) {
  return (
    <>
      <section className="hero">
        <div className="wrap">
          <div className="intro">
            <h1>
              Find help with
              <br />
              <em>your rental</em>
            </h1>
            <p>
              Explore rental issues and find places to turn for help. Start with your location, your
              issue, or both.
            </p>
            <div className="start">
              <LocationChoice choices={choices} />
              <IssueChoice choices={choices} />
            </div>
            <div className="actions">
              <a href="#navigator" className="primary">
                Explore options <ArrowRight size={21} aria-hidden="true" />
              </a>
              <span>
                <LockKeyhole aria-hidden="true" size={16} /> No account needed
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="wrap common">
        <div className="row">
          <h2>Common rental issues</h2>
          <a className="text-link" href="#issues">
            View all issues <ArrowRight aria-hidden="true" />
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
              {label}
              <ArrowRight size={19} aria-hidden="true" />
            </a>
          ))}
        </div>
      </section>
      <section className="wrap support">
        <ShieldCheck size={32} aria-hidden="true" />
        <div>
          <h2>Looking for a place to get help?</h2>
          <p>Check the directory or visit a national assistance website.</p>
        </div>
        <a href="#resources" className="text-link">
          Browse resources <ArrowRight aria-hidden="true" />
        </a>
      </section>
    </>
  )
}
