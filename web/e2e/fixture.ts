// Browser-only sentinel values. Never load these into the directory.
const url = "https://example.invalid"
export const item = {
  key: "test",
  version: 1,
  title: "TEST TITLE",
  organization: "TEST ORGANIZATION",
  description: "TEST DESCRIPTION",
  service: "TEST SERVICE",
  intake: url,
  website: url,
  source: url,
  areas: ["34"],
  edition: "2024",
  issues: ["I17", "I18"],
  languages: [],
  access: [],
  instructions: "TEST STEP",
  cost: "TEST COST",
  exclusions: "TEST LIMIT",
  checked_at: "2020-01-01",
  expires_at: "2099-01-01",
  sources: [{ url, issuer: "TEST", title: "TEST SOURCE", pinpoint: "TEST PIN" }],
}
