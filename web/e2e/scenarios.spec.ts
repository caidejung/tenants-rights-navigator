import { test, expect } from "@playwright/test"
import { item } from "./fixture"

test("J01 Recover a filtered phone referral after a connection failure", async ({ page }) => {
  let fail = false
  await page.route("**/api/resources", (r) =>
    fail ? r.abort() : r.fulfill({ json: [{ ...item, phone: "+10000000000" }] }),
  )
  await page.goto("/#resources")
  await page.getByRole("combobox", { name: "Service" }).selectOption("TEST SERVICE")
  await page.getByRole("searchbox").fill("TEST TITLE")
  fail = true
  await page.evaluate(() => window.dispatchEvent(new Event("pageshow")))
  await expect(page.getByRole("article")).toHaveCount(0)
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible()
  fail = false
  await page.getByRole("button", { name: "Try again" }).click()
  await expect(page.getByRole("link", { name: /Call/ })).toBeVisible()
  await expect(page.getByRole("combobox", { name: "Service" })).toHaveValue("TEST SERVICE")
})
