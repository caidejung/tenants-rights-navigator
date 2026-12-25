import { test, expect } from "@playwright/test"
test("J16 clearing removes choices across history and reload", async ({ page }) => {
  const sentinel = "private-test-phrase"
  const requests: string[] = []
  page.on("request", (req) => requests.push(req.url() + " " + (req.postData() ?? "")))
  await page.goto("/")
  await page.getByLabel("Rental issue").selectOption("I31")
  await page.getByRole("link", { name: "Issue library" }).click()
  await page.getByRole("searchbox").fill(sentinel)
  await expect(page.getByRole("status")).toHaveText("0 issues found")
  const stored = await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))
  expect(stored + requests.join(" ")).not.toContain(sentinel)
  await page.getByText("Clear my choices").click()
  await expect(page.getByLabel("Rental issue")).toHaveValue("")
  await page.goBack()
  await page.reload()
  await expect(page.getByLabel("Rental issue")).toHaveValue("")
  await page.getByRole("link", { name: "Issue library" }).click()
  await expect(page.getByRole("searchbox")).toHaveValue("")
})
