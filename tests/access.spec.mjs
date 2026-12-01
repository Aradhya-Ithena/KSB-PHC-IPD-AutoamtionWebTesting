import { test, expect } from '@playwright/test';
import {
  ROUTES, TEST_SO, CERTIFICATE_SO, login, openRoute, dashboardFrame, chooseOption, searchList,
  openAppMenu,
} from '../support/ui-helpers.mjs';

test.describe('Access (read-only)', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!process.env.UAT_EMAIL || !process.env.UAT_PASSWORD, 'Set UAT_EMAIL and UAT_PASSWORD to run the authenticated suite.');
    await login(page);
  });

  test('User profile shows the signed-in user details', async ({ page }) => {
    await expect(page.getByText('JD', { exact: true })).toBeVisible();
    await expect(page.getByText('John Doe', { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/john\.doe@ksb\.com/i).first()).toBeVisible();
  });

  test('Roles list search is read-only', async ({ page }) => {
    await openRoute(page, ROUTES.roles);
    await expect(page.getByText(/\d+ role/i).first()).toBeVisible();
    await searchList(page, 'PHC Admin');
    await expect(page.locator('#user-role-filter')).toHaveValue('PHC Admin');
  });

  test('Users search and profile details are read-only', async ({ page }) => {
    await openRoute(page, ROUTES.users);
    await expect(page.getByText(/\d+ users?/i).first()).toBeVisible();
    await searchList(page, 'John');
    await expect(page.getByText('John Doe', { exact: true }).first()).toBeVisible();
    await expect(page.getByText(/john\.doe@ksb\.com/i).first()).toBeVisible();
    // Intentionally does not click Add User, Edit, or Deactivate.
  });

  test('Inactive user filter returns no active users', async ({ page }) => {
    await openRoute(page, ROUTES.users);
    await page.locator('#user-status-filter').click();
    await page.locator('#user-status-filter').selectOption('0');
    await expect(page.getByText(/0 of \d+ users?/i)).toBeVisible();
  });

  test('Role filter shows only users assigned that role', async ({ page }) => {
    await openRoute(page, ROUTES.users);
    await page.locator('#user-role-filter').selectOption({ label: 'PHC Admin' });
    await expect(page.getByRole('button', { name: 'John Doe', exact: true })).toBeVisible();
    await expect(page.locator('#user-role-filter')).toHaveValue('PHC Admin');
  });

  test('Logout returns to the login screen', async ({ page }) => {
    await openAppMenu(page);
    await page.getByText('Logout', { exact: true }).click();
    await expect(page).toHaveURL(/\/login/);
    await expect(page.getByLabel(/email/i)).toBeVisible();
  });
});

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

