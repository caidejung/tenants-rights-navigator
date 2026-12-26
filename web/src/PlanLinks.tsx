import { ListChecks, Phone, ClipboardCheck, BookOpen, ArrowUp } from "lucide-react"
import { useText } from "./language"
import { type ReactNode } from "react"

export function jump(id: string) {
  const section = document.getElementById(id)
  section?.focus({ preventScroll: true })
  section?.scrollIntoView({ block: "start" })
}
export function PlanLinks({ children }: { children: ReactNode }) {
  const { t } = useText()
  return (
    <div className="plan-links" role="group" aria-label={t("On this page")}>
      <button className="text-link" onClick={() => jump("questions")}>
        <ListChecks aria-hidden="true" />
        {t("My questions")}
      </button>
      <button className="text-link" onClick={() => jump("contacts")}>
        <Phone aria-hidden="true" />
        {t("Contacts")}
      </button>
      <button className="text-link" onClick={() => jump("citations")}>
        <BookOpen aria-hidden="true" />
        {t("Citations")}
      </button>
      <button className="text-link" onClick={() => jump("checklist")}>
        <ClipboardCheck aria-hidden="true" />
        {t("Checklist")}
      </button>
      {children}
    </div>
  )
}

export function BackToTop() {
  const { t } = useText()
  return (
    <button
      className="text-link back-top"
      onClick={() => {
        document.getElementById("main")?.focus()
        window.scrollTo(0, 0)
      }}
    >
      <ArrowUp aria-hidden="true" />
      {t("Back to top")}
    </button>
  )
}
