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
