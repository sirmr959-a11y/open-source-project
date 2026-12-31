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

test('invalid JSON is reported without breaking the workspace', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-id="json"]').click();
  await page.locator('#input').fill('{invalid json');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('Error:');
  await expect(page.locator('#back')).toBeVisible();
});

test('Studio safely displays note text and exports a backup', async ({ page }) => {
  await page.goto('/');
  await page.locator('.navitem').click();
  await page.locator('[data-stpage="notes"]').click();
  await page.locator('#stNoteTitle').fill('<img src=x onerror=alert(1)>');
  await page.locator('#stNoteBody').fill('<script>alert(1)</script>');
  await page.locator('#stSaveNote').click();
  await expect(page.locator('#stNoteList')).toContainText('<img src=x onerror=alert(1)>');
  await expect(page.locator('#stNoteList img')).toHaveCount(0);
  const downloadPromise = page.waitForEvent('download');
  await page.locator('#stBackup').click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('workspace-studio-backup.json');
});

test('HTML entity tool encodes and decodes correctly', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-id="html"]').click();
  await page.locator('#input').fill('<strong>safe & sound</strong>');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toHaveText('&lt;strong&gt;safe &amp; sound&lt;/strong&gt;');
  await page.locator('#input').fill('&lt;strong&gt;safe &amp; sound&lt;/strong&gt;');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toHaveText('<strong>safe & sound</strong>');
});

test('random integer tool rejects fractional bounds instead of returning invalid values', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-id="random"]').click();
  await page.locator('#min').fill('1.5');
  await page.locator('#max').fill('8');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('whole-number bounds');
});

test('backup import rejects unsafe record identifiers', async ({ page }) => {
  await page.goto('/');
  await page.locator('.navitem').click();
  await page.locator('[data-stpage="tasks"]').click();
  const backup = {
    product: 'OpenSource Workspace Studio', version: 1,
    tasks: [{ id: 'x"><img src=x onerror=alert(1)>', text: 'unsafe', done: false, created: new Date().toISOString() }],
    notes: [], snippets: []
  };
  await page.locator('#stRestore').setInputFiles({
    name: 'unsafe-backup.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await expect(page.locator('#stStatus')).toContainText('Backup contains invalid');
  await expect(page.locator('#stTaskList img')).toHaveCount(0);
});

test('every core tool opens and returns to the catalogue without page errors', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  const ids = await page.locator('#grid [data-id]').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-id')));
  expect(ids).toHaveLength(32);
  for (const id of ids) {
    await page.locator('#grid [data-id="' + id + '"]').click();
    await expect(page.locator('#title')).not.toBeEmpty();
    await page.locator('#back').click();
  }
  expect(errors).toEqual([]);
});

test('every Workspace Studio utility opens without a page error', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await page.locator('.navitem').click();
  const ids = await page.locator('#stGrid [data-st-tool]').evaluateAll(nodes => nodes.map(n => n.getAttribute('data-st-tool')));
  expect(ids).toHaveLength(13);
  for (const id of ids) {
    await page.locator('#stGrid [data-st-tool="' + id + '"]').click();
    await expect(page.locator('#stTitle')).not.toBeEmpty();
    await page.locator('#stBack').click();
  }
  expect(errors).toEqual([]);
});
