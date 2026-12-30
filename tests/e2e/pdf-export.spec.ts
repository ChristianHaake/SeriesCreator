import { readFile } from 'node:fs/promises';
import { test, expect } from '@playwright/test';
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { clickHeaderAction } from './helpers';
import { de } from '../../src/i18n/de';
import { en } from '../../src/i18n/en';
import { fr } from '../../src/i18n/fr';
import { es } from '../../src/i18n/es';
import { nl } from '../../src/i18n/nl';

for (const [locale, t] of Object.entries({ de, en, fr, es, nl })) {
  test(`downloads a real paginated ${locale} PDF with cover, all content and selectable text`, async ({ page }, testInfo) => {
    await page.goto(locale === 'de' ? '/' : `/${locale}`);
    await clickHeaderAction(page, t.footerExamples);
    await page.getByRole('main').getByRole('button', { name: t.btnUseExample }).first().click();
    await page.locator('dialog.confirm-dialog').getByRole('button', { name: t.btnLoadExample }).click();
    await expect(page.locator('.episode-card__image').first()).toBeVisible();
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('series_creator_data') || '{}').coverUrl?.startsWith('data:image/'))).toBe(true);
    const title = await page.locator('.streaming-title').innerText();
    await page.evaluate(() => {
      const data = JSON.parse(localStorage.getItem('series_creator_data')!);
      data.customConceptTitle = 'Concept marker';
      data.customConceptText = 'Concept details marker';
      data.sources = 'Sources marker https://example.test/series';
      data.reflection = 'Reflection marker';
      data.seasons[0].episodes[0].contentBlocks.push({ id: 'pdf-long-text', type: 'text', title: 'Long paragraph marker', body: 'éducation, français, español, Äpfel. '.repeat(130) + '\nLASTPDFTEXTMARKER' });
      localStorage.setItem('series_creator_data', JSON.stringify(data));
    });
    await page.reload();
    const cspViolations: string[] = [];
    page.on('console', message => { if (message.text().includes('violates the following Content Security Policy')) cspViolations.push(message.text()); });
    await page.evaluate(() => {
      window.print = () => { throw new Error('PDF export must not open the print dialog'); };
    });
    const downloadPromise = page.waitForEvent('download');
    await clickHeaderAction(page, t.btnPdf);
    const download = await downloadPromise;
    expect(download.suggestedFilename()).toMatch(/\.pdf$/);
    expect(await download.failure()).toBeNull();
    const path = testInfo.outputPath(`${locale}-planning.pdf`);
    await download.saveAs(path);
    const task = getDocument({ data: new Uint8Array(await readFile(path)), useSystemFonts: false });
    const pdf = await task.promise;
    expect(pdf.numPages).toBeGreaterThanOrEqual(5);
    let text = '';
    let imageCount = 0;
    for (let index = 1; index <= pdf.numPages; index++) {
      const sheet = await pdf.getPage(index);
      expect(sheet.view[2]).toBeCloseTo(595.28, 1);
      expect(sheet.view[3]).toBeCloseTo(841.89, 1);
      text += (await sheet.getTextContent()).items.map(item => 'str' in item ? item.str : '').join(' ') + '\n';
      imageCount += (await sheet.getOperatorList()).fnArray.filter(op => op === OPS.paintImageXObject).length;
    }
    for (const value of [title, t.pdfPlanningTitle, t.lblSources, 'Concept marker', 'Concept details marker', 'Sources marker', 'Reflection marker', 'LASTPDFTEXTMARKER', 'éducation, français, español, Äpfel.']) expect(text.replace(/\s+/g, ' ')).toContain(value);
    expect(imageCount).toBeGreaterThanOrEqual(4);
    expect(cspViolations).toEqual([]);
    await expect(page.locator('.app-status')).toContainText(t.msgPdfSuccess);
    await expect(page.locator('.streaming-title')).toHaveText(title);
    await task.destroy();
  });
}

test('failed font loading preserves the project and allows retry', async ({ page }) => {
  await page.goto('/en');
  await page.getByLabel('Series Title').fill('Font failure recovery');
  await page.route('**/assets/NotoSans-*.ttf', route => route.abort());
  // Dev-server font URLs include the original name and a ?import query.
  await page.route('**/NotoSans-*.ttf*', route => route.abort());
  await clickHeaderAction(page, en.btnPdf);
  await expect(page.locator('.app-status')).toContainText(en.msgExportFailed);
  await expect(page.getByLabel('Series Title')).toHaveValue('Font failure recovery');
  await page.unrouteAll();
  const downloadPromise = page.waitForEvent('download');
  await clickHeaderAction(page, en.btnPdf);
  await downloadPromise;
  await expect(page.locator('.app-status')).toContainText(en.msgPdfSuccess);
});

test('embeds a WebP cover locally in the downloaded PDF', async ({ page }) => {
  const cover = `data:image/webp;base64,${(await readFile(new URL('./fixtures/pdf-cover.webp', import.meta.url))).toString('base64')}`;
  await page.goto('/en');
  await page.getByLabel('Series Title').fill('WebP cover export');
  await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('series_creator_data') || '{}').title)).toBe('WebP cover export');
  await page.evaluate(coverUrl => {
    const data = JSON.parse(localStorage.getItem('series_creator_data')!);
    data.coverUrl = coverUrl;
    localStorage.setItem('series_creator_data', JSON.stringify(data));
  }, cover);
  await page.reload();
  const downloadPromise = page.waitForEvent('download');
  await clickHeaderAction(page, en.btnPdf);
  const download = await downloadPromise;
  const path = await download.path();
  const task = getDocument({ data: new Uint8Array(await readFile(path!)), useSystemFonts: false });
  const pdf = await task.promise;
  const first = await pdf.getPage(1);
  const images = (await first.getOperatorList()).fnArray.filter(op => op === OPS.paintImageXObject);
  expect(images).toHaveLength(1);
  await expect(page.locator('.app-status')).toContainText(en.msgPdfSuccess);
  await task.destroy();
});
