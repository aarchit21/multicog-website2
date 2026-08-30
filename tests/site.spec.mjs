import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const designs = ['design-1', 'design-2', 'design-3', 'design-4'];
const viewports = [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
  { width: 768, height: 1024 },
  { width: 390, height: 844 },
  { width: 320, height: 568 },
];

for (const design of designs) {
  test.describe(design, () => {
    for (const viewport of viewports) {
      test(`homepage is stable at ${viewport.width}x${viewport.height}`, async ({ page }) => {
        const consoleErrors = [];
        page.on('console', (message) => message.type() === 'error' && consoleErrors.push(message.text()));
        await page.setViewportSize(viewport);
        await page.goto(`${design}/`, { waitUntil: 'networkidle' });
        await expect(page.locator('h1')).toContainText(/MultiCOG|AI systems|Researching|Intelligent systems/);
        const dimensions = await page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth, body: parseFloat(getComputedStyle(document.body).fontSize) }));
        expect(dimensions.scroll).toBeLessThanOrEqual(dimensions.client + 1);
        expect(dimensions.body).toBeGreaterThanOrEqual(16);
        expect(consoleErrors).toEqual([]);
      });
    }

    test('mobile navigation supports focus and Escape closure', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto(`${design}/`);
      const toggle = page.locator('[data-mobile-toggle]');
      await toggle.click();
      await expect(toggle).toHaveAttribute('aria-expanded', 'true');
      await expect(page.locator('[data-mobile-panel]')).toHaveAttribute('aria-hidden', 'false');
      await page.keyboard.press('Escape');
      await expect(toggle).toHaveAttribute('aria-expanded', 'false');
      await expect(toggle).toBeFocused();
    });

    test('publication filters preserve queries, counts, and empty state', async ({ page }) => {
      await page.goto(`${design}/publication/`);
      const search = page.locator('[data-publication-filters] input[name="q"]');
      await search.fill('PRAXIS');
      await expect(page.locator('[data-result-count]')).toContainText('1 publication');
      await expect(page).toHaveURL(/q=PRAXIS/);
      await search.fill('no-such-paper');
      await expect(page.locator('[data-empty-state]')).toBeVisible();
      await search.fill('');
      await page.locator('select[name="area"]').selectOption('enterprise-feedback-analytics');
      await expect(page.locator('[data-result-count]')).toContainText('3 publications');
    });

    test('search and route-preserving design switcher work', async ({ page }) => {
      await page.goto(`${design}/search/?q=PRAXIS`);
      await expect(page.locator('[data-site-result-count]')).toContainText('1 result');
      await page.goto(`${design}/publication/praxis/?q=PRAXIS`);
      const values = await page.locator('[data-design-switcher] option').evaluateAll((options) => options.map((option) => option.value));
      expect(values.every((value) => value.includes('/publication/praxis/'))).toBeTruthy();
    });

    test('homepage has no serious accessibility violations', async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.goto(`${design}/`);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
      const serious = results.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact));
      expect(serious, serious.map((item) => `${item.id}: ${item.help}`).join('\n')).toEqual([]);
    });
  });
}

test('hub links to all designs and has no serious accessibility violations', async ({ page }) => {
  await page.goto('');
  await expect(page.locator('h1')).toContainText('MultiCOG - Website Design Proposals');
  await expect(page.locator('a[href*="design-"]')).toHaveCount(4);
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations.filter((violation) => ['serious', 'critical'].includes(violation.impact))).toEqual([]);
});
