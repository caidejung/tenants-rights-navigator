import { useText, type Message } from "./language"
import { useState, useRef, useEffect } from "react"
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
  useEffect(() => () => pending.current?.abort(), [])
  async function print() {
    set("Checking for changes…")
    const request = new AbortController()
    pending.current = request
    try {
      const latest = await read(feed, AbortSignal.any([request.signal, AbortSignal.timeout(10000)]))
      if (request.signal.aborted) return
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
      set("Couldn’t check for changes. Try again when connected.")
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
