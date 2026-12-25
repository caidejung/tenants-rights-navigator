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
    sunset: null,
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
  active = false
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")))
  await expect(explanations).toHaveCount(0)
  await expect(page.getByText(/haven’t verified local/)).toBeVisible()
})
