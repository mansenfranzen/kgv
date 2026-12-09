import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const prefix = (process.env.ASTRO_BASE ?? '/').replace(/\/$/, '');
const route = (path: string) => `${prefix}${path}`;

test('main topics, honest status and keyboard access', async ({ page }, testInfo) => {
  await page.goto(route('/'));
  await expect(page.locator('h1')).toHaveCount(1);
  await expect(page.locator('.topic-card')).toHaveCount(5);
  await expect(page.getByText('Noch keine bestätigten Termine', { exact: true })).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Zum Inhalt springen' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#inhalt')).toBeFocused();
  if (testInfo.project.name === 'mobile') {
    await page.locator('.mobile-menu summary').click();
    await expect(page.getByRole('navigation', { name: 'Mobile Hauptnavigation' })).toBeVisible();
    await page.getByRole('navigation', { name: 'Mobile Hauptnavigation' }).getByRole('link', { name: 'Mein Garten', exact: true }).click();
  } else {
    await page.locator('.topic-card').filter({ hasText: 'Mein Garten' }).click();
  }
  await expect(page).toHaveURL(/\/mein-garten\/$/);
  await page.getByRole('link', { name: 'Kosten und Zahlungen ansehen' }).click();
  await expect(page.locator('h1')).toHaveText('Kosten und Zahlungen');
  await expect(page.getByText('zum 1. Dezember', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Zurück zu Mein Garten' }).click();
  await expect(page).toHaveURL(/\/mein-garten\/$/);
  await page.getByRole('link', { name: 'Bauvorhaben vorbereiten' }).click();
  await expect(page).toHaveURL(route('/mein-garten/bauen/'));
  await expect(page.locator('h1')).toHaveText('Bauen im Garten');
  await page.getByRole('navigation', { name: 'Brotkrümelnavigation' }).getByRole('link', { name: 'Mein Garten' }).click();
  await expect(page).toHaveURL(route('/mein-garten/'));
});

test('all linked pages, fragments and images resolve without horizontal overflow', async ({ page }) => {
  const queue = [route('/')];
  const visited = new Set<string>();
  while (queue.length) {
    const path = queue.shift()!;
    if (visited.has(path)) continue;
    visited.add(path);
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.locator('h1')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path).toBe(true);
    for (const image of await page.locator('img').all()) {
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveAttribute('alt', /.+/);
      await expect.poll(() => image.evaluate((img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0)).toBe(true);
    }
    const links = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((anchor) => (anchor as HTMLAnchorElement).href));
    for (const link of links) {
      const target = new URL(link);
      expect(target.origin, link).toBe('http://127.0.0.1:4321');
      if (!visited.has(target.pathname)) queue.push(target.pathname);
      if (target.hash && target.pathname === path) {
        expect(await page.locator('[id]').evaluateAll((nodes, id) => nodes.some((node) => node.id === id), decodeURIComponent(target.hash.slice(1))), link).toBe(true);
      } else if (target.hash) {
        const targetResponse = await page.request.get(target.pathname);
        expect(targetResponse.status(), link).toBe(200);
        expect(await targetResponse.text(), link).toContain(`id="${decodeURIComponent(target.hash.slice(1))}"`);
      }
    }
  }
  expect(visited.size).toBe(13);
});

test('key pages pass automated accessibility checks', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'no-javascript', 'Axe needs script execution; navigation is tested separately without JavaScript.');
  for (const path of ['/', '/mein-garten/', '/garten-bekommen/', '/mein-garten/kosten/']) {
    await page.goto(route(path));
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(result.violations, `${path}: ${JSON.stringify(result.violations)}`).toEqual([]);
  }
});
