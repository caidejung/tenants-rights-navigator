import { useState } from "react"
import { Printer } from "lucide-react"

const steps = [
  [
    "Choose the rental location",
    "Use the home involved in the dispute, even if you’ve moved. Select a state or district. Select a city and county only if you know them. If your place isn’t listed, keep the state and skip the rest. Choose Apply location. You can change it later.",
  ],
  [
    "Describe the problem",
    "In the issue library, try a phrase like “no heat” or “deposit refund.” Open a result and choose Explore this issue. In the navigator, use Add another issue if more than 1 problem fits. Remove a topic to narrow the results.",
  ],
  [
    "Prepare for a conversation",
    "Read the preparation notes and choose questions to ask. For example, if your landlord kept part of a deposit, compare any deductions with move-in notes. You can still ask for help if you don’t have those records. Use Print this summary for a paper copy.",
  ],
  [
    "Check the original source",
    "Open Sources. Search for a citation or topic. For example, search all locations and issues for 3604 to find federal fair housing text. The § symbol means section. Open the publisher’s page and check the full section, definitions, exceptions, dates, and amendments. A link or automatic check doesn’t tell you which laws apply.",
  ],
  [
    "Look for updates",
    "Under Sources, open Recent HUD publications from the Federal Register. Select a document type or enter part of a title. Open the official PDF and check the dates. A proposal may never take effect. The publication date alone doesn’t tell you when a rule applies. Ask a legal adviser about changes since the problem started.",
  ],
  [
    "Find someone to contact",
    "Resources shows national links separately from reviewed programs. An empty list means we don’t have a confirmed match. Try clearing a filter. Open a state housing page or the legal aid finder. Ask the provider about eligibility, costs, language support, and availability. Optional comparisons never decide eligibility.",
  ],
  [
    "Protect your privacy",
    "Leave out names, addresses, documents, and account numbers. Clear my choices resets this page. It cannot clear browser history, printed copies, or information you gave another site. A shared referral link identifies the program and version. Report a problem sends the item reference and a reason only.",
  ],
]
const spanish = [
  [
    "Elige la ubicación de la vivienda",
    "Usa la vivienda donde ocurrió el problema, aunque ya te hayas mudado. En Rental location elige el estado o distrito. Si no sabes la ciudad o el condado, deja esos campos en blanco. Pulsa Apply location.",
  ],
  [
    "Busca el problema",
    "En Issue library escribe una frase en inglés, como “no heat” (sin calefacción) o “deposit refund” (devolución del depósito). Abre el tema y pulsa Explore this issue. En Navigator puedes añadir otro tema con Add another issue.",
  ],
  [
    "Prepara tus preguntas",
    "Revisa las preguntas para una consulta. Si te descontaron dinero del depósito, compara los cargos con las notas de cuando te mudaste. Puedes pedir ayuda aunque no tengas esos documentos. Pulsa Print this summary para imprimir.",
  ],
  [
    "Consulta la fuente original",
    "En Sources busca un tema o el número de una sección. El símbolo § significa sección. Consulta el texto completo, las fechas, las definiciones y las excepciones. Una comprobación automática no determina qué normas se aplican a tu caso.",
  ],
  [
    "Consulta las novedades",
    "En Sources abre Recent HUD publications from the Federal Register. Elige el tipo de documento o escribe parte del título en inglés. Consulta las fechas en el PDF oficial. Una propuesta podría no entrar en vigor. La fecha de publicación por sí sola no indica cuándo se aplica una norma. Pide asesoría legal sobre cambios posteriores al inicio del problema.",
  ],
  [
    "Busca ayuda",
    "En Resources encontrarás enlaces nacionales y programas revisados por separado. Si no hay resultados, prueba con menos filtros. Pregunta por los requisitos, los costos y la atención en español. Solo el proveedor puede confirmar si te puede ayudar.",
  ],
  [
    "Protege tu privacidad",
    "No incluyas nombres, direcciones ni documentos. Clear my choices borra tus selecciones, pero no el historial del navegador ni las copias impresas. Un enlace compartido identifica el programa y la versión. Report a problem envía la referencia y el motivo elegido.",
  ],
]
export function Guide() {
  const [es, set] = useState(false)
  return (
    <div className="wrap page guide" lang={es ? "es" : "en"}>
      <div className="row">
        <h1>{es ? "Cómo usar el sitio" : "How to use this site"}</h1>
        <button className="text-link" lang={es ? "en" : "es"} onClick={() => set(!es)}>
          {es ? "English" : "Español"}
        </button>
      </div>
      <p className="controls">
        {es
          ? "¿Necesitas alojamiento urgente o recibiste documentos judiciales? Abre Urgent help. Busca asesoría legal cuanto antes. Este sitio no calcula plazos personales. La interfaz y muchas fuentes están en inglés."
          : "If you need shelter or received court papers, open Urgent help. Seek individual legal help promptly. This site cannot calculate your deadline or give personal legal advice."}
      </p>
      <ol>
        {(es ? spanish : steps).map(([title, body]) => (
          <li key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </li>
        ))}
      </ol>
      <div className="row">
        <a className="primary" href="#navigator">
          {es ? "Abrir el navegador de temas" : "Open the navigator"} →
        </a>
        <button className="text-link" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          {es ? "Imprimir la guía" : "Print this guide"}
        </button>
      </div>
    </div>
  )
}
