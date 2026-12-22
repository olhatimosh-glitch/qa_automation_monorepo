import { test, expect } from '@playwright/test';

test(
  'браузер використовує локаль поточного проєкту',
  async ({ page }, testInfo) => {
    await page.goto('/');

    const actualLocale = await page.evaluate(
      () => navigator.language,
    );

    expect(actualLocale).toBe(
      testInfo.project.use.locale,
    );
  },
);