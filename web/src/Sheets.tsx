type Sheet = { title: string; intro: string; fields: string[] }
const sheets = import.meta.glob<Sheet>("./sheets/*.json", { eager: true, import: "default" })
export function Sheets() {
  return (
    <section lang="en" className="sheets">
      <h2>Printable worksheets</h2>
      <p>Open a worksheet before printing. Fill it in on paper and keep it somewhere safe.</p>
      {Object.entries(sheets).map(([key, s]) => (
        <details key={key}>
          <summary>{s.title}</summary>
          <p>{s.intro}</p>
          {s.fields.map((field) => (
            <p key={field}>{field}</p>
          ))}
        </details>
      ))}
    </section>
  )
}
