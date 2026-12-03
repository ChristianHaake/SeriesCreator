import { useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { contentPages, type ContentPath } from '../content';
import { useTranslation } from '../i18n';
import { localizedPath, parsePublicRoute } from '../seo/routes';

/**
 * Default-exported and loaded on demand: react-markdown and its remark/micromark
 * dependencies are only needed on the content routes, never in the editor
 * where students spend their time.
 */
export default function ContentPage({ pathname }: { pathname: ContentPath }) {
  const { locale, t } = useTranslation();
  const page = contentPages[locale][pathname];
  const mainRef = useRef<HTMLElement>(null);

  useEffect(() => { mainRef.current?.focus(); }, [pathname]);

  return (
    <main ref={mainRef} id="main-content" tabIndex={-1} className="content-page">
      <a href={localizedPath('/', locale)} className="content-page__back">{t.backToApp}</a>
      <div className="markdown-content">
        <h1>{page.title}</h1>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            a: ({ href, ...props }) => {
              const external = href?.startsWith('https://') || href?.startsWith('http://');
              const route = href?.startsWith('/') ? parsePublicRoute(new URL(href, window.location.origin).pathname) : null;
              return <a href={route ? localizedPath(route.path, locale) : href} {...props} target={external ? '_blank' : undefined} rel={external ? 'noopener noreferrer' : undefined} />;
            },
          }}
        >{page.content}</ReactMarkdown>
      </div>
    </main>
  );
}
