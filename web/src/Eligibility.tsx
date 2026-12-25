import { useText } from "./language"
import { useState } from "react"
import type { Resource } from "./data"
export function Eligibility({ record }: { record: Resource }) {
  const { t } = useText()
  const [answer, setAnswer] = useState("")
  return (
    <>
      <p>
        {t("Eligibility")} —{" "}
        {record.eligibility ? <span lang="en">{record.eligibility}</span> : t("Unknown")}.{" "}
        {t("Confirm with the provider.")}
      </p>
      {record.eligibility && (
        <>
          <a href={record.source} rel="noreferrer">
            {t("Check the provider’s criteria")}
          </a>
          <details
            className="screening"
            onToggle={(e) => {
              if (!e.currentTarget.open) setAnswer("")
            }}
          >
            <summary>{t("Compare the criteria privately (optional)")}</summary>
            <p>{t("Your choice stays on this page. Close this section to clear it.")}</p>
            <label>
              {t("Do these terms describe your situation?")}
              <select value={answer} autoComplete="off" onChange={(e) => setAnswer(e.target.value)}>
                <option value="">{t("Skip this question")}</option>
                <option value="yes">{t("They seem to fit")}</option>
                <option value="no">{t("Something differs")}</option>
                <option value="unsure">{t("I’m not sure")}</option>
              </select>
            </label>
            <p role="status">
              {answer === "yes"
                ? t("The terms seem to fit. Only the provider can confirm eligibility.")
                : answer === "no"
                  ? t("Ask about exceptions or other options. This comparison cannot rule you out.")
                  : t(
                      "Your eligibility is unclear. You can ask the provider without answering here.",
                    )}
            </p>
          </details>
        </>
      )}
    </>
  )
}
