import { plans } from "./Preparation"
import { useText } from "./language"
import { useState } from "react"
import { ChevronDown, Search } from "lucide-react"
import type { Choices } from "./Choices"
import { findTopics, suggestions } from "./filter"
import { Status } from "./ui"

export function Library({ choices }: { choices: Choices }) {
  const { lang, t } = useText()
  const { data, failed, retry } = choices.topics
  const [query, search] = useState(""),
    [group, filter] = useState("")
  const topics = findTopics(data ?? [], query).filter((t) => !group || t.groupKey === group)
  const hints = suggestions(
    (data ?? []).filter((item) => !group || item.groupKey === group),
    query,
  ).filter((item) => !topics.includes(item))
  const groups = [...new Map(data?.map((topic) => [topic.groupKey, topic.group])).entries()]
  const orderedGroups = new Set(topics.map((topic) => topic.groupKey))
  const labels = new Map(groups)
  return (
    <div className="wrap page">
      <h1>{t("Issue library")}</h1>
      <p>
        {t(
          "Find a topic by describing what happened. Try “no heat” or “rent increase.” Leave out names and addresses.",
        )}
      </p>
      <div className="fields">
        <label>
          {t("Search issues")}
          <div className="input">
            <Search aria-hidden="true" />
            <input
              type="search"
              id="issue-search"
              autoComplete="off"
              value={query}
              onChange={(e) => search(e.target.value)}
            />
          </div>
        </label>
        <label>
          {t("Category")}
          <select value={group} onChange={(e) => filter(e.target.value)}>
            <option value="">{t("All categories")}</option>
            {groups.map(([key, g]) => (
              <option key={key} value={key}>
                {g}
              </option>
            ))}
          </select>
        </label>
      </div>
      {hints.length > 0 && (
        <div className="examples" role="group" aria-label={t("Suggested issues")}>
          <span>{t("Suggested issues")}</span>
          {hints.map((item) => (
            <button
              key={item.code}
              onClick={() => {
                search(item.title)
                document.getElementById("issue-search")?.focus()
              }}
            >
              {item.title}
            </button>
          ))}
        </div>
      )}
      {!query && !group && (
        <div className="examples">
          {[t("no heat"), t("rent increase"), t("mold"), t("deposit refund")].map((phrase) => (
            <button key={phrase} onClick={() => search(phrase)}>
              {phrase}
            </button>
          ))}
        </div>
      )}
      {!data ? (
        <Status label="rental issues" failed={failed} retry={retry} />
      ) : (
        <>
          <div className="row">
            <span role="status">
              {topics.length} {topics.length === 1 ? t("issue found") : t("issues found")}
            </span>
            <button
              className="text-link"
              onClick={() => {
                search("")
                filter("")
              }}
            >
              {t("Clear filters")}
            </button>
          </div>
          {!topics.length && <p>{t("Try a different word or choose all categories.")}</p>}
          {Array.from(orderedGroups).map((key) => {
            const g = labels.get(key)
            const matches = topics.filter((t) => t.groupKey === key)
            return (
              matches.length > 0 && (
                <section key={key} className="group">
                  <h2>{g}</h2>
                  {matches.map((topic) => (
                    <details key={topic.code}>
                      <summary>
                        {topic.title}
                        <ChevronDown aria-hidden="true" />
                      </summary>
                      {lang === "en" ? (
                        <>
                          <p>{topic.description}</p>
                          <p>You might search for “{topic.example}”</p>
                        </>
                      ) : (
                        <>
                          <p>
                            {plans["./plans/" + topic.code + ".json"]?.localized?.[lang]?.prepare}
                          </p>
                          <p lang="en">{topic.description}</p>
                        </>
                      )}
                      {choices.selected.length > 0 && !choices.selected.includes(topic.code) && (
                        <a
                          href="#navigator"
                          className="text-link"
                          onClick={() => choices.add(topic.code)}
                        >
                          {t("Add another issue")} · {topic.title}
                        </a>
                      )}
                      <a
                        href="#navigator"
                        className="text-link"
                        onClick={() => {
                          if (!choices.selected.includes(topic.code)) choices.setIssue(topic.code)
                        }}
                      >
                        {t("Explore this issue")} →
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
