import { defineConfig, devices } from '@playwright/test'

// The browser suite. Run it with `npm run test:e2e` (scripts/e2e.sh): the script
// builds once, starts the one server, and runs the perf group before the rest.

// The port, so two sessions on one machine can run the suite at once.
const PORT = Number(process.env.E2E_PORT ?? 4173)
if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
  throw new Error(`E2E_PORT must be a port number, got '${process.env.E2E_PORT}'`)
}
const URL = `http://localhost:${PORT}`

// Browsers at once: as many as HEAVY_BROWSER says, the slots `heavy` granted
// this run, and one when it is unset. Each worker opens one browser, so the
// suite never opens more browsers than the machine's cap lets it hold.
const WORKERS = Number(process.env.HEAVY_BROWSER ?? 1)
if (!Number.isInteger(WORKERS) || WORKERS < 1) {
  throw new Error(`HEAVY_BROWSER must be a whole number of 1 or more, got '${process.env.HEAVY_BROWSER}'`)
}

const PERF = /\/perf-budget\.spec\.ts$/

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  workers: WORKERS,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list']],
  webServer: {
    // scripts/e2e.sh starts this server itself and Playwright reuses it. The
    // command is for a bare `npx playwright test`; `npm run preview` builds
    // once, then serves.
    command: `npm run preview -- --port ${PORT}`,
    url: URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  use: {
    baseURL: URL,
    trace: 'retain-on-failure',
  },
  projects: [
    {
      // The perf tests count draw calls and frames on the paint's WebGL canvas,
      // and concurrent WebGL pages on one software GPU starve those counts. So
      // the group runs on one worker, and scripts/e2e.sh runs it in a
      // Playwright run of its own, before the rest, with nothing beside it.
      // Its capped-DPR test alone sets a device scale factor of 2, where the
      // 1.5 cap applies (perf-budget.spec.ts); the others keep Desktop Chrome's 1.
      name: 'perf',
      testMatch: PERF,
      workers: 1,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // `@phone` tests run on the phone project only (smoke.spec.ts).
      name: 'desktop-chromium',
      testIgnore: PERF,
      grepInvert: /@phone/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      // The phone runs the smoke and navigation specs only: the routes and the
      // way between them are what a narrow screen and touch can break. The
      // specs that care about width (project-page, structure) set their own
      // viewports on the desktop project.
      name: 'mobile-chromium',
      testMatch: /\/(smoke|navigation)\.spec\.ts$/,
      use: { ...devices['Pixel 5'] },
    },
  ],
})
