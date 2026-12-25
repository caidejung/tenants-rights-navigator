import { Guide } from "./Guide"
import { Sources } from "./Sources"
import { Shared } from "./Shared"
import { Directory } from "./Directory"
import { useChoices } from "./Choices"
import { Navigator } from "./Navigator"
import { Library } from "./Library"
import { useEffect, useState } from "react"
import { LifeBuoy, Eraser } from "lucide-react"
import { Home } from "./Home"
import { Urgent } from "./ui"

function Brand() {
  return (
    <a className="brand" href="#home">
      <svg
        aria-hidden="true"
        width="42"
        height="44"
        viewBox="0 0 42 44"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.6"
        strokeLinejoin="round"
      >
        <path d="M3 39V15L21 4l18 11v24M10 39V19l11-7 11 7v20M17 39V24l4-3 4 3v15M1 39h40" />
      </svg>
      Tenant Rights Navigator
    </a>
  )
}
const pages = {
  home: "Home",
  navigator: "Navigator",
  issues: "Issue library",
  resources: "Resources",
  sources: "Sources",
  guide: "Guide",
}
type Page = keyof typeof pages
function current(): Page | `referral/${string}` {
  const hash = location.hash.slice(1)
  if (hash.startsWith("referral/")) return `referral/${hash.slice(9)}`
  return Object.hasOwn(pages, hash) ? (hash as Page) : "home"
}
export function App() {
  const [session, reset] = useState(0)
  return (
    <TenantSession
      key={session}
      clear={() => {
        window.history.replaceState(null, "", "#home")
        reset((n) => n + 1)
        window.scrollTo(0, 0)
      }}
    />
  )
}
function TenantSession({ clear }: { clear: () => void }) {
  const choices = useChoices()
  const [page, setPage] = useState(current)
  useEffect(() => {
    function navigate() {
      setPage(current())
      document.getElementById("main")?.focus()
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", navigate)
    return () => window.removeEventListener("hashchange", navigate)
  }, [])
  useEffect(() => {
    document.title =
      (Object.hasOwn(pages, page) ? pages[page as Page] : "Shared referral") +
      " | Tenant Rights Navigator"
  }, [page])
  const [urgent, setUrgent] = useState(false)
  return (
    <>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById("main")?.focus()
        }}
      >
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <Brand />
          <nav aria-label="Main">
            {Object.entries(pages).map(([key, label]) => (
              <a key={key} href={"#" + key} aria-current={page === key ? "page" : undefined}>
                {label}
              </a>
            ))}
          </nav>
          <button className="urgent" onClick={() => setUrgent(true)}>
            <LifeBuoy />
            Urgent help
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {page === "guide" ? (
          <Guide />
        ) : page === "sources" ? (
          <div className="wrap page">
            <Sources choices={choices} full />
          </div>
        ) : page.startsWith("referral/") ? (
          <Shared key={page} choices={choices} reference={page.slice(9)} />
        ) : page === "resources" ? (
          <Directory choices={choices} />
        ) : page === "navigator" ? (
          <Navigator choices={choices} />
        ) : page === "issues" ? (
          <Library choices={choices} />
        ) : (
          <Home choices={choices} />
        )}
      </main>
      <footer>
        <div className="wrap row">
          <p>
            General information only. For advice about your situation, speak with a qualified legal
            professional.
          </p>
          <div className="clear">
            <button className="text-link" onClick={clear}>
              <Eraser aria-hidden="true" /> Clear my choices
            </button>
            <p>This won’t erase your browser history.</p>
          </div>
        </div>
      </footer>
      {urgent && <Urgent close={() => setUrgent(false)} />}
    </>
  )
}
