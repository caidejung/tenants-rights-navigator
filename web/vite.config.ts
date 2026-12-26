import { execFileSync } from "node:child_process"
import { fileURLToPath } from "node:url"
import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
export default defineConfig({
  plugins: [react()],
  define: {
    __ISSUE_INDEX__: execFileSync(
      "python3",
      [fileURLToPath(new URL("../navigator/catalog_source.py", import.meta.url))],
      { encoding: "utf8" },
    ),
  },
  server: {
    host: "127.0.0.1",
    strictPort: true,
    proxy: { "/api": "http://127.0.0.1:8000" },
    headers: { "Referrer-Policy": "no-referrer", "Cache-Control": "no-store" },
  },
})
