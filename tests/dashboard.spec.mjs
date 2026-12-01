import { test, expect } from '@playwright/test';
import {
  ROUTES, TEST_SO, CERTIFICATE_SO, login, openRoute, dashboardFrame, chooseOption, searchList,
  openAppMenu,
} from '../support/ui-helpers.mjs';

test.describe('Dashboard (read-only)', () => {
  test.beforeEach(async ({ page }) => {
    test.skip(!process.env.UAT_EMAIL || !process.env.UAT_PASSWORD, 'Set UAT_EMAIL and UAT_PASSWORD to run the authenticated suite.');
    await login(page);
  });

  test('Dashboard sequence follows the documented dependent-stage order', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    const frame = await dashboardFrame(page);
    const text = await frame.locator('body').innerText();
    const sequence = ['Stores', 'Assembly', 'Quality', 'Performance Test', 'Strip Test', 'Second Assembly', 'Piping', 'Final Dimensional', 'PDI', 'Packaging'];
    const dependentStagesText = text.slice(text.indexOf('Dependent Stages'));
    const positions = sequence.map(stage => dependentStagesText.indexOf(stage));
    expect(positions.every(position => position >= 0)).toBeTruthy();
    expect(positions).toEqual([...positions].sort((a, b) => a - b));
  });

  test('Dashboard landing page and delivery chart load', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    await expect(page.getByText(/Production History Card & Traceability/i)).toBeVisible();
    const frame = await dashboardFrame(page);
    await expect(frame.getByText(/Sales Order Delivery Performance/i)).toBeVisible();
  });

  test('Independent stage cards open their associated lists', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    for (const stage of ['LPDP', 'Rotor Balancing', 'Hydro Test']) {
      if (stage !== 'LPDP') await openRoute(page, ROUTES.dashboard);
      const frame = await dashboardFrame(page);
      await expect(frame.getByText(stage, { exact: true }).first()).toBeVisible();
      await frame.getByText(stage, { exact: true }).first().click();
      await expect(frame.getByRole('table').first()).toBeVisible();
    }
  });

  test('Dependent stage cards are visible', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    const frame = await dashboardFrame(page);
    for (const stage of ['Stores', 'Assembly', 'Quality', 'Performance Test', 'Strip Test', 'Second Assembly', 'Piping', 'Final Dimensional', 'PDI', 'Packaging', 'Rework Assembly', 'Welding Rework']) {
      await expect(frame.getByText(stage, { exact: true }).first()).toBeVisible();
    }
  });

  test('Assembly card opens its status table', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    const frame = await dashboardFrame(page);
    await frame.getByText('Assembly', { exact: true }).first().click();
    await expect(frame.getByRole('heading', { name: 'Assembly', exact: true }).last()).toBeVisible();
    await expect(frame.getByRole('table')).toBeVisible();
    await expect(frame.getByRole('columnheader', { name: 'Assembly', exact: true })).toBeVisible();
    await expect(frame.getByRole('columnheader', { name: 'Rework Assembly', exact: true })).toBeVisible();
    await expect(frame.getByRole('columnheader', { name: 'SO Status', exact: true })).toBeVisible();
  });

  test('Dashboard date presets and custom range work', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    const frame = await dashboardFrame(page);
    const dates = frame.locator('input[type="date"]');
    await expect(dates).toHaveCount(2);
    const today = new Date();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const monthEnd = new Date(today.getFullYear(), today.getMonth() + 1, 0);
    const priorStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const priorEnd = new Date(today.getFullYear(), today.getMonth(), 0);
    await frame.getByRole('button', { name: /this month/i }).click();
    await expect(dates.nth(0)).toHaveValue(formatLocalDate(monthStart));
    await expect(dates.nth(1)).toHaveValue(formatLocalDate(monthEnd));
    await frame.getByRole('button', { name: /previous month|last month/i }).click();
    await expect(dates.nth(0)).toHaveValue(formatLocalDate(priorStart));
    await expect(dates.nth(1)).toHaveValue(formatLocalDate(priorEnd));
    await frame.getByRole('button', { name: /custom/i }).click();
    await expect(dates.nth(0)).toBeEnabled();
    await expect(dates.nth(1)).toBeEnabled();
  });

  test('Dashboard rejects a custom range longer than six months', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    const frame = await dashboardFrame(page);
    await frame.getByRole('button', { name: /custom/i }).click();
    const dates = frame.locator('input[type="date"]');
    await dates.nth(0).fill('2026-01-01');
    await dates.nth(1).fill('2026-07-01');
    await expect(frame.getByText(/date range cannot exceed 6 months/i)).toBeVisible();
  });

  test('Pending tasks chart includes current and prior period values', async ({ page }) => {
    await openRoute(page, ROUTES.dashboard);
    const frame = await dashboardFrame(page);
    const chart = frame.getByText(/Pending Tasks Overview/i);
    await expect(chart).toBeVisible();
    // UAT found only the selected-period counts; keep this assertion as a regression check.
    await expect(frame.getByText(/previous period|prior period/i)).toBeVisible();
  });

  test('MRP dashboard shows the required Tray Photos Uploaded card', async ({ page }) => {
    await openRoute(page, ROUTES.mrp);
    await expect(page.getByText(/Handed Over/i)).toBeVisible();
    await expect(page.getByText(/SOs with Shortages/i)).toBeVisible();
    // This is the documented acceptance target; UAT displayed "Part Lists Uploaded" instead.
    await expect(page.getByText(/Tray Photos Uploaded/i)).toBeVisible();
  });
});

function formatLocalDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

