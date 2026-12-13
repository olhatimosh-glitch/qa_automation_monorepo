import {
  test as base,
  type Page,
} from '@playwright/test';
import { join } from 'node:path';
import { AddRecipePage } from './pageObjects/AddRecipePage';

type Fixtures = {
  authenticatedPage: Page;
  addRecipePage: AddRecipePage;
};

export const test = base.extend<Fixtures>({
  authenticatedPage: async (
    { browser, baseURL },
    use,
  ) => {
    const context = await browser.newContext({
      baseURL,
      storageState: join(
        __dirname,
        'playwright/.auth/user.json',
      ),
    });

    const page = await context.newPage();
    await page.goto('/');

    await use(page);

    await context.close();
  },

  addRecipePage: async (
    { authenticatedPage },
    use,
  ) => {
    const addRecipePage = new AddRecipePage(
      authenticatedPage,
    );

    await addRecipePage.open();
    await use(addRecipePage);
  },
});