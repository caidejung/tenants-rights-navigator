import { test, expect } from "@playwright/test"
test("T10 keeps broader material while switching locations and suppresses retractions", async ({
  page,
}) => {
  let active = true
  const evidence = {
    title: "TEST TITLE",
    issuer: "TEST",
    pinpoint: "TEST PIN",
    url: "https://example.invalid",
  }
  const rows = ["US", "34", "34013", "11"].map((area) => ({
    key: area,
    edition: "2024",
    area,
    issue: "I17",
    statement: "TEST " + area + " <script>",
    exceptions: "TEST",
    conditions: "TEST",
    next_step: "TEST",
    checked_at: "2020-01-01",
    effective: "2020-01-01",
    sunset: area === "34013" ? "2098-01-15T23:00:00-05:00" : null,
    expires_at: "2099-01-01",
    sources: [evidence],
  }))
  await page.route("**/api/guidance", (route) => route.fulfill({ json: active ? rows : [] }))
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I17")
  const explanations = page.locator(".explanation")
  await expect(explanations).toHaveCount(1)
  await expect(explanations).toContainText("TEST US <script>")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByLabel("County or equivalent").selectOption("34013")
  await page.getByText("Apply location").click()
  await expect(explanations).toHaveCount(3)
  await expect(explanations.last()).toContainText("TEST 34013")
  await expect(explanations.last().getByRole("link")).toHaveAttribute(
    "href",
    "https://example.invalid",
  )
  await expect(page.getByText(/Scheduled end date/)).toHaveText(
    "Scheduled end date · 2098-01-16 (UTC)",
  )
  active = false
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")))
  await expect(explanations).toHaveCount(0)
  await expect(page.getByText(/haven’t verified local/)).toBeVisible()
})

test("city evidence cannot hide a missing county or state review", async ({ page }) => {
  await page.route("**/api/guidance", (r) =>
    r.fulfill({
      json: [
        {
          key: "test",
          edition: "2024",
          area: "3651000",
          issue: "I17",
          statement: "TEST",
          conditions: "TEST",
          exceptions: "TEST",
          next_step: "TEST",
          sources: [],
          checked_at: "2020-01-01",
          effective: "2020-01-01",
          sunset: null,
          expires_at: "2099-01-01",
        },
      ],
    }),
  )
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I17")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("36")
  await page.getByLabel("City or place").selectOption("3651000")
  await page.getByLabel("County or equivalent").selectOption("36061")
  await page.getByText("Apply location").click()
  const gap = page.getByText(/Guidance still unverified/)
  await expect(gap).toContainText("Federal · State or district · County or equivalent")
  await expect(gap).not.toContainText("City or place")
})
