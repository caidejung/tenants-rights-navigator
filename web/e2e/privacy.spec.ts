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

test("clearing during a pending print check cancels printing", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I31")
  await expect(page.getByText(/haven’t verified/)).toBeVisible()
  await page.evaluate(() => {
    window.print = () => (document.title = "Unexpected print")
  })
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route("**/api/guidance", async (route) => {
    await gate
    await route.fulfill({ json: [] })
  })
  const failed = page.waitForEvent("requestfailed", (r) => r.url().endsWith("/api/guidance"))
  await page.getByText("Print this summary").click()
  await page.getByText("Clear my choices").click()
  release()
  await failed
  await expect(page).toHaveTitle(/Home/)
})

test("changing a topic cancels the previous print check", async ({ page }) => {
  await page.addInitScript(() => {
    window.print = () => {
      document.title = "UNEXPECTED PRINT"
    }
  })
  await page.goto("/#navigator")
  const issue = page.getByLabel("Rental issue")
  await issue.selectOption("I17")
  const print = page.getByText("Print this summary")
  await expect(print).toBeEnabled()
  let release!: () => void
  const hold = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route("**/api/guidance", async (route) => {
    await hold
    await route.fulfill({ json: [] })
  })
  const cancelled = page.waitForEvent("requestfailed", (r) => r.url().endsWith("/api/guidance"))
  await print.click()
  await expect(page.getByText("Checking for changes…")).toBeVisible()
  await issue.selectOption("I19")
  release()
  await cancelled
  await expect(print).toBeEnabled()
  await expect(page).not.toHaveTitle("UNEXPECTED PRINT")
})

test("filtering referrals cancels printing the original result set", async ({ page }) => {
  const { item } = await import("./fixture")
  await page.route("**/api/resources", (route) =>
    route.fulfill({ json: [item, { ...item, key: "visit", visit: "TEST LOCATION" }] }),
  )
  await page.goto("/#resources")
  await expect(page.getByRole("article")).toHaveCount(2)
  let release!: () => void
  const hold = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route("**/api/resources", async (route) => {
    await hold
    await route.abort()
  })
  const failed = page.waitForEvent("requestfailed", (r) => r.url().endsWith("/api/resources"))
  await page.getByText("Print this summary").click()
  await expect(page.getByText("Checking for changes…")).toBeVisible()
  await page.getByLabel("Contact method").selectOption("visit")
  await failed
  release()
  await expect(page.getByRole("article")).toHaveCount(1)
  await expect(page.getByText("Print this summary")).toBeEnabled()
})

test("offline preparation download omits location and checkmarks", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I01")
  await page.getByLabel("Previous rent statement").check()
  await page.getByRole("button", { name: /Rental location/ }).click()
  await page.getByLabel("State or district").selectOption("34")
  await page.getByText("Apply location").click()
  await page.context().setOffline(true)
  const pending = page.waitForEvent("download")
  await page.getByText("Download my questions and document list").click()
  const file = await pending
  const fs = await import("node:fs")
  const text = fs.readFileSync(await file.path(), "utf8")
  expect(text).toContain("□ Previous rent statement")
  expect(text).not.toContain("New Jersey")
})

test("R35 reconnect restores failed reads without sharing a search or fetching optional indexes", async ({
  page,
}) => {
  let connected = false
  const traffic: string[] = []
  await page.route("**/api/**", (route) => {
    const request = route.request()
    traffic.push(request.method() + " " + request.url())
    if (!connected && /\/(issues|resources)$/.test(request.url())) return route.abort()
    return route.continue()
  })
  await page.goto("/#resources")
  await expect(page.getByText(/couldn’t load the directory/)).toBeVisible()
  await expect(page.getByRole("button", { name: "Retry issue list" })).toBeVisible()
  const search = page.getByRole("searchbox")
  await search.fill("private-reconnect-phrase")
  connected = true
  await page.evaluate(() => window.dispatchEvent(new Event("online")))
  await expect(page.getByText(/no verified listings in this directory/)).toBeVisible()
  await expect(page.getByRole("button", { name: "Retry issue list" })).toHaveCount(0)
  await expect(search).toHaveValue("private-reconnect-phrase")
  expect(traffic.join(" ")).not.toMatch(/private-reconnect-phrase|postal|municipalities|POST/)
})

test("R29 reconnect hides a referral and cancels a pending print before the response", async ({
  page,
}) => {
  const { item } = await import("./fixture")
  await page.route("**/api/resources", (route) => route.fulfill({ json: [item] }))
  await page.addInitScript(() => {
    window.print = () => {
      document.title = "UNEXPECTED PRINT"
    }
  })
  await page.goto("/#resources", { waitUntil: "networkidle" })
  await expect(page.getByRole("article")).toHaveCount(1)
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  let count = 0
  await page.route("**/api/resources", async (route) => {
    const check = ++count === 1
    await gate
    await route.fulfill({ json: check ? [item] : [] })
  })
  try {
    await page.getByText("Print this summary").click()
    await expect.poll(() => count).toBe(1)
    await page.evaluate(() => window.dispatchEvent(new Event("online")))
    await expect.poll(() => count).toBe(2)
    await expect(page.getByRole("article")).toHaveCount(0)
    await expect(page.getByText("Print this summary")).toHaveCount(0)
    release()
    await expect(page.getByText(/no verified listings in this directory/)).toBeVisible()
    await expect(page.getByText("Print this summary")).toHaveCount(0)
    await expect(page).not.toHaveTitle("UNEXPECTED PRINT")
  } finally {
    release()
  }
})

test("R36 refreshed guidance invalidates a pending print without disabling the next attempt", async ({
  page,
}) => {
  await page.addInitScript(() => {
    window.print = () => {
      document.title = "PRINTED"
    }
  })
  await page.goto("/#navigator", { waitUntil: "networkidle" })
  await page.getByLabel("Rental issue").selectOption("I17")
  const print = page.getByText("Print this summary")
  await expect(print).toBeEnabled()
  let release!: () => void
  const gate = new Promise<void>((resolve) => {
    release = resolve
  })
  let count = 0
  await page.route("**/api/guidance", async (route) => {
    if (++count === 1) await gate
    await route.fulfill({ json: [] })
  })
  try {
    await print.click()
    await expect.poll(() => count).toBe(1)
    await page.evaluate(() => window.dispatchEvent(new Event("online")))
    await expect(page.getByText(/Printing stopped while the page refreshed/)).toBeVisible()
    await expect(print).toBeEnabled()
    release()
    await expect(page).not.toHaveTitle("PRINTED")
    await print.click()
    await expect(page).toHaveTitle("PRINTED")
  } finally {
    release()
  }
})
