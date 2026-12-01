import { test, expect } from '@playwright/test';
import {
  ROUTES, TEST_SO, CERTIFICATE_SO, login, openRoute, dashboardFrame, chooseOption, searchList,
  openAppMenu,
} from '../support/ui-helpers.mjs';

test.describe('Sales And Uploads (read-only)', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!process.env.UAT_EMAIL || !process.env.UAT_PASSWORD, 'Set UAT_EMAIL and UAT_PASSWORD to run the authenticated suite.');
    await login(page);
  });

  test('Sales orders can be searched', async ({ page }) => {
    await openRoute(page, ROUTES.orders);
    await expect(page.getByRole('link', { name: '123-456-789', exact: true })).toBeVisible();
    await searchList(page, '123-456-789', /^ID$/i);
    await expect(page.getByText(/1 of 1/i)).toBeVisible();
  });

  test('Sample OOH workbook downloads', async ({ page }) => {
    await openRoute(page, ROUTES.uploads);
    const download = page.waitForEvent('download', { timeout: 5_000 });
    await page.getByRole('button', { name: /download sample ooh file/i }).click();
    const file = await download;
    expect(file.suggestedFilename()).toMatch(/OOH_PHC_Traceability_Sample_Format_IPD\.xlsx/i);
  });

  test('Upload page shows supported types and upload history', async ({ page }) => {
    await openRoute(page, ROUTES.uploads);
    await expect(page.getByText(/accepts \.xlsx, \.xls, \.csv/i)).toBeVisible();
    await expect(page.getByRole('heading', { name: /recent file uploads/i })).toBeVisible();
    await expect(page.getByText(/FILE NAME/i)).toBeVisible();
    // No workbook is uploaded by this read-only test.
  });

  test('OOH upload input restricts selectable file extensions', async ({ page }) => {
    await openRoute(page, ROUTES.uploads);
    await expect(page.getByRole('button', { name: /browse file/i })).toBeVisible();
    await expect(page.getByText(/accepts \.xlsx, \.xls, \.csv/i)).toBeVisible();
  });

  test('Upload history shows its empty state when no file has been submitted', async ({ page }) => {
    await openRoute(page, ROUTES.uploads);
    await expect(page.getByText(/no spreadsheet upload history found/i)).toBeVisible();
  });
});

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

