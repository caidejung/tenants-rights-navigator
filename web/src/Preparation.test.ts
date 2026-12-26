import { readFileSync } from "node:fs"
import { expect, it } from "vitest"
import { plans } from "./Preparation"
const catalog = readFileSync("../docs/rental-issues.md", "utf8")
const codes = new Set(Array.from(catalog.matchAll(/^\| (I\d+) \|/gm), (m) => m[1]))
it("recognizes topic identifiers for preparation links", () => expect(codes.has("I17")).toBe(true))
for (const [file, plan] of Object.entries(plans)) {
  it(file + " offers a fallback, questions, and a valid next topic", () => {
    const id = file.split("/").pop()!.split(".")[0]
    expect(codes.has(id)).toBe(true)
    expect(codes.has(plan.followUp.issue)).toBe(true)
    expect(plan.followUp.issue).not.toBe(id)
    expect(plan.questions.length).toBeGreaterThanOrEqual(2)
    for (const q of [...plan.questions, plan.followUp.if]) expect(q).toMatch(/^.{12,150}\?$/)
    for (const sentence of [plan.prepare, plan.missing]) expect(sentence).toMatch(/^.{20,200}\.$/)
  })
}

it("covers every active issue with distinct preparation material", () => {
  expect(Object.keys(plans).length).toBe(codes.size)
  const copy = Object.values(plans)
  for (const field of ["prepare", "missing"] as const) {
    expect(new Set(copy.map((plan) => plan[field])).size).toBe(codes.size)
  }
  expect(new Set(copy.flatMap((p) => p.questions)).size).toBe(
    copy.reduce((sum, p) => sum + p.questions.length, 0),
  )
})

it("keeps localized plans complete and specific to the selected issue", () => {
  const seen = new Set<string>()
  for (const plan of Object.values(plans)) {
    expect(Object.keys(plan.localized ?? {}).sort()).toEqual(["es", "fr", "zh-Hans"])
    for (const [language, copy] of Object.entries(plan.localized ?? {})) {
      expect(["es", "fr", "zh-Hans"]).toContain(language)
      expect(copy.prepare).toMatch(/^.{8,400}[.。]$/)
      expect(copy.questions.length).toBeGreaterThanOrEqual(2)
      for (const question of copy.questions) {
        expect(question).toMatch(/^.{6,180}[?？]$/)
        if (language === "es") expect(question.startsWith("¿")).toBe(true)
      }
      for (const text of [copy.prepare, ...copy.questions]) {
        expect(seen.has(text), text).toBe(false)
        seen.add(text)
      }
    }
  }
})
