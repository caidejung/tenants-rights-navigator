import { Guidance } from "./Guidance"
import { usePublication } from "./data"
import { MapPin, Printer } from "lucide-react"
import { IssueChoice, MoreIssues, LocationChoice, type Choices } from "./Choices"
import { NationalLinks } from "./ui"

export function Navigator({ choices }: { choices: Choices }) {
  const { topic, topics, location, selected } = choices
  const feed = usePublication("guidance")
  return (
    <div className="wrap page">
      <h1>Tenant navigator</h1>
      <p>Choose an issue and where the rental is or was. Change either choice as you go.</p>
      <div className="fields controls">
        <LocationChoice choices={choices} />
        <IssueChoice choices={choices} />
      </div>
      <MoreIssues choices={choices} />
      <div className="columns">
        <section aria-live="polite" aria-atomic="true" className="result">
          <p className="context">
            <MapPin size={18} aria-hidden="true" />{" "}
            {location ?? "United States · No location selected"}
          </p>

          {topic ? (
            <>
              {selected.map((id) => {
                const current = topics.data?.find((t) => t.code === id)
                return (
                  current && (
                    <section className="result topic-plan" key={id}>
                      <h2>{current.title}</h2>
                      <p>{current.description}</p>
                      <Guidance choices={choices} feed={feed} issue={id} />
                      <h3>Questions to ask a legal adviser</h3>
                      <ul>
                        <li>Which rules about {current.group.toLowerCase()} apply where I rent?</li>
                        <li>What information should I bring, and is there a time limit?</li>
                      </ul>
                    </section>
                  )
                )
              })}
              <h3 className="related">Related issues</h3>
              <div className="related">
                {topic.related
                  .filter((id) => !selected.includes(id))
                  .map((id) => (
                    <button className="text-link" key={id} onClick={() => choices.setIssue(id)}>
                      {topics.data?.find((t) => t.code === id)?.title} →
                    </button>
                  ))}
              </div>
            </>
          ) : (
            <p>
              Not sure which issue fits? Search the <a href="#issues">issue library</a> using words
              you’d use to describe the problem. You can also visit a national starting point
              directly.
            </p>
          )}
          <a href="#resources" className="primary">
            Check the resource directory →
          </a>
        </section>
        <NationalLinks />
      </div>
      <button className="text-link" onClick={() => window.print()}>
        <Printer />
        Print this summary
      </button>
    </div>
  )
}
