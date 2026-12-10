import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { createServer } from 'vite';

const origin = 'https://seriescreator.haak3.de';
const dist = new URL('../dist/', import.meta.url);
const baseHtml = await readFile(new URL('index.html', dist), 'utf8');
const server = await createServer({
  logLevel: 'silent',
  server: { middlewareMode: true },
  appType: 'custom',
});

const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);

function replaceMeta(html, key, value, attribute = 'name') {
  const expression = new RegExp(`<meta ${attribute}="${key}" content="[^"]*" \\/>`);
  if (!expression.test(html)) throw new Error(`Missing ${attribute}=${key} in built HTML`);
  return html.replace(expression, `<meta ${attribute}="${key}" content="${escapeHtml(value)}" />`);
}

try {
  const { contentPages } = await server.ssrLoadModule('/src/content/index.ts');
  const { AppHeader } = await server.ssrLoadModule('/src/components/AppHeader.tsx');
  const { AppFooter } = await server.ssrLoadModule('/src/components/AppFooter.tsx');
  const { LocaleContext } = await server.ssrLoadModule('/src/i18n/LocaleContext.ts');
  const { SupportPage } = await server.ssrLoadModule('/src/components/SupportPage.tsx');
  const { ContactPage } = await server.ssrLoadModule('/src/components/ContactPage.tsx');
  const { getExampleProjects } = await server.ssrLoadModule('/src/domain/exampleProjects.ts');
  const { seoMetadata } = await server.ssrLoadModule('/src/seo/metadata.ts');
  const { methodCopy } = await server.ssrLoadModule('/src/seo/methodCopy.ts');
  const { languages, publicPaths, localizedPath, parsePublicRoute } = await server.ssrLoadModule('/src/seo/routes.ts');
  const dictionaries = Object.fromEntries(await Promise.all(languages.map(async (language) => {
    const module = await server.ssrLoadModule(`/src/i18n/${language}.ts`);
    return [language, module[language]];
  })));
  const ogLocales = { de: 'de_DE', en: 'en_US', fr: 'fr_FR', es: 'es_ES', nl: 'nl_NL' };

  function absolute(path, language) {
    return `${origin}${localizedPath(path, language)}`;
  }

  function markdown(content, language) {
    return renderToStaticMarkup(createElement(ReactMarkdown, {
      remarkPlugins: [remarkGfm],
      components: {
        a: ({ href, children, ...props }) => {
          const external = href?.startsWith('https://') || href?.startsWith('http://');
          const parsedUrl = href?.startsWith('/') ? new URL(href, origin) : null;
          const route = parsedUrl ? parsePublicRoute(parsedUrl.pathname) : null;
          const forceGerman = parsedUrl?.searchParams.get('lang') === 'de';
          return createElement('a', {
            ...props,
            href: route ? localizedPath(route.path, forceGerman ? 'de' : language) : href,
            hrefLang: forceGerman ? 'de' : undefined,
            target: external ? '_blank' : undefined,
            rel: external ? 'noopener noreferrer' : undefined,
          }, children);
        },
      },
    }, content));
  }

  function pageBody(path, language) {
    const t = dictionaries[language];
    let main;
    if (path === '/') {
      const copy = methodCopy[language];
      main = `<main id="main-content" class="content-page"><div class="markdown-content"><h1>${escapeHtml(t.appSubtitle)}</h1><h2>${escapeHtml(copy.heading)}</h2><p>${escapeHtml(copy.intro)}</p><ol>${copy.steps.map((step) => `<li>${escapeHtml(step)}</li>`).join('')}</ol><p><a href="#editor-panel">${escapeHtml(copy.start)}</a> · <a href="${localizedPath('/beispiele', language)}">${escapeHtml(copy.examples)}</a> · <a href="${localizedPath('/lehrkraefte', language)}">${escapeHtml(copy.educators)}</a></p></div></main>`;
    } else if (path === '/beispiele') {
      const examples = getExampleProjects(language);
      main = `<main id="main-content" class="content-page"><div class="markdown-content"><h1>${escapeHtml(t.exampleGalleryTitle)}</h1><p>${escapeHtml(t.exampleGalleryIntro)}</p>${examples.map((example) => `<article><h2>${escapeHtml(example.title)}</h2><p>${escapeHtml(example.subject)} · ${escapeHtml(example.grade)}</p><p>${escapeHtml(example.subtitle)}</p><p>${escapeHtml(example.summary)}</p></article>`).join('')}<p><a href="${localizedPath('/', language)}">${escapeHtml(t.backToApp)}</a></p></div></main>`;
    } else if (path === '/unterstuetzung') {
      main = `<main id="main-content" class="content-page"><a href="${localizedPath('/', language)}" class="content-page__back">${escapeHtml(t.backToApp)}</a>${renderToStaticMarkup(createElement(SupportPage, { locale: language }))}</main>`;
    } else if (path === '/kontakt') {
      main = `<main id="main-content" class="content-page"><a href="${localizedPath('/', language)}" class="content-page__back">${escapeHtml(t.backToApp)}</a>${renderToStaticMarkup(createElement(ContactPage, { locale: language }))}</main>`;
    } else {
      const page = contentPages[language][path];
      if (!page) throw new Error(`Missing content: ${language} ${path}`);
      main = `<main id="main-content" class="content-page"><a href="${localizedPath('/', language)}" class="content-page__back">${escapeHtml(t.backToApp)}</a><div class="markdown-content"><h1>${escapeHtml(page.title)}</h1>${markdown(page.content, language)}</div></main>`;
    }
    const shell = renderToStaticMarkup(createElement(LocaleContext.Provider, {
      value: { locale: language, setLocale: () => {}, t },
    }, createElement('div', { className: 'app-shell app-shell--content-route' },
      createElement('a', { className: 'skip-link', href: '#main-content' }, t.skipToContent),
      createElement(AppHeader),
      createElement('noscript', null, createElement('nav', { className: 'reading-languages', 'aria-label': t.languageLabel },
        languages.map(option => createElement('a', { key: option, href: localizedPath(path, option), lang: option },
          { de: 'Deutsch', en: 'English', fr: 'Français', es: 'Español', nl: 'Nederlands' }[option])))),
      createElement('div', { dangerouslySetInnerHTML: { __html: main } }), createElement(AppFooter))));
    return `<div id="root">${shell}</div>`;
  }

  for (const language of languages) {
    for (const path of publicPaths) {
      const page = seoMetadata[language][path];
      if (!page) throw new Error(`Missing metadata: ${language} ${path}`);
      let html = baseHtml.replace('<html lang="de">', `<html lang="${language}">`);
      html = html.replace('<title>SeriesCreator</title>', `<title>${escapeHtml(page.title)}</title>`);
      html = replaceMeta(html, 'description', page.description);
      html = replaceMeta(html, 'og:title', page.title, 'property');
      html = replaceMeta(html, 'og:description', page.description, 'property');
      html = replaceMeta(html, 'og:locale', ogLocales[language], 'property');
      html = replaceMeta(html, 'og:url', absolute(path, language), 'property');
      html = replaceMeta(html, 'twitter:title', page.title);
      html = replaceMeta(html, 'twitter:description', page.description);
      const alternates = languages.map((option) =>
        `<link rel="alternate" hreflang="${option}" href="${absolute(path, option)}" />`,
      ).join('\n    ');
      html = html.replace('</head>', `  <link rel="canonical" href="${absolute(path, language)}" />\n    ${alternates}\n    <meta name="robots" content="index,follow" />\n  </head>`);
      html = html.replace('<div id="root"></div>', pageBody(path, language));
      const route = localizedPath(path, language);
      const output = route === '/' ? 'index.html' : `${route.slice(1)}.html`;
      const file = new URL(output, dist);
      await mkdir(dirname(file.pathname), { recursive: true });
      await writeFile(file, html);
    }
  }

  const urls = languages.flatMap((language) => publicPaths.map((path) => {
    const alternates = languages.map((option) => `<xhtml:link rel="alternate" hreflang="${option}" href="${absolute(path, option)}" />`).join('');
    return `<url><loc>${absolute(path, language)}</loc>${alternates}</url>`;
  }));
  await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls.join('')}</urlset>\n`);
  await writeFile(new URL('404.html', dist), `<!doctype html><html lang="de"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Seite nicht gefunden · SeriesCreator</title></head><body><main><h1>Seite nicht gefunden</h1><p>Diese Seite gibt es nicht.</p><a href="/">Zurück zur App</a></main></body></html>`);
  console.log(`Prerendered ${urls.length} public routes, sitemap.xml, and 404.html`);
} finally {
  await server.close();
}
