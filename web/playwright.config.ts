import { defineConfig } from "@playwright/test"
export default defineConfig({
  testDir: "e2e",
  timeout: 15000,
  expect: { timeout: 4000 },
  use: { baseURL: "http://127.0.0.1:5173", viewport: { width: 1366, height: 950 } },
  workers: 1,
})
