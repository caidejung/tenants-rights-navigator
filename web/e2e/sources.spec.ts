import { test, expect } from "@playwright/test"
test("official citations stay distinct from verified guidance", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I39")
  await expect(page.getByText(/haven’t verified national/)).toBeVisible()
  await expect(
    page.getByRole("link", { name: /Disability accommodations in policies/ }),
  ).toHaveAttribute("href", "https://uscode.house.gov/us/usc/t42/s3604/#f-3-B")
  await page.getByText("Search all official sources").click()
  await page.getByRole("checkbox", { name: "Search all locations and issues" }).check()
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

test("a state directory cannot crowd out a relevant federal section", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByText("Apply location").click()
  await page.getByLabel("Rental issue").selectOption("I39")
  await expect(page.locator(".source-list a").first()).toContainText("Disability access changes")
  await expect(page.locator(".source-list a").nth(1)).toContainText("3604(f)(3)(B)")
  await page.getByLabel("Rental issue").selectOption("I01")
  await expect(page.locator(".source-list a").first()).toHaveAttribute("href", /t_i_r.pdf#page=23$/)
})

test("section history is searchable without leaving the site", async ({ page }) => {
  await page.route("**/api/sources", async (route) => {
    const data = await (await route.fetch()).json()
    data[0].credits = ["test-credit"]
    await route.fulfill({ json: data })
  })
  await page.goto("/#sources")
  await page.getByRole("searchbox").fill("test-credit")
  await page.getByText("Public laws cited for this section").click()
  await expect(page.getByText("Pub. L. test-credit")).toBeVisible()
  await expect(page.getByText("Read the full source credit")).toHaveAttribute(
    "href",
    "https://uscode.house.gov/us/usc/t42/s3604/#sourcecredit",
  )
})

test("publication filters distinguish proposals and notices", async ({ page }) => {
  await page.route("**/api/publications", (r) =>
    r.fulfill({
      json: {
        observed: "2024-01-01",
        documents: ["Proposed Rule", "Notice"].map((type, i) => ({
          title: "TEST " + type,
          document_number: "TEST-" + i,
          type,
          pdf_url: "https://example.invalid/",
          publication_date: "2024-01-01",
        })),
      },
    }),
  )
  await page.goto("/#sources")
  await page.getByText("Recent HUD publications from the Federal Register").click()
  await page.getByLabel("Document type").selectOption("Proposed Rule")
  await expect(page.locator(".bulletins li")).toHaveCount(1)
  await expect(page.locator(".bulletins li")).toContainText("Proposed Rule")
  await page.getByLabel("Title or document number").fill("TEST-1")
  await expect(page.locator(".bulletins li")).toHaveCount(0)
})
test("a failed publication check keeps the agency index available", async ({ page }) => {
  await page.route("**/api/publications", (r) =>
    r.fulfill({ json: { observed: null, documents: null } }),
  )
  await page.goto("/#sources")
  await page.getByText("Recent HUD publications from the Federal Register").click()
  await expect(page.getByText(/Recent publications are unavailable/)).toBeVisible()
  await expect(page.getByText("Check the full Federal Register index")).toBeVisible()
})

test("R12 shows county references only after confirmation and removes them on correction", async ({
  page,
}) => {
  await page.route("**/api/sources", (route) =>
    route.fulfill({
      json: ["34013", "34003"].map((area) => ({
        reference: {
          area,
          title: "TEST " + area,
          issuer: "TEST",
          citation: "TEST",
          url: "https://example.invalid/" + area,
          issues: [],
        },
        outcome: "manual",
      })),
    }),
  )
  await page.goto("/#sources")
  const choose = async (county: string) => {
    await page.getByRole("button", { name: /Rental location/ }).click()
    await page.getByLabel("State or district").selectOption("34")
    await page.getByLabel("County or equivalent").selectOption(county)
    await page.getByText("Apply location").click()
  }
  await choose("")
  await expect(page.getByText("0 sources found")).toBeVisible()
  await choose("34013")
  await expect(page.getByRole("link", { name: /TEST 34013/ })).toBeVisible()
  await choose("34003")
  await expect(page.getByRole("link", { name: /TEST 34013/ })).toHaveCount(0)
  await expect(page.getByRole("link", { name: /TEST 34003/ })).toBeVisible()
})
