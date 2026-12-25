import { useState } from "react"
import { LifeBuoy } from "lucide-react"
import { NationalLinks, Urgent } from "./ui"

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
export function App() {
  const [urgent, setUrgent] = useState(false)
  return (
    <>
      <a className="skip" href="#main">
        Skip to content
      </a>
      <header>
        <div className="wrap bar">
          <Brand />
          <button className="urgent" onClick={() => setUrgent(true)}>
            <LifeBuoy />
            Urgent help
          </button>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        <div className="wrap page">
          <h1>Find help with your rental</h1>
          <NationalLinks />
        </div>
      </main>
      <footer>
        <div className="wrap row">
          <p>
            General information only. For advice about your situation, speak with a qualified legal
            professional.
          </p>
        </div>
      </footer>
      {urgent && <Urgent close={() => setUrgent(false)} />}
    </>
  )
}
