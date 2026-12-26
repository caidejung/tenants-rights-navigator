import { expect, it } from "vitest"
import names from "./topicNames.json"
const records = import.meta.glob<string[][]>("./records/*.json", { eager: true, import: "default" })
for (const [name, rows] of Object.entries(records)) {
  it(name + " has distinct document choices in each language", () => {
    expect(Object.hasOwn(names, name.split("/").pop()!.split(".")[0])).toBe(true)
    expect(rows.length).toBeGreaterThanOrEqual(2)
    for (const row of rows) expect(row).toHaveLength(4)
    for (const i of [0, 1, 2, 3]) {
      const labels = rows.map((row) => row[i].trim())
      expect(labels).not.toContain("")
      expect(new Set(labels).size).toBe(rows.length)
    }
  })
}
