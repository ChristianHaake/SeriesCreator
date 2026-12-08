import { expect, test, type Page } from '@playwright/test';
import { de } from '../../src/i18n/de';
import { en } from '../../src/i18n/en';
import { fr } from '../../src/i18n/fr';
import { es } from '../../src/i18n/es';
import { nl } from '../../src/i18n/nl';
import { getExampleProjects } from '../../src/domain/exampleProjects';
import type { Language } from '../../src/i18n';
import { clickHeaderAction } from './helpers';

async function chooseClimate(page: Page) {
  await page.getByRole('main').getByRole('button', { name: en.btnUseExample, exact: true }).first().click();
  await page.locator('dialog.confirm-dialog').getByRole('button', { name: en.btnLoadExample, exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.clear();
    localStorage.setItem('series-creator-locale', 'en');
  });
  await page.goto('/en');
  await page.getByLabel(en.lblTitle, { exact: true }).fill('Preserve the learner draft');
  await expect.poll(() => page.evaluate(() => {
    const stored = localStorage.getItem('series_creator_data');
    return stored ? JSON.parse(stored).title : null;
  })).toBe('Preserve the learner draft');
});

test('shows localized loading and image errors, preserves the draft and allows retry', async ({ page }) => {
  await page.locator('.language-switcher').selectOption('nl');
  await page.locator('.editor-advanced summary').click();
  await expect(page.locator('.editor-advanced summary')).toHaveText('Meer instellingen voor de voorvertoning');
  await expect(page.getByLabel(nl.lblPreviewBrand, { exact: true })).toBeVisible();
  await page.locator('.language-switcher').selectOption('en');
  await page.setViewportSize({ width: 320, height: 900 });

  let release!: () => void;
  const pending = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/example-assets/school-climate-code-cover.jpg', async (route) => {
    await pending;
    await route.abort('failed');
  }, { times: 1 });
  await clickHeaderAction(page, en.footerExamples);
  await chooseClimate(page);
  const gallery = page.getByRole('main');
  await expect(gallery.getByRole('status')).toHaveText(en.msgExampleLoading.replace('{title}', 'The School Climate Code'));
  await expect(gallery.getByRole('status')).toBeInViewport({ ratio: 1 });
  await expect(page.locator('.example-gallery__list')).toHaveAttribute('aria-busy', 'true');
  for (const button of await gallery.getByRole('button', { name: en.btnUseExample, exact: true }).all()) await expect(button).toBeDisabled();
  await expect(gallery.getByRole('button', { name: en.btnUseExample, exact: true }).first()).toBeFocused();

  for (const [locale, t] of Object.entries({ de, en, fr, es, nl })) {
    await page.locator('.language-switcher').selectOption(locale);
    await expect(gallery.getByRole('status')).toHaveText(t.msgExampleLoading.replace('{title}', getExampleProjects(locale as Language)[0].title));
  }
  const pendingButton = gallery.getByRole('button', { name: nl.btnUseExample, exact: true }).first();
  await pendingButton.focus();
  release();
  await expect(gallery.getByRole('alert')).toHaveText(nl.msgExampleLoadFailed);
  await expect(gallery.getByRole('alert')).toBeInViewport({ ratio: 1 });
  await expect(pendingButton).toBeFocused();
  await expect(gallery.getByRole('button', { name: nl.btnUseExample, exact: true }).first()).toBeEnabled();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('series_creator_data')!).title)).toBe('Preserve the learner draft');
  for (const [locale, t] of Object.entries({ de, en, fr, es, nl })) {
    await page.locator('.language-switcher').selectOption(locale);
    await expect(gallery.getByRole('alert')).toHaveText(t.msgExampleLoadFailed);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  await page.locator('.language-switcher').selectOption('en');
  await chooseClimate(page);
  await expect(page.locator('.streaming-title')).toHaveText('The School Climate Code');
  await expect(page.locator('.app-status')).toHaveText(en.msgExampleLoaded);
  await expect(page.getByRole('alert')).toHaveCount(0);
});

test('leaving and reopening the gallery cancels its load without a stale project replacement', async ({ page }) => {
  let release!: () => void;
  const pending = new Promise<void>((resolve) => { release = resolve; });
  await page.route('**/example-assets/school-climate-code-cover.jpg', async (route) => {
    await pending;
    await route.continue();
  }, { times: 1 });
  await clickHeaderAction(page, en.footerExamples);
  await chooseClimate(page);
  await expect(page.getByRole('main').getByRole('status')).toContainText('The School Climate Code');
  await page.getByRole('link', { name: en.backToApp, exact: true }).click();
  await expect(page.getByLabel(en.lblTitle, { exact: true })).toHaveValue('Preserve the learner draft');
  await clickHeaderAction(page, en.footerExamples);
  await expect(page.getByRole('main').getByRole('button', { name: en.btnUseExample, exact: true }).first()).toBeEnabled();
  const finalImage = page.waitForResponse('**/example-assets/school-climate-code-episode-6.jpg');
  release();
  await (await finalImage).finished();
  await page.evaluate(() => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))));
  await expect(page.getByRole('heading', { name: en.exampleGalleryTitle, exact: true })).toBeVisible();
  await expect(page.getByRole('main').getByRole('alert')).toBeEmpty();
  await expect(page.locator('.example-gallery__list')).not.toHaveAttribute('aria-busy', 'true');
  await page.getByRole('link', { name: en.backToApp, exact: true }).click();
  await expect(page.getByLabel(en.lblTitle, { exact: true })).toHaveValue('Preserve the learner draft');
  await expect(page.locator('.app-status')).not.toHaveText(en.msgExampleLoaded);
});
