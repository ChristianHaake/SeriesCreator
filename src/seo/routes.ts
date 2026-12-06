export const languages = ['de', 'en', 'fr', 'es', 'nl'] as const;
export type SeoLanguage = typeof languages[number];

export const publicPaths = [
  '/', '/beispiele', '/hilfe', '/kontakt', '/ueber', '/lehrkraefte',
  '/verantwortungsvoll', '/unterstuetzung', '/nutzungsbedingungen',
  '/datenschutz', '/impressum',
] as const;
export type PublicPath = typeof publicPaths[number];

const languagePrefixes = new Set<string>(languages.filter((language) => language !== 'de'));
const publicPathSet = new Set<string>(publicPaths);

export function parsePublicRoute(pathname: string): { language: SeoLanguage; path: PublicPath } | null {
  const normalized = pathname.replace(/\/+$/, '') || '/';
  const segments = normalized.split('/');
  const prefix = segments[1];
  const language = languagePrefixes.has(prefix) ? prefix as SeoLanguage : 'de';
  const path = language === 'de' ? normalized : `/${segments.slice(2).join('/')}`.replace(/\/+$/, '') || '/';
  return publicPathSet.has(path) ? { language, path: path as PublicPath } : null;
}

export function localizedPath(path: PublicPath, language: SeoLanguage): string {
  return language === 'de' ? path : `/${language}${path === '/' ? '' : path}`;
}
