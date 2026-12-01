import { expect } from '@playwright/test';

export const ROUTES = {
  dashboard: '/desk/production_history_c',
  reports: '/desk/reports-ipd/Reports%20IPD',
  certificates: '/desk/certificates/Certificates',
  mrp: '/desk/mrp_dashboard',
  qa: '/desk/qa-reports-ipd/QA%20Reports%20IPD',
  checkpoints: '/desk/check-point',
  templates: '/desk/checklist-template',
  mappings: '/desk/checklist_mapping_view',
  pumps: '/desk/item-type',
  stages: '/desk/stage',
  categories: '/desk/item-category',
  orders: '/desk/sales-order',
  uploads: '/desk/phc-import/PHC%20Import',
  roles: '/desk/roles_module',
  users: '/desk/users_module',
};

export const TEST_PREFIX = 'TEST-UAT-';
export const TEST_SO = process.env.UAT_SMOKE_SO || '9976091529-100-1';
export const CERTIFICATE_SO = '9976091529-100-2';

export async function login(page) {
  const email = process.env.UAT_EMAIL;
  const password = process.env.UAT_PASSWORD;
  if (!email || !password) {
    throw new Error('Set UAT_EMAIL and UAT_PASSWORD before running the suite.');
  }
  await page.goto('/login');
  await page.getByLabel(/email/i).fill(email);
  await page.getByLabel(/password/i).fill(password);
  await page.getByRole('button', { name: /^login$/i }).click();
  await expect(page).toHaveURL(/\/desk\//);
  await expect(page.getByRole('link', { name: /users module/i })).toBeVisible();
}

export async function openRoute(page, route) {
  await page.goto(route);
  await expect(page).toHaveURL(new RegExp(route.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
}

export async function dashboardFrame(page) {
  await expect.poll(() => page.frames().some(frame => frame.url().includes('/frontend_phc/phc')))
    .toBeTruthy();
  const frame = page.frames().find(candidate => candidate.url().includes('/frontend_phc/phc'));
  expect(frame, 'PHC dashboard frame should be present').toBeTruthy();
  return frame;
}

export async function chooseOption(page, label, option) {
  const labelText = /sales order/i.test(String(label)) ? (page.url().includes('/certificates/') ? 'Sales Order or ID' : 'SO / HN / IN / PO')
    : /sub.?stage/i.test(String(label)) ? 'Sub Stage'
      : /stage/i.test(String(label)) ? 'Stage' : null;

  if (labelText) {
    const visibleLabel = page.getByText(labelText, { exact: true }).last();
    await expect(visibleLabel).toBeVisible();
    const dropdown = visibleLabel.locator('xpath=..').getByRole('button');
    const selectedText = (await dropdown.innerText()).trim();
    if (selectedText.includes(option)) return;
    await dropdown.click();
    const visibleOption = page.getByText(option, { exact: true }).filter({ visible: true }).last();
    await visibleOption.click();
    return;
  }

  const control = page.getByRole('combobox', { name: label }).first();
  if (await control.count()) {
    const tag = await control.evaluate(el => el.tagName.toLowerCase());
    if (tag === 'select') {
      await control.selectOption({ label: option });
      return;
    }
    await control.click();
  } else {
    await page.getByText(label, { exact: true }).click();
  }
  await page.getByRole('option', { name: option, exact: true }).click();
}
export async function searchList(page, text, field) {
  let search;
  if (field) {
    search = page.getByRole('textbox', { name: field }).first();
  } else {
    const searchBox = page.getByPlaceholder(/search/i).first();
    search = await searchBox.count() ? searchBox : page.getByRole('textbox').first();
  }
  await expect(search).toBeVisible();
  await search.fill(text);
  await search.press('Enter').catch(() => {});
}

export async function openAppMenu(page) {
  await page.getByRole('button').first().click();
  await expect(page.getByText('Display', { exact: true })).toBeVisible();
}

export async function gotoNav(page, label) {
  await page.getByRole('link', { name: new RegExp(label, 'i') }).click();
}
