import { test, expect } from '@playwright/test';
import { PortalLoginPage } from '../src/pageObjects/unique/portalLoginPage';

test('login enters configured credentials and retries the sign-in step', async ({ page }) => {
  await page.setContent(`
    <input id="ctl00_MCPH_MainLogin_UserNameTextBox">
    <input id="ctl00_MCPH_MainLogin_PasswordTextBox">
    <button id="ctl00_MCPH_MainLogin_LoginButton"
      onclick="this.dataset.clickCount = String(Number(this.dataset.clickCount || '0') + 1)">
      Sign in
    </button>
  `);

  const loginPage = new PortalLoginPage(page, {
    pageUrl: 'https://example.com',
    userPassword: 'example-password'
  });

  await expect(loginPage.login('employee')).resolves.toBe(page);
  await expect(page.locator('#ctl00_MCPH_MainLogin_UserNameTextBox')).toHaveValue('employee');
  await expect(page.locator('#ctl00_MCPH_MainLogin_PasswordTextBox')).toHaveValue('example-password');
  await expect(page.locator('#ctl00_MCPH_MainLogin_LoginButton')).toHaveAttribute('data-click-count', '2');
});
