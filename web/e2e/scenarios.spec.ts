import { test, expect } from "@playwright/test"
import { item } from "./fixture"

test("J01 Recover a filtered phone referral after a connection failure", async ({ page }) => {
  let fail = false
  await page.route("**/api/resources", (r) =>
    fail ? r.abort() : r.fulfill({ json: [{ ...item, phone: "+10000000000" }] }),
  )
  await page.goto("/#resources")
  await page.getByRole("combobox", { name: "Service" }).selectOption("TEST SERVICE")
  await page.getByRole("searchbox").fill("TEST TITLE")
  fail = true
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")))
  await expect(page.getByRole("article")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible()
  fail = false
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("link", { name: /Call/ })).toBeVisible()
  await expect(page.getByRole("combobox", { name: "Service" })).toHaveValue("TEST SERVICE")
})

test("J02 Keep optional screening answers out of requests and browser storage", async ({
  page,
}) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, eligibility: "TEST CRITERION" }] }),
  )
  await page.goto("/#resources", { waitUntil: "networkidle" })
  const outgoing: string[] = []
  page.on("request", (r) => outgoing.push(r.url()))
  await page.getByText(/Compare the criteria/).click()
  await page.getByLabel(/Do these terms/).selectOption("unsure")
  await expect(page.getByText(/eligibility is unclear/)).toBeVisible()
  await expect(page.getByText("Contact the program online")).toHaveAttribute("href", item.intake)
  expect(outgoing).toEqual([])
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
    "unsure",
  )
})

test("J03 Keep uncertain county selections out of rent increase results", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I01")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByText("Apply location").click()
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("County or equivalent").selectOption("34013")
  await page.keyboard.press("Escape")
  await expect(page.locator(".context")).toContainText("New Jersey")
  await expect(page.getByText(/Which parts of the new amount/)).toBeVisible()
})

test("J05 Carry a fee question into a lease discussion without losing the original topic", async ({
  page,
}) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I04")
  await page.locator(".follow-up button").click()
  await expect(page.locator(".topic-plan")).toHaveCount(2)
  await expect(page.getByText(/Where should I look for the terms/)).toBeVisible()
  await expect(page.getByText(/What does this clause mean/)).toBeVisible()
})

test("J06 Keep urgent phone help usable when all catalog requests fail", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 620 })
  await page.route("**/api/**", (r) => r.abort())
  await page.goto("/#navigator")
  await page.getByText("Urgent help", { exact: true }).click()
  await expect(page.getByRole("link", { name: /call 211/ })).toHaveAttribute("href", "tel:211")
  expect(await page.getByRole("dialog").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
    true,
  )
})

test("J07 Exclude neighboring repair services from plain-language searches", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: ["34013", "34017"].map((code) => ({
        ...item,
        key: code,
        areas: [code],
        issues: ["I26"],
      })),
    }),
  )
  await page.goto("/#resources")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByLabel("County or equivalent").selectOption("34013")
  await page.getByText("Apply location").click()
  await page.getByRole("searchbox").fill("repairs")
  await expect(page.getByRole("article")).toHaveCount(1)
  await expect(page.getByRole("article")).toContainText("Essex County")
})

test("J08 Show a shared referral once for dampness and retaliation", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, issues: ["I22", "I43"] }] }),
  )
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I22")
  await page.locator(".follow-up button").click()
  await page.getByText("Check the resource directory").click()
  await expect(page.getByRole("article")).toHaveCount(1)
  await expect(page.getByRole("article")).toContainText("mold")
  await expect(page.getByRole("article")).toContainText("complained")
})

test("J09 Clear a lockout journey on a borrowed phone after urgent help", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I49")
  await page.getByRole("button", { name: "Urgent help" }).click()
  await expect(page.getByRole("link", { name: /call 211/ })).toBeVisible()
  await page.keyboard.press("Escape")
  await page.getByText("Clear my choices").click()
  await page.getByRole("link", { name: "Navigator", exact: true }).click()
  await expect(page.locator(".topic-plan")).toHaveCount(0)
  await expect(page.getByLabel("Rental issue")).toHaveValue("")
})

test("J10 Relax a service filter without dropping the rental county or utility topic", async ({
  page,
}) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [item, { ...item, key: "other", service: "ALT", issues: ["I07"] }] }),
  )
  await page.goto("/#resources")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByLabel("County or equivalent").selectOption("34013")
  await page.getByText("Apply location").click()
  await page.getByLabel("Rental issue").selectOption("I07")
  const service = page.getByRole("combobox", { name: "Service" })
  await service.selectOption("TEST SERVICE")
  await expect(page.getByText(/No verified listings match/)).toBeVisible()
  await service.selectOption("")
  await expect(page.getByRole("article")).toHaveCount(1)
  await expect(page.getByLabel("Rental issue")).toHaveValue("I07")
  await expect(page.getByRole("heading", { name: /Essex County/ })).toBeVisible()
})

test("J11 Preserve individual help when sublet guidance cannot load", async ({ page }) => {
  await page.route("**/api/guidance", (r) => r.abort())
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I12")
  await expect(page.getByText(/couldn’t load guidance/)).toBeVisible()
  await expect(page.getByText(/difference between a sublet/)).toBeVisible()
  await expect(page.getByRole("link", { name: /Find legal aid/ })).toHaveAttribute(
    "rel",
    "noreferrer",
  )
  await expect(page.getByText(/haven’t verified/)).toHaveCount(0)
})

test("J12 Print early termination questions with external links and an advice disclaimer", async ({
  page,
}) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I11")
  await page.emulateMedia({ media: "print" })
  await expect(page.getByText(/What options could reduce/)).toBeVisible()
  await expect(page.getByText("Add “Someone else may take my place”")).toBeHidden()
  await expect(page.locator("footer")).toContainText("General information only")
  await expect(page.getByRole("link", { name: /Find legal aid/ })).toBeVisible()
})

test("J13 Restrict renewal referrals to statewide reach when the county is uncertain", async ({
  page,
}) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: ["34", "34013", "34017"].map((code) => ({
        ...item,
        key: code,
        title: code,
        areas: [code],
        issues: ["I10"],
      })),
    }),
  )
  await page.goto("/#resources")
  await page.getByLabel("Rental issue").selectOption("I10")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByText("Apply location").click()
  await expect(page.getByRole("article")).toHaveCount(1)
  await expect(page.locator("article h3")).toHaveText("34")
})

test("J14 Compare accessible mediation routes without implying travel distance", async ({
  page,
}) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: [
        item,
        {
          ...item,
          key: "med",
          service: "Mediation",
          access: ["Step-free"],
          visit: "TEST OFFICE",
          issues: ["I13"],
        },
      ],
    }),
  )
  await page.goto("/#resources")
  await page.getByRole("combobox", { name: "Service" }).selectOption("Mediation")
  await page.getByLabel("Access option").selectOption("Step-free")
  await expect(page.getByRole("article")).toContainText("TEST OFFICE")
  await expect(page.getByRole("article")).not.toContainText("miles")
  await expect(page.getByText("Contact the program online")).toBeVisible()
})

test("J15 Keep rent stabilization questions separate from county recognition", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByLabel("County or equivalent").selectOption("34013")
  await page.getByText("Apply location").click()
  await page.getByLabel("Rental issue").selectOption("I44")
  await expect(page.getByText(/cannot establish city coverage/)).toBeVisible()
  await expect(page.getByText(/haven’t verified local/)).toBeVisible()
  await expect(page.locator(".explanation")).toHaveCount(0)
})

test("J17 Recover from an unmatched county name by keyboard during accommodation intake", async ({
  page,
}) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I39")
  const trigger = page.getByRole("button", { name: /Rental location/ })
  await trigger.press("Enter")
  await page.getByText("Find a city or county by name").press("Enter")
  await page.keyboard.press("Tab")
  await page.keyboard.type("ZZZmissing")
  await expect(
    page.getByRole("dialog").getByRole("status", { name: "City or county name" }),
  ).toContainText("No matches")
  await page.keyboard.press("Tab")
  await page.keyboard.press("Escape")
  await expect(trigger).toBeFocused()
  await expect(page.getByText(/No medical details/)).toBeVisible()
})

test("J18 Distinguish confirmed language support from unknown support for complaint referrals", async ({
  page,
}) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: [
        item,
        { ...item, key: "second", issues: ["I38"], languages: ["Spanish"] },
        { ...item, key: "third", issues: ["I38"] },
      ],
    }),
  )
  await page.goto("/#resources")
  await page.getByLabel("Rental issue").selectOption("I38")
  await page.getByRole("combobox", { name: "Language", exact: true }).selectOption("Spanish")
  await expect(page.getByRole("article")).toHaveCount(1)
  await expect(page.getByText(/Only confirmed options/)).toBeVisible()
  await page.getByRole("combobox", { name: "Language", exact: true }).selectOption("")
  await expect(page.getByText(/Languages — Check/)).toBeVisible()
})

test("J19 Check enlarged entry dispute questions and help links for mobile overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 840 })
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I30")
  await page.addStyleTag({ content: ":root{font-size:225%!important}" })
  await expect(page.getByText(/reason for this visit/)).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
  await page.getByText("Check the resource directory").click()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I30")
})

test("J20 Keep a written intake route available without a phone number", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, access: ["Written intake"], issues: ["I25"] }] }),
  )
  await page.goto("/#resources")
  await page.getByLabel("Rental issue").selectOption("I25")
  await page.getByLabel("Access option").selectOption("Written intake")
  await expect(page.getByText("Contact the program online")).toHaveAttribute("href", item.intake)
  await expect(page.locator('article a[href^="tel:"]')).toHaveCount(0)
})

test("J21 Avoid calculated deadlines when a removal notice lacks verified guidance", async ({
  page,
}) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I48")
  await expect(page.getByText(/Which dates need immediate/)).toBeVisible()
  await expect(page.locator(".topic-plan")).not.toContainText(/\d+ days/)
  await page.getByRole("button", { name: "Urgent help" }).click()
  await expect(page.getByText(/can’t determine your deadline/)).toBeVisible()
})

test("J22 Keep hearing preparation printable after a court referral expires", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, issues: ["I54"], expires_at: "2000-01-01" }] }),
  )
  await page.goto("/#referral/test/1")
  await expect(page.getByText(/version is unavailable/)).toBeVisible()
  await page.getByRole("link", { name: "Navigator", exact: true }).click()
  await page.getByLabel("Rental issue").selectOption("I54")
  await page.emulateMedia({ media: "print" })
  await expect(page.getByText(/connection fails/)).toBeVisible()
  await expect(page.getByRole("link", { name: /Find legal aid/ })).toBeVisible()
})

test("J25 Explain missing local referrals for a manufactured home site", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I47")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByLabel("County or equivalent").selectOption("34013")
  await page.getByText("Apply location").click()
  await expect(page.getByText(/park fees/)).toBeVisible()
  await page.getByText("Check the resource directory").click()
  await expect(page.getByText(/no verified listings/)).toBeVisible()
  await expect(page.getByRole("heading", { name: "National starting points" })).toBeVisible()
})
