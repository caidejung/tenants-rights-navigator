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
