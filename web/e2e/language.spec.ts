import { test, expect } from "@playwright/test"

test("language changes preserve choices and mobile navigation restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto("/")
  await page.getByLabel("Rental issue").selectOption("I19")
  await page.getByLabel("Site language", { exact: true }).selectOption("es")
  await expect(page.locator("html")).toHaveAttribute("lang", "es")
  const menu = page.getByRole("button", { name: "Menú" })
  await menu.click()
  await page.keyboard.press("Escape")
  await expect(menu).toBeFocused()
  await menu.click()
  await page.getByText("Orientación", { exact: true }).click()
  await expect(page.locator("#rental-issue")).toHaveValue("I19")
  await expect(menu).toHaveAttribute("aria-expanded", "false")
  await expect(page.locator("main")).toBeFocused()
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
})
test("reading preferences carry across pages and clear on request", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto("/")
  await page.getByText("Reading options").click()
  for (const name of ["Larger text", "Higher contrast", "More line spacing"])
    await page.getByLabel(name).check()
  await page.getByText("Done").click()
  await expect(page.locator("html")).toHaveClass(/large/)
  await page.getByText("Explore options").click()
  await expect(page.locator("html")).toHaveClass(/contrast/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await page.getByText("Clear my choices").click()
  await expect(page.locator("html")).not.toHaveClass(/large/)
})
test("search terms and categories survive a language change", async ({ page }) => {
  await page.goto("/#issues")
  await page.locator(".language select").selectOption("es")
  await page.getByText("sin calefacción", { exact: true }).click()
  await page.getByLabel("Categoría").selectOption({ label: "Condiciones de la vivienda" })
  await expect(page.getByText("No tengo calefacción")).toBeVisible()
  await page.locator(".language select").selectOption("zh-Hans")
  await page.getByText("家里没有暖气").click()
  await page.getByText("查看此问题").click()
  await expect(page.locator("#rental-issue")).toHaveValue("I19")
})
test("urgent help works in French even if public feeds fail", async ({ page }) => {
  await page.route("**/api/**", (route) => route.abort())
  await page.goto("/")
  await page.locator(".language select").selectOption("fr")
  await page.getByText("Aide urgente", { exact: true }).click()
  await expect(page.getByText("Appeler le 211")).toHaveAttribute("href", "tel:211")
  await expect(page.getByText(/Trouver une aide juridique/)).toBeVisible()
})

test("interface language does not change a chosen service language", async ({ page }) => {
  const { item } = await import("./fixture")
  await page.route("**/api/resources", (route) =>
    route.fulfill({
      json: [
        { ...item, languages: ["Spanish"] },
        { ...item, key: "other", languages: ["English"] },
      ],
    }),
  )
  await page.goto("/#resources")
  await page.getByRole("combobox", { name: "Language", exact: true }).selectOption("Spanish")
  await page.locator(".language select").selectOption("fr")
  await expect(page.getByRole("combobox", { name: "Langue", exact: true })).toHaveValue("Spanish")
  await expect(page.getByRole("article")).toHaveCount(1)
})
test("the printable guide follows the site language", async ({ page }) => {
  await page.goto("/#guide")
  await page.emulateMedia({ media: "print" })
  for (const lang of ["en", "es", "fr", "zh-Hans"]) {
    await page.locator(".language select").selectOption(lang, { force: true })
    await expect(page.locator(".guide")).toHaveAttribute("lang", lang)
    await expect(page.locator(".guide li:visible")).toHaveCount(7)
    await expect(page.locator(".guide-languages")).toBeHidden()
  }
})
test("plan shortcuts move focus without changing the route or selections", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I19")
  for (const [target, name] of [
    ["contacts", "Contacts"],
    ["citations", "Citations"],
    ["questions", "My questions"],
  ]) {
    await page.getByRole("button", { name, exact: true }).click()
    await expect(page.locator("#" + target)).toBeFocused()
    await expect(page).toHaveURL(/#navigator$/)
  }
  await page.getByText("Back to top").click()
  await expect(page.locator("main")).toBeFocused()
  await expect(page.getByLabel("Rental issue")).toHaveValue("I19")
})

test("checklist survives navigation and translation without persistence", async ({ page }) => {
  await page.goto("/#navigator")
  await page.getByLabel("Rental issue").selectOption("I17")
  await page.getByRole("button", { name: "Checklist" }).click()
  const first = page.locator("#checklist input").first()
  await first.check()
  await page.getByText("Check the resource directory").click()
  await page.getByRole("link", { name: "Navigator", exact: true }).click()
  await page.locator(".language select").selectOption("es")
  await expect(first).toBeChecked()
  await page.getByText("¿Qué puedo decir cuando llame?").click()
  await expect(page.getByText(/a Spanish interpreter/)).toBeVisible()
  await page.emulateMedia({ media: "print" })
  await expect(first).toBeVisible()
  await page.emulateMedia({ media: "screen" })
  await page.getByText("Borrar mis selecciones", { exact: true }).click()
  await page.locator("#rental-issue").selectOption("I17")
  await page.locator(".actions a").click()
  await expect(first).not.toBeChecked()
  expect(
    await page.evaluate(() => Object.keys(localStorage).concat(Object.keys(sessionStorage))),
  ).toEqual([])
})
test("former tenants see deposit return questions in their selected language", async ({ page }) => {
  await page.goto("/#navigator")
  await page.locator("#rental-issue").selectOption("I17")
  for (const [language, phrase] of [
    ["es", "devolviste las llaves"],
    ["fr", "remise des clés"],
    ["zh-Hans", "交还钥匙"],
  ]) {
    await page.locator(".language select").selectOption(language)
    await expect(page.locator(".topic-plan")).toContainText(phrase)
  }
})

for (const language of ["es", "fr", "zh-Hans"]) {
  test(
    language + " shows the matching preparation and questions for every issue",
    async ({ page }) => {
      test.setTimeout(90000)
      const { readFileSync } = await import("node:fs")
      await page.goto("/#navigator")
      const select = page.locator("#rental-issue")
      await page.locator(".language select").selectOption(language)
      await expect(select).toBeVisible()
      const codes = await select
        .locator("optgroup option")
        .evaluateAll((options) => options.map((o) => o.getAttribute("value")))
      expect(codes.length).toBeGreaterThanOrEqual(56)
      const plan = page.locator(".topic-plan")
      for (const code of codes) {
        if (!code || !/^I[0-9]+$/.test(code)) throw new Error("Invalid issue identifier")
        const expected = JSON.parse(readFileSync("src/plans/" + code + ".json", "utf8")).localized[
          language
        ]
        await select.selectOption(code)
        await expect(plan).toContainText(expected.prepare)
        await expect(plan.locator("ul li")).toHaveText(expected.questions)
      }
    },
  )
}

test("document checkmarks follow language and clear with the session", async ({ page }) => {
  await page.goto("/#navigator")
  const select = page.locator("#rental-issue")
  await select.selectOption("I01")
  await page.getByLabel("Previous rent statement").check()
  await page.locator(".language select").selectOption("es")
  await expect(page.getByLabel("Recibo anterior")).toBeChecked()
  await page.getByText("Borrar mis selecciones", { exact: true }).click()
  await select.selectOption("I01")
  await page.locator(".actions a").click()
  await expect(page.getByLabel("Recibo anterior")).not.toBeChecked()
})

test("misspelled searches offer a keyboard correction without selecting a plan", async ({
  page,
}) => {
  await page.goto("/#issues")
  const input = page.getByLabel("Search issues")
  await input.fill("deopsit")
  await page
    .getByRole("group", { name: "Suggested issues" })
    .getByRole("button")
    .first()
    .press("Enter")
  await expect(input).toBeFocused()
  await expect(page.locator(".group summary").first()).toBeVisible()
})

test("only expanded translations and worksheets accompany the main print guide", async ({
  page,
}) => {
  await page.goto("/#guide")
  await page.getByText("العربية", { exact: true }).click()
  await page.getByText("Rent payment record", { exact: true }).click()
  await page.emulateMedia({ media: "print" })
  await expect(page.locator(".orientation details:visible")).toHaveCount(1)
  await expect(page.locator(".orientation details:visible")).toHaveAttribute("dir", "rtl")
  await expect(page.locator(".sheets details:visible")).toHaveCount(1)
  await expect(page.getByText("Month covered")).toBeVisible()
})

test("the glossary and privacy explanation follow the guide language", async ({ page }) => {
  await page.goto("/#guide")
  await page.locator(".language select").selectOption("fr")
  await expect(page.locator(".guide dt")).toHaveCount(4)
  await expect(page.getByText("Confidentialité sur cet appareil")).toBeVisible()
  await page.locator(".language select").selectOption("zh-Hans")
  await expect(page.getByText("本设备上的隐私")).toBeVisible()
})
