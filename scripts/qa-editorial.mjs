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
    if (motion === 'reduce') await page.clock.install();
    await page.goto(base, { waitUntil: 'networkidle' });

    const frame = page.locator('.review-frame');
    const diff = page.getByRole('group', { name: 'Proposed code change' });
    const button = name => frame.getByRole('button', { name, exact: true });
    const editor = page.getByRole('textbox', { name: 'Suggested declaration' });
    const original = 'transition: opacity 150ms ease;';
    const revision = 'transition: transform 200ms ease;';
    async function checkGrid() {
      const lastOverflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
      assert(lastOverflow <= 0, 'The document scrolls horizontally');
    }

    assert.deepEqual(await page.evaluate(() =>
      [document.documentElement, document.body].map(el => getComputedStyle(el).backgroundColor)
    ), ['rgb(10, 10, 10)', 'rgb(10, 10, 10)']);
    assert.equal(await frame.count(), 1);
    assert.equal(await page.locator('.review-exhibit').count(), 0);
    assert.equal(await page.locator('h2').count(), 0);

    assert.equal(await frame.getByRole('button', { name: /reset|replay/i }).count(), 0);
    assert.equal(await frame.locator('.review-chrome button, .review-motion').count(), 0);
    await frame.scrollIntoViewIfNeeded();
    if (motion === 'reduce') {
      await page.clock.runFor(9000);
      assert(await button('Edit suggestion').isVisible());
      assert.equal(await frame.getAttribute('data-autoplay'), null);
    } else {
      await frame.locator('xpath=self::*[@data-autoplay]').waitFor();
      await editor.waitFor();
      assert.equal(await editor.evaluate(el => document.activeElement === el), false);
      await button('Interrupt check').waitFor();
      await frame.getByText('Check superseded. Your suggestion is unchanged.').waitFor();
      await editor.waitFor();
      assert.equal(await editor.inputValue(), 'transition: opacity 180ms ease;');
      await frame.getByText('Applied to preview only.').waitFor();
      await frame.locator('xpath=self::*[not(@data-autoplay)]').waitFor();
      assert.equal(await page.evaluate(() => document.activeElement === document.body), true);
      await page.reload({ waitUntil: 'domcontentloaded' });
      await frame.scrollIntoViewIfNeeded();
      await frame.locator('xpath=self::*[@data-autoplay]').waitFor();
      await button('Edit suggestion').focus();
      await page.clock.install();
    }
    const sameDiff = await diff.elementHandle();
    if (width <= 650) assert((await button('Edit suggestion').boundingBox()).height >= 44);
    await button('Edit suggestion').focus();
    await page.clock.runFor(9000);
    assert(await button('Edit suggestion').isVisible(), 'Autoplay must yield to keyboard ownership');
    await page.keyboard.press('Enter');
    assert.equal(await editor.evaluate(el => document.activeElement === el), true);
    await editor.fill('');
    assert(await button('Run check').isDisabled(), 'Empty suggestion must not start a check');

    await editor.fill('mddtransitiongg: opacity 150ms ease;');
    await page.keyboard.press('Tab');
    assert.equal(await button('Back to review').evaluate(el => document.activeElement === el), true);
    await page.keyboard.press('Tab');
    assert.equal(await button('Run check').evaluate(el => document.activeElement === el), true);
    const actionsOffset = () => frame.evaluate(el =>
      el.querySelector('.review-panel:not([hidden]) .review-actions').getBoundingClientRect().top -
      el.querySelector('.review-diff').getBoundingClientRect().bottom
    );
    const idleOffset = await actionsOffset();
    await page.keyboard.press('Enter');
    await frame.getByText('Checking declaration…').waitFor();
    assert(Math.abs(await actionsOffset() - idleOffset) <= 1, 'Pending status moved the actions');
    await page.clock.runFor(2200);
    const alert = frame.getByRole('alert');
    await alert.waitFor();
    assert.equal(await alert.locator('pre > code').innerText(), original);
    assert(Math.abs(await actionsOffset() - idleOffset) <= 1, 'Validation error moved the actions');
    assert.equal(await editor.getAttribute('aria-invalid'), 'true');
    assert.match(await editor.evaluate(el =>
      document.getElementById(el.getAttribute('aria-describedby')).textContent
    ), /Use a specific property/);
    assert.equal(await button('Apply suggestion').count(), 0);
    await checkGrid();

    const long = 'transition: ' + 'x'.repeat(240) + ' 150ms ease;';
    await editor.fill(long);
    assert.equal(await editor.getAttribute('aria-invalid'), null);
    await checkGrid();
    await button('Back to review').click();
    await checkGrid();
    assert(await diff.getByText(long, { exact: true }).isVisible());
    await button('Edit suggestion').click();
    assert.equal(await editor.inputValue(), long);
    await editor.fill(revision);
    await button('Run check').click();
    await button('Interrupt check').click();
    await page.clock.runFor(2300);
    assert(await frame.getByText('Check superseded. Your suggestion is unchanged.').isVisible());
    assert(Math.abs(await actionsOffset() - idleOffset) <= 1, 'Interruption moved the actions away from the diff');
    assert.equal(await button('Apply suggestion').count(), 0);
    await button('Edit suggestion').click();
    assert.equal(await editor.inputValue(), revision);

    // The next check reuses the same persistent diff; no replay or reset control.
    assert.equal(await sameDiff.evaluate(el => el === document.querySelector('.review-diff')), true);
    await editor.fill(revision);
    await button('Run check').click();
    await button('Interrupt check').waitFor();
    await page.clock.runFor(2200);
    await button('Apply suggestion').waitFor();
    assert(await frame.getByText('Declaration passed').isVisible());
    assert(Math.abs(await actionsOffset() - idleOffset) <= 1, 'Successful check moved the actions away from the diff');
    assert.equal(await sameDiff.evaluate(el => el === document.querySelector('.review-diff')), true);
    await button('Apply suggestion').click();
    assert(await frame.getByText('Applied to preview only.').isVisible());
    assert(Math.abs(await actionsOffset() - idleOffset) <= 1, 'Application moved the actions away from the diff');
    await checkGrid();
    assert.equal(await frame.getByRole('button', { name: /reset|replay|review again/i }).count(), 0);

    // The excerpt is a separate technical explanation, not another demo.
    const excerpt = page.getByRole('group', { name: 'Stepper V2 implementation excerpt' });
    const source = await excerpt.locator('pre code').textContent();
    assert.match(source, /useStepper<State>\(\)/);
    assert.match(source, /setValue\('review'\)/);
    assert.match(source, /onBeforeNext=\{runCheck\}/);
    assert.equal(await excerpt.getByRole('button', { name: 'Copy V2 excerpt' }).count(), 1);
    assert(await excerpt.evaluate(el => el.getBoundingClientRect().top > document.querySelector('.review-frame').getBoundingClientRect().bottom));
    await checkGrid();

    const prompt = page.locator('#installation summary');
    await prompt.focus();
    await page.keyboard.press('Enter');
    assert(await prompt.evaluate(el => el.parentElement.open));
    assert.equal(await page.getByRole('button', { name: 'Copy pnpm command' }).count(), 1);
    assert.equal(await page.getByRole('button', { name: 'Copy production prompt' }).count(), 1);
    assert.deepEqual(errors, []);
    console.log(`${engine} ${width}px (${motion}): code review and installation checks passed`);
  } finally {
    await browser.close();
  }
}
