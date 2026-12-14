import { test as setup } from '@playwright/test';
import { join } from 'node:path';
import { LoginPage } from '../pageObjects/LoginPage';
import { DEFAULT_USER } from '../data/test-user';

const authFile = join(
  __dirname,
  '../playwright/.auth/user.json',
);

setup('авторизація', async ({ page }) => {
  const loginPage = new LoginPage(page);

  await loginPage.open();
  await loginPage.login(
    DEFAULT_USER.email,
    DEFAULT_USER.password,
  );
  await page.waitForURL('/');

  await page.context().storageState({
    path: authFile,
  });
});