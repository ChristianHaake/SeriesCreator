/// <reference types="node" />
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getDocument, OPS } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { createProjectPdf, PdfExportError, wrapPdfText } from './exportPdf';
import { createInitialProjectData } from '../types';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import { fr } from '../i18n/fr';
import { es } from '../i18n/es';
import { nl } from '../i18n/nl';

const png = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==', 'base64'));
const assets = {
  regular: new Uint8Array(readFileSync('src/assets/pdf-fonts/NotoSans-Regular.ttf')),
  bold: new Uint8Array(readFileSync('src/assets/pdf-fonts/NotoSans-Bold.ttf')),
  image: async () => ({ bytes: png, format: 'png' as const }),
};

describe('planning PDF', () => {
  it('preserves explicit line breaks and splits long URLs without losing characters', () => {
    const source = `First line\n\n${'https://example.test/'.repeat(20)}\nLast line`;
    const lines = wrapPdfText(source, 20, text => text.length);
    expect(lines[1]).toBe('');
    expect(lines.every(line => line.length <= 20)).toBe(true);
    expect(lines.join('').replace(/\s/g, '')).toBe(source.replace(/\s/g, ''));
  });

  for (const [locale, t] of Object.entries({ de, en, fr, es, nl })) {
    it(`writes all ${locale} planning content as selectable text, with images and safe A4 page breaks`, async () => {
      const data = createInitialProjectData();
      data.title = 'Äpfel, éducation, español, français, œuvre, Łódź';
      data.author = 'Author marker';
      data.coverUrl = 'cover';
      data.reflection = 'Reflection marker';
      data.sources = 'Sources marker https://example.test/source';
      data.customConceptTitle = 'Custom heading marker';
      data.customConceptText = 'Custom body marker';
      data.seasons[0].episodes = [{
        id: 'episode', title: 'Episode marker', summary: 'Summary marker', learningDepth: 'Deepening marker',
        thumbnailUrl: 'thumbnail', altText: 'Episode image description',
        contentBlocks: [
          { id: 'text', type: 'text', title: 'Long block marker', body: `${'Readable paragraph with accents ä é œ. '.repeat(180)}\nLASTLONGTEXTMARKER` },
          { id: 'image', type: 'image', imageUrl: 'image', altText: 'Block image description', caption: 'Caption marker' },
        ],
      }];
      const original = JSON.stringify(data);
      const bytes = await createProjectPdf(data, t, locale, assets);
      const task = getDocument({ data: new Uint8Array(bytes), useSystemFonts: false });
      const pdf = await task.promise;
      expect(pdf.numPages).toBeGreaterThanOrEqual(5);
      let text = '';
      let images = 0;
      for (let index = 1; index <= pdf.numPages; index++) {
        const page = await pdf.getPage(index);
        expect(page.view[2]).toBeCloseTo(595.28, 1);
        expect(page.view[3]).toBeCloseTo(841.89, 1);
        const content = await page.getTextContent();
        for (const item of content.items) {
          if (!('str' in item)) continue;
          text += `${item.str}\n`;
          expect(item.transform[4]).toBeGreaterThanOrEqual(47.9);
          expect(item.transform[4] + item.width).toBeLessThanOrEqual(548);
          expect(item.transform[5]).toBeGreaterThanOrEqual(28);
          expect(item.transform[5]).toBeLessThan(800);
        }
        images += (await page.getOperatorList()).fnArray.filter(op => op === OPS.paintImageXObject).length;
      }
      for (const marker of [data.title, 'Author marker', 'Episode marker', 'Summary marker', 'Deepening marker', 'LASTLONGTEXTMARKER', 'Caption marker', 'Block image description', 'Reflection marker', 'Sources marker', 'Custom heading marker', 'Custom body marker', t.pdfPlanningTitle, t.pdfPage]) expect(text.replace(/\s+/g, ' ')).toContain(marker);
      expect(images).toBe(3);
      expect(JSON.stringify(data)).toBe(original);
      await task.destroy();
    }, 20_000);
  }

  it('fails visibly for unsupported glyphs or invalid images instead of dropping content', async () => {
    const data = createInitialProjectData();
    data.title = 'Unsupported 🙂';
    await expect(createProjectPdf(data, en, 'en', assets)).rejects.toEqual(new PdfExportError('characters'));
    data.title = 'Valid'; data.coverUrl = 'invalid';
    await expect(createProjectPdf(data, en, 'en', { ...assets, image: async () => { throw new Error('decode'); } })).rejects.toEqual(new PdfExportError('image'));
  });
});
