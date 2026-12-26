import { Orientation } from "./Orientation"
import { Sheets } from "./Sheets"
import { useText, languages, type Language } from "./language"
import { Printer } from "lucide-react"

const steps = [
  [
    "Choose the rental location",
    "Use the home involved in the dispute, even if you’ve moved. Enter a 5-digit ZIP code and confirm the correct area, or select a state or district manually. Select a city and county only if you know them. If your place isn’t listed, keep the state and skip the rest. Choose Apply location. You can change it later.",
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
    "Usa la vivienda donde ocurrió el problema, aunque ya te hayas mudado. En Ubicación de la vivienda escribe los 5 dígitos del código postal y confirma la zona correcta, o elige el estado manualmente. Si no sabes la ciudad o el condado, deja esos campos en blanco. Si usas las listas, pulsa Confirmar ubicación.",
  ],
  [
    "Busca el problema",
    "En Temas busca “sin calefacción” o “devolución de fianza”. Abre un resultado y pulsa Ver este problema. En Orientación usa Añadir otro problema si es necesario.",
  ],
  [
    "Prepara tus preguntas",
    "Revisa las preguntas para una consulta. Si te descontaron dinero del depósito, compara los cargos con las notas de cuando te mudaste. Puedes pedir ayuda aunque no tengas esos documentos. Pulsa Imprimir este resumen para imprimir.",
  ],
  [
    "Consulta la fuente original",
    "En Fuentes busca un tema o el número de una sección. El símbolo § significa sección. Consulta el texto completo, las fechas, las definiciones y las excepciones. Una comprobación automática no determina qué normas se aplican a tu caso.",
  ],
  [
    "Consulta las novedades",
    "En Fuentes abre Publicaciones recientes de HUD en el Registro Federal. Elige el tipo de documento o escribe parte del título en inglés. Consulta las fechas en el PDF oficial. Una propuesta podría no entrar en vigor. La fecha de publicación por sí sola no indica cuándo se aplica una norma. Pide asesoría legal sobre cambios posteriores al inicio del problema.",
  ],
  [
    "Busca ayuda",
    "En Recursos encontrarás enlaces nacionales y programas revisados por separado. Si no hay resultados, prueba con menos filtros. Pregunta por los requisitos, los costos y la atención en español. Solo el proveedor puede confirmar si te puede ayudar.",
  ],
  [
    "Protege tu privacidad",
    "No incluyas nombres, direcciones ni documentos. Borrar mis selecciones elimina tus selecciones, pero no el historial del navegador ni las copias impresas. Un enlace compartido identifica el programa y la versión. Report a problem envía la referencia y el motivo elegido.",
  ],
]
const french = [
  [
    "Choisir le logement",
    "Indiquez le lieu du logement concerné, même après un déménagement. Entrez les 5 chiffres du code postal et confirmez la zone ou choisissez un État. En cas de doute, laissez la ville et le comté vides.",
  ],
  [
    "Décrire le problème",
    "Dans Sujets, cherchez « sans chauffage » ou « caution ». Ouvrez un résultat et choisissez Explorer ce sujet. Dans Parcours, vous pouvez ajouter un autre sujet.",
  ],
  [
    "Préparer votre appel",
    "Relisez les questions et rassemblez les documents disponibles. Par exemple, comparez les retenues sur votre dépôt avec vos notes d’entrée. Vous pouvez demander de l’aide sans ces documents. Choisissez Imprimer ce résumé pour garder une copie.",
  ],
  [
    "Vérifier les références",
    "Dans Sources, cherchez un sujet ou un numéro de section. Le signe § indique une section. Lisez le texte complet, les définitions et les exceptions. Une vérification automatique ne détermine pas la loi applicable.",
  ],
  [
    "Suivre les changements",
    "Ouvrez les publications récentes du HUD dans Sources. Les titres sont en anglais. Consultez les dates du PDF officiel. Un projet peut ne jamais entrer en vigueur.",
  ],
  [
    "Contacter un service",
    "Dans Aide, consultez les liens nationaux si les résultats locaux sont vides. Vérifiez les critères, les frais, les disponibilités et les possibilités d’interprétation avec le service.",
  ],
  [
    "Protéger vos données",
    "N’indiquez ni nom ni adresse. Effacer mes choix ne supprime ni votre historique de navigation ni vos copies imprimées. Un lien partagé indique le service et sa version.",
  ],
]
const chinese = [
  [
    "选择出租屋所在地",
    "即使已经搬走，也请填写发生问题的出租屋所在地区。输入 5 位邮编并确认正确地区，或手动选择州或特区。不确定城市或县时可以跳过。",
  ],
  [
    "描述遇到的问题",
    "在“常见问题”中搜索“暖气”或“退还押金”。展开结果，选择“查看此问题”。如果有多个问题，可在“租房指引”中选择“添加其他问题”。",
  ],
  [
    "准备咨询",
    "查看建议的问题，整理手头的材料。例如，可对照入住记录了解押金扣款。即使资料不全，也可以求助。选择“打印此摘要”保留纸质副本。",
  ],
  [
    "查阅原始资料",
    "在“官方资料”中搜索主题或条文编号。§ 表示法律条文的节号。请查看完整条文、定义、例外和日期。自动检查不能确定哪些法律适用。",
  ],
  [
    "查看更新",
    "在“官方资料”中展开近期 HUD 文件，按类型筛选或输入部分英文标题。请查看官方 PDF 中的日期。拟议规则可能不会生效，发布日期也不一定是生效日期。",
  ],
  [
    "寻找援助",
    "打开“援助资源”。没有当地结果时，可以查看全国求助渠道或所在州的住房资源。直接向机构确认申请条件、费用、语言支持和名额。",
  ],
  [
    "保护隐私",
    "不要填写姓名、地址或账号。“清除我的选择”不会删除浏览记录、打印件或提交给其他网站的信息。分享的服务链接会标明项目及其版本。",
  ],
]
const instructions = { en: steps, es: spanish, fr: french, "zh-Hans": chinese }

export function Guide({ changeLanguage }: { changeLanguage: (lang: Language) => void }) {
  const { lang, t } = useText()
  return (
    <div className="wrap page guide" lang={lang}>
      <h1>{t("How to use this site")}</h1>
      <div className="examples guide-languages">
        {Object.entries(languages).map(([code, name]) => (
          <button
            key={code}
            lang={code}
            aria-pressed={lang === code}
            onClick={() => changeLanguage(code as Language)}
          >
            {name}
          </button>
        ))}
      </div>
      <Orientation />
      <p className="controls">
        {t(
          "If you need shelter or received court papers, open Urgent help. Seek individual legal help promptly. This site cannot calculate your deadline or give personal legal advice.",
        )}
      </p>
      <ol>
        {instructions[lang].map(([title, body]) => (
          <li key={title}>
            <h2>{title}</h2>
            <p>{body}</p>
          </li>
        ))}
      </ol>
      <section>
        <h2>{t("Words used in this guide")}</h2>
        <dl>
          <dt>{t("Service area")}</dt>
          <dd>{t("Where a program says it offers help. Its office may be somewhere else.")}</dd>
          <dt>{t("Eligibility")}</dt>
          <dd>{t("The conditions a provider considers when deciding who can receive help.")}</dd>
          <dt>{t("Citation")}</dt>
          <dd>
            {t("A reference to the source of a statement, often with a section or page number.")}
          </dd>
          <dt>{t("Jurisdiction")}</dt>
          <dd>{t("Here, the government area connected to a rule or court process.")}</dd>
        </dl>
        <h2>{t("Privacy on this device")}</h2>
        <p>
          {t(
            "Searches, ZIP entries, and checklist answers stay in this tab. The site requests public data from the server. A problem report sends the item, version, and reason you choose.",
          )}
        </p>
        <p>
          {t(
            "Clear your choices on a shared device. Downloads, browser history, and information given to other sites require separate cleanup.",
          )}
        </p>
      </section>
      <Sheets />
      <div className="row">
        <a className="primary" href="#navigator">
          {t("Open the navigator")} →
        </a>
        <button className="text-link" onClick={() => window.print()}>
          <Printer aria-hidden="true" />
          {t("Print this guide")}
        </button>
      </div>
    </div>
  )
}
