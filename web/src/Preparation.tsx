import prompts from "./prompts.json"
import { useText, column } from "./language"
import type { Choices } from "./Choices"
import type { Topic } from "./data"

export interface Plan {
  prepare: string
  missing: string
  questions: string[]
  followUp: { if: string; issue: string }
}
export const plans = import.meta.glob<Plan>("./plans/*.json", { eager: true, import: "default" })

export function Preparation({ topic, choices }: { topic: Topic; choices: Choices }) {
  const { t, lang } = useText()
  const plan = plans["./plans/" + topic.code + ".json"]
  const next = choices.topics.data?.find((t) => t.code === plan?.followUp.issue)
  if (lang !== "en") {
    const notes: Record<string, string[]> = prompts
    const prompt = notes[topic.groupKey ?? ""]?.[column[lang]]
    return (
      <>
        <h3>{t("Before you ask for help")}</h3>
        {prompt && <p>{prompt}</p>}
        <p>{t("You can still ask for help if you don’t have records.")}</p>
        <h3>{t("Questions to ask a legal adviser")}</h3>
        <ul>
          <li>{t("Which rules apply to my rental?")}</li>
          <li>{t("What steps can I take, and how much time do I have?")}</li>
        </ul>
        {next && !choices.selected.includes(next.code) && (
          <div className="follow-up">
            <button className="text-link" onClick={() => choices.add(next.code)}>
              {t("Add another issue")} · {next.title}
            </button>
          </div>
        )}
      </>
    )
  }
  return (
    <>
      {plan && (
        <>
          <h3>{t("Before you ask for help")}</h3>
          <p>{plan.prepare}</p>
          <p>{plan.missing}</p>
        </>
      )}
      <h3>{t("Questions to ask a legal adviser")}</h3>
      <ul>
        {(
          plan?.questions ?? [
            "Which local rules apply to this situation?",
            "What information should I bring, and is there a time limit?",
          ]
        ).map((question) => (
          <li key={question}>{question}</li>
        ))}
      </ul>
      {next && !choices.selected.includes(next.code) && (
        <div className="follow-up">
          <p>{plan.followUp.if}</p>
          <button className="text-link" onClick={() => choices.add(next.code)}>
            Add “{next.title}”
          </button>
        </div>
      )}
    </>
  )
}
