import { describe, expect, it, vi } from 'vitest';
import { getExampleProjects } from './exampleProjects';
import { exportProjectToHtml } from './exportHtml';
import { de } from '../i18n/de';
import { en } from '../i18n/en';
import { fr } from '../i18n/fr';
import { es } from '../i18n/es';
import { nl } from '../i18n/nl';

const translations = {
  exportPresentation: 'Presentation',
  lblClose: 'Close',
  lblCoverArt: 'Cover art',
  ariaPrevSlide: 'Previous slide',
  ariaNextSlide: 'Next slide',
  noImage: 'No image',
  lblEpisodeN: 'Episode ',
  episodeLearningDepthLabel: 'Academic deepening',
  lblReflection: 'Reflection',
  noReflection: 'No reflection',
  lblCustomSection: 'Custom section',
  lblSources: 'Sources',
  noSources: 'No sources',
  presentationBy: 'By',
  presentationClassFallback: 'Class',
  lblGenre: 'Genre',
};

describe('exportProjectToHtml', () => {
  it('labels the standalone presentation in each supported language', () => {
    for (const [locale, dictionary] of Object.entries({ de, en, fr, es, nl })) {
      const project = getExampleProjects(locale as 'de' | 'en' | 'fr' | 'es' | 'nl')[0].project;
      const html = exportProjectToHtml(project, dictionary, locale);
      expect(html).toContain(`<html lang="${locale}">`);
      expect(html).toContain(`${project.title} - ${dictionary.exportPresentation}`);
      expect(html).toContain(dictionary.episodeLearningDepthLabel);
    }
  });

  it('exports a responsive presentation without forced credits motion', () => {
    const project = getExampleProjects('en')[0].project;
    const html = exportProjectToHtml(project, translations, 'en');

    expect(html).toContain('@media (max-width: 640px)');
    expect(html).toContain('@media (max-height: 600px) and (min-width: 641px)');
    expect(html).toContain('@media (prefers-reduced-motion: reduce)');
    expect(html).toContain('class="credits"');
    expect(html).toContain('<svg aria-hidden="true"');
    expect(html).toContain('ep.altText || ep.title');
    expect(html).toContain('episode-learning-depth');
    expect(html).toContain('Academic deepening');
    expect(html).toContain("default-src 'none'; base-uri 'none'; connect-src 'none'");
    expect(html).toContain("script-src 'nonce-");
    expect(html).toContain("style-src 'nonce-");
    expect(html).toMatch(/<style nonce="[a-f0-9]{32}">/);
    expect(html).toMatch(/<script nonce="[a-f0-9]{32}">/);
    const cspNonce = html.match(/script-src 'nonce-([a-f0-9]{32})'/)?.[1];
    const styleNonce = html.match(/<style nonce="([a-f0-9]{32})">/)?.[1];
    const scriptNonce = html.match(/<script nonce="([a-f0-9]{32})">/)?.[1];
    expect(styleNonce).toBe(cspNonce);
    expect(scriptNonce).toBe(cspNonce);
    expect(html).toContain("document.getElementById('close').addEventListener('click', () => window.close());");
    expect(html).not.toContain('onclick=');
    expect(html).not.toContain('<div style=');
    expect(html).not.toContain('scrollUp');
    expect(html).not.toContain('transition: all');
    expect(html).not.toContain('>✕<');
  });

  it('starts with a season-preserving overview and opens episode details from it', () => {
    const project = getExampleProjects('en')[0].project;
    const html = exportProjectToHtml(project, translations, 'en');

    expect(project.seasons).toHaveLength(2);
    expect(html).toContain('class="series-overview"');
    expect(html).toContain('class="series-overview__season"');
    expect(html).toContain("data-episode-index=\"' + (episodeOffset + episodeIndex)");
    expect(html).toContain('currentIndex = -2');
    expect(html).toContain("currentIndex = -2;\n      render();");
    expect(html.indexOf(project.seasons[0].title)).toBeLessThan(html.indexOf(project.seasons[1].title));
  });

  it('returns from an episode to its season and restores focus to that card', () => {
    const project = getExampleProjects('en')[0].project;
    const html = exportProjectToHtml(project, translations, 'en');

    expect(html).toContain('let selectedSeasonIndex = null');
    expect(html).toContain('function getSeasonIndexForEpisode(episodeIndex)');
    expect(html).toContain("data-season-index=\"' + seasonIndex + '\"");
    expect(html).toContain("selectedSeasonIndex = getSeasonIndexForEpisode(currentIndex)");
    expect(html).toContain("document.getElementById('episode-card-' + focusEpisodeIndex)?.focus()");
    expect(html).toContain('id="backToAllSeasons"');

    const script = html.match(/<script nonce="[a-f0-9]{32}">([\s\S]*?)<\/script>/)?.[1];
    expect(script).toBeDefined();
    const previousMarkup = document.body.innerHTML;
    document.body.innerHTML = '<button id="close"></button><div id="content"></div><button id="prevBtn"></button><button id="nextBtn"></button>';
    try {
      new Function('document', 'window', script!)(document, window);
      const seasonTwoEpisode = document.querySelector<HTMLButtonElement>('[data-season-index="1"][data-episode-index="3"]');
      seasonTwoEpisode?.click();
      expect(document.querySelector('.episode-title')?.textContent).toBe(project.seasons[1].episodes[0].title);

      document.querySelector<HTMLButtonElement>('#backToOverview')?.click();
      expect(document.querySelector('.series-overview__hero h1')?.textContent).toContain('Season 2');
      expect(document.activeElement?.id).toBe('episode-card-3');
    } finally {
      document.body.innerHTML = previousMarkup;
    }
  });

  it('includes episode content blocks in the offline detail view', () => {
    const project = getExampleProjects('en')[0].project;
    project.seasons[0].episodes[0].contentBlocks = [
      { id: 'text-1', type: 'text', title: 'Timeline', body: 'First observation' },
      { id: 'image-1', type: 'image', imageUrl: 'data:image/png;base64,AAAA', altText: 'Chart', caption: 'Measured values' },
    ];

    const html = exportProjectToHtml(project, translations, 'en');

    expect(html).toContain('episode-content-block');
    expect(html).toContain("(ep.contentBlocks || []).forEach");
    expect(html).toContain('Timeline');
    expect(html).toContain('Measured values');
  });

  it('keeps long episode content in one keyboard-scrollable region', () => {
    const project = getExampleProjects('en')[0].project;
    const episode = project.seasons[0].episodes[0];
    episode.learningDepth = `${'Long academic content. '.repeat(200)}End of deepening.`;
    episode.contentBlocks = [
      { id: 'text-1', type: 'text', title: 'Evidence', body: 'End of episode content.' },
      { id: 'image-1', type: 'image', imageUrl: 'data:image/png;base64,AAAA', altText: 'Chart', caption: 'Measured values' },
    ];
    const parsed = new DOMParser().parseFromString(exportProjectToHtml(project, translations, 'en'), 'text/html');
    const previousMarkup = document.body.innerHTML;
    const listenerSpy = vi.spyOn(window, 'addEventListener');
    try {
      document.body.innerHTML = parsed.body.innerHTML;
      new Function('document', 'window', parsed.querySelector('script')!.textContent!)(document, window);
      document.querySelector<HTMLButtonElement>('[data-episode-index="0"]')!.click();
      const region = document.querySelector<HTMLElement>('.episode-container')!;
      expect(region.getAttribute('role')).toBe('region');
      expect(region.getAttribute('aria-labelledby')).toBe('episode-title');
      expect(region.tabIndex).toBe(0);
      region.focus();
      expect(document.activeElement).toBe(region);
      expect(region.querySelector('.episode-learning-depth p')?.textContent).toBe(episode.learningDepth);
      expect(region.querySelector('.episode-content-block p')?.textContent).toBe('End of episode content.');
      expect(region.querySelector('figure img')?.getAttribute('alt')).toBe('Chart');
      expect(region.querySelector('figcaption')?.textContent).toBe('Measured values');
      const containerRule = parsed.querySelector('style')!.textContent!.match(/\.episode-container \{([^}]+)\}/)![1];
      expect(containerRule).toContain('overflow-y: auto');
      expect(containerRule).not.toContain('grid-template-columns');
      expect(parsed.querySelector('style')!.textContent).not.toContain('.episode-text { overflow: visible; }');
    } finally {
      for (const [type, listener] of listenerSpy.mock.calls) window.removeEventListener(type, listener);
      listenerSpy.mockRestore();
      document.body.innerHTML = previousMarkup;
    }
  });

  it.each(['<!--<script>', '</script><script>window.injected = true</script><p>payload'])(
    'renders hostile project text after parsing the complete document: %s', (description) => {
      const project = getExampleProjects('en')[0].project;
      project.description = description;
      const parsed = new DOMParser().parseFromString(exportProjectToHtml(project, translations, 'en'), 'text/html');
      expect(parsed.querySelectorAll('script')).toHaveLength(1);
      const previousMarkup = document.body.innerHTML;
      const listenerSpy = vi.spyOn(window, 'addEventListener');
      try {
        document.body.innerHTML = parsed.body.innerHTML;
        new Function('document', 'window', parsed.querySelector('script')!.textContent!)(document, window);
        expect((window as unknown as { injected?: boolean }).injected).toBeUndefined();
        expect(document.querySelector('.series-overview__hero p')?.textContent).toBe(description);
      } finally {
        for (const [type, listener] of listenerSpy.mock.calls) window.removeEventListener(type, listener);
        listenerSpy.mockRestore();
        document.body.innerHTML = previousMarkup;
      }
    },
  );

  it('prevents Space scrolling and advances only once when a navigation button has focus', () => {
    const project = getExampleProjects('en')[0].project;
    const parsed = new DOMParser().parseFromString(exportProjectToHtml(project, translations, 'en'), 'text/html');
    const previousMarkup = document.body.innerHTML;
    const listenerSpy = vi.spyOn(window, 'addEventListener');
    try {
      document.body.innerHTML = parsed.body.innerHTML;
      new Function('document', 'window', parsed.querySelector('script')!.textContent!)(document, window);
      const bodySpace = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      document.body.dispatchEvent(bodySpace);
      expect(bodySpace.defaultPrevented).toBe(true);
      expect(document.querySelector('.series-overview')).toBeNull();
      const buttonSpace = new KeyboardEvent('keydown', { key: ' ', bubbles: true, cancelable: true });
      document.querySelector<HTMLButtonElement>('#nextBtn')!.dispatchEvent(buttonSpace);
      expect(buttonSpace.defaultPrevented).toBe(false);
      expect(document.querySelector('.center-container')).not.toBeNull();
      document.querySelector<HTMLButtonElement>('#nextBtn')!.click();
      expect(document.querySelector('.episode-title')?.textContent).toBe(project.seasons[0].episodes[0].title);
    } finally {
      for (const [type, listener] of listenerSpy.mock.calls) window.removeEventListener(type, listener);
      listenerSpy.mockRestore();
      document.body.innerHTML = previousMarkup;
    }
  });
});
