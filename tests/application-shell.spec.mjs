import { test, expect } from '@playwright/test';
import {
  ROUTES, TEST_SO, CERTIFICATE_SO, login, openRoute, dashboardFrame, chooseOption, searchList,
  openAppMenu,
} from '../support/ui-helpers.mjs';

test.describe('Application Shell (read-only)', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!process.env.UAT_EMAIL || !process.env.UAT_PASSWORD, 'Set UAT_EMAIL and UAT_PASSWORD to run the authenticated suite.');
    await login(page);
  });

  test('Delivery performance chart exposes the expected categories', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    const frame = await dashboardFrame(page);
    for (const label of ['Completed (On Time)', 'Completed (Ahead)', 'Completed (Late)', 'Open (On Track)', 'Open (Overdue)']) {
      await expect(frame.getByText(label, { exact: false }).first()).toBeVisible();
    }
  });

  test('Theme menu offers Light, Dark, and Automatic', async ({ page }) => {
    await openAppMenu(page);
    await page.getByText('Display', { exact: true }).hover();
    await expect(page.getByText(/Toggle Theme/i)).toBeVisible();
    await page.getByText(/Toggle Theme/i).click();
    for (const theme of ['Light', 'Dark', 'Automatic']) {
      await expect(page.getByText(theme, { exact: true })).toBeVisible();
    }
    await page.keyboard.press('Escape');
  });

  test('Display menu exposes the full-width option', async ({ page }) => {
    await openRoute(page, ROUTES.uploads);
    await openAppMenu(page);
    await page.getByText('Display', { exact: true }).hover();
    await expect(page.getByText(/Toggle Full Width/i)).toBeVisible();
  });

  test('Display menu exposes the sidebar option', async ({ page }) => {
    await openAppMenu(page);
    await page.getByText('Display', { exact: true }).hover();
    await expect(page.getByText(/Toggle Sidebar/i)).toBeVisible();
  });

  test('Reload option refreshes the current page', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    await openAppMenu(page);
    await page.getByText('Reload', { exact: true }).click();
    await expect(page).toHaveURL(new RegExp(ROUTES.dashboard.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    await expect(page.getByRole('link', { name: /users module/i })).toBeVisible();
  });
});

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

