// Run against the production build as described in the pilot README.
import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const playwright = await import(process.env.PLAYWRIGHT_MODULE
  ? pathToFileURL(resolve(process.env.PLAYWRIGHT_MODULE)).href
  : 'playwright');
const chromiumExecutable = process.env.EDITORIAL_CHROMIUM;
const base = process.env.EDITORIAL_URL ?? 'http://127.0.0.1:3000/';
const profiles = [
  { engine: 'chromium', width: 1280, motion: 'no-preference' },
  { engine: 'chromium', width: 320, motion: 'reduce' },
  { engine: 'webkit', width: 390, motion: 'reduce' },
  { engine: 'webkit', width: 390, motion: 'no-preference' },
];
const selected = profiles.filter(({ engine }) => !process.env.EDITORIAL_ENGINE || engine === process.env.EDITORIAL_ENGINE);
assert(selected.length, 'EDITORIAL_ENGINE must name chromium or webkit');

for (const { engine, width, motion } of selected) {
  const browser = await playwright[engine].launch(engine === 'chromium' && chromiumExecutable
    ? { executablePath: chromiumExecutable, args: ['--no-sandbox', '--disable-dev-shm-usage', '--no-zygote'] }
    : {});
  try {
    const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: motion });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.clock.install();
    await page.goto(base, { waitUntil: 'networkidle' });

    const frame = page.getByRole('region', { name: 'Interactive demo' });
    const button = name => frame.getByRole('button', { name, exact: true });
    const name = frame.getByLabel('Workspace name');
    const next = frame.getByRole('button', { name: 'Continue', exact: true });
    const back = button('Back');
    async function checkGrid() {
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Document scrolls horizontally');
    }
    await frame.scrollIntoViewIfNeeded();
    await name.fill('');
    await next.click();
    assert(await frame.getByRole('alert').isVisible());
    await name.fill('Soma Studio');
    await frame.getByLabel('Workspace type').selectOption('Team');
    await next.click();
    await frame.getByRole('heading', { name: 'Make it yours' }).waitFor();
    await frame.getByRole('checkbox').uncheck();
    const idleBounds = await back.boundingBox();
    await next.click();
    await frame.getByRole('button', { name: 'Checking…' }).waitFor();
    await frame.locator('label').filter({ hasText: /^Meter$/ }).click();
    assert.equal(await frame.getByRole('progressbar').getAttribute('aria-valuenow'), '2');
    await back.click();
    await page.clock.runFor(1500);
    assert.equal(await name.inputValue(), 'Soma Studio');
    assert.equal(await frame.getByLabel('Workspace type').inputValue(), 'Team');
    assert.equal(await frame.getByRole('progressbar').getAttribute('aria-valuenow'), '1');
    await next.click();
    assert.equal(await frame.getByRole('checkbox').isChecked(), false);
    await next.click();
    await page.clock.runFor(1500);
    await frame.getByRole('heading', { name: 'Review your setup' }).waitFor();
    assert(await frame.getByText('Soma Studio', { exact: true }).isVisible());
    await frame.locator('label').filter({ hasText: /^Outline$/ }).click();
    assert.equal(await frame.locator('li[aria-current=step]').textContent(), 'Review');
    await button('Create workspace').click();
    assert.match(await frame.getByRole('status').textContent(), /Workspace created in this demo/);
    await button('Reset').click();
    await frame.locator('label').filter({ hasText: /^Steps$/ }).click();
    assert.equal(await name.inputValue(), 'Studio');
    assert(await frame.getByRole('button', { name: /Preferences/ }).isDisabled());
    assert(idleBounds.height >= 44);
    const excerpt = page.getByRole('group', { name: 'Workspace demo source' });
    assert.match(await excerpt.locator('pre').first().textContent(), /onBeforeNext=\{guard\}/);
    await excerpt.getByText('Full example', { exact: true }).click();
    assert(await excerpt.getByRole('button', { name: 'Copy full demo source' }).isVisible());
    await page.locator('#installation label').filter({ hasText: /^npm$/ }).click();
    assert.match(await page.locator('#installation pre').first().textContent(), /npx shadcn@latest add/);
    await page.locator('#installation summary').click();
    assert.match(await page.locator('#installation .install-prompt-text').textContent(), /npx shadcn@latest add/);
    assert.equal(await page.getByRole('button', { name: 'Copy agent prompt' }).count(), 1);
    await checkGrid();
    assert.deepEqual(errors, []);
    console.log(`${engine} ${width}px (${motion}): workspace flow, source and installation checks passed`);
  } finally {
    await browser.close();
  }
}
