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

test("J02 Keep optional screening answers out of requests and browser storage", async ({
  page,
}) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({ json: [{ ...item, eligibility: "TEST CRITERION" }] }),
  )
  await page.goto("/#resources", { waitUntil: "networkidle" })
  const outgoing: string[] = []
  page.on("request", (r) => outgoing.push(r.url()))
  await page.getByText(/Compare the criteria/).click()
  await page.getByLabel(/Do these terms/).selectOption("unsure")
  await expect(page.getByText(/eligibility is unclear/)).toBeVisible()
  await expect(page.getByText("Contact the program online")).toHaveAttribute("href", item.intake)
  expect(outgoing).toEqual([])
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
    "unsure",
  )
})
