const { test, expect } = require('@playwright/test');

test('main workspace loads and exposes the core tool catalogue', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveTitle(/OpenSource Workspace/i);
  await expect(page.locator('#grid .tile')).toHaveCount(32);
  await expect(page.locator('.pro-overview')).toBeVisible();
  expect(errors).toEqual([]);
});

test('JSON formatter validates and formats input', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-id="json"]').click();
  await page.locator('#input').fill('{"workspace":{"ready":true}}');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('"ready": true');
});

test('search filters tools and command palette opens', async ({ page }) => {
  await page.goto('/');
  await page.locator('#search').fill('JSON Formatter');
  await expect(page.locator('#grid .tile')).toHaveCount(1);
  await page.keyboard.press('Control+k');
  await expect(page.locator('.pro-command')).toBeVisible();
  await page.locator('#proCommandInput').fill('Workspace Studio');
  await expect(page.locator('#proCommandList')).toContainText('Workspace Studio');
});

test('Workspace Studio utilities and task list work', async ({ page }) => {
  await page.goto('/');
  await page.locator('.navitem').click();
  await expect(page.locator('#studioPanel')).toBeVisible();
  await page.locator('[data-st-tool="average"]').click();
  await page.locator('#stInput').fill('2, 4, 6, 8');
  await page.locator('#stRun').click();
  await expect(page.locator('#stResult')).toContainText('Mean: 5');
  await page.locator('[data-stpage="tasks"]').click();
  await page.locator('#stTaskInput').fill('Check public release');
  await page.locator('#stAddTask').click();
  await expect(page.locator('#stTaskList')).toContainText('Check public release');
});

test('mobile layout has no horizontal page overflow', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth }));
  expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
  await expect(page.locator('#search')).toBeVisible();
});
