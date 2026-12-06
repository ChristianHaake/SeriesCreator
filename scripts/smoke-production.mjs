import { readFileSync } from 'node:fs';

const baseUrl = new URL(process.argv[2] || 'https://seriescreator.haak3.de/');
const expectedCommit = process.argv[3];
if (expectedCommit && !/^[a-f0-9]{40}$/.test(expectedCommit)) {
  throw new Error('Expected commit must be a 40-character Git SHA.');
}
const { version } = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const routes = [
  '/', '/hilfe', '/kontakt', '/beispiele', '/ueber', '/lehrkraefte',
  '/verantwortungsvoll', '/unterstuetzung', '/nutzungsbedingungen',
  '/datenschutz', '/impressum',
];
const languageRoutes = ['/en', '/fr/lehrkraefte', '/es/beispiele', '/nl/hilfe'];
const exampleAssetPath = '/example-assets/school-climate-code-cover.jpg';
const rootSecurityHeaders = {
  'content-security-policy': [
    "default-src 'self'",
    "base-uri 'none'",
    "connect-src 'self' blob: https://cloudflareinsights.com",
    "font-src 'self'",
    "form-action 'none'",
    "frame-ancestors 'none'",
    "img-src 'self' blob: data:",
    "manifest-src 'self'",
    "object-src 'none'",
    "script-src 'self' https://static.cloudflareinsights.com",
    "script-src-attr 'none'",
    "style-src 'self'",
    "worker-src 'self'",
    'upgrade-insecure-requests',
  ],
  'cross-origin-opener-policy': ['same-origin'],
  'cross-origin-resource-policy': ['same-origin'],
  'permissions-policy': ['camera=()', 'microphone=()', 'geolocation=()'],
  'referrer-policy': ['strict-origin-when-cross-origin'],
  'strict-transport-security': ['max-age=31536000'],
  'x-content-type-options': ['nosniff'],
  'x-frame-options': ['DENY'],
};

for (const route of routes) {
  const response = await fetch(new URL(route, baseUrl), { redirect: 'follow' });
  if (!response.ok) {
    throw new Error(`${route} returned HTTP ${response.status}`);
  }
  const html = await response.text();

  if (route === '/') {
    if (!html.includes('<title>SeriesCreator – Unterrichtsserien planen</title>')) {
      throw new Error('Root document does not identify SeriesCreator.');
    }
    if (!html.includes('<h1>') || !html.includes('rel="canonical" href="https://seriescreator.haak3.de/"')) {
      throw new Error('Root document lacks prerendered SEO content.');
    }

    if (!html.includes(`<meta name="app-version" content="${version}"`)) {
      throw new Error(`Deployed document does not report version ${version}.`);
    }
    if (expectedCommit && !html.includes(`<meta name="build-commit" content="${expectedCommit}"`)) {
      throw new Error(`Deployed document does not report commit ${expectedCommit}.`);
    }

    for (const [header, expectedValues] of Object.entries(rootSecurityHeaders)) {
      const value = response.headers.get(header);
      if (!value) {
        throw new Error(`Root response is missing ${header}.`);
      }
      for (const expectedValue of expectedValues) {
        if (!value.includes(expectedValue)) {
          throw new Error(`Root response has an unexpected ${header} value.`);
        }
      }
    }
  }

  console.log(`ok ${response.status} ${new URL(route, baseUrl)}`);
}

for (const route of languageRoutes) {
  const response = await fetch(new URL(route, baseUrl));
  const html = await response.text();
  if (response.status !== 200 || !html.includes('<h1>') || !html.includes(`rel="canonical" href="https://seriescreator.haak3.de${route}"`)) {
    throw new Error(`${route} is not served as prerendered canonical HTML.`);
  }
  if (baseUrl.hostname.startsWith('stage.') && response.headers.get('x-robots-tag') !== 'noindex') {
    throw new Error(`${route} is indexable on Stage.`);
  }
  console.log(`ok ${response.status} ${new URL(route, baseUrl)}`);
}

const sitemap = await fetch(new URL('/sitemap.xml', baseUrl));
const sitemapXml = await sitemap.text();
if (sitemap.status !== 200 || !sitemapXml.includes('<loc>https://seriescreator.haak3.de/</loc>') || !sitemapXml.includes('hreflang="nl"')) {
  throw new Error('The sitemap is missing canonical language URLs.');
}
const missing = await fetch(new URL('/definitely-not-a-page', baseUrl));
if (missing.status !== 404 || !(await missing.text()).includes('noindex')) {
  throw new Error('Unknown URLs must return a noindex HTTP 404.');
}
console.log(`ok ${sitemap.status} ${new URL('/sitemap.xml', baseUrl)}`);
console.log(`ok ${missing.status} ${new URL('/definitely-not-a-page', baseUrl)}`);

const exampleAssetResponse = await fetch(new URL(exampleAssetPath, baseUrl), { redirect: 'follow' });
if (!exampleAssetResponse.ok) {
  throw new Error(`${exampleAssetPath} returned HTTP ${exampleAssetResponse.status}`);
}
const exampleAssetCacheControl = exampleAssetResponse.headers.get('cache-control');
await exampleAssetResponse.arrayBuffer();
if (!exampleAssetCacheControl?.includes('max-age=0') || !exampleAssetCacheControl.includes('must-revalidate')) {
  throw new Error(`${exampleAssetPath} must revalidate instead of serving a stale immutable asset.`);
}
console.log(`ok ${exampleAssetResponse.status} ${new URL(exampleAssetPath, baseUrl)}`);
