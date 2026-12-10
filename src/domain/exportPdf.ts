import fontkit from '@pdf-lib/fontkit';
import { PDFDocument, PDFPage, PDFFont, rgb } from 'pdf-lib';
import type { ProjectData } from '../types';
import { displayCompletion } from './completion';
import regularUrl from '../assets/pdf-fonts/NotoSans-Regular.ttf?url';
import boldUrl from '../assets/pdf-fonts/NotoSans-Bold.ttf?url';

export class PdfExportError extends Error {
  readonly code: 'font' | 'image' | 'characters';
  constructor(code: 'font' | 'image' | 'characters') { super(code); this.code = code; }
}

export interface PdfAssets {
  regular: Uint8Array;
  bold: Uint8Array;
  image: (source: string) => Promise<{ bytes: Uint8Array; format: 'png' | 'jpg' }>;
}

const A4 = { width: 595.28, height: 841.89 };
const MARGIN = 48;
const BOTTOM = 56;
const WIDTH = A4.width - MARGIN * 2;
const ink = rgb(0.14, 0.13, 0.12);
const muted = rgb(0.38, 0.35, 0.32);
const accent = rgb(0.65, 0.25, 0.02);

/** Width-based wrapping preserves hard breaks and splits long URLs/tokens. */
export function wrapPdfText(text: string, width: number, measure: (text: string) => number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n')) {
    if (!paragraph.trim()) { lines.push(''); continue; }
    let line = '';
    for (const word of paragraph.trim().split(/\s+/u)) {
      if (line && measure(`${line} ${word}`) <= width) { line += ` ${word}`; continue; }
      if (line) { lines.push(line); line = ''; }
      for (const character of Array.from(word)) {
        if (line && measure(line + character) > width) { lines.push(line); line = ''; }
        line += character;
      }
    }
    if (line) lines.push(line);
  }
  return lines;
}

/** A dedicated light A4 document, independent of screen, print CSS and viewport. */
export async function createProjectPdf(data: ProjectData, t: Record<string, string>, locale: string, assets: PdfAssets): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const regular = await doc.embedFont(assets.regular, { subset: true });
  const bold = await doc.embedFont(assets.bold, { subset: true });
  doc.setTitle(data.title || 'SeriesCreator');
  doc.setAuthor(data.author);
  doc.setCreator('SeriesCreator');
  doc.setLanguage(locale);
  let page: PDFPage;
  let y = 0;
  const charsets = new Map([regular, bold].map(font => [font, new Set(font.getCharacterSet())]));
  const checked = new Map([regular, bold].map(font => [font, new Set<string>()]));
  function check(text: string, font = regular) {
    for (const char of text) {
      if (checked.get(font)!.has(char) || /\s/u.test(char)) continue;
      if (!charsets.get(font)!.has(char.codePointAt(0)!)) throw new PdfExportError('characters');
      checked.get(font)!.add(char);
    }
  }
  function newPage() {
    page = doc.addPage([A4.width, A4.height]);
    page.drawRectangle({ x: 0, y: 0, width: A4.width, height: A4.height, color: rgb(1, 1, 1) });
    page.drawLine({ start: { x: MARGIN, y: A4.height - 32 }, end: { x: A4.width - MARGIN, y: A4.height - 32 }, thickness: 1, color: accent });
    y = A4.height - 58;
  }
  function ensure(height: number) { if (y - height < BOTTOM) newPage(); }
  function text(value: string | undefined, options: { size?: number; font?: PDFFont; heading?: boolean; after?: number; color?: ReturnType<typeof rgb> } = {}) {
    if (!value?.trim()) return;
    const { size = 11, font = regular, heading = false, after = 10, color = ink } = options;
    check(value, font);
    const leading = size * (heading ? 1.25 : 1.55);
    const lines = wrapPdfText(value, WIDTH, line => font.widthOfTextAtSize(line, size));
    // Keep headings with at least two lines of subsequent body text.
    ensure((heading ? lines.length : Math.min(lines.length, 2)) * leading + (heading ? 36 : 0));
    for (const line of lines) {
      ensure(leading);
      if (line) page.drawText(line, { x: MARGIN, y: y - size, size, font, color });
      y -= leading;
    }
    y -= after;
  }
  function heading(value: string, size = 19) { text(value, { size, font: bold, heading: true, color: accent, after: 12 }); }
  async function image(source: string | undefined, caption?: string, maxHeight = 260) {
    if (!source) return;
    let embedded;
    try {
      const content = await assets.image(source);
      embedded = content.format === 'jpg' ? await doc.embedJpg(content.bytes) : await doc.embedPng(content.bytes);
    } catch { throw new PdfExportError('image'); }
    const scale = Math.min(WIDTH / embedded.width, maxHeight / embedded.height, 1);
    const width = embedded.width * scale;
    const height = embedded.height * scale;
    ensure(height + (caption?.trim() ? 42 : 12));
    page.drawImage(embedded, { x: MARGIN + (WIDTH - width) / 2, y: y - height, width, height });
    y -= height + 10;
    text(caption, { size: 9, color: muted, after: 14 });
  }
  function field(label: string, value: string | undefined) {
    if (!value?.trim()) return;
    text(label.replace(/:\s*$/, ''), { size: 9, font: bold, color: muted, heading: true, after: 3 });
    text(value);
  }

  newPage();
  text(t.pdfPlanningTitle, { size: 11, font: bold, color: accent, after: 12 });
  text(data.title || 'SeriesCreator', { size: 30, font: bold, heading: true, after: 20 });
  await image(data.coverUrl, undefined, 245);
  text(data.description, { size: 12, after: 20 });
  heading(t.pdfProjectDetails, 17);
  field(t.lblAuthor, data.author);
  field(t.lblPreviewBrand, data.previewBrand);
  field(t.lblPreviewCategory, data.previewCategory);
  field(t.lblAge, data.ageRating);
  field(t.lblGenre, data.genre);
  field(t.lblCast, data.cast);
  field(data.completionOverride === undefined ? t.completionMeta : t.lblCompletionCustom, `${displayCompletion(data)} %`);

  for (const [seasonIndex, season] of data.seasons.entries()) {
    newPage();
    const seasonLabel = `${t.season} ${seasonIndex + 1}`;
    const seasonTitle = season.title.trim();
    heading(seasonTitle.toLocaleLowerCase(locale).startsWith(seasonLabel.toLocaleLowerCase(locale)) ? seasonTitle : `${seasonLabel}${seasonTitle ? ` · ${seasonTitle}` : ''}`, 23);
    if (!season.episodes.length) text(t.pdfNoEpisodes, { color: muted });
    for (const [episodeIndex, episode] of season.episodes.entries()) {
      y -= 10;
      heading(`${seasonIndex + 1}.${episodeIndex + 1}  ${episode.title || t.newEpisode}`, 17);
      await image(episode.thumbnailUrl, episode.altText, 200);
      field(t.episodeDescriptionLabel, episode.summary);
      field(t.episodeLearningDepthLabel, episode.learningDepth);
      for (const block of episode.contentBlocks ?? []) {
        if (block.type === 'text') {
          if (block.title?.trim()) heading(block.title, 14);
          text(block.body);
        } else {
          await image(block.imageUrl, block.caption || block.altText);
          if (block.caption && block.altText !== block.caption) field(t.lblAltText, block.altText);
        }
      }
    }
  }
  newPage();
  heading(t.lblReflection);
  text(data.reflection || t.noReflection);
  if (data.customConceptText?.trim() || data.customConceptTitle?.trim()) {
    y -= 12;
    heading(data.customConceptTitle?.trim() || t.tabBackground);
    text(data.customConceptText);
  }
  y -= 12;
  heading(t.lblSources);
  text(data.sources || t.noSources);

  const total = doc.getPageCount();
  for (const [index, sheet] of doc.getPages().entries()) {
    sheet.drawText('SeriesCreator', { x: MARGIN, y: 29, font: regular, size: 8, color: muted });
    const label = `${t.pdfPage} ${index + 1} / ${total}`;
    check(label);
    sheet.drawText(label, { x: A4.width - MARGIN - regular.widthOfTextAtSize(label, 8), y: 29, font: regular, size: 8, color: muted });
  }
  return doc.save();
}

let fonts: Promise<Uint8Array[]> | undefined;
function loadFonts() {
  return fonts ??= Promise.all([regularUrl, boldUrl].map(async url => {
    const response = await fetch(url);
    if (!response.ok) throw new PdfExportError('font');
    return new Uint8Array(await response.arrayBuffer());
  })).catch(error => { fonts = undefined; throw error; });
}

async function loadImage(source: string): Promise<{ bytes: Uint8Array; format: 'png' | 'jpg' }> {
  // Export only embedded user images or same-origin bundled example assets.
  const embedded = /^data:(image\/(?:png|jpeg|webp));base64,/i.exec(source);
  let blob: Blob;
  if (embedded) {
    // Decode locally. fetch(data:) would violate the production connect-src
    // policy even though an <img> may display the same embedded picture.
    const binary = atob(source.slice(embedded[0].length));
    blob = new Blob([Uint8Array.from(binary, char => char.charCodeAt(0))], { type: embedded[1].toLowerCase() });
  } else {
    const url = new URL(source, location.href);
    if (url.origin !== location.origin) throw new PdfExportError('image');
    const response = await fetch(url);
    if (!response.ok) throw new PdfExportError('image');
    blob = await response.blob();
  }
  if (/^image\/(png|jpeg)$/.test(blob.type)) return { bytes: new Uint8Array(await blob.arrayBuffer()), format: blob.type === 'image/png' ? 'png' : 'jpg' };
  if (blob.type !== 'image/webp') throw new PdfExportError('image');
  const image = new Image();
  const objectUrl = URL.createObjectURL(blob);
  try {
    image.src = objectUrl;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth;
    canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    if (!context) throw new PdfExportError('image');
    context.drawImage(image, 0, 0);
    const png = await new Promise<Blob | null>(resolve => canvas.toBlob(resolve, 'image/png'));
    if (!png) throw new PdfExportError('image');
    return { bytes: new Uint8Array(await png.arrayBuffer()), format: 'png' };
  } finally { URL.revokeObjectURL(objectUrl); }
}

export async function exportProjectToPdf(data: ProjectData, t: Record<string, string>, locale: string) {
  const [regular, bold] = await loadFonts();
  return createProjectPdf(data, t, locale, { regular, bold, image: loadImage });
}
