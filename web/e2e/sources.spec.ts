import { test, expect } from "@playwright/test"
test("official citations stay distinct from verified guidance", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I39")
  await expect(page.getByText(/haven’t verified national/)).toBeVisible()
  await expect(
    page.getByRole("link", { name: /Disability accommodations in policies/ }),
  ).toHaveAttribute("href", "https://uscode.house.gov/us/usc/t42/s3604/#f-3-B")
  await page.getByText("Search all official sources").click()
  await page.getByRole("checkbox").check()
  await page.getByRole("searchbox").fill("New Jersey")
  await expect(page.getByRole("link", { name: /Landlord and tenant materials/ })).toBeVisible()
})
