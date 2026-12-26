import { expect, it } from "vitest"
const guides = import.meta.glob<{ title: string; intro: string; fields: string[] }>(
  "./orientation/*.json",
  { eager: true, import: "default" },
)
for (const [key, guide] of Object.entries(guides))
  it(key + " explains navigation and language assistance", () => {
    expect(Intl.getCanonicalLocales(key.split("/").pop()!.split(".")[0])).toHaveLength(1)
    expect(guide.title).toBeTruthy()
    expect(guide.intro).toBeTruthy()
    for (const term of ["Rental location", "Navigator", "Urgent help", "interpreter"])
      expect(guide.fields.join(" ")).toContain(term)
  })
