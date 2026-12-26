import { item } from "./fixture"
import AxeBuilder from "@axe-core/playwright"
import { expect, test } from "@playwright/test"

for (const route of ["home", "navigator", "issues", "resources", "guide", "sources"]) {
  test(
    route + " has no horizontal scroll or detected A/AA violations at 320px",
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 820 })
      await page.goto("/#" + route, { waitUntil: "networkidle" })
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible()
      const issues = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze()
      expect(issues.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([])
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
      await page.setViewportSize({ width: 390, height: 844 })
      await page.addStyleTag({ content: ":root {font-size: 225% !important}" })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
    },
  )
}
test("J17 keyboard opens and dismisses location and urgent help", async ({ page }) => {
  await page.goto("/", { waitUntil: "networkidle" })
  await page.keyboard.press("Tab")
  await expect(page.getByText("Skip to content")).toBeFocused()
  await page.keyboard.press("Enter")
  await page.keyboard.press("Tab")
  const location = page.getByRole("button", { name: /Rental location/ })
  await expect(location).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("dialog")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(location).toBeFocused()
  await page.getByRole("button", { name: "Urgent help" }).focus()
  await page.keyboard.press("Enter")
  await expect(page.getByRole("link", { name: "call 211" })).toHaveAttribute("href", "tel:211")
  await page.keyboard.press("Escape")
  await expect(page.getByRole("button", { name: "Urgent help" })).toBeFocused()
})

test("populated referral, screening, and report forms reflow", async ({ page }) => {
  await page.route("**/api/resources", (r) =>
    r.fulfill({
      json: [
        { ...item, eligibility: "TEST", access: ["TEST ACCESS"], languages: ["TEST LANGUAGE"] },
      ],
    }),
  )
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto("/#resources")
  await page.getByText(/Compare the criteria/).click()
  await page.getByText("Report a problem").click()
  const scan = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
    .analyze()
  expect(scan.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.setViewportSize({ width: 390, height: 800 })
  await page.addStyleTag({ content: ":root{font-size:225%!important}" })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390)
})

for (const [lang, title, lookup] of [
  ["es", "No tengo calefacción", "Código postal"],
  ["fr", "Je n’ai plus de chauffage", "Code postal"],
  ["zh-Hans", "家里没有暖气", "邮政编码"],
]) {
  test(lang + " supports the complete ZIP-to-plan path at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 780 })
    await page.goto("/")
    await page.locator(".language select").selectOption(lang)
    await page.locator(".choice button").click()
    await page.getByLabel(lookup, { exact: true }).fill("07102")
    const result = page.getByRole("button", { name: /Newark city, Essex County/ })
    await expect(result).toBeVisible()
    expect(await page.locator("dialog").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    )
    await result.click()
    await page.locator("#rental-issue").selectOption("I19")
    await page.locator(".actions a").click()
    await expect(page.locator(".topic-plan h2")).toHaveText(title)
    await expect(page.locator(".context")).toContainText("Newark")
    await expect(page.locator(".topic-plan")).not.toContainText("We haven’t verified")
    const issues = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
      .analyze()
    expect(issues.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
}

for (const language of ["en", "es", "fr", "zh-Hans"]) {
  test("R33 enlarged selections remain readable in " + language, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 760 })
    await page.goto("/")
    await page.locator(".language select").selectOption(language)
    await page.addStyleTag({
      content:
        ":root{font-size:200%!important} *{line-height:1.5!important;letter-spacing:.12em!important;word-spacing:.16em!important}",
    })
    const topic = page.locator("#rental-issue")
    await topic.selectOption("I17")
    const label = page.locator(".issue-value")
    await expect(label).toHaveText(await topic.locator("option:checked").innerText())
    await topic.focus()
    await expect(topic).toBeFocused()
    expect(
      await label.evaluate(
        (el) => el.scrollHeight <= el.clientHeight && el.scrollWidth <= el.clientWidth,
      ),
    ).toBe(true)
    await page.locator(".choice button").click()
    const lists = page.locator("dialog select")
    await lists.first().selectOption("36")
    await expect(lists).toHaveCount(3)
    await lists.nth(1).selectOption("3651000")
    await lists.last().selectOption("36061")
    const preview = page.locator(".area-preview")
    await expect(preview).toContainText("New York County")
    await lists.first().selectOption("34")
    await expect(preview).toHaveText(/New Jersey$/)
    await expect(preview).not.toContainText("New York")
    expect(await page.locator("dialog").evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    )
    await page.keyboard.press("Escape")
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  })
}
