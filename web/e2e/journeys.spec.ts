import { test, expect } from "@playwright/test"

test("J04 corrects the rental area without losing the deposit topic", async ({ page }) => {
  await page.goto("/")
  await page.getByLabel("Rental issue").selectOption("I17")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByLabel("County or equivalent").selectOption("34013")
  await page.getByText("Apply location").click()
  await page.getByText("Explore options").click()
  await expect(page.getByRole("heading", { name: "Tenant navigator" })).toBeVisible()
  await expect(page.locator(".context")).toContainText("Essex County")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("42")
  await expect(page.getByLabel("County or equivalent")).toHaveValue("")
  await page.getByText("Apply location").click()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I17")
  await expect(page.locator(".context")).toContainText("Pennsylvania")
  await page.getByText("Check the resource directory").click()
  await expect(page.getByRole("status")).toContainText("no verified listings")
  expect(page.url()).toMatch(/\/#resources$/)
})

test("J05 browses and follows a topic without a location", async ({ page }) => {
  await page.goto("/#issues")
  await expect(page.getByRole("status")).toContainText("issues found")
  await page.getByRole("searchbox").fill("deposit refund")
  await expect(page.getByRole("status")).toHaveText("1 issue found")
  await page.getByText("I haven't received my deposit").click()
  await page.getByText("Explore this issue").click()
  await expect(page.locator(".context")).toContainText("No location selected")
  await expect(page.getByLabel("Rental issue")).toHaveValue("I17")
})

test("J01 distinguishes an outage from a coverage gap and keeps the search", async ({ page }) => {
  await page.route("**/api/resources", (route) => route.abort())
  await page.goto("/#resources")
  await page.getByRole("searchbox").fill("rent assistance")
  await expect(page.getByText(/couldn’t load the directory/)).toBeVisible()
  await expect(page.getByRole("link", { name: /Help paying rent/ })).toBeVisible()
  await expect(page.getByRole("link", { name: /Landlord complaints/ })).toHaveCount(0)
  await page.unroute("**/api/resources")
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByText(/no verified listings/)).toBeVisible()
  await expect(page.getByRole("searchbox")).toHaveValue("rent assistance")
  await page.getByText("Clear search and issue").click()
  await expect(page.getByRole("link", { name: /Landlord complaints/ })).toBeVisible()
})

test("T01 and T02 allow independent entry and an unsure path", async ({ page }) => {
  await page.goto("/")
  for (const [link, heading] of [
    ["Resources", "Resource directory"],
    ["Issue library", "Issue library"],
    ["Navigator", "Tenant navigator"],
  ]) {
    await page.getByRole("link", { name: link, exact: true }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading)
    if (link !== "Navigator") await page.getByRole("link", { name: "Home", exact: true }).click()
  }
  await page.locator("main").getByRole("link", { name: "issue library" }).click()
  const catalog = await (await page.request.get("/api/issues")).json()
  expect(catalog.length).toBeGreaterThan(0)
  await expect(page.locator("details")).toHaveCount(catalog.length)
  for (const topic of catalog) {
    expect(topic.title.trim()).toBeTruthy()
    expect(topic.example.trim()).toBeTruthy()
  }
})

test("T03 and T11 retain a county and disclose missing guidance on a topic change", async ({
  page,
}) => {
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("11")
  await page.getByLabel("County or equivalent").selectOption("11001")
  await page.getByText("Apply location").click()
  await page.getByRole("link", { name: "Security deposits" }).click()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I17")
  await page.getByLabel("Rental issue").selectOption("I18")
  await expect(page.getByLabel("Rental issue")).toHaveValue("I18")
  await expect(page.locator(".topic-plan")).toHaveCount(1)
  await expect(page.locator(".context")).toContainText("District of Columbia, DC")
  await expect(page.getByText(/haven’t verified local legal guidance/)).toBeVisible()
  await expect(page.getByRole("link", { name: /Find legal aid/ })).toBeVisible()
})
