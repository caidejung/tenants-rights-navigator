import { test, expect } from "@playwright/test"
test("R08 confirms ambiguous names before applying them", async ({ page }) => {
  await page.goto("/")
  const trigger = page.getByRole("button", { name: /Rental location/ })
  await trigger.click()
  await page.getByText("Find a city or county by name").click()
  await page.getByRole("searchbox").fill("Essex")
  await expect(page.getByRole("button", { name: "Essex County, Massachusetts" })).toBeVisible()
  await expect(page.getByLabel("State or district")).toHaveValue("")
  await page.getByRole("button", { name: "Essex County, New Jersey" }).click()
  await expect(trigger).toContainText("ZIP code, city, or county")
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

test("ZIP lookup confirms place and county without transmitting the ZIP", async ({ page }) => {
  const requests: string[] = []
  page.on("request", (r) => requests.push(r.url() + (r.postData() ?? "")))
  await page.goto("/")
  const trigger = page.getByRole("button", { name: /Rental location/ })
  await trigger.click()
  const zip = page.getByLabel("ZIP code", { exact: true })
  await zip.fill("abc")
  await expect(zip).toHaveAttribute("aria-invalid", "true")
  await zip.fill("00000")
  await expect(page.getByText(/No matching area/)).toBeVisible()
  await zip.fill("07102")
  await page.getByRole("button", { name: "Newark city, Essex County, New Jersey" }).click()
  await expect(trigger).toContainText("Newark city, Essex County, NJ")
  await trigger.click()
  await expect(zip).toHaveValue("")
  await zip.fill("42223")
  await expect(page.locator(".postal li")).toContainText([/Kentucky/, /Tennessee/])
  await page.keyboard.press("Escape")
  await expect(trigger).toContainText("Newark")
  expect(
    requests.join(" ") +
      (await page.evaluate(() => JSON.stringify([localStorage, sessionStorage, location.href]))),
  ).not.toMatch(/07102|42223/)
})
test("manual location remains available if postal data fails", async ({ page }) => {
  await page.route("**/api/postal", (r) => r.abort())
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("ZIP code", { exact: true }).fill("10001")
  await expect(page.getByText(/couldn’t load ZIP/)).toBeVisible()
  await page.getByLabel("State or district").selectOption("36")
  await page.getByText("Apply location").click()
  await expect(page.getByRole("button", { name: /Rental location/ })).toContainText("New York")
})
test("city names accept a state abbreviation without guessing the county", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByText("Find a city or county by name").click()
  await page.getByRole("searchbox").fill("New York NY")
  await page.getByRole("button", { name: "New York city, New York", exact: true }).click()
  await expect(page.getByLabel("City or place")).toHaveValue("3651000")
  await expect(page.getByLabel("County or equivalent")).toHaveValue("")
  await page.getByText("Apply location").click()
  await expect(page.getByRole("button", { name: /Rental location/ })).toContainText(
    "New York city, NY",
  )
})

test("a tenant can use just the state from a ZIP without assuming a county", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  const zip = page.getByLabel("ZIP code", { exact: true })
  await zip.fill("07")
  await expect(zip).toHaveAttribute("aria-invalid", "false")
  await zip.press("Tab")
  await expect(zip).toHaveAttribute("aria-invalid", "true")
  await zip.fill("０７１０２")
  await page.getByRole("button", { name: "Use state only · New Jersey" }).click()
  await expect(page.getByRole("button", { name: /Rental location/ })).toContainText("New Jersey")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await expect(page.getByLabel("County or equivalent")).toHaveValue("")
})

test("place search accepts the state before the county", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByText("Find a city or county by name").click()
  const search = page.getByRole("searchbox")
  for (const query of ["NJ, Essex", "New Jersey Essex County"]) {
    await search.fill(query)
    await expect(page.getByRole("button", { name: "Essex County, New Jersey" })).toBeVisible()
    await expect(page.getByRole("button", { name: "Essex County, Massachusetts" })).toHaveCount(0)
  }
})

test("tenants can reach later place matches and narrow a new search", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByText("Find a city or county by name").click()
  const search = page.getByRole("searchbox")
  await search.fill("county")
  await page.getByRole("button", { name: "Next places" }).click()
  await expect(page.getByText(/Results 13–24/)).toBeVisible()
  await expect(page.locator(".lookup li button").first()).toBeFocused()
  await page.getByRole("button", { name: "Previous places" }).click()
  await expect(page.getByText(/Results 1–12/)).toBeVisible()
  await expect(page.locator(".lookup li button").first()).toBeFocused()
  await page.getByRole("button", { name: "Next places" }).click()
  await search.fill("NJ Essex")
  await expect(search).toBeFocused()
  await expect(page.getByRole("button", { name: "Essex County, New Jersey" })).toBeVisible()
  await expect(page.getByRole("button", { name: "Next places" })).toHaveCount(0)
})

test("ZIP plus four uses the five-digit area without transmitting the extension", async ({
  page,
}) => {
  const requests: string[] = []
  page.on("request", (r) => requests.push(r.url() + (r.postData() ?? "")))
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  const zip = page.getByLabel("ZIP code", { exact: true })
  for (const value of ["07102-6789", "071026789"]) {
    await zip.fill(value)
    await expect(zip).toHaveAttribute("aria-invalid", "false")
    await expect(
      page.getByRole("button", { name: "Newark city, Essex County, New Jersey" }),
    ).toBeVisible()
  }
  expect(requests.join(" ")).not.toMatch(/07102|6789/)
})

test("incomplete postal input does not fetch the national ZIP index", async ({ page }) => {
  const requests: string[] = []
  page.on("request", (r) => {
    if (r.url().endsWith("/api/postal")) requests.push(r.url())
  })
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  const zip = page.getByLabel("ZIP code", { exact: true })
  await zip.fill("07")
  await zip.press("Tab")
  await expect(zip).toHaveAttribute("aria-invalid", "true")
  expect(requests).toHaveLength(0)
  await zip.fill("07102")
  await expect(page.getByRole("button", { name: "Use state only · New Jersey" })).toBeVisible()
  expect(requests).toHaveLength(1)
})

test("editing a completed ZIP reuses the index inside the open location form", async ({ page }) => {
  let loads = 0
  page.on("request", (r) => {
    if (r.url().endsWith("/api/postal")) loads++
  })
  await page.goto("/")
  await page.getByRole("button", { name: /Rental location/ }).click()
  const zip = page.getByLabel("ZIP code", { exact: true })
  await zip.fill("07102")
  await expect(page.getByRole("button", { name: "Use state only · New Jersey" })).toBeVisible()
  await zip.fill("")
  await zip.fill("42223")
  await expect(page.locator(".postal li")).toContainText([/Kentucky/, /Tennessee/])
  expect(loads).toBe(1)
})
