import { test, expect } from "@playwright/test"
test("R08 confirms ambiguous names before applying them", async ({ page }) => {
  await page.goto("/")
  const trigger = page.getByRole("button", { name: /Rental location/ })
  await trigger.click()
  await page.getByText("Find a county by name").click()
  await page.getByRole("searchbox").fill("Essex")
  await expect(page.getByRole("button", { name: "Essex County, Massachusetts" })).toBeVisible()
  await expect(page.getByLabel("State or district")).toHaveValue("")
  await page.getByRole("button", { name: "Essex County, New Jersey" }).click()
  await expect(trigger).toContainText("Choose a location")
  await page.getByText("Apply location").click()
  await expect(trigger).toContainText("Essex County, NJ")
})

test("R12 keeps New York city without assuming a county", async ({ page }) => {
  const { item } = await import("./fixture")
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: ["3651000", "36061", "36047"].map((key) => ({
        ...item,
        key,
        title: key,
        areas: [key],
      })),
    }),
  )
  await page.goto("/#resources")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("36")
  await page.getByLabel("City or place").selectOption("3651000")
  await expect(page.getByLabel("County or equivalent").locator("option")).toHaveCount(6)
  await page.getByText("Apply location").click()
  await expect(page.locator("article h3")).toHaveText(["3651000"])
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("County or equivalent").selectOption("36061")
  await page.getByText("Apply location").click()
  await expect(page.locator("article h3")).toHaveText(["36061", "3651000"])
})
