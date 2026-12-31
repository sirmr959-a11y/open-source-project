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


test('core encoding, hashing and password tools handle Unicode safely', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-id="base64"]').click();
  await page.locator('#input').fill('Hello 🌍');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toHaveText('SGVsbG8g8J+MjQ==');
  await page.locator('#input').fill('SGVsbG8g8J+MjQ==');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toHaveText('Hello 🌍');
  await page.locator('#back').click();
  await page.locator('[data-id="hash"]').click();
  await page.locator('#input').fill('abc');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toHaveText('ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad');
  await page.locator('#back').click();
  await page.locator('[data-id="password"]').click();
  await page.locator('#len').fill('24');
  await page.locator('#qty').fill('2');
  await page.locator('#run').click();
  const passwords = (await page.locator('#out').innerText()).split('\\n');
  expect(passwords).toHaveLength(2);
  expect(passwords.every(value => value.length === 24)).toBeTruthy();
});

test('core CSV, query parsing and date calculations handle normal and invalid input', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-id="csv"]').click();
  await page.locator('#input').fill('name,note\\nAda,"hello, world"\\nLinus,open source');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('hello, world');
  await page.locator('#back').click();
  await page.locator('[data-id="query"]').click();
  await page.locator('#input').fill('https://example.com/?tag=a&tag=b');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('"tag": [');
  await page.locator('#back').click();
  await page.locator('[data-id="datecalc"]').click();
  await page.locator('#start').fill('2026-01-01');
  await page.locator('#end').fill('2026-01-08');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('Days: 7');
});

test('Studio rejects invalid numeric inputs and strict base conversion errors', async ({ page }) => {
  await page.goto('/');
  await page.locator('.navitem').click();
  await page.locator('[data-st-tool="tip"]').click();
  await page.locator('#stPeople').fill('2.5');
  await page.locator('#stRun').click();
  await expect(page.locator('#stResult')).toContainText('valid non-negative bill');
  await page.locator('#stBack').click();
  await page.locator('[data-st-tool="baseconvert"]').click();
  await page.locator('#stNumber').fill('12xyz');
  await page.locator('#stRun').click();
  await expect(page.locator('#stResult')).toContainText('only digits');
  await page.locator('#stNumber').fill('FF');
  await page.locator('#stBase').selectOption('16');
  await page.locator('#stRun').click();
  await expect(page.locator('#stResult')).toContainText('Decimal: 255');
});

test('Studio rounds with explicit precision and validates date input', async ({ page }) => {
  await page.goto('/');
  await page.locator('.navitem').click();
  await page.locator('[data-st-tool="round"]').click();
  await page.locator('#stPlaces').fill('2.5');
  await page.locator('#stRun').click();
  await expect(page.locator('#stResult')).toContainText('0–12 whole decimal places');
  await page.locator('#stBack').click();
  await page.locator('[data-st-tool="countdown"]').click();
  await page.locator('#stDate').fill('2026-02-30');
  await page.locator('#stRun').click();
  await expect(page.locator('#stResult')).toContainText('valid date');
});

test('service worker provides the application shell after the first visit', async ({ page, context }) => {
  test.setTimeout(20000);
  await page.goto('/');
  await page.waitForFunction(async () => {
    const registration = await navigator.serviceWorker?.getRegistration();
    return registration?.active?.state === 'activated';
  }, null, { timeout: 10000 });
  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded', timeout: 10000 });
  await expect(page).toHaveTitle(/OpenSource Workspace/i);
  await expect(page.locator('#grid .tile')).toHaveCount(32);
  await context.setOffline(false);
});


test('password generator rejects fractional settings', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-id="password"]').click();
  await page.locator('#len').fill('12.5');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('whole numbers');
});


test('CSS minifier preserves comment-like text inside quoted strings', async ({ page }) => {
  await page.goto('/');
  await page.locator('.navitem').click();
  await page.locator('[data-st-tool="cssmin"]').click();
  await page.locator('#stInput').fill('a { content: "a /* keep me */"; /* remove me */ color: red; }');
  await page.locator('#stRun').click();
  await expect(page.locator('#stResult')).toHaveText('a{content:"a /* keep me */";color:red;}');
});


test('Studio restores a valid backup and renders imported records', async ({ page }) => {
  await page.goto('/');
  await page.locator('.navitem').click();
  const backup = {
    product: 'OpenSource Workspace Studio', version: 1,
    tasks: [{ id: 'task-1', text: 'Imported task', done: false, created: '2026-12-31T00:00:00.000Z' }],
    notes: [{ id: 'note-1', title: 'Imported note', body: 'Backup note content', updated: '2026-12-31T00:00:00.000Z' }],
    snippets: [{ id: 'snippet-1', title: 'Imported snippet', lang: 'JavaScript', code: 'const ready = true;', updated: '2026-12-31T00:00:00.000Z' }]
  };
  await page.locator('#stRestore').setInputFiles({
    name: 'valid-backup.json', mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(backup))
  });
  await expect(page.locator('#stStatus')).toContainText('Backup restored');
  await page.locator('[data-stpage="tasks"]').click();
  await expect(page.locator('#stTaskList')).toContainText('Imported task');
  await page.locator('[data-stpage="notes"]').click();
  await expect(page.locator('#stNoteList')).toContainText('Imported note');
  await page.locator('[data-stpage="snippets"]').click();
  await expect(page.locator('#stSnippetList')).toContainText('Imported snippet');
});


test('XML formatter validates balanced tags without parsing HTML', async ({ page }) => {
  await page.goto('/');
  await page.locator('[data-id="xml"]').click();
  await page.locator('#input').fill('<root><item id="1">value</item></root>');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('<item id="1">');
  await page.locator('#input').fill('<root><item></root>');
  await page.locator('#run').click();
  await expect(page.locator('#out')).toContainText('Mismatched or invalid XML closing tag');
});
