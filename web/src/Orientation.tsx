const guides = import.meta.glob<{ title: string; intro: string; fields: string[] }>(
  "./orientation/*.json",
  { eager: true, import: "default" },
)
export function Orientation() {
  return (
    <section lang="en" className="orientation">
      <h2>Quick guides in more languages</h2>
      {Object.entries(guides).map(([file, guide]) => {
        const code = file.split("/").pop()!.split(".")[0]
        return (
          <details lang={code} dir={code === "ar" ? "rtl" : "ltr"} key={code}>
            <summary>{guide.title}</summary>
            <p>{guide.intro}</p>
            <ol>
              {guide.fields.map((step) => (
                <li key={step}>{step}</li>
              ))}
            </ol>
          </details>
        )
      })}
    </section>
  )
}
