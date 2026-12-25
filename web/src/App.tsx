import { Reading } from "./Reading"
import { LanguageContext, languages, useText, type Language, type Message } from "./language"
import { Globe2, Menu, X } from "lucide-react"
import "./navigation.css"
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
    <a className="brand" lang="en" href="#home">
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
} as const
type Page = keyof typeof pages
function current(): Page | `referral/${string}` {
  const hash = location.hash.slice(1)
  if (hash.startsWith("referral/")) return `referral/${hash.slice(9)}`
  return Object.hasOwn(pages, hash) ? (hash as Page) : "home"
}
export function App() {
  const [session, reset] = useState(0)
  const [lang, setLang] = useState<Language>("en")
  useEffect(() => {
    document.documentElement.lang = lang
  }, [lang])
  return (
    <LanguageContext.Provider value={lang}>
      <TenantSession
        changeLanguage={setLang}
        key={session}
        clear={() => {
          window.history.replaceState(null, "", "#home")
          reset((n) => n + 1)
          window.scrollTo(0, 0)
        }}
      />
    </LanguageContext.Provider>
  )
}
function TenantSession({
  clear,
  changeLanguage,
}: {
  clear: () => void
  changeLanguage: (lang: Language) => void
}) {
  const { t, lang } = useText()
  const [menu, openMenu] = useState(false)

  const choices = useChoices()
  const [page, setPage] = useState(current)
  const title = t(Object.hasOwn(pages, page) ? pages[page as Page] : "Shared referral")
  useEffect(() => {
    function navigate() {
      openMenu(false)
      setPage(current())
      document.getElementById("main")?.focus()
      window.scrollTo(0, 0)
    }
    window.addEventListener("hashchange", navigate)
    return () => window.removeEventListener("hashchange", navigate)
  }, [])
  useEffect(() => {
    document.title = title + " | Tenant Rights Navigator"
  }, [title])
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
        {t("Skip to content")}
      </a>
      <header
        onKeyDown={(e) => {
          if (e.key === "Escape" && menu) {
            openMenu(false)
            document.getElementById("menu-toggle")?.focus()
          }
        }}
      >
        <div className="utility">
          <div className="wrap">
            {lang !== "en" && (
              <span className="translation-note">
                {t("Some details and official documents are in English.")}
              </span>
            )}
            <Reading />
            <label className="language">
              <Globe2 aria-hidden="true" size={18} />
              <select
                aria-label={t("Site language")}
                value={lang}
                onChange={(e) => changeLanguage(e.target.value as Language)}
              >
                {Object.entries(languages).map(([id, name]) => (
                  <option lang={id} key={id} value={id}>
                    {name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
        <div className="wrap bar">
          <Brand />
          <button
            id="menu-toggle"
            aria-expanded={menu}
            aria-controls="main-navigation"
            onClick={() => openMenu(!menu)}
          >
            {menu ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            {t("Menu")}
          </button>
          <nav id="main-navigation" className={menu ? "open" : ""} aria-label={t("Main")}>
            {Object.entries(pages).map(([key, label]) => (
              <a
                key={key}
                href={"#" + key}
                onClick={() => {
                  openMenu(false)
                  if (key === page) {
                    document.getElementById("main")?.focus()
                    window.scrollTo(0, 0)
                  }
                }}
                aria-current={page === key ? "page" : undefined}
              >
                {t(label as Message)}
              </a>
            ))}
          </nav>
          <button className="urgent" onClick={() => setUrgent(true)}>
            <LifeBuoy aria-hidden="true" />
            {t("Urgent help")}
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {page === "guide" ? (
          <Guide changeLanguage={changeLanguage} />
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
            {t(
              "General information only. For advice about your situation, speak with a qualified legal professional.",
            )}
          </p>
          <div className="clear">
            <button className="text-link" onClick={clear}>
              <Eraser aria-hidden="true" /> {t("Clear my choices")}
            </button>
            <p>{t("This won’t erase your browser history.")}</p>
          </div>
        </div>
      </footer>
      {urgent && <Urgent close={() => setUrgent(false)} />}
    </>
  )
}
