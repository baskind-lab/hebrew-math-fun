// The long browser tests, once a week (.github/workflows/weekly.yml): the tests of every push again in the browsers of iPhones and
// of Firefox, every link on screens of all sizes, a walk many times longer, every question on every level, and a child who presses everything.
import { defineConfig, devices } from '@playwright/test';
import daily from './playwright.config.mjs';

process.env.WEEKLY = '1'; // links and leaks are longer with it

const LINKS = /links\.test/;
/** What only Chromium has or is measured by: the looks, memory, time, 3D without a graphics chip, and a network that is cut. */
const CHROME_ONLY = /(looks|leaks|speed|toys|update|voices)\.test/;
const size = (name, viewport) => ({ name, testMatch: LINKS, use: { viewport } });

export default defineConfig({
  ...daily,
  testDir: 'tests',
  retries: 1,
  timeout: 120_000,
  projects: [
    { name: 'long', testMatch: /(weekly\/.*|leaks)\.test\.mjs/ },
    size('smallest', { width: 320, height: 568 }),
    size('tablet', devices['Galaxy Tab S4'].viewport),
    size('computer', { width: 1366, height: 768 }),
    size('television', { width: 1920, height: 1080 }),
    {
      name: 'iphone',
      testDir: 'tests/browser',
      testIgnore: CHROME_ONLY,
      use: { ...devices['iPhone 15'], launchOptions: {} },
    },
    {
      name: 'firefox',
      testDir: 'tests/browser',
      testIgnore: CHROME_ONLY,
      use: { ...devices['Desktop Firefox'], isMobile: undefined, hasTouch: true, launchOptions: {} },
    },
  ],
});
