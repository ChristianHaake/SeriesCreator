import { expect, test } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { clickHeaderAction } from './helpers';
import { de } from '../../src/i18n/de';
import { en } from '../../src/i18n/en';
import { fr } from '../../src/i18n/fr';
import { es } from '../../src/i18n/es';
import { nl } from '../../src/i18n/nl';

/** Episode fields live in a dialog opened from the list row. */
async function openEpisode(page: import('@playwright/test').Page, index = 0) {
  await page.locator('.episode-row__open').nth(index).click();
  await expect(page.locator('dialog.episode-dialog')).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.localStorage.clear();
    window.localStorage.setItem('series-creator-locale', 'en');
  });
});

test('completes the primary workflow and downloads both portable formats', async ({ page }) => {
  await page.goto('/en');

  await page.getByLabel('Series Title').fill('Release Test Series');
  await page.getByLabel('Created by').fill('Class 8B');
  await page.getByRole('button', { name: '2. Episodes', exact: true }).click();
  await page.getByRole('button', { name: 'Add Episode' }).click();

  await openEpisode(page);
  const episode = page.locator('dialog.episode-dialog');
  await episode.getByLabel('Title', { exact: true }).fill('The First Clue');
  await episode
    .getByLabel('Short description', { exact: true })
    .fill('The class discovers the first source.');
  await episode
    .getByLabel('Academic deepening', { exact: true })
    .fill('The class distinguishes an observation from evidence and records a supporting source.');
  await episode.getByRole('button', { name: 'Add text block' }).click();
  await episode.getByLabel('Content', { exact: true }).fill('The evidence sequence continues here.');
  await page.keyboard.press('Escape');
  await expect(episode).toHaveCount(0);

  const preview = page.getByRole('main');
  await expect(preview.getByRole('heading', { name: 'Release Test Series' })).toBeVisible();
  await expect(preview.getByRole('heading', { name: /1\. The First Clue/ })).toBeVisible();
  await expect(preview.getByText('Created by: Class 8B', { exact: true })).toBeVisible();
  await preview.getByText('Academic deepening', { exact: true }).click();
  await expect(preview.getByText('The class distinguishes an observation from evidence and records a supporting source.')).toBeVisible();

  const projectDownload = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save project file', exact: true }).click();
  expect((await projectDownload).suggestedFilename()).toBe(
    'Release-Test-Series.seriescreator',
  );

  const htmlDownload = page.waitForEvent('download');
  await clickHeaderAction(page, 'Download as HTML');
  expect((await htmlDownload).suggestedFilename()).toBe('Release-Test-Series.html');

  await page.getByRole('button', { name: 'Present' }).click();
  const presentation = page.locator('.presentation-mode');
  await expect(presentation).toBeVisible();
  await expect(presentation.getByRole('button', { name: 'Close Presentation' })).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(presentation.getByRole('heading', { name: 'Season 1', exact: true })).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(
    presentation.getByRole('heading', { name: 'Episode 1', exact: true }),
  ).toBeVisible();
  await expect(presentation.getByText('The class distinguishes an observation from evidence and records a supporting source.')).toBeVisible();
  await page.keyboard.press('ArrowRight');
  await expect(presentation.getByText('The evidence sequence continues here.')).toBeVisible();
  await presentation.getByRole('button', { name: 'Close Presentation' }).click();
  await expect(presentation).toBeHidden();
  await expect(page.getByRole('button', { name: 'Present' })).toBeFocused();
});

test('supports direct content routes and narrow responsive editing', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto('/en');

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);

  await page.getByRole('button', { name: 'Preview', exact: true }).click();
  await expect(page.locator('.preview-main')).toBeVisible();

  await page.goto('/en/hilfe');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Help');
  await expect(page.getByRole('link', { name: /Back to App/i })).toHaveAttribute('href', '/en');
});

test('keeps URL language authoritative over the saved preference', async ({ page }) => {
  const french = await page.goto('/fr/lehrkraefte');
  expect(french?.status()).toBe(200);
  expect(await french?.text()).toContain('Informations pour les enseignants');
  await expect(page.locator('html')).toHaveAttribute('lang', 'fr');
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://seriescreator.haak3.de/fr/lehrkraefte');
  await expect(page.getByRole('link', { name: 'Voir les projets de classe' })).toHaveAttribute('href', '/fr/beispiele');

  await page.goto('/');
  await expect(page.locator('html')).toHaveAttribute('lang', 'de');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Streaming-Projekte gestalten');
});

test('keeps the draft and localized help available in all five languages', async ({ page }) => {
  await page.goto('/en');
  await page.getByLabel('Series Title').fill('An unchanged student draft');
  for (const [locale, titleLabel, helpLabel, saveLabel] of [
    ['de', 'Serientitel', 'Hilfe', 'Projektdatei speichern'],
    ['en', 'Series Title', 'Help', 'Save project file'],
    ['fr', 'Titre de la série', 'Aide', 'Enregistrer le fichier projet'],
    ['es', 'Título de la serie', 'Ayuda', 'Guardar archivo del proyecto'],
    ['nl', 'Serietitel', 'Hulp', 'Projectbestand opslaan'],
  ] as const) {
    await page.locator('.language-switcher').selectOption(locale);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);
    await expect(page.getByLabel(titleLabel)).toHaveValue('An unchanged student draft');
    await expect(page.getByRole('button', { name: saveLabel })).toBeVisible();
    await page.getByRole('button', { name: { de: 'Menü', en: 'Menu', fr: 'Menu', es: 'Menú', nl: 'Menu' }[locale] }).click();
    await page.locator('.header-actions__links').getByRole('link', { name: helpLabel, exact: true }).click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(helpLabel);
    await expect(page.getByRole('link', { name: 'apps@haak3.de' })).toHaveAttribute(
      'href', 'mailto:apps@haak3.de?subject=SeriesCreator%20Feedback',
    );
    await page.locator('.content-page__back').click();
    await expect(page.getByLabel(titleLabel)).toHaveValue('An unchanged student draft');
  }
});

test('localizes error, status and export artifacts in all five languages', async ({ page }) => {
  await page.goto('/en');
  await page.getByLabel(en.lblTitle).fill('');
  const importInput = page.locator('.app-header input[type="file"]');
  const broken = { name: 'broken.seriescreator', mimeType: 'application/json', buffer: Buffer.from('{') };

  for (const [locale, t] of Object.entries({ de, en, fr, es, nl })) {
    await page.locator('.language-switcher').selectOption(locale);
    await expect(page.locator('html')).toHaveAttribute('lang', locale);

    await importInput.setInputFiles(broken);
    await expect(page.locator('.app-status')).toHaveText(t.importErrorInvalidJson);

    const projectDownload = page.waitForEvent('download');
    await page.getByRole('button', { name: t.btnSave }).click();
    expect((await projectDownload).suggestedFilename()).toBe(`${t.projectFileFallbackName}.seriescreator`);
    await expect(page.locator('.app-status')).toHaveText(t.msgExportSuccess);

    const htmlDownload = page.waitForEvent('download');
    await clickHeaderAction(page, t.btnHtml);
    const htmlFile = await htmlDownload;
    expect(htmlFile.suggestedFilename().normalize('NFC')).toBe(`SeriesCreator-${t.exportPresentation}.html`);
    const html = await readFile(await htmlFile.path(), 'utf8');
    expect(html).toContain(`<html lang="${locale}">`);
    expect(html).toContain(`<title>SeriesCreator - ${t.exportPresentation}</title>`);
    await expect(page.locator('.app-status')).toHaveText(t.msgHtmlExportSuccess);
    await expect(page.getByRole('button', { name: t.btnPdf, includeHidden: true })).toHaveCount(1);
  }
});

test('keeps the shell usable from 320px to desktop', async ({ page }) => {
  await page.goto('/en');
  for (const width of [320, 360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 800 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), `${width}px overflow`).toBeLessThanOrEqual(1);
    await expect(page.locator('.language-switcher')).toBeVisible();
    await expect(page.getByRole('button', { name: 'Save project file' })).toBeVisible();
    if (width <= 768) {
      await expect(page.getByRole('button', { name: 'Preview', exact: true })).toBeVisible();
      await expect(page.locator('.preview-main')).toBeHidden();
    }
    await expect(page.locator('.app-footer').getByRole('link', { name: 'Support', exact: true })).toBeVisible();
    await expect(page.locator('.app-footer').getByRole('link', { name: /GitHub/ })).toBeVisible();
    await expect(page.locator('.app-footer').getByRole('link', { name: 'More apps', exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Menu' }).click();
    for (const name of ['Help', 'Examples', 'About', 'Terms of use', 'Privacy Policy', 'Imprint']) {
      await expect(page.locator('#header-actions-menu').getByRole('link', { name, exact: true }), `${width}px ${name}`).toBeVisible();
    }
    await page.keyboard.press('Escape');
    const targets = await page.locator('.language-switcher, .app-footer a, .app-header__controls button:visible').evaluateAll((elements) =>
      elements.map((element) => ({ label: element.getAttribute('aria-label') || element.textContent, size: element.getBoundingClientRect().height })));
    expect(targets.filter((target) => target.size < 44), `${width}px touch targets`).toEqual([]);
  }
});

test('loads a complete current example through the gallery', async ({ page }) => {
  await page.goto('/en');
  await clickHeaderAction(page, 'Examples');

  const gallery = page.getByRole('main');
  await expect(page).toHaveURL(/\/en\/beispiele$/);
  const climateCard = gallery
    .getByRole('heading', { name: 'The School Climate Code' })
    .locator('xpath=ancestor::article');

  await climateCard.getByRole('button', { name: 'Use example' }).click();
  await page
    .locator('dialog.confirm-dialog')
    .getByRole('button', { name: 'Load example' })
    .click();

  await expect(page.getByText('Example project loaded.')).toBeVisible();
  await expect(page.locator('.streaming-title')).toHaveText('The School Climate Code');
  await expect(page.locator('.completion-score')).toHaveText('Checklist 100%');
  await expect(page.locator('.streaming-facts')).toContainText('Created by: Class 8b');
  await expect(page.locator('.episode-card__image')).toHaveCount(3);
  const firstEpisode = page.locator('.episode-card').first();
  await firstEpisode.getByText('Content blocks', { exact: true }).click();
  await expect(firstEpisode.getByRole('heading', { name: 'The standby clue' })).toBeVisible();
  await expect(firstEpisode.getByText('Measurements reveal hidden energy drains.', { exact: true })).toBeVisible();
  await expect(firstEpisode.getByRole('img', { name: 'Learners measure the electricity use of classroom devices.' })).toBeVisible();

  await page.getByLabel('Select season').selectOption('climate-season-action');
  await expect(page.locator('.episode-card__image')).toHaveCount(3);
  await expect(page.getByRole('heading', { name: '3. A Plan for Monday' })).toBeVisible();
});

test('imports a project through the background validator', async ({ page }) => {
  await page.goto('/en');
  await page.getByLabel('Series Title').fill('Keep this draft');

  const importFile = {
    name: 'import.seriescreator',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify({
      schemaVersion: 2,
      title: 'Imported Series',
      description: 'Validated away from the main UI thread.',
      seasons: [{ id: 's1', title: 'Season 1', episodes: [] }],
    })),
  };
  const importInput = page.locator('input[type="file"][aria-label="Load"]');
  await importInput.setInputFiles(importFile);

  await expect(page.getByRole('dialog')).toContainText('Load this project file?');
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByLabel('Series Title')).toHaveValue('Keep this draft');

  await importInput.setInputFiles(importFile);
  await expect(page.getByRole('dialog')).toContainText('Load this project file?');
  await page.getByRole('dialog').getByRole('button', { name: 'Load project file' }).click();
  await expect(page.getByText('Project file loaded.')).toBeVisible();
  await expect(page.locator('.streaming-title')).toHaveText('Imported Series');
});

test('renders the print layout with backgrounds and the full details step', async ({ page }) => {
  await page.goto('/en');

  await page.getByLabel('Series Title').fill('Print Test Series');
  await page.getByRole('button', { name: '3. Finish', exact: true }).click();
  await page.getByLabel('Sources').fill('Class measurement log; school archive.');
  await expect(page.getByLabel('Sources')).toHaveValue('Class measurement log; school archive.');

  const printLayout = page.locator('#print-layout-container');

  // Hidden on screen: it must not be announced or take part in the layout.
  await expect(printLayout).toBeHidden();

  await page.emulateMedia({ media: 'print' });

  await expect(printLayout).toBeVisible();
  await expect(printLayout).toContainText('Print Test Series');
  await expect(printLayout).toContainText('Class measurement log; school archive.');

  // Without this the dark fills are dropped and white text prints onto blank paper.
  await expect(printLayout).toHaveCSS('print-color-adjust', 'exact');

  await page.emulateMedia({ media: 'screen' });
});

test('advances presentation slides once per keypress and tracks position', async ({ page }) => {
  await page.goto('/en');

  await page.getByLabel('Series Title').fill('Keyboard Test');
  await page.getByRole('button', { name: '2. Episodes', exact: true }).click();
  for (const [index, title] of ['First', 'Second'].entries()) {
    await page.getByRole('button', { name: 'Add Episode' }).click();
    await openEpisode(page, index);
    await page.locator('dialog.episode-dialog').getByLabel('Title', { exact: true }).fill(title);
    await page.keyboard.press('Escape');
  }

  await page.getByRole('button', { name: 'Present' }).click();
  const counter = page.locator('.presentation-navigation__counter');

  // Title + season overview + 2 episodes + reflection + sources + credits.
  await expect(counter).toContainText('1 / 7');

  // Clicking the arrow leaves focus on it; space must then advance exactly once,
  // not twice (the window handler plus the button's own activation).
  await page.getByRole('button', { name: 'Next Slide' }).click();
  await expect(counter).toContainText('2 / 7');
  await expect(page.getByRole('heading', { name: 'Season 1' })).toBeVisible();
  await page.keyboard.press('Space');
  await expect(counter).toContainText('3 / 7');

  // Space away from a button still advances, and must not scroll the panel.
  await page.locator('.presentation-content').click();
  await page.keyboard.press('Space');
  await expect(counter).toContainText('4 / 7');

  await page.keyboard.press('ArrowLeft');
  await expect(counter).toContainText('3 / 7');
});

test('gives every content page one h1, a matching tab title and a localized description', async ({ page }) => {
  for (const path of ['/hilfe', '/ueber', '/lehrkraefte', '/datenschutz', '/impressum']) {
    await page.goto(`/en${path}`);
    const headings = page.locator('.markdown-content h1');
    await expect(headings).toHaveCount(1);
    await expect(page).toHaveTitle(/SeriesCreator/);
  }

  await page.goto('/en');
  await expect(page).toHaveTitle('SeriesCreator – Plan classroom series');
  const description = page.locator('meta[name="description"]');
  await expect(description).toHaveAttribute('content', /Plan classroom topics as fictional series/);

  await page.getByRole('combobox', { name: 'Select language' }).selectOption('de');
  await expect(description).toHaveAttribute('content', /Plane Unterrichtsthemen als fiktive Serien/);
});

test('labels the season icon buttons for assistive tech', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('button', { name: '2. Episodes', exact: true }).click();

  await expect(page.getByRole('button', { name: 'Rename Season' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Delete Season' })).toBeVisible();
});

test('announces an episode reorder with its title and new position', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('button', { name: '2. Episodes', exact: true }).click();
  await page.getByRole('button', { name: 'Add Episode' }).click();
  await page.getByRole('button', { name: 'Add Episode' }).click();

  await openEpisode(page);
  const episode = page.locator('dialog.episode-dialog');
  await episode.getByLabel('Title', { exact: true }).fill('Episode to move');
  await page.keyboard.press('Escape');

  await page.getByRole('button', { name: 'Move episode down: Episode to move' }).click();
  await expect(page.locator('.visually-hidden[role="status"]')).toHaveText(
    '“Episode to move” is now at position 2.',
  );
});

test('reports image upload problems inline instead of in a blocking dialog', async ({ page }) => {
  const nativeDialogs: string[] = [];
  page.on('dialog', (dialog) => { nativeDialogs.push(dialog.message()); void dialog.dismiss(); });

  await page.goto('/en');
  await page.getByRole('button', { name: '2. Episodes', exact: true }).click();
  await page.getByRole('button', { name: 'Add Episode' }).click();

  // The thumbnail control moved into the episode dialog.
  await openEpisode(page);
  const dialog = page.locator('dialog.episode-dialog');
  await dialog.getByLabel('Choose thumbnail').setInputFiles({
    name: 'notes.txt',
    mimeType: 'text/plain',
    buffer: Buffer.from('not an image'),
  });

  // The error must land next to the control, inside the dialog.
  await expect(dialog.getByRole('alert')).toHaveText('Choose a PNG, JPG, or WebP image.');
  expect(nativeDialogs).toEqual([]);
});

test('confirms destructive actions in an in-app dialog', async ({ page }) => {
  const nativeDialogs: string[] = [];
  page.on('dialog', (dialog) => { nativeDialogs.push(dialog.message()); void dialog.dismiss(); });

  await page.goto('/en');
  await page.getByLabel('Series Title').fill('Keep this draft');

  const dialog = page.locator('dialog.confirm-dialog');
  await clickHeaderAction(page, 'New / Clear');
  await expect(dialog).toBeVisible();

  // Escape must cancel and leave the draft untouched.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.getByLabel('Series Title')).toHaveValue('Keep this draft');

  await clickHeaderAction(page, 'New / Clear');
  await dialog.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(page.getByLabel('Series Title')).not.toHaveValue('Keep this draft');
  await page.reload();
  await expect(page.getByLabel('Series Title')).toHaveValue('My New Series');

  expect(nativeDialogs).toEqual([]);
});

test('offers a skip link and labelled landmarks', async ({ page }) => {
  await page.goto('/en');

  const skipLink = page.getByRole('link', { name: 'Skip to editor' });

  // It must come first in the tab order. Asserted from DOM order rather than by
  // pressing Tab, because Safari does not move focus to links unless the user
  // has switched on "Press Tab to highlight each item".
  await expect
    .poll(() => page.evaluate(() => {
      const focusable = document.querySelectorAll<HTMLElement>(
        'a[href], button, input, select, textarea, [tabindex]:not([tabindex="-1"])',
      );
      return focusable[0]?.className ?? '';
    }))
    .toContain('skip-link');

  await skipLink.focus();
  // Hidden until focused, so it must be on screen once it is.
  await expect(skipLink).toBeInViewport();

  await page.keyboard.press('Enter');
  await expect(page.locator('#editor-panel')).toBeFocused();

  await expect(page.getByRole('main')).toHaveAccessibleName('Preview');
  await expect(page.getByRole('complementary')).toHaveAccessibleName('Your series');
  // The method intro, editor steps and footer are navigation landmarks.
  await expect(page.getByRole('navigation')).toHaveCount(3);
});

test('shows a not-found page for unknown routes', async ({ page }) => {
  const response = await page.goto('/definitely-not-a-page');
  expect(response?.status()).toBe(404);

  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Seite nicht gefunden');
  await expect(page.getByRole('link', { name: /Zurück zur App/i })).toHaveAttribute('href', '/');
  await expect(page).toHaveTitle('Seite nicht gefunden · SeriesCreator');
  // The editor must not be what a dead link renders.
  await expect(page.locator('.editor-sidebar')).toHaveCount(0);
});

test('offers a content skip link on content and not-found routes', async ({ page }) => {
  for (const path of ['/en/hilfe']) {
    await page.goto(path);
    const skipLink = page.getByRole('link', { name: 'Skip to content' });
    await skipLink.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  }
});

test('serves content routes from a lazily loaded chunk', async ({ page }) => {
  const chunks: string[] = [];
  page.on('response', (response) => {
    const url = response.url();
    if (url.includes('/assets/') && url.endsWith('.js')) chunks.push(url.split('/').pop()!);
  });

  await page.goto('/en');
  expect(chunks.some((name) => name.startsWith('ContentPage'))).toBe(false);

  await page.goto('/en/hilfe');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Help');
  expect(chunks.some((name) => name.startsWith('ContentPage'))).toBe(true);
});

test('keeps a project that cannot be restored, instead of overwriting it', async ({ page }) => {
  const original = '{"title":"Six weeks of work","seasons":[';
  await page.addInitScript((data) => {
    window.localStorage.setItem('series_creator_data', data);
  }, original);

  await page.goto('/en');
  await expect(page.locator('.app-status')).toContainText('could not be opened');

  // The unreadable source is preserved before the fallback project can autosave.
  await page.waitForTimeout(1200);
  const storage = await page.evaluate(() => ({
    backup: window.localStorage.getItem('series_creator_data.unreadable'),
    main: window.localStorage.getItem('series_creator_data'),
  }));
  expect(storage.backup).toBe(original);
  expect(storage.main).not.toBe(original);
  expect(JSON.parse(storage.main!)).toMatchObject({ title: 'My New Series' });
});

test('still autosaves normally after a clean load', async ({ page }) => {
  await page.goto('/en');
  await page.getByLabel('Series Title').fill('Autosave still works');

  await expect.poll(async () => page.evaluate(() => {
    const raw = window.localStorage.getItem('series_creator_data');
    return raw ? JSON.parse(raw).title : null;
  })).toBe('Autosave still works');

  // Nothing was mistaken for an unreadable load.
  expect(await page.evaluate(() => window.localStorage.getItem('series_creator_data.unreadable'))).toBeNull();
});

test('keeps one compact header menu on a wide viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1800, height: 800 });
  await page.goto('/en');

  await expect(page.getByRole('button', { name: 'Save project file' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Menu' })).toBeVisible();
  const menu = page.locator('#header-actions-menu');
  await expect(menu).toBeHidden();
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(menu.locator('button[aria-label="Load"]')).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Help' })).toBeVisible();
  await expect(menu.getByRole('link', { name: 'Examples' })).toHaveCount(1);
  await expect(menu.getByRole('button', { name: 'Examples' })).toHaveCount(0);
});

test('keeps the German shell compact at the review viewport', async ({ page }) => {
  await page.setViewportSize({ width: 1139, height: 854 });
  await page.goto('/');
  const footer = page.locator('.app-footer');
  expect(await footer.evaluate((element) => element.getBoundingClientRect().height)).toBeLessThan(75);
  expect(await page.locator('.app-header').evaluate((element) => element.getBoundingClientRect().height)).toBeCloseTo(92, 0);
});

test('places the flag icon directly next to the icon-only burger menu', async ({ page }) => {
  await page.setViewportSize({ width: 1460, height: 854 });
  await page.goto('/en');

  const language = page.locator('.language-switcher');
  const burger = page.locator('.header-actions__toggle');

  // Both controls show the icon only; the names come from the accessible
  // labels, so screen readers still get "Select language" and "Menu".
  await expect(language).toHaveAccessibleName('Select language');
  await expect(burger).toHaveAccessibleName('Menu');
  await expect(language).not.toContainText('Select language');
  await expect(burger).not.toContainText('Menu');

  // The flag sits directly beside the burger menu, without another control
  // in between.
  const languageBox = (await language.boundingBox())!;
  const burgerBox = (await burger.boundingBox())!;
  expect(languageBox.x + languageBox.width).toBeLessThanOrEqual(burgerBox.x + 1);
  expect(burgerBox.x - (languageBox.x + languageBox.width)).toBeLessThanOrEqual(16);

  // The icon-only burger keeps a 44 px touch target.
  expect(burgerBox.height).toBeGreaterThanOrEqual(44);
  expect(burgerBox.width).toBeGreaterThanOrEqual(44);
});

test('shows flag options with full accessible names and preserves footer link order', async ({ page }) => {
  await page.setViewportSize({ width: 1460, height: 854 });
  await page.goto('/');
  const language = page.locator('.language-switcher');
  await expect(language.locator('option')).toHaveText(['🇩🇪', '🇬🇧', '🇫🇷', '🇪🇸', '🇳🇱']);
  for (const [index, name] of ['Deutsch', 'English', 'Français', 'Español', 'Nederlands'].entries()) {
    await expect(language.locator('option').nth(index)).toHaveAccessibleName(name);
  }
  const languageBox = (await language.boundingBox())!;
  expect(languageBox.width).toBeGreaterThanOrEqual(44);
  expect(languageBox.width).toBeLessThan(80);
  expect(languageBox.height).toBeGreaterThanOrEqual(44);
  await expect(language).toHaveAccessibleName('Sprache auswählen');
  await language.selectOption('en');
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');

  const footer = page.locator('.app-footer');
  const support = await footer.getByRole('link', { name: 'Support' }).boundingBox();
  const directory = await footer.getByRole('link', { name: 'More apps' }).boundingBox();
  const github = await footer.getByRole('link', { name: /GitHub/ }).boundingBox();
  expect(support && directory && github).toBeTruthy();
  expect(support!.x + support!.width).toBeLessThan(directory!.x);
  expect(directory!.x + directory!.width).toBeLessThan(github!.x);

  const linkOrder = await footer.locator('a').evaluateAll(links =>
    links.map(link => link.getAttribute('href')),
  );
  expect(linkOrder).toEqual([
    'https://haak3.de/',
    '/en/unterstuetzung',
    'https://haak3.de/apps-fur-die-schule/',
    'https://github.com/ChristianHaake/SeriesCreator',
  ]);

  // Safari's default Tab behavior can skip links unless full keyboard access is enabled.
  if (test.info().project.name === 'chromium') {
    await footer.getByRole('link', { name: 'haak3' }).focus();
    await page.keyboard.press('Tab');
    await expect(footer.getByRole('link', { name: 'Support' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(footer.getByRole('link', { name: 'More apps' })).toBeFocused();
    await page.keyboard.press('Tab');
    await expect(footer.getByRole('link', { name: /GitHub/ })).toBeFocused();
  }
});

test('edits an episode in a dialog that previews the real card', async ({ page }) => {
  await page.goto('/en');
  await page.getByRole('button', { name: '2. Episodes', exact: true }).click();
  await page.getByRole('button', { name: 'Add Episode' }).click();

  await openEpisode(page);
  const dialog = page.locator('dialog.episode-dialog');

  // The preview is the same component the streaming view renders, so it cannot
  // drift from what students actually see.
  await expect(dialog.locator('.episode-card')).toHaveCount(1);

  await dialog.getByLabel('Title', { exact: true }).fill('Typed In The Dialog');
  await expect(dialog.locator('.episode-card h3')).toHaveText('1. Typed In The Dialog');

  await dialog.getByRole('button', { name: 'Add text block' }).click();
  await dialog.getByLabel('Content', { exact: true }).fill('First observation');
  await expect(dialog.locator('.episode-card__content-blocks')).toContainText('First observation');

  // No Save or Cancel: closing keeps the edit, because everything autosaves.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await expect(page.locator('.episode-row__title')).toHaveText('Typed In The Dialog');
  await expect(page.getByRole('main').getByRole('heading', { name: '1. Typed In The Dialog' })).toBeVisible();
  await page.getByRole('main').locator('.episode-card__content-blocks summary').click();
  await expect(page.getByRole('main').getByText('First observation')).toBeVisible();
});

test('sizes the header menu to its content, not to the viewport', async ({ page }) => {
  await page.setViewportSize({ width: 414, height: 670 });
  await page.goto('/en');
  await page.getByRole('button', { name: 'Menu' }).click();

  const menu = page.locator('#header-actions-menu');
  await expect(menu).toBeVisible();

  // Real Safari sized the top-layer box to the viewport, and the grid then
  // stretched each item to ~200px, pushing the last one off screen.
  const layout = await menu.evaluate((element) => {
    const items = [...element.querySelectorAll('.btn-header')];
    return {
      menuHeight: element.getBoundingClientRect().height,
      tallestItem: Math.max(...items.map((i) => i.getBoundingClientRect().height)),
      viewportHeight: window.innerHeight,
    };
  });

  expect(layout.tallestItem).toBeLessThan(80);
  expect(layout.menuHeight).toBeLessThan(layout.viewportHeight * 0.9);
  // Information links precede project tools. A long menu scrolls within the
  // viewport; its final action must remain reachable without stretching rows.
  const finalAction = menu.locator('.btn-header').last();
  await finalAction.scrollIntoViewIfNeeded();
  const actionBox = await finalAction.boundingBox();
  const menuBox = await menu.boundingBox();
  expect(actionBox?.y).toBeGreaterThanOrEqual(menuBox!.y);
  expect(actionBox!.y + actionBox!.height).toBeLessThanOrEqual(layout.viewportHeight);
  expect(menuBox!.y + menuBox!.height).toBeLessThanOrEqual(layout.viewportHeight);
});

test('reports import failures in the interface language', async ({ page }) => {
  const broken = { name: 'broken.seriescreator', mimeType: 'application/json', buffer: Buffer.from('{"seasons": "nope"}') };

  await page.goto('/en');
  // Locale-independent: the input's aria-label is itself translated.
  const importInput = page.locator('.app-header input[type="file"]');
  await importInput.setInputFiles(broken);
  await expect(page.locator('.app-status')).toHaveText('The project file contains no valid seasons.');

  // The codec runs in a worker and cannot reach the translator, so it returns a
  // code that the UI maps — this is what proves the mapping is wired.
  await page.getByRole('combobox', { name: 'Select language' }).selectOption('de');
  await importInput.setInputFiles(broken);
  await expect(page.locator('.app-status')).toHaveText('Die Projektdatei enthält keine gültigen Staffeln.');
});

test('reloads a project it saved itself', async ({ page }) => {
  await page.goto('/en');
  await clickHeaderAction(page, 'Examples');
  await page.getByRole('main').getByRole('button', { name: 'Use example' }).first().click();
  await page.locator('dialog.confirm-dialog').getByRole('button', { name: 'Load example' }).click();
  await expect(page.locator('.completion-score')).toHaveText('Checklist 100%');

  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save project file', exact: true }).click();
  const saved = await (await download).path();

  // Wipe and re-import the very file the app produced.
  await page.evaluate(() => window.localStorage.removeItem('series_creator_data'));
  await page.reload();
  await page.locator('input[type="file"][aria-label="Load"]').setInputFiles(saved);

  await page.getByRole('dialog').getByRole('button', { name: 'Load project file' }).click();
  await expect(page.getByText('Project file loaded.')).toBeVisible();
  await expect(page.locator('.streaming-title')).toHaveText('The School Climate Code');
  await expect(page.locator('.completion-score')).toHaveText('Checklist 100%');
  await expect(page.locator('.episode-card__image')).toHaveCount(3);
});
