import { MapPin, Printer } from "lucide-react"
import { IssueChoice, LocationChoice, type Choices } from "./Choices"
import { NationalLinks } from "./ui"

export function Navigator({ choices }: { choices: Choices }) {
  const { topic, topics, location } = choices
  return (
    <div className="wrap page">
      <h1>Tenant navigator</h1>
      <p>Choose an issue and where the rental is or was. Change either choice as you go.</p>
      <div className="fields controls">
        <LocationChoice choices={choices} />
        <IssueChoice choices={choices} />
      </div>
      <div className="columns">
        <section aria-live="polite" aria-atomic="true" className="result">
          <p className="context">
            <MapPin size={18} aria-hidden="true" />{" "}
            {location ?? "United States · No location selected"}
          </p>
          <h2>{topic?.title ?? "Not sure which issue fits?"}</h2>
          {topic ? (
            <>
              <p>{topic.description}</p>
              <p>
                We haven’t verified {location ? "local" : "national"} legal guidance for this issue.
                This gap doesn’t tell you what protections apply.
              </p>
              <h3>Questions to ask a legal adviser</h3>
              <ul>
                <li>Which rules about {topic.group.toLowerCase()} apply where I rent?</li>
                <li>What information should I bring, and is there a time limit?</li>
              </ul>
              <h3>Related issues</h3>
              <div className="related">
                {topic.related.map((id) => (
                  <button className="text-link" key={id} onClick={() => choices.setIssue(id)}>
                    {topics.data?.find((t) => t.code === id)?.title} →
                  </button>
                ))}
              </div>
            </>
          ) : (
            <p>
              Search the <a href="#issues">issue library</a> using words you’d use to describe the
              problem. You can also visit a national starting point directly.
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
