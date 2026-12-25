import { useState, useEffect } from "react"
import { Type } from "lucide-react"
import { useText } from "./language"
import { Dialog } from "./ui"

const options = {
  large: "Larger text",
  contrast: "Higher contrast",
  space: "More line spacing",
} as const
export function Reading() {
  const { t } = useText()
  const [open, toggle] = useState(false)
  const [enabled, change] = useState<string[]>([])
  useEffect(() => {
    const root = document.documentElement
    root.classList.add(...enabled)
    return () => root.classList.remove(...enabled)
  }, [enabled])
  return (
    <>
      <button className="reading" aria-haspopup="dialog" onClick={() => toggle(true)}>
        <Type size={18} aria-hidden="true" />
        {t("Reading options")}
      </button>
      {open && (
        <Dialog title={t("Reading options")} close={() => toggle(false)}>
          <p>{t("These settings apply until you reload or clear your choices.")}</p>
          {Object.entries(options).map(([key, label]) => (
            <label className="reading-check" key={key}>
              <input
                type="checkbox"
                checked={enabled.includes(key)}
                onChange={(e) =>
                  change(e.target.checked ? [...enabled, key] : enabled.filter((k) => k !== key))
                }
              />
              {t(label)}
            </label>
          ))}
          <div className="row">
            <button className="text-link" onClick={() => change([])}>
              {t("Reset display")}
            </button>
            <button className="primary" onClick={() => toggle(false)}>
              {t("Done")}
            </button>
          </div>
        </Dialog>
      )}
    </>
  )
}
