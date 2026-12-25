import { normalize } from "./filter"
import { useText } from "./language"
import { useId, useLayoutEffect, useRef, type ReactNode } from "react"
import { ArrowUpRight, X, RotateCcw } from "lucide-react"

export function Dialog({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const { t } = useText()
  const panel = useRef<HTMLDialogElement>(null)
  const heading = useId()
  useLayoutEffect(() => {
    const trigger = document.activeElement
    const el = panel.current!
    el.showModal()
    return () => {
      el.close()
      if (trigger instanceof HTMLElement) trigger.focus()
    }
  }, [])
  return (
    <dialog
      ref={panel}
      aria-labelledby={heading}
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="dialog-inner">
        <div className="row">
          <h2 id={heading}>{title}</h2>
          <button type="button" className="icon-button" aria-label={t("Close")} onClick={close}>
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Status({
  failed,
  retry,
  label,
}: {
  failed: boolean
  retry: () => void
  label: string
}) {
  const { t, lang } = useText()
  return (
    <div className="status" role="status">
      {failed ? (
        <>
          <p>
            {lang === "en" ? (
              <>We couldn’t load {label}. Check your connection and try again.</>
            ) : (
              t("This section couldn’t load. Check your connection.")
            )}
          </p>
          <button className="text-link" onClick={retry}>
            <RotateCcw />
            {t("Try again")}
          </button>
        </>
      ) : (
        <>{lang === "en" ? <>Loading {label}…</> : t("Loading…")}</>
      )}
    </div>
  )
}
export function External({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a className="external" rel="noreferrer" referrerPolicy="no-referrer" href={href}>
      {children}
      <ArrowUpRight aria-hidden="true" size={18} />
    </a>
  )
}
const startingPoints = [
  {
    issues:
      "I08 I09 I10 I11 I12 I13 I14 I15 I16 I17 I18 I31 I34 I43 I45 I47 I48 I49 I51 I52 I53 I54 I55 I56",
    href: "https://www.lsc.gov/about-lsc/what-legal-aid/i-need-legal-help",
    label: "Find legal aid · Legal Services Corporation",
    terms: "lawyer attorney eviction notice court help lsc",
  },
  {
    issues: "I02 I03",
    href: "https://www.usa.gov/emergency-pay-rent",
    label: "Help paying rent · USA.gov",
    terms: "rent assistance back rent payment financial aid",
  },
  {
    issues: "I01 I04 I05 I19 I20 I21 I22 I23 I24 I25 I26 I27 I28 I29 I30 I32 I33 I44",
    href: "https://www.usa.gov/tenant-rights",
    label: "Landlord complaints · USA.gov",
    terms: "rental dispute tenant rights maintenance repairs",
  },
  {
    issues: "I49 I50",
    href: "https://www.usa.gov/emergency-housing",
    label: "Emergency housing · USA.gov",
    terms: "shelter homeless 211 immediate help",
  },
  {
    issues: "I06 I07 I19 I33",
    label: "Energy bills and utility shutoffs · USA.gov",
    terms: "electricity gas heat LIHEAP energy utilities bills heating cooling".toLowerCase(),
    href: "https://www.usa.gov/help-with-energy-bills",
  },
  {
    issues: "I35 I36 I37 I38 I39 I40 I41 I42 I43",
    label: "Report housing discrimination · HUD",
    terms: "bias disability accommodation animal housing discrimination complaint",
    href: "https://www.hud.gov/program_offices/fair_housing_equal_opp/online-complaint",
  },
  {
    issues: "I37 I46",
    label: "Housing vouchers · USA.gov",
    terms: "section 8 subsidy income benefits voucher",
    href: "https://www.usa.gov/housing-voucher-section-8",
  },
  {
    issues: "I46",
    label: "Public housing · USA.gov",
    terms: "housing authority local public housing office",
    href: "https://www.usa.gov/public-housing",
  },
  {
    issues: "I48 I49 I52 I53 I54 I56",
    label: "Avoid eviction · USA.gov",
    terms: "court notice case hearing eviction deadline",
    href: "https://www.usa.gov/avoid-eviction",
  },
] as const
export function NationalLinks({
  query = "",
  selected = [],
}: {
  query?: string
  selected?: string[]
}) {
  const { t } = useText()
  const priority = (issues: string) =>
    Number(issues.split(" ").some((code) => selected.includes(code)))
  const words = normalize(query).split(/\s+/)
  const matches = startingPoints.filter(({ label, terms }) =>
    words.every((w) => normalize(t(label) + " " + label + " " + terms).includes(w)),
  )
  const filtered = matches.length > 0 && matches.length < startingPoints.length
  return (
    <section className="national">
      <h2>{t("National starting points")}</h2>
      <p>
        {t(
          "These links open other websites. Check availability and eligibility directly with the provider.",
        )}
      </p>
      {query.trim() && (
        <p role="status">
          {matches.length
            ? matches.length +
              " " +
              (matches.length === 1
                ? t("national link matches your search.")
                : t("national links match your search."))
            : t("No matching national links. Showing all starting points.")}
        </p>
      )}
      {[...(filtered ? matches : startingPoints)]
        .sort((a, b) => priority(b.issues) - priority(a.issues))
        .map((link) => (
          <External key={link.href} href={link.href}>
            {t(link.label)}
          </External>
        ))}
    </section>
  )
}
export function Urgent({ close }: { close: () => void }) {
  const { t } = useText()
  return (
    <Dialog title={t("Urgent housing help")} close={close}>
      <p>
        {t("In most U.S. areas, call 211 to ask about emergency housing.")}{" "}
        <a href="https://www.usa.gov/emergency-housing" rel="noreferrer">
          USA.gov
        </a>
      </p>
      <a className="primary" href="tel:211">
        {t("call 211")}
      </a>
      <p>
        {t("Need an interpreter? You can ask in English.")}{" "}
        <strong lang="en">“I need an interpreter.”</strong>
      </p>
      <p>
        {t(
          "If you have court papers or a notice, seek individual legal help promptly. This site can’t determine your deadline.",
        )}
      </p>
      <NationalLinks />
    </Dialog>
  )
}
