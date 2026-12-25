import { useState } from "react"
import { ChevronDown, Search } from "lucide-react"
import type { Choices } from "./Choices"
import { findTopics } from "./filter"
import { Status } from "./ui"

export function Library({ choices }: { choices: Choices }) {
  const { data, failed, retry } = choices.topics
  const [query, search] = useState(""),
    [group, filter] = useState("")
  const topics = findTopics(data ?? [], query).filter((t) => !group || t.group === group)
  const groups = Array.from(new Set(data?.map((t) => t.group)))
  return (
    <div className="wrap page">
      <h1>Issue library</h1>
      <p>
        Find a topic by describing what happened. Try “no heat” or “rent increase.” Leave out names
        and addresses.
      </p>
      <div className="fields">
        <label>
          Search issues
          <div className="input">
            <Search aria-hidden="true" />
            <input
              type="search"
              autoComplete="off"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
        </label>
        <label>
          Category
          <select value={group} onChange={(e) => filter(e.target.value)}>
            <option value="">All categories</option>
            {groups.map((g) => (
              <option key={g}>{g}</option>
            ))}
          </select>
        </label>
      </div>
      {!data ? (
        <Status label="rental issues" failed={failed} retry={retry} />
      ) : (
        <>
          <div className="row">
            <span role="status">
              {topics.length} {topics.length === 1 ? "issue" : "issues"} found
            </span>
            <button
              className="text-link"
              onClick={() => {
                search("")
                filter("")
              }}
            >
              Clear filters
            </button>
          </div>
          {!topics.length && <p>Try a different word or choose all categories.</p>}
          {groups.map((g) => {
            const matches = topics.filter((t) => t.group === g)
            return (
              matches.length > 0 && (
                <section key={g} className="group">
                  <h2>{g}</h2>
                  {matches.map((topic) => (
                    <details key={topic.code}>
                      <summary>
                        {topic.title}
                        <ChevronDown aria-hidden="true" />
                      </summary>
                      <p>{topic.description}</p>
                      <p>You might search for “{topic.example}”</p>
                      <a
                        href="#navigator"
                        className="text-link"
                        onClick={() => choices.setIssue(topic.code)}
                      >
                        Explore this issue →
                      </a>
                    </details>
                  ))}
                </section>
              )
            )
          })}
        </>
      )}
    </div>
  )
}
