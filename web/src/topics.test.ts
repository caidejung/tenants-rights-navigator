import { readFileSync } from "node:fs"
import { it, expect } from "vitest"
import names from "./topicNames.json"
import messages from "./messages.json"
import { localTopic } from "./topics"
import { findTopics } from "./filter"

it("covers every catalog entry and translated interface phrase", () => {
  const catalog = readFileSync("../docs/rental-issues.md", "utf8")
  expect(Object.keys(names).sort()).toEqual(
    Array.from(catalog.matchAll(/^\| (I\d+) \|/gm), (m) => m[1]).sort(),
  )
  for (const values of [...Object.values(names), ...Object.values(messages)]) {
    expect(values.length).toBe(3)
    expect(values.every((value) => value.trim())).toBe(true)
  }
})
it("matches aliases across languages while preserving topic identity", () => {
  const topic = localTopic(
    {
      code: "I19",
      title: "No heat",
      example: "",
      description: "",
      group: "Housing conditions",
      terms: [],
      related: [],
    },
    "fr",
  )
  expect(topic.title).toContain("chauffage")
  for (const query of ["sin calefaccion", "no heat", "暖气", "froid"])
    expect(findTopics([topic], query)).toEqual([topic])
})
