import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { contentPages, type ContentPath } from '../content';
import { useTranslation } from '../i18n';
import { localizedPath, parsePublicRoute } from '../seo/routes';
import { ContactPage } from './ContactPage';
import { SupportPage } from './SupportPage';

/**
 * Default-exported and loaded on demand: react-markdown and its remark/micromark
 * dependencies are only needed on the content routes, never in the editor
 * where students spend their time.
 */
export default function ContentPage({ pathname }: { pathname: ContentPath }) {
  const { locale, t } = useTranslation();
  const page = contentPages[locale][pathname];
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => { mainRef.current?.focus({ preventScroll: true }); }, [pathname]);

  return (
    <main ref={mainRef} id="main-content" tabIndex={-1} className="content-page">
      <a href={localizedPath('/', locale)} className="content-page__back">{t.backToApp}</a>
      {pathname === '/unterstuetzung' ? (
        <SupportPage locale={locale} />
      ) : pathname === '/kontakt' ? (
        <ContactPage locale={locale} />
      ) : (
        <div className="markdown-content">
          <h1>{page.title}</h1>
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              a: ({ href, children, ...props }) => {
                const external = href?.startsWith('https://') || href?.startsWith('http://');
                const parsedUrl = href?.startsWith('/') ? new URL(href, window.location.origin) : null;
                const route = parsedUrl ? parsePublicRoute(parsedUrl.pathname) : null;
                const forceGerman = parsedUrl?.searchParams.get('lang') === 'de';
                const resolvedHref = route ? localizedPath(route.path, forceGerman ? 'de' : locale) : href;
                return (
                  <a
                    {...props}
                    href={resolvedHref}
                    hrefLang={forceGerman ? 'de' : undefined}
                    target={external ? '_blank' : undefined}
                    rel={external ? 'noopener noreferrer' : undefined}
                  >
                    {children}
                  </a>
                );
              },
            }}
          >{page.content}</ReactMarkdown>
        </div>
      )}
    </main>
  );
}
