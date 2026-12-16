import { defineConfig, devices } from "@playwright/test";

const localStorefront = "http://localhost:5173";
const storefront = process.env.E2E_BASE_URL ?? localStorefront;

export default defineConfig({
  testDir: "./tests/e2e",
  forbidOnly: Boolean(process.env.CI),
  workers: 1,
  reporter: "list",
  use: {
    baseURL: storefront,
    trace: "off",
    screenshot: "off",
    video: "off",
  },
  projects: [
    { name: "chromium", use: { ...devices["Desktop Chrome"] } },
  ],
  webServer: process.env.E2E_BASE_URL ? undefined : {
    command: "npm run start -- --hostname 127.0.0.1 --port 5173",
    url: localStorefront,
  },
});
