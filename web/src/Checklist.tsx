import { plans } from "./Preparation"
import { column, useText } from "./language"
import type { Choices } from "./Choices"
import { ChevronDown } from "lucide-react"

const records = import.meta.glob<string[][]>("./records/*.json", { eager: true, import: "default" })
const steps = [
  "I wrote down what happened and the dates I remember.",
  "I found any notices, receipts, or messages I have.",
  "I picked the questions I want to ask first.",
  "I checked when and how I can safely contact someone.",
] as const
export function Checklist({ choices }: { choices: Choices }) {
  const { t, lang } = useText()
  const { checks, mark } = choices
  function download() {
    const lines = [
      t("My questions"),
      t(
        "General information only. For advice about your situation, speak with a qualified legal professional.",
      ),
    ]
    for (const code of choices.selected) {
      const topic = choices.topics.data?.find((item) => item.code === code)
      const plan = plans["./plans/" + code + ".json"]
      if (!topic || !plan) continue
      const copy = lang === "en" ? plan : plan.localized?.[lang]
      if (!copy) continue
      lines.push("", topic.title, copy.prepare, ...copy.questions.map((q) => "• " + q))
      for (const labels of records["./records/" + code + ".json"] ?? []) {
        lines.push("□ " + labels[lang === "en" ? 0 : column[lang] + 1])
      }
    }
    const link = document.createElement("a")
    link.href = URL.createObjectURL(
      new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }),
    )
    link.download = "questions.txt"
    link.click()
    setTimeout(() => URL.revokeObjectURL(link.href), 10000)
  }
  return (
    <section className="checklist" tabIndex={-1} id="checklist" aria-labelledby="call-title">
      <div className="row">
        <h2 id="call-title">{t("Before I call")}</h2>
        <span role="status">
          {steps.filter((step) => checks.includes(step)).length}/{steps.length} {t("completed")}
        </span>
      </div>
      <p className="small">
        {t(
          "You can call at any time. Nothing on this list is required. Your checkmarks disappear when you reload or clear your choices.",
        )}
      </p>
      {steps.map((key) => (
        <label key={key}>
          <input
            type="checkbox"
            autoComplete="off"
            checked={checks.includes(key)}
            onChange={(e) =>
              mark(e.target.checked ? [...checks, key] : checks.filter((v) => v !== key))
            }
          />
          {t(key)}
        </label>
      ))}
      {choices.selected.map((code) => {
        const items = records["./records/" + code + ".json"]
        if (!items) return null
        return (
          <fieldset key={code}>
            <legend>{choices.topics.data?.find((topic) => topic.code === code)?.title}</legend>
            <p>{t("Optional records to look for. Keep them private.")}</p>
            {items.map((labels, index) => {
              const key = code + "-" + index
              return (
                <label key={key}>
                  <input
                    type="checkbox"
                    autoComplete="off"
                    checked={checks.includes(key)}
                    onChange={(event) =>
                      mark(
                        event.target.checked
                          ? [...checks, key]
                          : checks.filter((item) => item !== key),
                      )
                    }
                  />
                  {labels[lang === "en" ? 0 : column[lang] + 1]}
                </label>
              )
            })}
          </fieldset>
        )
      })}
      <div className="controls">
        <button className="text-link" onClick={download}>
          {t("Download my questions and document list")}
        </button>
        <p className="small">
          {t(
            "This file includes your topics. Clearing the session leaves downloaded files on this device.",
          )}
        </p>
      </div>
      <details>
        <summary>
          {t("What can I say when I call?")}
          <ChevronDown aria-hidden="true" />
        </summary>
        <p>
          {t(
            "I rent a home and need help. Do you serve my area? Is there a cost? If you can’t help, who else could I call?",
          )}
        </p>
        {lang !== "en" && (
          <p>
            {t("Ask for an interpreter in English")} ·{" "}
            <strong lang="en">
              “I need {lang === "es" ? "a Spanish" : lang === "fr" ? "a French" : "a Chinese"}{" "}
              interpreter, please.”
            </strong>
          </p>
        )}
      </details>
    </section>
  )
}
