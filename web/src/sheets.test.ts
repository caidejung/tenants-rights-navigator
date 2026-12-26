import { expect, it } from "vitest"
const sheets = import.meta.glob<{ title: string; intro: string; fields: string[] }>(
  "./sheets/*.json",
  { eager: true, import: "default" },
)
for (const [key, sheet] of Object.entries(sheets))
  it(key + " has printable instructions and distinct prompts", () => {
    expect(sheet.title.length).toBeGreaterThan(5)
    expect(sheet.intro).toMatch(/\.$/)
    expect(sheet.fields.length).toBeGreaterThanOrEqual(3)
    expect(new Set(sheet.fields).size).toBe(sheet.fields.length)
  })
