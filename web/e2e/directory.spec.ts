import { test, expect } from "@playwright/test"
import { item } from "./fixture"
test("T15 shows contact routes, unknowns, and evidence", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, phone: "+10000000000", visit: "TEST LOCATION" }] }),
  )
  await page.goto("/#resources")
  const record = page.getByRole("article")
  await expect(record).toContainText("New Jersey")
  await expect(record).toContainText("Eligibility — Unknown")
  await expect(record).toContainText("TEST STEP")
  await expect(record).toContainText("In person — TEST LOCATION")
  await expect(record.getByRole("link", { name: /Call/ })).toHaveAttribute(
    "href",
    "tel:+10000000000",
  )
  await expect(record.getByRole("link", { name: /TEST PIN/ })).toHaveAttribute("rel", "noreferrer")
})
test("R18 combines confirmed language and access options", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: [
        item,
        { ...item, key: "other", languages: ["LANGUAGE"], access: ["ACCESS"], service: "OTHER" },
      ],
    }),
  )
  await page.goto("/#resources")
  await page.getByRole("combobox", { name: "Language", exact: true }).selectOption("LANGUAGE")
  await page.getByLabel("Access option").selectOption("ACCESS")
  await expect(page.getByRole("article")).toHaveCount(1)
  await page.getByRole("combobox", { name: "Service" }).selectOption("TEST SERVICE")
  await expect(page.getByRole("article")).toHaveCount(0)
  await page.getByText("Clear search and issue").click()
  await expect(page.getByRole("article")).toHaveCount(2)
})

test("R21 keeps contact available for every answer and clears on collapse", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, eligibility: "TEST CRITERIA" }] }),
  )
  await page.goto("/#resources")
  const toggle = page.getByText(/Compare the criteria/)
  await toggle.click()
  const answer = page.getByLabel(/Do these terms/)
  for (const [key, text] of [
    ["yes", "Only the provider"],
    ["no", "cannot rule"],
    ["unsure", "unclear"],
  ]) {
    await answer.selectOption(key)
    await expect(page.locator(".screening").filter({ has: toggle })).toContainText(text)
    await expect(page.getByText("Contact the program online")).toBeVisible()
  }
  await toggle.click()
  await expect(answer).toHaveValue("")
})
test("J23 submits only a closed reason and public identity", async ({ page }) => {
  await page.route("**/api/resources", (r) => r.fulfill({ json: [item] }))
  let sent
  await page.route("**/api/reports", (r) => {
    sent = r.request().postDataJSON()
    return r.fulfill({ status: 204 })
  })
  await page.goto("/#resources")
  await page.getByText("Report a problem").click()
  await page.getByLabel("What seems wrong?").selectOption("contact")
  await page.getByText("Send report").click()
  await expect(page.getByText("Report received.")).toBeVisible()
  expect(sent).toEqual({ kind: "program", key: "test", version: 1, reason: "contact" })
})
test("mismatched geographic editions prevent false matches", async ({ page }) => {
  await page.route("**/api/resources", (r) => r.fulfill({ json: [{ ...item, edition: "other" }] }))
  await page.goto("/#resources")
  await expect(page.getByRole("alert")).toContainText("Location data changed")
  await expect(page.getByRole("article")).toHaveCount(0)
})
test("R29 prevents printing withdrawn listings", async ({ page }) => {
  let active = true
  await page.route("**/api/resources", (r) => r.fulfill({ json: active ? [item] : [] }))
  await page.goto("/#resources")
  await expect(page.getByRole("article")).toBeVisible()
  active = false
  await page.getByText("Print this summary").click()
  await expect(page.getByText(/no verified listings/)).toBeVisible()
  await expect(page.getByRole("article")).toHaveCount(0)
})
test("R36 print hides answers and displays referral links", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, eligibility: "TEST" }] }),
  )
  await page.goto("/#resources")
  await page.getByText(/Compare the criteria/).click()
  await page.getByLabel(/Do these terms/).selectOption("no")
  await page.emulateMedia({ media: "print" })
  await expect(page.getByText(/cannot rule you out/)).toBeHidden()
  await expect(page.locator("input:visible,select:visible,button:visible")).toHaveCount(0)
  const link = page.getByText("Contact the program online")
  await expect(link).toBeVisible()
  expect(await link.evaluate((el) => getComputedStyle(el, "::after").content)).toContain(
    "example.invalid",
  )
})
test("J24 never substitutes another version at a saved link", async ({ page }) => {
  await page.route("**/api/resources", (r) => r.fulfill({ json: [item] }))
  await page.goto("/#resources")
  await page.getByText("Open this version to share").click()
  await expect(page.getByRole("heading", { name: "Shared referral" })).toBeVisible()
  await expect(page.getByRole("heading", { name: item.title, level: 2 })).toBeVisible()
  await expect(page.getByRole("heading", { name: "How to ask for help", level: 3 })).toBeVisible()
  await expect(page.getByRole("article")).toBeVisible()
  await page.goto("/#referral/test/2")
  await expect(page.getByText(/version is unavailable/)).toBeVisible()
  await expect(page.getByRole("article")).toHaveCount(0)
  await page.getByText("Open resource directory").click()
  await expect(page.getByRole("article")).toBeVisible()
})
test("shared referral changes discard the previous comparison", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: ["test", "other"].map((key) => ({ ...item, key, eligibility: "TEST" })) }),
  )
  await page.goto("/#referral/test/1")
  await page.getByText(/Compare the criteria/).click()
  await page.getByLabel(/Do these terms/).selectOption("yes")
  await page.goto("/#referral/other/1")
  await expect(page.getByLabel(/Do these terms/)).toHaveValue("")
  await expect(page.getByLabel(/Do these terms/)).toBeHidden()
})
test("a stale report invalidates the open referral", async ({ page }) => {
  let current = true
  await page.route("**/api/resources", (r) => r.fulfill({ json: current ? [item] : [] }))
  await page.route("**/api/reports", (r) => {
    current = false
    return r.fulfill({ status: 409 })
  })
  await page.goto("/#referral/test/1")
  await page.getByText("Report a problem").click()
  await page.getByLabel("What seems wrong?").selectOption("outdated")
  await page.getByText("Send report").click()
  await expect(page.getByText(/Check the directory for current/)).toBeVisible()
  await expect(page.getByRole("article")).toHaveCount(0)
})

test("T05, T13, and T20 allow independent lookup and urgent access without screening", async ({
  page,
}) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, eligibility: "TEST" }] }),
  )
  await page.goto("/#resources")
  const query = page.getByRole("searchbox")
  for (const value of [item.organization, item.service]) {
    await query.fill(value)
    await expect(page.getByRole("article")).toHaveCount(1)
    await expect(page.getByLabel(/Do these terms/)).toBeHidden()
    await expect(page.getByText("Contact the program online")).toBeVisible()
  }
  await query.fill("missing-xyz")
  await expect(page.getByText(/No verified listings match/)).toBeVisible()
  await page.getByRole("button", { name: "Urgent help" }).click()
  await expect(page.getByRole("dialog").getByRole("link", { name: /call 211/ })).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(query).toHaveValue("missing-xyz")
})

test("a HUD starting point follows the state even when no program matches", async ({ page }) => {
  await page.goto("/#resources")
  const hud = page.getByRole("link", { name: /resources · HUD/ })
  await expect(hud).toHaveAttribute("href", "https://www.hud.gov/states")
  for (const [code, slug] of [
    ["06", "california"],
    ["11", "district-of-columbia"],
  ]) {
    await page.getByRole("button", { name: /Rental location/ }).click()
    await page.getByLabel("State or district").selectOption(code)
    await page.getByText("Apply location").click()
    await expect(hud).toHaveAttribute("href", "https://www.hud.gov/states/" + slug)
    await expect(page.getByRole("article")).toHaveCount(0)
  }
})

test("R24 uses the place point for ties without admitting a closer out-of-area office", async ({
  page,
}) => {
  await page.route("**/api/resources", (route) =>
    route.fulfill({
      json: [
        { ...item, key: "unknown", title: "A" },
        { ...item, key: "far", title: "B", office: { latitude: 39.5, longitude: -74 } },
        { ...item, key: "near", title: "C", office: { latitude: 40.74, longitude: -74.17 } },
        {
          ...item,
          key: "excluded",
          title: "D",
          office: { latitude: 40.74, longitude: -74.17 },
          areas: ["36"],
        },
      ],
    }),
  )
  await page.goto("/#resources")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByLabel("City or place").selectOption("3451000")
  await page.getByText("Apply location").click()
  const names = page.locator("article h3")
  await expect(names).toHaveText(["A", "B", "C"])
  await page.getByLabel(/Sort equally relevant/).check()
  await expect(names).toHaveText(["C", "B", "A"])
  await expect(page.getByText("Distance unavailable")).toBeVisible()
})

test("tenants can limit referrals to phone or in-person contact", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: [
        item,
        { ...item, key: "phone", phone: "+10000000000" },
        { ...item, key: "visit", visit: "TEST LOCATION" },
      ],
    }),
  )
  await page.goto("/#resources")
  const contact = page.getByLabel("Contact method")
  await contact.selectOption("phone")
  await expect(page.getByRole("article")).toContainText("+10000000000")
  await contact.selectOption("visit")
  await expect(page.getByRole("article")).toContainText("TEST LOCATION")
  await page.getByText("Clear search and issue").click()
  await expect(page.getByRole("article")).toHaveCount(3)
})

test("clearing restrictive filters keeps the rental issue and service area", async ({ page }) => {
  await page.route("**/api/resources", (r) => r.fulfill({ json: [item] }))
  await page.goto("/#resources")
  await page.getByLabel("Rental issue").selectOption("I17")
  const location = page.getByRole("button", { name: /Rental location/ })
  await location.click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByText("Apply location").click()
  await page.getByLabel("Contact method").selectOption("phone")
  await expect(page.getByRole("article")).toHaveCount(0)
  await page.getByText("Clear filters and keep my issues").click()
  await expect(page.getByRole("article")).toHaveCount(1)
  await expect(page.getByLabel("Rental issue")).toHaveValue("I17")
  await expect(location).toContainText("New Jersey")
})

test("the directory returns to the selected plan even without local services", async ({ page }) => {
  await page.route("**/api/resources", (r) => r.fulfill({ json: [] }))
  await page.goto("/#resources")
  await page.getByLabel("Rental issue").selectOption("I17")
  await page.getByLabel("Add another issue").selectOption("I19")
  await page.getByRole("link", { name: /My questions/ }).click()
  await expect(page.locator(".topic-plan")).toHaveCount(2)
})

test("source access dates are distinct from editorial review dates", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: [
        {
          ...item,
          sources: [{ ...item.sources[0], retrieved: "2019-12-12T23:30:00-05:00" }],
        },
      ],
    }),
  )
  await page.goto("/#resources")
  await expect(page.locator(".evidence")).toContainText("Reviewed 2020-01-01")
  await expect(page.locator(".evidence a")).toContainText("Source accessed 2019-12-13 (UTC)")
})

test("comparison retains exact versions across pages and hides replaced services", async ({
  page,
}) => {
  let version = 1
  await page.route("**/api/resources", (r) => r.fulfill({ json: [{ ...item, version }] }))
  await page.goto("/#resources")
  await page.getByLabel(/Compare · TEST TITLE/).check()
  await expect(page.locator(".compare")).toContainText("TEST COST")
  await page.goto("/#guide")
  await expect(page.locator(".guide")).toBeVisible()
  await page.goto("/#resources")
  await expect(page.locator(".compare")).toContainText("TEST COST")
  version = 2
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")))
  await expect(page.locator(".compare")).toContainText("0 / 1")
  await expect(page.locator(".compare")).not.toContainText("TEST COST")
  await page.getByText("Clear comparison").click()
  await expect(page.locator(".compare")).toHaveCount(0)
})

test("R12 a partial service needs both confirmed areas and retains limits when shared", async ({
  page,
}) => {
  await page.route("**/api/resources", (route) =>
    route.fulfill({
      json: [
        {
          ...item,
          areas: [],
          county_limits: { "3651000": ["36061"] },
          area_names: { "3651000": "TEST CITY", "36061": "TEST COUNTY" },
        },
      ],
    }),
  )
  await page.goto("/#resources")
  const record = page.getByRole("article")
  await expect(record).toContainText("Only within these counties")
  const open = () => page.getByRole("button", { name: /Rental location/ }).click()
  const apply = () => page.getByText("Apply location").click()
  await open()
  await page.getByLabel("State or district").selectOption("36")
  await page.getByLabel("County or equivalent").selectOption("36061")
  await apply()
  await expect(record).toHaveCount(0)
  await open()
  await page.getByLabel("City or place").selectOption("3651000")
  await page.getByLabel("County or equivalent").selectOption("36047")
  await apply()
  await expect(record).toHaveCount(0)
  await open()
  await page.getByLabel("County or equivalent").selectOption("36061")
  await apply()
  await record.getByText("Open this version to share").click()
  await expect(page.getByRole("heading", { name: "Shared referral" })).toBeVisible()
  await expect(record).toContainText("TEST CITY — Only within these counties — TEST COUNTY")
})
