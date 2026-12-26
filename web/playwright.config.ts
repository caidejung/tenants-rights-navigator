import { defineConfig } from "@playwright/test"
const port = Number(process.env.TRN_PREVIEW_PORT ?? 5173)
if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid preview port")
export default defineConfig({
  testDir: "e2e",
  timeout: 15000,
  expect: { timeout: 4000 },
  use: { baseURL: `http://127.0.0.1:${port}`, viewport: { width: 1366, height: 950 } },
  workers: 1,
})
