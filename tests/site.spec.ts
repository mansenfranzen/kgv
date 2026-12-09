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

test('all linked pages, fragments and images resolve without horizontal overflow', async ({ page, baseURL }) => {
  const queue = [route('/')];
  const origin = new URL('/', baseURL).origin;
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
      const slide = await image.evaluate((img) => img.closest('.title-slide')?.id);
      if (slide) await page.locator(`input[aria-controls="${slide}"]`).check();
      await image.scrollIntoViewIfNeeded();
      await expect(image).toHaveAttribute('alt', /.+/);
      await expect.poll(() => image.evaluate((img) => img instanceof HTMLImageElement && img.complete && img.naturalWidth > 0)).toBe(true);
    }
    const links = await page.locator('a[href]').evaluateAll((anchors) => anchors.map((anchor) => ({
      link: (anchor as HTMLAnchorElement).href, download: anchor.hasAttribute('download'),
    })));
    for (const { link, download } of links) {
      const target = new URL(link);
      expect(target.origin, link).toBe(origin);
      if (download) {
        expect(target.pathname, link).toMatch(new RegExp(`^${prefix}/muster/.+\\.txt$`));
        const file = await page.request.get(link);
        expect(file.status(), link).toBe(200);
        expect(file.headers()['content-type'], link).toContain('text/plain');
        expect(await file.text(), link).toMatch(/^MUSTER – /);
        continue;
      }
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

test('dots on the photo select a title image without navigation, scrolling or autoplay', async ({ page, isMobile, javaScriptEnabled }) => {
  await page.clock.install();
  await page.goto(route('/'));
  const gallery = page.getByRole('radiogroup', { name: 'Titelbilder aus dem Garten' });
  const active = gallery.getByRole('figure');
  const count = await gallery.locator('figure').count();
  expect(count).toBeGreaterThan(1);
  const dots = gallery.getByRole('radio');
  await expect(dots).toHaveCount(count);
  await expect(dots.first()).toBeChecked();
  const photo = await active.getByRole('img').boundingBox();
  if (!photo) throw new Error('Das Titelbild muss sichtbar sein.');
  for (const dot of await dots.all()) {
    const box = await dot.boundingBox();
    if (!box) throw new Error('Der Bildpunkt muss sichtbar sein.');
    expect(box.y).toBeGreaterThanOrEqual(photo.y + photo.height * .75);
    expect(box.y + box.height).toBeLessThanOrEqual(photo.y + photo.height + 1);
    expect(box.x).toBeGreaterThanOrEqual(photo.x);
    expect(box.x + box.width).toBeLessThanOrEqual(photo.x + photo.width + 1);
  }
  const readingLink = page.getByRole('link', { name: 'Zum Inhalt springen' });
  await readingLink.focus();
  await dots.first().evaluate((el) => el.scrollIntoView({ block: 'center' }));
  const scrollBefore = await page.evaluate(() => scrollY);
  const urlBefore = page.url();
  const sources = new Set<string>();
  for (let number = count; number >= 1; number--) {
    const dot = dots.nth(number - 1);
    if (isMobile) await dot.tap();
    else await dot.click();
    await expect(dot).toBeChecked();
    await expect(active).toHaveCount(1);
    const caption = await active.locator('figcaption').innerText();
    await expect(dot).toHaveAccessibleName(`Bild ${number} von ${count}: ${caption}`);
    expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);
    await expect(page).toHaveURL(urlBefore);
    if (javaScriptEnabled !== false) await expect(readingLink).toBeFocused();
    const image = active.getByRole('img');
    await expect.poll(() => image.evaluate((img) => img instanceof HTMLImageElement && img.naturalWidth > 0)).toBe(true);
    const source = await image.getAttribute('src');
    if (!source) throw new Error(`Bild ${number} hat keine Quelle.`);
    sources.add(source);
    await page.clock.fastForward('05:00');
    await expect(active.getByRole('img')).toHaveAttribute('src', source);
  }
  expect(sources.size).toBe(count);
  await dots.first().focus();
  await page.keyboard.press('ArrowLeft');
  await expect(dots.last()).toBeFocused();
  await expect(dots.last()).toBeChecked();
  await expect(active).toHaveAttribute('id', `titelbild-${count}`);
  expect(await page.evaluate(() => scrollY)).toBe(scrollBefore);
});

test('calendar lists only the next three entries and opens details for every marked day', async ({ page, javaScriptEnabled }) => {
  const now = javaScriptEnabled === false ? new Date() : new Date('2027-01-01T12:00:00Z');
  await page.clock.setFixedTime(now);
  await page.goto(route('/termine/'));
  const calendar = page.getByRole('region', { name: /Demokalender/ });
  await expect(calendar.getByText(/frei erfunden/)).toBeVisible();
  const end = new Date(now);
  end.setUTCFullYear(end.getUTCFullYear() + 2);
  const fixtures = [
    ['2027-04-10T10:00', 'Samstag, 10. April', 'April', 'Saatgut tauschen', 'Tauschtisch im Beispielgarten'],
    ['2027-04-24T14:30', 'Samstag, 24. April', 'April', 'Kräuter am Wegesrand', 'Kräuterbeet im Beispielgarten'],
    ['2027-05-08T11:00', 'Samstag, 8. Mai', 'Mai', 'Kompost entdecken', 'Schaukompost im Beispielgarten'],
    ['2027-05-22T15:00', 'Samstag, 22. Mai', 'Mai', 'Blüten für Wildbienen', 'Blumenwiese im Beispielgarten'],
  ].filter(([stamp]) => {
    const time = Date.parse(`${stamp}:00+02:00`);
    return now.getTime() < time + 60_000 && time < end.getTime();
  });
  const agenda = calendar.locator('[data-upcoming] li strong');
  await expect(agenda).toHaveText(fixtures.slice(0, 3).map(([, , , title]) => title));
  if (!fixtures.length) await expect(calendar.getByText(/keine Termine eingetragen/)).toBeVisible();
  for (const [stamp, day, month, title, place] of fixtures) {
    const table = calendar.getByRole('table', { name: `${month} 2027` });
    if (!await table.isVisible()) await calendar.getByText(`${month} 2027`, { exact: true }).click();
    const row = table.getByRole('row').filter({ has: page.getByRole('button', { name: `${day}: Termine anzeigen` }) });
    await row.getByRole('cell').nth(5).getByRole('button').click();
    const details = calendar.getByRole('dialog', { name: day });
    await expect(details).toContainText(title);
    await expect(details).toContainText(place);
    await expect(details.locator('time')).toHaveAttribute('datetime', stamp);
    await details.getByRole('button', { name: 'Schließen' }).click();
  }
});

test('calendar rolls across the two-year boundary and drops elapsed appointments', async ({ page, javaScriptEnabled }) => {
  test.skip(javaScriptEnabled === false, 'Ohne JavaScript gilt das Datum des statischen Builds.');
  for (const [now, titles] of [
    ['2025-04-10T08:00:00Z', []],
    ['2025-04-10T08:01:00Z', ['Saatgut tauschen']],
    ['2027-05-08T09:00:00Z', ['Kompost entdecken', 'Blüten für Wildbienen']],
    ['2027-05-08T09:01:00Z', ['Blüten für Wildbienen']],
    ['2027-05-22T13:01:00Z', []],
  ] as const) {
    await page.clock.setFixedTime(new Date(now));
    await page.goto(route('/termine/'));
    await expect(page.locator('[data-upcoming] li strong')).toHaveText([...titles]);
    await expect(page.locator('.calendar-month:not([hidden])')).toHaveCount(titles.length ? 1 : 0);
    await expect(page.locator('.month-grid td > button:not([hidden])')).toHaveCount(titles.length);
  }
});

test('sample documents download and profiles introduce individuals', async ({ page }) => {
  await page.goto(route('/mein-garten/formulare/'));
  const files = page.getByRole('table').getByRole('link');
  await expect(files).toHaveCount(3);
  const downloaded = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Bauantrag (TXT)', exact: true }).click();
  expect((await downloaded).suggestedFilename()).toBe('bauantrag-muster.txt');

  await page.goto(route('/verein/'));
  const team = page.getByRole('region', { name: 'Vorstand und Funktionäre' });
  await expect(team.getByText(/sind erfunden/)).toBeVisible();
  const profiles = team.getByRole('listitem');
  await expect(profiles).toHaveCount(4);
  for (const profile of await profiles.all()) {
    const name = await profile.getByRole('heading', { level: 3 }).innerText();
    await expect(profile.getByRole('img', { name: `Gezeichnetes Musterporträt von ${name}` })).toBeVisible();
    await expect(profile).toContainText(/Ich /);
  }
});

test('key pages pass automated accessibility checks', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'no-javascript', 'Axe needs script execution; navigation is tested separately without JavaScript.');
  for (const path of ['/', '/mein-garten/', '/garten-bekommen/', '/mein-garten/kosten/', '/termine/', '/mein-garten/formulare/', '/verein/']) {
    await page.goto(route(path));
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(result.violations, `${path}: ${JSON.stringify(result.violations)}`).toEqual([]);
  }
});
