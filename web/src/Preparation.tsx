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
  const plan = plans["./plans/" + topic.code + ".json"]
  const next = choices.topics.data?.find((t) => t.code === plan?.followUp.issue)
  return (
    <>
      {plan && (
        <>
          <h3>Before you ask for help</h3>
          <p>{plan.prepare}</p>
          <p>{plan.missing}</p>
        </>
      )}
      <h3>Questions to ask a legal adviser</h3>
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
