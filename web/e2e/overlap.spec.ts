import { test, expect } from "@playwright/test"
test("R06 carries both issues to help and lets either be removed", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I22")
  await page.getByLabel("Add another issue").selectOption("I43")
  await expect(page.locator(".topic-plan")).toHaveCount(2)
  await page.getByText("Check the resource directory").click()
  await page
    .getByRole("button", { name: /^Remove/ })
    .first()
    .click()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I43")
  await page.getByLabel("Add another issue").selectOption("I22")
  await page
    .getByRole("button", { name: /^Remove/ })
    .last()
    .click()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I43")
})

test("related concerns extend the plan without replacing its starting issue", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I19")
  await page.locator(".related button").first().click()
  await expect(page.locator(".topic-plan")).toHaveCount(2)
  await expect(page.getByLabel("Rental issue")).toHaveValue("I19")
})

test("additional concerns also contribute suggestions without duplicates", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I19")
  const related = page.locator(".related button")
  await expect(related.first()).toBeVisible()
  const count = await related.count()
  await page.getByLabel("Add another issue").selectOption("I17")
  const labels = await related.allTextContents()
  expect(labels.length).toBeGreaterThan(count)
  expect(new Set(labels).size).toBe(labels.length)
})

test("a library search can add to the current plan", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I19")
  await page.getByRole("link", { name: "Issue library", exact: true }).first().click()
  await page.getByLabel("Search issues").fill("deposit refund")
  await page.locator(".group summary").first().click()
  await page.getByRole("link", { name: /Add another issue/ }).click()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I19")
  await expect(page.locator(".topic-plan")).toHaveCount(2)
})

test("keyboard users land on the added issue after a suggestion disappears", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I19")
  await page.locator(".related button").first().press("Enter")
  await expect(page.locator(".topic-plan").last()).toBeFocused()
})

test("removing the last secondary topic leaves focus on the remaining issue", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I19")
  await page.getByLabel("Add another issue").selectOption("I17")
  await page
    .getByRole("button", { name: /^Remove/ })
    .last()
    .press("Enter")
  await expect(page.getByLabel("Rental issue")).toBeFocused()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I19")
})

test("a long plan lets tenants return to the first concern without scrolling", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I19")
  await page.getByLabel("Add another issue").selectOption("I17")
  await page.getByRole("group", { name: "My questions" }).getByRole("button").first().click()
  await expect(page.locator("#plan-I19")).toBeFocused()
})

test("reopening a selected secondary issue does not remove the primary issue", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I19")
  await page.getByLabel("Add another issue").selectOption("I17")
  await page.getByRole("link", { name: "Issue library", exact: true }).first().click()
  await page.getByLabel("Search issues").fill("deposit refund")
  await page.locator(".group summary").first().click()
  await page.getByRole("link", { name: /Explore this issue/ }).click()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I19")
  await expect(page.locator("#plan-I17")).toBeVisible()
})
