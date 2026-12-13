import { defineConfig, devices } from "@playwright/test";

/*
 * End-to-end tests run against the production build (npm run build), served the way
 * GitHub Pages serves it: under /Alpha-Autos/, with gzip and a 404 page.
 * Locally only Chromium is usually installed; CI installs Firefox and WebKit too.
 *   npm run test:e2e                        all projects
 *   npm run test:e2e -- --project=chromium  one project
 */
const PORT = Number(process.env.E2E_PORT || 4173);
const BASE = process.env.E2E_BASE || "/Alpha-Autos/";

export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: { baseURL: `http://localhost:${PORT}${BASE}`, trace: "off", screenshot: "only-on-failure" },
  webServer: {
    command: `node scripts/serve-dist.mjs --port ${PORT} --base ${BASE}`,
    url: `http://localhost:${PORT}${BASE}`,
    reuseExistingServer: !process.env.CI,
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "mobile-chrome", use: { ...devices["Pixel 7"] } },
    { name: "firefox", use: { ...devices["Desktop Firefox"], viewport: { width: 1280, height: 800 } } },
    { name: "webkit", use: { ...devices["Desktop Safari"], viewport: { width: 1280, height: 800 } } },
    { name: "mobile-safari", use: { ...devices["iPhone 15"] } },
  ],
});
