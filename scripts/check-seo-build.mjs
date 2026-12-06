import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';

const origin = 'https://seriescreator.haak3.de';
const sitemapText = await readFile(new URL('../dist/sitemap.xml', import.meta.url), 'utf8');
const sitemap = new JSDOM(sitemapText, { contentType: 'text/xml' }).window.document;
const entries = [...sitemap.getElementsByTagName('url')];
assert.equal(entries.length, 55, 'Sitemap must contain eleven routes in five languages');
const urls = new Set(entries.map((entry) => entry.getElementsByTagName('loc')[0]?.textContent));
assert.equal(urls.size, 55, 'Sitemap URLs must be unique');

for (const entry of entries) {
  const url = new URL(entry.getElementsByTagName('loc')[0]?.textContent ?? '');
  assert.equal(url.origin, origin);
  const path = url.pathname === '/' ? 'index.html' : `${url.pathname.slice(1)}.html`;
  const html = await readFile(new URL(`../dist/${path}`, import.meta.url), 'utf8');
  const document = new JSDOM(html).window.document;
  const language = url.pathname.match(/^\/(en|fr|es|nl)(?:\/|$)/)?.[1] ?? 'de';

  assert.equal(document.documentElement.lang, language, `${path}: language`);
  assert.equal(document.querySelectorAll('h1').length, 1, `${path}: one h1`);
  assert.ok(document.querySelector('main')?.textContent?.trim(), `${path}: body content`);
  assert.ok(document.title.includes('SeriesCreator'), `${path}: title`);
  assert.ok(document.querySelector('meta[name="description"]')?.content, `${path}: description`);
  assert.equal(document.querySelector('link[rel="canonical"]')?.href, url.href, `${path}: canonical`);
  assert.equal(document.querySelector('meta[property="og:url"]')?.content, url.href, `${path}: og:url`);
  assert.equal(document.querySelector('meta[property="og:title"]')?.content, document.title, `${path}: og:title`);
  assert.equal(document.querySelector('meta[name="twitter:title"]')?.content, document.title, `${path}: twitter:title`);
  assert.equal(document.querySelector('meta[name="robots"]')?.content, 'index,follow', `${path}: robots`);

  const alternates = [...document.querySelectorAll('link[rel="alternate"][hreflang]')];
  assert.deepEqual(alternates.map((link) => link.hreflang).sort(), ['de', 'en', 'es', 'fr', 'nl'], `${path}: hreflang`);
  for (const alternate of alternates) assert.ok(urls.has(alternate.href), `${path}: alternate missing from sitemap`);

  const sitemapAlternates = [...entry.getElementsByTagNameNS('http://www.w3.org/1999/xhtml', 'link')];
  assert.equal(sitemapAlternates.length, 5, `${path}: sitemap alternates`);

  const beacons = [...document.querySelectorAll('script[src="https://static.cloudflareinsights.com/beacon.min.js"]')];
  assert.equal(beacons.length, 1, `${path}: Cloudflare Web Analytics beacon must appear exactly once`);
  assert.equal(beacons[0]?.getAttribute('data-cf-beacon'), '{"token": "757d385c6e494457b186fd68b7e101fa"}', `${path}: beacon token`);
}

const notFound = new JSDOM(await readFile(new URL('../dist/404.html', import.meta.url), 'utf8')).window.document;
assert.equal(notFound.querySelector('meta[name="robots"]')?.content, 'noindex');
const headers = await readFile(new URL('../dist/_headers', import.meta.url), 'utf8');
assert.match(headers, /https:\/\/stage\.seriescreator\.haak3\.de\/\*\s+X-Robots-Tag: noindex/);
const robots = await readFile(new URL('../dist/robots.txt', import.meta.url), 'utf8');
assert.match(robots, /Sitemap: https:\/\/seriescreator\.haak3\.de\/sitemap\.xml/);
console.log(`Checked ${entries.length} prerendered pages, metadata, sitemap, 404, and Stage noindex`);
