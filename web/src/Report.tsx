import { useText, type Message } from "./language"
import { useState } from "react"
import type { Publication } from "./data"

export function Report({ record, kind }: { record: Publication; kind: "guidance" | "program" }) {
  const { t } = useText()
  const [reason, choose] = useState("")
  const [status, set] = useState<Message | "">("")
  async function send() {
    set("Sending…")
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Navigator-Report": "1" },
        credentials: "omit",
        referrerPolicy: "no-referrer",
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({ kind, key: record.key, version: record.version, reason }),
      })
      if (response.status === 409) window.dispatchEvent(new Event("publicationchange"))
      set(
        response.status === 204
          ? "Report received."
          : response.status === 409
            ? "This version is no longer available. Refresh for current options."
            : "Couldn’t send the report. Try again later.",
      )
    } catch {
      set("Couldn’t send the report. Try again later.")
    }
  }
  return (
    <details className="screening">
      <summary>{t("Report a problem")}</summary>
      <p>
        {t(
          "We send the item reference and the reason you select. This doesn’t request assistance.",
        )}
      </p>
      <label>
        {t("What seems wrong?")}
        <select
          autoComplete="off"
          value={reason}
          onChange={(e) => choose(e.target.value)}
          disabled={status === "Sending…" || status === "Report received."}
        >
          <option value="">{t("Choose a reason")}</option>
          {kind === "program" && <option value="contact">{t("Contact route doesn’t work")}</option>}
          <option value="outdated">{t("Information looks outdated")}</option>
          <option value="scope">{t("Wrong area or topic")}</option>
          <option value="access">{t("Access problem")}</option>
        </select>
      </label>
      {reason && status !== "Report received." && (
        <button className="text-link" disabled={status === "Sending…"} onClick={send}>
          {t("Send report")}
        </button>
      )}
      <p role="status">{status && t(status)}</p>
    </details>
  )
}
