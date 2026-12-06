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

  function navigation(language, t) {
    return `<nav aria-label="${escapeHtml(t.footerNavigation)}">${[
      ['/', t.appTitle], ['/beispiele', t.footerExamples], ['/lehrkraefte', t.footerTeachers],
      ['/hilfe', t.footerHelp], ['/kontakt', t.footerContact], ['/ueber', t.footerAbout], ['/datenschutz', t.footerPrivacyPolicy],
      ['/impressum', t.footerImprint],
    ].map(([path, label]) => `<a href="${localizedPath(path, language)}">${escapeHtml(label)}</a>`).join('')}</nav>`;
  }

  function linkPresentation(href) {
    if (href === 'https://buymeacoffee.com/haake') {
      return {
        className: 'support-page__coffee',
        path: 'M20 3H4v10c0 2.21 1.79 4 4 4h6c2.21 0 4-1.79 4-4v-3h2c1.11 0 2-.89 2-2V5c0-1.11-.89-2-2-2zm-2 5h-2V5h2v3zM4 19h16v2H4z',
      };
    }
    if (href === 'https://www.linkedin.com/in/christianhaake/') {
      return {
        className: 'contact-social-link',
        path: 'M19 3A2 2 0 0 1 21 5v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z',
      };
    }
    if (href === 'https://www.instagram.com/_haake/') {
      return {
        className: 'contact-social-link',
        path: 'M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3Z',
      };
    }
    if (href === 'https://www.threads.com/@_haake') {
      return {
        className: 'contact-social-link',
        path: 'M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.589 12c.027 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.964-.065-1.19.408-2.285 1.33-3.082.88-.76 2.119-1.207 3.583-1.291a13.853 13.853 0 0 1 3.02.142c-.126-.742-.375-1.332-.75-1.757-.513-.586-1.308-.883-2.359-.89h-.029c-.844 0-1.992.232-2.721 1.32l-1.757-1.18c.98-1.454 2.568-2.256 4.478-2.256h.044c3.194.02 5.097 1.975 5.287 5.388.108.046.216.094.321.142 1.49.7 2.58 1.761 3.154 3.07.797 1.82.871 4.79-1.548 7.158-1.85 1.81-4.094 2.628-7.277 2.65Zm1.003-11.69c-.242 0-.487.007-.739.021-1.836.103-2.98.946-2.916 2.143.067 1.256 1.452 1.839 2.784 1.767 1.224-.065 2.818-.543 3.086-3.71a10.5 10.5 0 0 0-2.215-.221Z',
      };
    }
    return {};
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
          const { className, path } = linkPresentation(href);
          return createElement('a', {
            ...props,
            href: route ? localizedPath(route.path, forceGerman ? 'de' : language) : href,
            hrefLang: forceGerman ? 'de' : undefined,
            className,
            target: external ? '_blank' : undefined,
            rel: external ? 'noopener noreferrer' : undefined,
          }, path
            ? [
                createElement('svg', { key: 'icon', 'aria-hidden': 'true', width: 18, height: 18, viewBox: '0 0 24 24', fill: 'currentColor' }, createElement('path', { d: path })),
                createElement('span', { key: 'label' }, children),
              ]
            : children);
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
    } else {
      const page = contentPages[language][path];
      if (!page) throw new Error(`Missing content: ${language} ${path}`);
      main = `<main id="main-content" class="content-page"><a href="${localizedPath('/', language)}" class="content-page__back">${escapeHtml(t.backToApp)}</a><div class="markdown-content"><h1>${escapeHtml(page.title)}</h1>${markdown(page.content, language)}</div></main>`;
    }
    const languageLinks = languages.map((option) => `<a href="${localizedPath(path, option)}" lang="${option}" hreflang="${option}">${option.toUpperCase()}</a>`).join(' ');
    return `<div id="root"><div class="app-shell app-shell--content-route"><a class="skip-link" href="#main-content">${escapeHtml(t.skipToContent)}</a><header class="app-header"><a class="brand" href="${localizedPath('/', language)}">SeriesCreator</a><nav aria-label="${escapeHtml(t.languageLabel)}">${languageLinks}</nav></header>${main}<footer class="app-footer">${navigation(language, t)}</footer></div></div>`;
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
