import { useState } from "react"
import type { Resource } from "./data"
export function Eligibility({ record }: { record: Resource }) {
  const [answer, setAnswer] = useState("")
  return (
    <>
      <p>Eligibility — {record.eligibility ?? "Unknown"}. Confirm with the provider.</p>
      {record.eligibility && (
        <>
          <a href={record.source} rel="noreferrer">
            Check the provider’s criteria
          </a>
          <details
            className="screening"
            onToggle={(e) => {
              if (!e.currentTarget.open) setAnswer("")
            }}
          >
            <summary>Compare the criteria privately (optional)</summary>
            <p>Your choice stays on this page. Close this section to clear it.</p>
            <label>
              Do these terms describe your situation?
              <select value={answer} autoComplete="off" onChange={(e) => setAnswer(e.target.value)}>
                <option value="">Skip this question</option>
                <option value="yes">They seem to fit</option>
                <option value="no">Something differs</option>
                <option value="unsure">I’m not sure</option>
              </select>
            </label>
            <p role="status">
              {answer === "yes"
                ? "The terms seem to fit. Only the provider can confirm eligibility."
                : answer === "no"
                  ? "Ask about exceptions or other options. This comparison cannot rule you out."
                  : "Your eligibility is unclear. You can ask the provider without answering here."}
            </p>
          </details>
        </>
      )}
    </>
  )
}
