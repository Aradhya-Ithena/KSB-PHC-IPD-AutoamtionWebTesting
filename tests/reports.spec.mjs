import { test, expect } from '@playwright/test';
import {
  ROUTES, TEST_SO, CERTIFICATE_SO, login, openRoute, dashboardFrame, chooseOption, searchList,
  openAppMenu,
} from '../support/ui-helpers.mjs';

test.describe('Reports (read-only)', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!process.env.UAT_EMAIL || !process.env.UAT_PASSWORD, 'Set UAT_EMAIL and UAT_PASSWORD to run the authenticated suite.');
    await login(page);
  });

  test('Reports can be filtered and fetched by order and stage', async ({ page }) => {
    await openRoute(page, ROUTES.reports);
    await chooseOption(page, /sales order/i, TEST_SO);
    await chooseOption(page, /stage/i, 'Assembly');
    await chooseOption(page, /sub.?stage/i, 'Assembly');
    await page.getByRole('button', { name: /fetch/i }).click();
    await expect(page.getByText(/Completed Reports:\s*\d+/i)).toBeVisible();
    await expect(page.getByText(TEST_SO, { exact: false }).first()).toBeVisible();
  });

  test('Report print button invokes the browser print action', async ({ page }) => {
    await openRoute(page, ROUTES.reports);
    await chooseOption(page, /sales order/i, TEST_SO);
    await chooseOption(page, /stage/i, 'Assembly');
    await chooseOption(page, /sub.?stage/i, 'Assembly');
    await page.getByRole('button', { name: /fetch/i }).click();
    await expect(page.getByText(/Completed Reports:\s*\d+/i)).toBeVisible();
    await page.evaluate(() => {
      window.__printCallCount = 0;
      window.print = () => { window.__printCallCount += 1; };
    });
    await page.getByRole('button', { name: /print report/i }).click();
    await expect.poll(() => page.evaluate(() => window.__printCallCount)).toBe(1);
  });

  test('Certificate screen explains when the selected order has no Hydro Test checklist', async ({ page }) => {
    await openRoute(page, ROUTES.certificates);
    await chooseOption(page, /sales order/i, CERTIFICATE_SO);
    await chooseOption(page, /stage/i, 'Hydro Test');
    await chooseOption(page, /sub.?stage/i, 'Hydro Test');
    await page.getByRole('button', { name: /fetch/i }).click();
    await expect(page.getByText(/Hydro Test Checklist Not Available/i)).toBeVisible();
    await expect(page.getByText(/No checklist has been created for this stage yet/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /save as draft|print certificate|submit/i })).toHaveCount(0);
  });

  test('MRP date presets use the current and previous calendar months', async ({ page }) => {
    await openRoute(page, ROUTES.mrp);
    const dates = page.locator('input[type="date"]');
    await expect(dates).toHaveCount(2);
    const today = new Date();
    const currentStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const currentEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const previousStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const previousEnd = new Date(today.getFullYear(), today.getMonth(), 0);
    await page.getByRole('button', { name: /this month/i }).click();
    await expect(dates.nth(0)).toHaveValue(formatLocalDate(currentStart));
    await expect(dates.nth(1)).toHaveValue(formatLocalDate(currentEnd));
    await page.getByRole('button', { name: /last month|previous month/i }).click();
    await expect(dates.nth(0)).toHaveValue(formatLocalDate(previousStart));
    await expect(dates.nth(1)).toHaveValue(formatLocalDate(previousEnd));
    await page.getByRole('button', { name: /custom/i }).click();
    await expect(dates.nth(0)).toBeEnabled();
    await expect(dates.nth(1)).toBeEnabled();
  });

  test('MRP upload controls are available', async ({ page }) => {
    await openRoute(page, ROUTES.mrp);
    await expect(page.getByRole('button', { name: /upload part list/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /upload shortages? list/i })).toBeVisible();
    // No file is submitted by the default suite.
  });

  test('MRP lookup reports missing Sales Order Record permission', async ({ page }) => {
    await openRoute(page, ROUTES.mrp);
    await page.getByRole('textbox', { name: /search so record/i }).fill(TEST_SO);
    await page.getByRole('button', { name: /search/i }).click();
    await expect(page.getByText(/does not have doctype access via role permission/i)).toBeVisible();
    await expect(page.getByText(/No permission for Sales Order Record/i)).toBeVisible();
  });

  test('MRP search shows a clear empty state for an unknown order', async ({ page }) => {
    await openRoute(page, ROUTES.mrp);
    await page.getByRole('textbox', { name: /search so record/i }).fill('TEST-UAT-NO-SUCH-SO-0000');
    await page.getByRole('button', { name: /search/i }).click();
    await expect(page.getByText(/no so record found/i)).toBeVisible();
  });

  test('QA Report page loads without changing report data', async ({ page }) => {
    await openRoute(page, ROUTES.qa);
    await expect(page.getByText(/Pick a Sales Order.*Sub Stage/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /edit/i })).toBeVisible();
  });

  test('Roles search reports no match without changing roles', async ({ page }) => {
    await openRoute(page, ROUTES.roles);
    await searchList(page, 'ZZZ-UAT-NO-MATCH-0000');
    await expect(page.getByText(/0 of \d+ roles?/i)).toBeVisible();
  });
});

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

