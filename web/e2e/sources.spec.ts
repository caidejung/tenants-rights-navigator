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
test("tenant guide can be read in Spanish and printed", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("link", { name: "Guide", exact: true }).click()
  await page.getByRole("button", { name: "Español" }).click()
  await expect(page.locator(".guide")).toHaveAttribute("lang", "es")
  await page.emulateMedia({ media: "print" })
  await expect(page.getByText(/¿Necesitas alojamiento/)).toBeVisible()
})

test("tenant tasks bring matching national help to the top", async ({ page }) => {
  await page.goto("/#resources")
  await page.getByLabel("Rental issue").selectOption("I07")
  await expect(page.locator(".national a").first()).toHaveAttribute(
    "href",
    "https://www.usa.gov/help-with-energy-bills",
  )
  await page.getByLabel("Rental issue").selectOption("I39")
  await expect(page.locator(".national a").first()).toContainText("Report housing discrimination")
})
