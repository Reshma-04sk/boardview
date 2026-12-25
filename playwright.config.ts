import { defineConfig, devices } from '@playwright/test'

/** Set E2E_BASE_URL to test a deployed site instead of a local build. */
const deployed = process.env.E2E_BASE_URL

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  // Each test runs a GPU WebGL scene; more than two at once starves the preloader on laptops.
  workers: 2,
  reporter: 'list',
  use: {
    baseURL: deployed ?? 'http://localhost:4173',
    trace: 'on-first-retry',
  },
  // Installed Chrome (not the bundled headless shell): it gets real GPU WebGL.
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], channel: 'chrome' } },
    { name: 'phone', use: { ...devices['Pixel 7'], channel: 'chrome' } },
  ],
  webServer: deployed
    ? undefined
    : {
        command: 'npm run build && npm run start -- -p 4173',
        url: 'http://localhost:4173',
        reuseExistingServer: true,
        timeout: 240_000,
      },
})
