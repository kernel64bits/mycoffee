import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: "list",
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL ?? "http://127.0.0.1:3001", trace: "retain-on-failure" },
  // The app is used on an iPhone: run in WebKit at phone size.
  projects: [{ name: "iphone", use: { ...devices["iPhone 13"], viewport: { width: 375, height: 667 } } }],
  webServer: process.env.PLAYWRIGHT_BASE_URL ? undefined : {
    command: "npm run build && npm start -- --port 3001",
    url: "http://127.0.0.1:3001/login", reuseExistingServer: false, timeout: 180_000,
  },
});
