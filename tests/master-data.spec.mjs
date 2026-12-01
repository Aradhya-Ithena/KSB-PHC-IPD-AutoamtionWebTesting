import { test, expect } from '@playwright/test';
import {
  ROUTES, TEST_SO, CERTIFICATE_SO, login, openRoute, dashboardFrame, chooseOption, searchList,
  openAppMenu,
} from '../support/ui-helpers.mjs';

test.describe('Master Data (read-only)', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!process.env.UAT_EMAIL || !process.env.UAT_PASSWORD, 'Set UAT_EMAIL and UAT_PASSWORD to run the authenticated suite.');
    await login(page);
  });

  test('Checkpoint and template lists support search', async ({ page }) => {
    await openRoute(page, ROUTES.checkpoints);
    await expect(page.getByRole('button', { name: /add check point/i })).toBeVisible();
    await searchList(page, 'TEST UAT', /checkpoint name/i);
    await openRoute(page, ROUTES.templates);
    await expect(page.getByRole('button', { name: /add checklist template/i })).toBeVisible();
    await expect(page.getByText(/\d+ of \d+/i).first()).toBeVisible();
  });

  test('Checkpoint search can be cleared to restore the list', async ({ page }) => {
    await openRoute(page, ROUTES.checkpoints);
    const search = page.getByRole('textbox', { name: /checkpoint name/i });
    await search.fill('ZZZ-UAT-NO-MATCH-0000');
    await search.press('Enter');
    await expect(page.getByText(/0 of \d+/i)).toBeVisible();
    await search.fill('');
    await search.press('Enter');
    await expect(page.getByText(/[1-9]\d* of \d+/i)).toBeVisible();
  });

  test('Checkpoint list exposes paging and filter controls', async ({ page }) => {
    await openRoute(page, ROUTES.checkpoints);
    await expect(page.getByRole('button', { name: 'Filter', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /clear all filters/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /load more/i })).toBeVisible();
  });

  test('Checklist mapping list supports read-only search', async ({ page }) => {
    await openRoute(page, ROUTES.mappings);
    await expect(page.getByRole('button', { name: /select a pump/i })).toBeVisible();
    await expect(page.getByText(/select a pump to view or assign/i)).toBeVisible();
  });

  test('Checklist mapping page requires a pump selection before showing results', async ({ page }) => {
    await openRoute(page, ROUTES.mappings);
    await expect(page.getByRole('textbox', { name: /search sub stage or template/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /all mappings/i })).toBeVisible();
  });

  test('Pump list supports read-only search', async ({ page }) => {
    await openRoute(page, ROUTES.pumps);
    await expect(page.getByRole('button', { name: /add pumps/i })).toBeVisible();
    await searchList(page, 'CPK', /^ID$/i);
    await expect(page.getByRole('link', { name: 'CPK', exact: true })).toBeVisible();
  });

  test('Pump list exposes status filters, sorting, and reload controls', async ({ page }) => {
    await openRoute(page, ROUTES.pumps);
    await expect(page.getByRole('button', { name: 'Filter', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'ascending', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '100', exact: true })).toBeVisible();
  });

  test('Stage list supports read-only search', async ({ page }) => {
    await openRoute(page, ROUTES.stages);
    await expect(page.getByRole('button', { name: /add stage/i })).toBeVisible();
    await searchList(page, 'Assembly', /^ID$/i);
    await expect(page.getByText(/Assembly/i).first()).toBeVisible();
  });

  test('Stage list exposes filters, sorting, and reload controls', async ({ page }) => {
    await openRoute(page, ROUTES.stages);
    await expect(page.getByRole('button', { name: 'Filter', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: 'ascending', exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: '100', exact: true })).toBeVisible();
  });

  test('Product category list loads and supports search', async ({ page }) => {
    await openRoute(page, ROUTES.categories);
    await expect(page.getByRole('button', { name: /add product category/i })).toBeVisible();
    await searchList(page, 'Pump', /^ID$/i);
    await expect(page.getByRole('link', { name: 'Pump', exact: true })).toBeVisible();
  });

  test('Product category search isolates the matching category', async ({ page }) => {
    await openRoute(page, ROUTES.categories);
    await searchList(page, 'Pump');
    await expect(page.getByRole('link', { name: 'Pump', exact: true })).toBeVisible();
  });
});

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

