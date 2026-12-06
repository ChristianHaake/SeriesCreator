import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { clickHeaderAction } from './helpers';
import { de } from '../../src/i18n/de';
import { en } from '../../src/i18n/en';
import { fr } from '../../src/i18n/fr';
import { es } from '../../src/i18n/es';
import { nl } from '../../src/i18n/nl';

// Every content route, plus the app itself. These are the surfaces the release
// suite already exercises, so a violation here is a real regression.
const CONTENT_ROUTES = [
  '/unterstuetzung',
  '/hilfe',
  '/ueber',
  '/lehrkraefte',
  '/verantwortungsvoll',
  '/nutzungsbedingungen',
  '/datenschutz',
  '/impressum',
];

function audit(page: Parameters<typeof AxeBuilder>[0]['page']) {
  return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);
}

const dictionaries = { de, en, fr, es, nl };

for (const locale of ['en', 'de', 'fr', 'es', 'nl'] as const) {
  test.describe(`locale ${locale}`, () => {
    test.beforeEach(async ({ page }) => {
      await page.addInitScript((value) => {
        window.localStorage.clear();
        window.localStorage.setItem('series-creator-locale', value);
      }, locale);
    });

    test('the editor has no accessibility violations', async ({ page }) => {
      await page.goto(locale === 'de' ? '/' : `/${locale}`);
      const results = await audit(page).analyze();
      expect(results.violations).toEqual([]);
    });

    test('the editor with a loaded example has no accessibility violations', async ({ page }) => {
      await page.goto(locale === 'de' ? '/' : `/${locale}`);
      await clickHeaderAction(page, dictionaries[locale].btnExamples);
      await page
        .getByRole('main')
        .getByRole('button', { name: dictionaries[locale].btnUseExample })
        .first()
        .click();
      await page
        .locator('dialog.confirm-dialog')
        .getByRole('button', { name: dictionaries[locale].btnLoadExample })
        .click();
      await expect(page.locator('.streaming-title')).not.toBeEmpty();

      const results = await audit(page).analyze();
      expect(results.violations).toEqual([]);
    });

    test('the content pages have no accessibility violations', async ({ page }) => {
      for (const route of CONTENT_ROUTES) {
        await page.goto(locale === 'de' ? route : `/${locale}${route}`);
        const results = await audit(page).analyze();
        expect(results.violations, `${route} (${locale})`).toEqual([]);
      }
    });
  });
}

// Surfaces that only exist after an interaction, so a route sweep never sees
// them. axe cannot judge contrast over the hero's background image and reports
// those nodes as "incomplete" rather than failing — that case is covered by the
// pixel-sampled measurement recorded in the click-test.
test.describe('interactive surfaces', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => {
      window.localStorage.clear();
      window.localStorage.setItem('series-creator-locale', 'en');
    });
    await page.goto('/en');
  });

  test('presentation mode has no accessibility violations', async ({ page }) => {
    await page.getByRole('button', { name: 'Present' }).click();
    await expect(page.locator('.presentation-mode')).toBeVisible();

    const results = await audit(page).analyze();
    expect(results.violations).toEqual([]);
  });

  test('the confirmation dialog has no accessibility violations', async ({ page }) => {
    await clickHeaderAction(page, 'New / Clear');
    await expect(page.locator('dialog.confirm-dialog')).toBeVisible();

    const results = await audit(page).analyze();
    expect(results.violations).toEqual([]);
  });

  test('the episode editor dialog has no accessibility violations', async ({ page }) => {
    await page.getByRole('button', { name: '2. Episodes', exact: true }).click();
    await page.getByRole('button', { name: 'Add Episode' }).click();
    await page.locator('.episode-row__open').first().click();
    await expect(page.locator('dialog.episode-dialog')).toBeVisible();

    const results = await audit(page).analyze();
    expect(results.violations).toEqual([]);
  });

  test('the example gallery has no accessibility violations', async ({ page }) => {
    await clickHeaderAction(page, 'Examples');
    await expect(page.getByRole('main').getByRole('heading', { name: 'Examples in the app' })).toBeVisible();

    const results = await audit(page).analyze();
    expect(results.violations).toEqual([]);
  });

  test('the editor has no accessibility violations on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.reload();

    const results = await audit(page).analyze();
    expect(results.violations).toEqual([]);
  });
});
