import { expect, test, type Page } from '@playwright/test';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { initialProjectData, type ProjectData } from '../../src/types';
import { clickHeaderAction } from './helpers';

async function openProject(page: Page, project = initialProjectData) {
  await page.addInitScript((data) => {
    if (location.protocol === 'https:' || location.protocol === 'http:') {
      localStorage.clear();
      localStorage.setItem('series_creator_data', JSON.stringify(data));
    }
  }, project);
  await page.goto('/en');
}

async function openEpisode(page: Page) {
  await page.getByRole('button', { name: '2. Episodes', exact: true }).click();
  await page.getByRole('button', { name: 'Add Episode', exact: true }).click();
  await page.locator('.episode-row__open').first().click();
  return page.locator('dialog.episode-dialog');
}

function longProject(): ProjectData {
  const project = structuredClone(initialProjectData);
  project.seasons[0].episodes = [{
    id: 'long-episode', title: 'Long episode', summary: 'Episode summary',
    learningDepth: `${'Long academic content. '.repeat(200)}END OF DEPTH`,
    contentBlocks: [{ id: 'last-block', type: 'text', title: 'Evidence', body: 'LAST CONTENT BLOCK' }],
  }];
  return project;
}

test('protects filled blocks and returns focus inside the episode after cancelling and deleting', async ({ page }) => {
  await openProject(page);
  const episode = await openEpisode(page);
  await episode.getByRole('button', { name: 'Add text block', exact: true }).click();
  await episode.getByLabel('Content', { exact: true }).fill('Preserve this work');
  const remove = episode.getByRole('button', { name: /^Delete content block:/ });
  await remove.click();
  const confirmation = page.locator('dialog.confirm-dialog');
  await expect(confirmation).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(confirmation).toHaveCount(0);
  await expect(episode).toBeVisible();
  await expect(episode.getByLabel('Content', { exact: true })).toHaveValue('Preserve this work');
  await expect(remove).toBeFocused();
  await remove.click();
  await confirmation.getByRole('button', { name: 'Delete', exact: true }).click();
  await expect(episode).toBeVisible();
  await expect(episode.locator('.episode-content-blocks__item')).toHaveCount(0);
  await expect(episode.getByRole('button', { name: 'Add text block', exact: true })).toBeFocused();
});

test('keeps uploaded image blocks and 44px episode actions inside narrow viewports', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 900 });
  await openProject(page);
  const episode = await openEpisode(page);
  await episode.locator('input[type="file"][aria-label="Add image block"]').setInputFiles(
    resolve('public/example-assets/weimar-file-episode-1.jpg'),
  );
  await expect(episode.locator('.episode-content-blocks__image')).toBeVisible();
  await episode.locator('input[id^="block-alt-"]').fill('Historical evidence');
  for (const width of [320, 390, 768]) {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await episode.evaluate((dialog) => {
      const body = dialog.querySelector('.episode-dialog__body')!;
      const image = dialog.querySelector('.episode-content-blocks__image')!;
      return {
        bodyWidth: body.clientWidth, bodyScroll: body.scrollWidth,
        imageWidth: image.getBoundingClientRect().width,
        fieldRight: dialog.querySelector('input[id^="block-alt-"]')!.getBoundingClientRect().right,
      };
    });
    expect(sizes.bodyScroll).toBeLessThanOrEqual(sizes.bodyWidth + 1);
    expect(sizes.imageWidth).toBeLessThan(width);
    expect(sizes.fieldRight).toBeLessThanOrEqual(width);
  }
  await page.keyboard.press('Escape');
  for (const width of [320, 360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const sizes = await page.locator('.episode-row__actions button').evaluateAll((buttons) =>
      buttons.map((button) => ({ width: button.getBoundingClientRect().width, height: button.getBoundingClientRect().height })),
    );
    for (const size of sizes) {
      expect(size.width).toBeGreaterThanOrEqual(44);
      expect(size.height).toBeGreaterThanOrEqual(44);
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width);
  }
});

test('exposes and announces content block order with item-specific controls', async ({ page }) => {
  await openProject(page);
  const episode = await openEpisode(page);
  await episode.getByRole('button', { name: 'Add text block', exact: true }).click();
  await episode.getByLabel('Heading', { exact: true }).fill('First');
  await episode.getByRole('button', { name: 'Add text block', exact: true }).click();
  await episode.locator('.episode-content-blocks__item').last().getByLabel('Heading', { exact: true }).fill('Second');
  await episode.getByRole('button', { name: 'Move content block up: Text 2: Second', exact: true }).click();
  await expect(episode.getByRole('status')).toContainText('Second');
  await expect(episode.getByRole('status')).toContainText('position 1');
  await expect(episode.locator('.episode-content-blocks__item').first().getByLabel('Heading', { exact: true })).toHaveValue('Second');
});

test('scrolls long episode presentations by keyboard without losing slide navigation', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const project = longProject();
  project.seasons[0].episodes.push({ ...project.seasons[0].episodes[0], id: 'second-long', title: 'Second long episode' });
  project.seasons[0].episodes[0].contentBlocks = [];
  await openProject(page, project);
  // Exercise the supported windowed fallback so resizing stays available.
  await page.evaluate(() => {
    document.documentElement.requestFullscreen = () => Promise.reject(new Error('Windowed fallback'));
  });
  await page.getByRole('button', { name: 'Present', exact: true }).click();
  await page.getByRole('button', { name: 'Next Slide', exact: true }).click();
  await page.getByRole('button', { name: 'Next Slide', exact: true }).click();
  const region = page.locator('.presentation-episode');
  for (const width of [1440, 320]) {
    await page.setViewportSize({ width, height: 900 });
    await region.focus();
    const size = await region.evaluate((el) => ({ full: el.scrollHeight, height: el.clientHeight }));
    expect(size.full).toBeGreaterThan(size.height);
    await page.keyboard.press('PageDown');
    await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await page.keyboard.press('End');
    await expect.poll(() => region.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(3);
    await expect(region).toContainText('END OF DEPTH');
  }
  await page.keyboard.press('ArrowRight');
  await expect(region).toContainText('Second long episode');
  await expect.poll(() => region.evaluate((el) => el.scrollTop)).toBe(0);
  await expect(region).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(page.locator('.presentation-content-block')).toContainText('LAST CONTENT BLOCK');
  await page.keyboard.press('Escape');
  await expect(page.locator('.presentation-mode')).toHaveCount(0);
});

test('uses full export width and keeps long content and return-to-overview working', async ({ page }, testInfo) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await openProject(page, longProject());
  const pendingDownload = page.waitForEvent('download');
  await clickHeaderAction(page, 'Download as HTML');
  const file = testInfo.outputPath('full-width.html');
  await (await pendingDownload).saveAs(file);
  const offline = await page.context().newPage();
  await offline.goto(pathToFileURL(file).href);
  await offline.locator('.series-overview__episode').first().click();
  const region = offline.locator('.episode-container');
  for (const width of [1440, 320]) {
    await offline.setViewportSize({ width, height: 900 });
    const sizes = await region.evaluate((el) => ({
      width: el.clientWidth, child: el.firstElementChild!.getBoundingClientRect().width,
      full: el.scrollHeight, height: el.clientHeight,
    }));
    expect(Math.abs(sizes.width - sizes.child)).toBeLessThan(2);
    expect(sizes.full).toBeGreaterThan(sizes.height);
    await region.focus();
    await offline.keyboard.press('End');
    await expect.poll(() => region.evaluate((el) => el.scrollHeight - el.clientHeight - el.scrollTop)).toBeLessThan(3);
    await expect(region).toContainText('LAST CONTENT BLOCK');
  }
  await offline.locator('#backToOverview').click();
  await expect(offline.locator('.series-overview__episode').first()).toBeFocused();
  await offline.close();
});

test('keeps field boundaries and keyboard focus distinguishable in both OS themes', async ({ page }) => {
  await openProject(page);
  for (const colorScheme of ['light', 'dark'] as const) {
    await page.emulateMedia({ colorScheme });
    const ratios = await page.locator('#field-title').evaluate((field) => {
      const luminance = (color: string) => {
        const values = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((c) => {
          const v = c / 255;
          return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        return values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
      };
      const contrast = (a: string, b: string) => {
        const x = luminance(a), y = luminance(b);
        return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
      };
      const style = getComputedStyle(field);
      return contrast(style.borderColor, style.backgroundColor);
    });
    expect(ratios).toBeGreaterThanOrEqual(3);
    await page.getByRole('button', { name: '1. Series', exact: true }).focus();
    await page.keyboard.press('Tab');
    await expect(page.locator('#editor-step-2')).toBeFocused();
    await expect(page.locator('#editor-step-2')).toHaveCSS('outline-style', 'solid');
    await expect(page.locator('#editor-step-2')).toHaveCSS('outline-color', 'rgb(148, 57, 0)');
  }
});

test('explains checklist values, preserves overrides and shows a dismissible keyboard tooltip', async ({ page }) => {
  await openProject(page);
  await expect(page.locator('.completion-score')).toContainText('Checklist');
  await page.locator('.editor-advanced summary').click();
  await expect(page.locator('#completion-explanation')).toContainText('100% does not mean every episode is finished');
  await page.getByLabel('Use custom value', { exact: true }).check();
  await page.getByRole('spinbutton', { name: 'Custom value', exact: true }).fill('42');
  await expect(page.locator('.completion-score')).toHaveText('Custom value 42%');
  await page.getByLabel('Use custom value', { exact: true }).uncheck();
  await expect(page.locator('.completion-score')).toContainText('Checklist');
  const github = page.getByRole('link', { name: 'SeriesCreator: source code on GitHub', exact: true });
  await page.getByLabel('Series Title', { exact: true }).focus();
  await github.hover();
  await expect(github.locator('.github-link__tooltip')).toBeVisible();
  await expect(github.locator('.github-link__tooltip')).toHaveCSS('visibility', 'visible');
  await page.keyboard.press('Escape');
  await expect(github.locator('.github-link__tooltip')).toBeHidden();
  await github.focus();
  await expect(github.locator('.github-link__tooltip')).toBeVisible();
  await expect(github.locator('.github-link__tooltip')).toHaveCSS('visibility', 'visible');
  await page.keyboard.press('Escape');
  await expect(github.locator('.github-link__tooltip')).toBeHidden();
  await expect(github).toBeFocused();
});
