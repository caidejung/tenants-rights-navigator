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

it("finds everyday Spanish phrases even with the English interface", () => {
  const catalog = Object.keys(names).map((code) =>
    localTopic(
      { code, title: code, description: "", terms: [], group: "", related: [], example: "" },
      "en",
    ),
  )
  for (const [query, code] of [
    ["no puedo pagar la renta", "I02"],
    ["huele a humedad", "I22"],
    ["el dueño me cortó la luz", "I33"],
    ["necesito letra grande", "I42"],
    ["intérprete para la audiencia", "I55"],
  ]) {
    expect(findTopics(catalog, query)[0]?.code).toBe(code)
  }
})

it("finds everyday French phrases even with the English interface", () => {
  const catalog = Object.keys(names).map((code) =>
    localTopic(
      { code, title: code, description: "", terms: [], group: "", related: [], example: "" },
      "en",
    ),
  )
  for (const [query, code] of [
    ["je ne peux plus payer mon loyer", "I02"],
    ["ça sent le moisi", "I22"],
    ["le propriétaire a coupé l’eau", "I33"],
    ["j’ai besoin de gros caractères", "I42"],
    ["interprète au tribunal", "I55"],
  ]) {
    expect(findTopics(catalog, query)[0]?.code).toBe(code)
  }
})

it("finds everyday Chinese phrases even with the English interface", () => {
  const catalog = Object.keys(names).map((code) =>
    localTopic(
      { code, title: code, description: "", terms: [], group: "", related: [], example: "" },
      "en",
    ),
  )
  for (const [query, code] of [
    ["付不起房租怎么办", "I02"],
    ["墙上长霉了", "I22"],
    ["房东断水断电", "I33"],
    ["需要大字版文件", "I42"],
    ["开庭需要翻译", "I55"],
  ]) {
    expect(findTopics(catalog, query)[0]?.code).toBe(code)
  }
})
