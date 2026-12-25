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
          <button type="button" className="icon-button" aria-label="Close" onClick={close}>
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
  return (
    <div className="status" role="status">
      {failed ? (
        <>
          <p>We couldn’t load {label}. Check your connection and try again.</p>
          <button className="text-link" onClick={retry}>
            <RotateCcw />
            Try again
          </button>
        </>
      ) : (
        <>Loading {label}…</>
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
    href: "https://www.lsc.gov/about-lsc/what-legal-aid/i-need-legal-help",
    label: "Find legal aid · Legal Services Corporation",
    terms: "lawyer attorney eviction notice court help lsc",
  },
  {
    href: "https://www.usa.gov/emergency-pay-rent",
    label: "Help paying rent · USA.gov",
    terms: "rent assistance back rent payment financial aid",
  },
  {
    href: "https://www.usa.gov/tenant-rights",
    label: "Landlord complaints · USA.gov",
    terms: "rental dispute tenant rights maintenance repairs",
  },
  {
    href: "https://www.usa.gov/emergency-housing",
    label: "Emergency housing · USA.gov",
    terms: "shelter homeless 211 immediate help",
  },
]
export function NationalLinks({ query = "" }: { query?: string }) {
  const words = query.toLowerCase().trim().split(/\s+/)
  const matches = startingPoints.filter(({ label, terms }) =>
    words.every((w) => (label.toLowerCase() + " " + terms).includes(w)),
  )
  const filtered = matches.length > 0 && matches.length < startingPoints.length
  return (
    <section className="national">
      <h2>National starting points</h2>
      <p>
        These links open other websites. Check availability and eligibility directly with the
        provider.
      </p>
      {query.trim() && (
        <p role="status">
          {matches.length
            ? matches.length +
              " national " +
              (matches.length === 1 ? "link matches" : "links match") +
              " your search."
            : "No matching national links. Showing all starting points."}
        </p>
      )}
      {(filtered ? matches : startingPoints).map((link) => (
        <External key={link.href} href={link.href}>
          {link.label}
        </External>
      ))}
    </section>
  )
}
export function Urgent({ close }: { close: () => void }) {
  return (
    <Dialog title="Urgent housing help" close={close}>
      <p>
        Need somewhere to stay? In most U.S. areas, <a href="tel:211">call 211</a> to ask about
        emergency housing referrals.{" "}
        <a href="https://www.usa.gov/emergency-housing" rel="noreferrer">
          Source: USA.gov
        </a>
      </p>
      <p>
        If you have court papers or a notice, seek individual legal help promptly. This site can’t
        determine your deadline.
      </p>
      <NationalLinks />
    </Dialog>
  )
}
