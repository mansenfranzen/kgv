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
  const gardenImage = page.locator('article p').getByRole('img', { name: /Hochbeete mit Zucchini/ });
  await expect(gardenImage).toBeVisible();
  await expect(gardenImage).toHaveAttribute('src', /hochbeete-abend/);
  await expect(page.locator('.article-header img')).toHaveCount(0);
  await expect(page.locator('.photo-gallery')).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Auf dieser Seite' }).getByRole('link')).toHaveText([
    'Gut miteinander Gärtnern', 'Bauen im Garten', 'Wasserversorgung', 'Garten abgeben',
  ]);
  await page.getByRole('link', { name: 'Bauvorhaben vorbereiten' }).click();
  await expect(page).toHaveURL(route('/mein-garten/bauen/'));
  await expect(page.locator('h1')).toHaveText('Bauen im Garten');
  await expect(page.locator('article p').getByRole('img', { name: /Spaten/ })).toHaveAttribute('src', /spaten-im-beet/);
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
  expect(visited.size).toBe(16);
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

test('news feed shows dated teasers beside the agenda and links to the full posts', async ({ page, isMobile }) => {
  await page.goto(route('/mein-garten/'));
  const indexWidth = await page.getByRole('navigation', { name: 'Auf dieser Seite' }).evaluate((index) => index.getBoundingClientRect().width);
  await page.goto(route('/termine/'));
  const agenda = page.locator('[data-upcoming]');
  const feed = page.getByRole('region', { name: 'Aktuelle Beiträge' });
  await expect(page.getByRole('navigation', { name: 'Auf dieser Seite' })).toHaveCount(0);
  await expect(page.getByText('Demokalender: Gartenaktionen')).toHaveCount(0);
  await expect(page.getByText(/Alle Termine, Uhrzeiten und Treffpunkte/)).toHaveCount(0);
  const [sidebar, content] = await Promise.all([agenda.boundingBox(), feed.boundingBox()]);
  if (!sidebar || !content) throw new Error('Terminliste und Beiträge müssen sichtbar sein.');
  expect(sidebar.width).toBe(indexWidth);
  if (isMobile) expect(sidebar.y + sidebar.height).toBeLessThanOrEqual(content.y);
  else expect(sidebar.x + sidebar.width).toBeLessThanOrEqual(content.x);

  const posts = feed.getByRole('article');
  await expect(page.locator('main article')).toHaveCount(4);
  await expect(posts.getByRole('heading')).toHaveText(['Das Gartenjahr in Bildern', 'Ein Blick in die Musterunterlagen', 'Noch keine bestätigten Termine', 'Das begleitet uns durch das Gartenjahr']);
  await expect(posts.locator('time')).toHaveText(['9. Dezember 2026', '9. Dezember 2026', '9. Dezember 2026', '8. Dezember 2026']);
  await expect(posts.first().getByRole('img')).toBeVisible();
  for (const post of await posts.all()) {
    const title = await post.getByRole('heading').innerText();
    const teaser = await post.locator('p:not(.post-meta)').innerText();
    expect(teaser.trim()).not.toBe('');
    await expect(post).toContainText('Von Redaktion der Website-Vorschau');
    await post.getByRole('link', { name: `Weiterlesen: ${title}` }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(title);
    await expect(page.locator('.lead')).toHaveText(teaser);
    if (title === 'Das Gartenjahr in Bildern') await expect(page.getByRole('figure')).toHaveCount(3);
    else await expect(page.locator('article .prose p').first()).not.toBeEmpty();
    await page.getByRole('link', { name: 'Zurück zu Neues & Termine' }).click();
    await expect(page).toHaveURL(route('/termine/'));
  }
});

test('calendar lists the next three entries and makes every appointment readable', async ({ page, javaScriptEnabled }) => {
  const now = javaScriptEnabled === false ? new Date() : new Date('2026-12-09T12:00:00Z');
  await page.clock.setFixedTime(now);
  await page.goto(route('/termine/'));
  const calendar = page.getByRole('complementary', { name: 'Termine', exact: true });
  await expect(calendar.getByRole('heading', { name: 'Nächste Termine', exact: true })).toBeVisible();
  const end = new Date(now);
  end.setUTCFullYear(end.getUTCFullYear() + 2);
  const fixtures = [
    ['2026-12-12T10:00+01:00', '12. Dezember', 'Dezember 2026', 'Winterbeete entdecken', 'Hochbeet im Beispielgarten'],
    ['2026-12-19T14:00+01:00', '19. Dezember', 'Dezember 2026', 'Zweige bestimmen', 'Obstwiese im Beispielgarten'],
    ['2027-01-09T11:00+01:00', '9. Januar', 'Januar 2027', 'Saatgut sortieren', 'Pflanztisch im Beispielgarten'],
    ['2027-01-23T14:30+01:00', '23. Januar', 'Januar 2027', 'Beete planen', 'Schautafel im Beispielgarten'],
    ['2027-04-10T10:00+02:00', '10. April', 'April 2027', 'Saatgut tauschen', 'Tauschtisch im Beispielgarten'],
    ['2027-04-24T14:30+02:00', '24. April', 'April 2027', 'Kräuter am Wegesrand', 'Kräuterbeet im Beispielgarten'],
    ['2027-05-08T11:00+02:00', '8. Mai', 'Mai 2027', 'Kompost entdecken', 'Schaukompost im Beispielgarten'],
    ['2027-05-22T15:00+02:00', '22. Mai', 'Mai 2027', 'Blüten für Wildbienen', 'Blumenwiese im Beispielgarten'],
  ].filter(([stamp]) => {
    const time = Date.parse(stamp);
    return now.getTime() < time + 60_000 && time < end.getTime();
  });
  const agenda = calendar.locator('[data-upcoming] li strong');
  await expect(agenda).toHaveText(fixtures.slice(0, 3).map(([, , , title]) => title));
  if (!fixtures.length) await expect(calendar.getByText(/keine Termine eingetragen/)).toBeVisible();
  if (javaScriptEnabled === false) {
    if (fixtures.length > 3) await calendar.getByText('Weitere Termine', { exact: true }).click();
    const items = calendar.getByRole('listitem');
    await expect(items).toHaveCount(fixtures.length);
    for (const [stamp, , , title, place] of fixtures) {
      const item = items.filter({ hasText: title });
      await expect(item).toContainText(place);
      await expect(item.locator('time')).toHaveAttribute('datetime', stamp.slice(0, 16));
    }
    return;
  }
  const firstMonth = calendar.getByRole('table', { name: 'Dezember 2026' });
  await expect(firstMonth).toBeVisible();
  const agendaBox = await calendar.locator('[data-upcoming]').boundingBox();
  const monthBox = await firstMonth.boundingBox();
  if (!agendaBox || !monthBox) throw new Error('Terminliste und Monat müssen sichtbar sein.');
  expect(agendaBox.y + agendaBox.height).toBeLessThanOrEqual(monthBox.y);
  await expect(calendar.getByRole('button', { name: 'Vorheriger Monat' })).toBeDisabled();
  for (const [stamp, day, month, title, place] of fixtures) {
    const table = calendar.getByRole('table', { name: month });
    for (let i = 0; i < 3 && !await table.isVisible(); i++) await calendar.getByRole('button', { name: 'Nächster Monat' }).click();
    const row = table.getByRole('row').filter({ has: page.getByRole('button', { name: title }) });
    const saturday = row.getByRole('cell').nth(5);
    await expect(saturday).toHaveAccessibleName(new RegExp(day));
    const button = saturday.getByRole('button', { name: title });
    await button.focus();
    await button.press('Enter');
    const details = calendar.getByRole('dialog', { name: 'Termindetails' });
    await expect(details).toContainText(title);
    await expect(details).toContainText(place);
    await expect(details.locator('time')).toHaveAttribute('datetime', stamp.slice(0, 16));
    await details.getByRole('button', { name: 'Schließen' }).click();
  }
  await calendar.getByRole('button', { name: 'Dieser Monat' }).click();
  await expect(firstMonth).toBeVisible();
});

test('calendar rolls across the two-year boundary and drops elapsed appointments', async ({ page, javaScriptEnabled }) => {
  test.skip(javaScriptEnabled === false, 'Ohne JavaScript gilt das Datum des statischen Builds.');
  for (const [now, titles] of [
    ['2024-12-12T09:00:00Z', []],
    ['2024-12-12T09:01:00Z', ['Winterbeete entdecken']],
    ['2027-05-08T09:00:00Z', ['Kompost entdecken', 'Blüten für Wildbienen']],
    ['2027-05-08T09:01:00Z', ['Blüten für Wildbienen']],
    ['2027-05-22T13:01:00Z', []],
  ] as const) {
    await page.clock.setFixedTime(new Date(now));
    await page.goto(route('/termine/'));
    await expect(page.locator('[data-upcoming] li strong')).toHaveText([...titles]);
    const month = page.locator('[data-month-view]');
    await expect(month.getByRole('table')).toBeVisible();
    if (now.startsWith('2024')) {
      const next = month.getByRole('button', { name: 'Nächster Monat' });
      for (let i = 0; i < 24; i++) await next.click();
      await expect(next).toBeDisabled();
    }
    const events = month.getByRole('table').getByRole('button');
    await expect(events).toHaveCount(titles.length);
    for (const title of titles) await expect(month.getByRole('button', { name: title })).toBeVisible();
  }
});

test('sample documents download and profiles introduce individuals', async ({ page }) => {
  await page.goto(route('/'));
  await page.getByRole('link', { name: /Formulare & Unterlagen/ }).click();
  await expect(page).toHaveURL(route('/verein/formulare/'));
  const documents = page.locator('article');
  await expect(documents.getByRole('heading', { level: 2 })).toHaveText([
    'Für Garteninteressierte', 'Für neue Mitglieder', 'Für Vereinsmitglieder', 'Für Pächterinnen und Pächter', 'Für Gäste des Vereinsheims',
  ]);
  await expect(documents.locator('a[download]')).toHaveText(['Satzung (TXT)', 'Bauantrag (TXT)', 'Mietanfrage Vereinsheim (TXT)']);
  await expect(documents.getByRole('row').filter({ hasText: 'Mitgliedsantrag' })).toContainText('nicht zum Download');
  await expect(documents.getByRole('link', { name: 'Hinweise zur Gartenordnung' })).toBeVisible();
  const downloaded = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Bauantrag (TXT)', exact: true }).click();
  expect((await downloaded).suggestedFilename()).toBe('bauantrag-muster.txt');

  await page.getByRole('link', { name: 'Direkt zu Kosten und Zahlungen' }).click();
  await expect(page).toHaveURL(route('/verein/formulare/#kosten-und-zahlungen'));
  await expect(page.locator('h1')).toHaveText('Formulare und Unterlagen');
  await expect(page.getByText('zum 1. Dezember', { exact: true })).toBeVisible();
  await page.getByRole('link', { name: 'Zurück zu Verein & Kontakt' }).click();
  const headings = await page.locator('article h2').allTextContents();
  expect(headings.slice(0, 3)).toEqual(['Das verbindet uns', 'Vorstand und Funktionäre', 'Die richtige Ansprechperson']);
  await expect(page.getByRole('navigation', { name: 'Auf dieser Seite' }).getByRole('link')).toHaveText(headings);
  await expect(page.locator('.photo-gallery')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Unterseite Formulare und Unterlagen' })).toHaveAttribute('href', './formulare/');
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

test('former garden bookmarks lead to the moved club resources', async ({ page }) => {
  for (const [oldPath, target] of [
    ['/mein-garten/kosten/', '/verein/formulare/#kosten-und-zahlungen'],
    ['/verein/kosten/', '/verein/formulare/#kosten-und-zahlungen'],
    ['/mein-garten/formulare/', '/verein/formulare/'],
  ]) {
    await page.goto(route(oldPath));
    await expect(page).toHaveURL(route(target));
  }
});

test('photo galleries show every garden photo with a caption', async ({ page }) => {
  const sources = new Set<string>();
  for (const [path, count] of [['/termine/gartenjahr-in-bildern/', 3], ['/garten-bekommen/', 2]] as const) {
    await page.goto(route(path));
    const gallery = page.locator('.photo-gallery');
    const title = await gallery.getByRole('heading', { level: 2 }).innerText();
    await expect(page.getByRole('navigation', { name: 'Auf dieser Seite' }).getByRole('link', { name: title })).toHaveAttribute('href', '#bilder');
    const figures = gallery.getByRole('figure');
    await expect(figures).toHaveCount(count);
    for (const figure of await figures.all()) {
      await expect(figure.locator('figcaption')).not.toBeEmpty();
      sources.add(await figure.getByRole('img').getAttribute('src') ?? '');
    }
  }
  expect(sources.size).toBe(5);
});

test('key pages pass automated accessibility checks', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name === 'no-javascript', 'Axe needs script execution; navigation is tested separately without JavaScript.');
  for (const path of ['/', '/mein-garten/', '/garten-bekommen/', '/verein/formulare/', '/termine/', '/verein/']) {
    await page.goto(route(path));
    if (path === '/termine/') await expect(page.locator('[data-month-view]').getByRole('table')).toBeVisible();
    const result = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa']).analyze();
    expect(result.violations, `${path}: ${JSON.stringify(result.violations)}`).toEqual([]);
  }
});
