import 'dotenv/config';
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

  globalSetup: require.resolve('./global-setup'),

  fullyParallel: true,

  forbidOnly: !!process.env.CI,

  retries: process.env.CI ? 2 : 0,

  workers: process.env.CI ? 2 : undefined,

  reporter: 'html',

  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },

  projects: [
    {
      name: 'setup',
      testMatch: /auth\.setup\.ts/,
    },
    {
      name: 'chromium',
      testIgnore: /locale\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
      },
      dependencies: ['setup'],
    },
    {
      name: 'chromium-ua',
      testMatch: /locale\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        locale: 'uk-UA',
      },
    },
    {
      name: 'chromium-en',
      testMatch: /locale\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        locale: 'en-US',
      },
    },
    {
      name: 'chromium-pl',
      testMatch: /locale\.spec\.ts/,
      use: {
        ...devices['Desktop Chrome'],
        locale: 'pl-PL',
      },
    },
  ],
});