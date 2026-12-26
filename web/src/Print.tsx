import { useText, type Message } from "./language"
import { useState, useRef, useLayoutEffect } from "react"
import { Printer } from "lucide-react"
import { read, type Publication } from "./data"
export function Print({
  feed,
  rows,
  retry,
}: {
  feed: "resources" | "guidance"
  rows: Publication[] | undefined
  retry: () => void
}) {
  const { t } = useText()
  const [message, set] = useState<Message | "">("")
  const pending = useRef<AbortController | null>(null)
  useLayoutEffect(() => () => pending.current?.abort(), [rows])
  async function print() {
    set("Checking for changes…")
    const request = new AbortController()
    pending.current = request
    try {
      const latest = await read(feed, AbortSignal.any([request.signal, AbortSignal.timeout(10000)]))
      if (request.signal.aborted) throw request.signal.reason
      if (
        !rows ||
        JSON.stringify(latest) !== JSON.stringify(rows) ||
        rows.some((r) => Date.parse(r.expires_at) <= Date.now())
      ) {
        retry()
        set("The information changed. Check the updated page before printing.")
        return
      }
      set("")
      window.print()
    } catch {
      set(
        request.signal.aborted
          ? "Printing stopped while the page refreshed. Review the page before printing again."
          : "Couldn’t check for changes. Try again when connected.",
      )
    } finally {
      if (pending.current === request) pending.current = null
    }
  }
  return (
    <div className="print-action">
      <button
        className="text-link"
        disabled={!rows || message === "Checking for changes…"}
        onClick={print}
      >
        <Printer aria-hidden="true" /> {t("Print this summary")}
      </button>
      {message && <p role="status">{t(message)}</p>}
    </div>
  )
}
