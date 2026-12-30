import { CreatorStatus } from './creator/CreatorShell';
import { useState, useEffect, useMemo, useRef, lazy, Suspense, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { useProjectStore } from './store/useProjectStore';
import { Presentation } from 'lucide-react';
import { EditorSidebar } from './components/EditorSidebar';
import { EpisodeGrid } from './components/EpisodeGrid';
import { PresentationMode } from './components/PresentationMode';
import { PrintLayout } from './components/PrintLayout';

import { AppHeader } from './components/AppHeader';
import type { ProjectImportFailure } from './components/AppHeader';
import { AppFooter } from './components/AppFooter';
import { ExampleGallery } from './components/ExampleGallery';
import { MethodIntro } from './components/MethodIntro';
import { ConfirmDialog } from './components/ConfirmDialog';
import { useTranslation, type TranslationKey } from './i18n';
import { isContentPath } from './content';
import {
  isProjectFileSizeWithinLimit,
  makeExportBaseName,
  makeProjectFilename,
  PROJECT_FILE_MIME_TYPE,
  serializeProject,
} from './domain/projectCodec';
import { exportProjectToHtml } from './domain/exportHtml';
import { getExampleProjects, type ExampleProjectId } from './domain/exampleProjects';
import { attachExampleImages } from './domain/exampleImageAssets';
import { displayCompletion } from './domain/completion';
import { getSeoMetadata } from './seo/metadata';
import { languages, localizedPath, parsePublicRoute } from './seo/routes';
import './index.css';

// Loaded on demand so the markdown renderer stays out of the editor bundle.
const ContentPage = lazy(() => import('./components/ContentPage'));

type PreviewTab = 'EPISODEN' | 'DETAILS' | 'QUELLEN';
type MobilePanel = 'editor' | 'preview';
type StatusTone = 'success' | 'error' | 'info';
type AppStatus = { key: TranslationKey; tone: StatusTone } | null;
type PendingAction = { messageKey: TranslationKey; confirmLabelKey: TranslationKey; run: () => void };
const previewTabOrder: PreviewTab[] = ['EPISODEN', 'DETAILS', 'QUELLEN'];

function App() {
  const { t, locale } = useTranslation();
  const [status, setStatus] = useState<AppStatus>(null);
  const [importStatus, setImportStatus] = useState<'importing' | ProjectImportFailure | null>(null);
  const store = useProjectStore(() => setStatus({ key: 'msgSaveFailed', tone: 'error' }));
  const { data, replaceData, resetData, restoreFailed, persistenceBlocked, projectRevision, storageConflict } = store;
  const exampleLoadRevision = useRef(0);
  const [exampleLoad, setExampleLoad] = useState<{ id: ExampleProjectId; phase: 'loading' | 'error' } | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const pdfRunning = useRef(false);
  const missingImageAlt = useMemo(() => data.seasons.some((season) => season.episodes.some((episode) =>
    episode.contentBlocks?.some((block) => block.type === 'image' && !block.altText.trim()),
  )), [data.seasons]);

  useEffect(() => () => { exampleLoadRevision.current += 1; }, []);

  useEffect(() => {
    const beforePrint = () => flushSync(() => setIsPrinting(true));
    const afterPrint = () => setIsPrinting(false);
    const media = window.matchMedia?.('print');
    const mediaChanged = (event: MediaQueryListEvent) => flushSync(() => setIsPrinting(event.matches));
    window.addEventListener('beforeprint', beforePrint);
    window.addEventListener('afterprint', afterPrint);
    media?.addEventListener('change', mediaChanged);
    return () => {
      window.removeEventListener('beforeprint', beforePrint);
      window.removeEventListener('afterprint', afterPrint);
      media?.removeEventListener('change', mediaChanged);
    };
  }, []);
  const [activeSeasonId, setActiveSeasonId] = useState(data.seasons[0]?.id || '');
  const [activeTab, setActiveTab] = useState<PreviewTab>('EPISODEN');
  const [showPresentation, setShowPresentation] = useState(false);
  const presentationLauncherRef = useRef<HTMLButtonElement>(null);
  const [currentPath, setCurrentPath] = useState(() =>
    parsePublicRoute(window.location.pathname)?.path ?? (window.location.pathname.replace(/\/+$/, '') || '/'),
  );
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>('editor');
  // Pending destructive action awaiting confirmation in the dialog.
  const dialogTriggerRef = useRef<HTMLElement>(null);
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);
  const examples = useMemo(() => getExampleProjects(locale), [locale]);

  const openExamples = () => {
    if (currentPath !== '/beispiele') {
      setExampleLoad(null);
      window.history.pushState(null, '', localizedPath('/beispiele', locale));
      setCurrentPath('/beispiele');
    }
  };

  useEffect(() => {
    const handlePopState = () => {
      const path = parsePublicRoute(window.location.pathname)?.path
        ?? (window.location.pathname.replace(/\/+$/, '') || '/');
      setCurrentPath(path);
      if (path !== '/beispiele') {
        exampleLoadRevision.current += 1;
        setExampleLoad(null);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const handleInternalLink = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest('a[href]');
      if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute('download') || anchor.target) return;
      const url = new URL(anchor.href);
      if (url.origin !== window.location.origin) return;
      if (url.hash) return;
      const route = parsePublicRoute(url.pathname);
      if (!route) return;
      event.preventDefault();
      window.history.pushState(null, '', url.pathname);
      setCurrentPath(route.path);
      window.dispatchEvent(new PopStateEvent('popstate'));
      if (route.path !== '/beispiele') {
        exampleLoadRevision.current += 1;
        setExampleLoad(null);
      }
    };
    document.addEventListener('click', handleInternalLink);
    return () => document.removeEventListener('click', handleInternalLink);
  }, []);

  const closeExamples = () => {
    exampleLoadRevision.current += 1;
    setExampleLoad(null);
    if (currentPath === '/beispiele') {
      window.history.replaceState(null, '', localizedPath('/', locale));
      setCurrentPath('/');
    }
  };

  // Keep client-side navigation aligned with the metadata in prerendered HTML.
  useEffect(() => {
    const route = parsePublicRoute(window.location.pathname);
    const page = route ? getSeoMetadata(locale, route.path) : null;
    document.title = page?.title ?? `${t.notFoundTitle} · SeriesCreator`;
    const updateMeta = (selector: string, value: string) =>
      document.querySelector(selector)?.setAttribute('content', value);
    updateMeta('meta[name="description"]', page?.description ?? t.notFoundBody);
    updateMeta('meta[property="og:title"]', document.title);
    updateMeta('meta[property="og:description"]', page?.description ?? t.notFoundBody);
    updateMeta('meta[property="og:url"]', route ? `https://seriescreator.haak3.de${localizedPath(route.path, locale)}` : window.location.href);
    updateMeta('meta[name="twitter:title"]', document.title);
    updateMeta('meta[name="twitter:description"]', page?.description ?? t.notFoundBody);
    const canonical = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (canonical && route) canonical.href = `https://seriescreator.haak3.de${localizedPath(route.path, locale)}`;
    for (const language of languages) {
      const alternate = document.querySelector<HTMLLinkElement>(`link[rel="alternate"][hreflang="${language}"]`);
      if (alternate && route) alternate.href = `https://seriescreator.haak3.de${localizedPath(route.path, language)}`;
    }
    updateMeta('meta[name="robots"]', route ? 'index,follow' : 'noindex');
  }, [currentPath, locale, t.notFoundBody, t.notFoundTitle]);


  // A saved project that could not be restored is kept under a backup key; say
  // so, because the editor otherwise looks like it simply started empty. Derived
  // rather than set in an effect, and superseded by the next real status.
  const importMessage = importStatus && ({
    importing: t.msgImporting,
    notAnObject: t.importErrorNotAnObject,
    unsupportedSchema: t.importErrorUnsupportedSchema,
    invalidSeasons: t.importErrorInvalidSeasons,
    seasonCount: t.importErrorSeasonCount,
    invalidSeasonContent: t.importErrorInvalidSeasonContent,
    workerTimeout: t.importErrorWorkerTimeout,
    tooLarge: t.importErrorTooLarge,
    invalidJson: t.importErrorInvalidJson,
    readFailed: t.msgImportReadFailed,
  }[importStatus]);
  const visibleStatus = (storageConflict ? { message: t.msgStorageConflict, tone: 'error' as const } : null)
    ?? (status ? { message: t[status.key], tone: status.tone } : null)
    ?? (importMessage ? { message: importMessage, tone: importStatus === 'importing' ? 'info' : 'error' } : null)
    ?? (restoreFailed
      ? {
          message: persistenceBlocked
            ? t.msgProjectUnreadableBackupFailed
            : t.msgProjectUnreadable,
          tone: 'error',
        }
      : null);

  const activeSeason = data.seasons.find(s => s.id === activeSeasonId) || data.seasons[0];
  const completion = displayCompletion(data);
  const completionLabel = data.completionOverride === undefined ? t.completionMeta : t.lblCompletionCustom;

  const showStatus = (key: TranslationKey, tone: StatusTone = 'success') => {
    setImportStatus(null);
    setStatus({ key, tone });
  };

  const handlePreviewTabKeyDown = (
    event: KeyboardEvent<HTMLButtonElement>,
    currentTab: PreviewTab,
  ) => {
    const currentIndex = previewTabOrder.indexOf(currentTab);
    let nextIndex = currentIndex;

    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % previewTabOrder.length;
    if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + previewTabOrder.length) % previewTabOrder.length;
    }
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = previewTabOrder.length - 1;
    if (nextIndex === currentIndex) return;

    event.preventDefault();
    const nextTab = previewTabOrder[nextIndex];
    setActiveTab(nextTab);
    document.getElementById(`tab-${nextTab.toLowerCase()}`)?.focus();
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    anchor.style.display = 'none';
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
  };

  const handlePdfExport = async () => {
    if (pdfRunning.current) return;
    if (missingImageAlt) { showStatus('msgMissingImageAlt', 'error'); return; }
    pdfRunning.current = true;
    setPdfBusy(true);
    showStatus('msgPdfPreparing', 'info');
    const snapshot = structuredClone(data);
    try {
      const { exportProjectToPdf } = await import('./domain/exportPdf');
      const bytes = await exportProjectToPdf(snapshot, t, locale);
      downloadBlob(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' }), `${makeExportBaseName(snapshot.title, 'SeriesCreator')}.pdf`);
      showStatus('msgPdfSuccess');
    } catch (error) {
      const code = error instanceof Error && 'code' in error ? error.code : null;
      showStatus(code === 'characters' ? 'msgPdfCharacters' : code === 'image' ? 'msgPdfImageFailed' : 'msgExportFailed', 'error');
    } finally {
      pdfRunning.current = false;
      setPdfBusy(false);
    }
  };

  const handleHtmlExport = () => {
    if (missingImageAlt) { showStatus('msgMissingImageAlt', 'error'); return; }
    try {
      const htmlContent = exportProjectToHtml(data, t, locale);
      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const filename = `${makeExportBaseName(data.title, `SeriesCreator-${t.exportPresentation}`)}.html`;
      downloadBlob(blob, filename);
      showStatus('msgHtmlExportSuccess', 'success');
    } catch {
      showStatus('msgExportFailed', 'error');
    }
  };

  const handleExampleChoose = async (id: ExampleProjectId, trigger?: HTMLElement) => {
    if (exampleLoad?.phase === 'loading') return;
    const example = examples.find((item) => item.id === id);
    if (!example) return;
    if (trigger) dialogTriggerRef.current = trigger;

    const loadExample = async () => {
      const revision = ++exampleLoadRevision.current;
      setExampleLoad({ id, phase: 'loading' });
      try {
        const exampleProject = await attachExampleImages(example.project, example.id);
        if (revision !== exampleLoadRevision.current) return;
        const saved = replaceData(exampleProject, true);
        setActiveSeasonId(exampleProject.seasons[0]?.id || '');
        setActiveTab('EPISODEN');
        setMobilePanel('preview');
        closeExamples();
        if (saved) showStatus('msgExampleLoaded', 'success');
      } catch {
        if (revision === exampleLoadRevision.current) {
          setExampleLoad({ id, phase: 'error' });
          showStatus('msgExampleLoadFailed', 'error');
        }
      }
    };

    setPendingAction({
      messageKey: 'confirmLoadExample',
      confirmLabelKey: 'btnLoadExample',
      run: () => { void loadExample(); },
    });
  };

  const closePresentation = () => {
    setShowPresentation(false);
    requestAnimationFrame(() => presentationLauncherRef.current?.focus());
  };

  if (showPresentation) {
    return <PresentationMode data={data} onClose={closePresentation} />;
  }

  // Anything that is neither the editor nor a content route is a dead link.
  if (currentPath !== '/' && currentPath !== '/beispiele' && !isContentPath(currentPath)) {
    return (
      <div className="app-shell app-shell--content-route">
        <a className="skip-link" href="#main-content">{t.skipToContent}</a>
        <AppHeader />
        <main id="main-content" tabIndex={-1} className="content-page">
          <div className="markdown-content">
            <h1>{t.notFoundTitle}</h1>
            <p>{t.notFoundBody}</p>
            <p><a className="content-page__back" href="/">{t.backToApp}</a></p>
          </div>
        </main>
        <AppFooter />
      </div>
    );
  }

  if (isContentPath(currentPath)) {
    return (
      <div className="app-shell app-shell--content-route">
        <a className="skip-link" href="#main-content">{t.skipToContent}</a>
        <AppHeader />
        {/* The shell is already painted, so the fallback only fills the article
            area for the moment the chunk takes to arrive. */}
        <Suspense fallback={<main id="main-content" tabIndex={-1} className="content-page" aria-busy="true" />}>
          <ContentPage pathname={currentPath} />
        </Suspense>
        <AppFooter />
      </div>
    );
  }

  if (currentPath === '/beispiele') {
    return (
      <div className="app-shell app-shell--content-route">
        <a className="skip-link" href="#main-content">{t.skipToContent}</a>
        <AppHeader dialogTriggerRef={dialogTriggerRef} />
        <ExampleGallery
          examples={examples}
          onChoose={handleExampleChoose}
          onClose={closeExamples}
          loadingExampleId={exampleLoad?.phase === 'loading' ? exampleLoad.id : undefined}
          loadError={exampleLoad?.phase === 'error'}
          standalone
        />
        {pendingAction && (
          <ConfirmDialog
            returnFocus={dialogTriggerRef}
            message={t[pendingAction.messageKey]}
            confirmLabel={t[pendingAction.confirmLabelKey]}
            destructive
            onConfirm={() => { pendingAction.run(); setPendingAction(null); }}
            onCancel={() => setPendingAction(null)}
          />
        )}
        <AppFooter />
      </div>
    );
  }

  return (
    <div className={`app-shell app-shell--mobile-${mobilePanel}`}>
      <a className="skip-link" href="#editor-panel">{t.skipToEditor}</a>
      <AppHeader
        isHome
        onExport={() => {
          try {
            if (!isProjectFileSizeWithinLimit(data)) {
              showStatus('msgProjectTooLarge', 'error');
              return;
            }
            const blob = new Blob([serializeProject(data)], {
              type: PROJECT_FILE_MIME_TYPE,
            });
            downloadBlob(blob, makeProjectFilename(data.title, t.projectFileFallbackName));
            showStatus('msgExportSuccess', 'success');
          } catch {
            showStatus('msgExportFailed', 'error');
          }
        }}
        onHtmlExport={handleHtmlExport}
        onPdfExport={handlePdfExport}
        pdfBusy={pdfBusy}
        onImportValidated={(importedData) => {
          setImportStatus(null);
          setPendingAction({
            messageKey: 'confirmImport',
            confirmLabelKey: 'btnLoadImport',
            run: () => {
              exampleLoadRevision.current += 1;
              setExampleLoad(null);
              const saved = replaceData(importedData, true);
              setActiveSeasonId(importedData.seasons[0]?.id || '');
              if (saved) showStatus('msgImportSuccess', 'success');
            },
          });
        }}
        onImportStart={() => { setStatus(null); setImportStatus('importing'); }}
        onImportFailure={(failure) => { setStatus(null); setImportStatus(failure); }}
        dialogTriggerRef={dialogTriggerRef}
        onShowExamples={openExamples}
        onReset={() => setPendingAction({
          messageKey: 'confirmReset',
          confirmLabelKey: 'btnDelete',
          run: () => { exampleLoadRevision.current += 1; setExampleLoad(null); resetData(); },
        })}
      />
      {pendingAction && (
        <ConfirmDialog
          returnFocus={dialogTriggerRef}
          message={t[pendingAction.messageKey]}
          confirmLabel={t[pendingAction.confirmLabelKey]}
          destructive
          onConfirm={() => {
            pendingAction.run();
            setPendingAction(null);
          }}
          onCancel={() => setPendingAction(null)}
        />
      )}
      <CreatorStatus
        className={`app-status${visibleStatus ? ` app-status--${visibleStatus.tone}` : ''}`}
      >
        {visibleStatus?.message}
      </CreatorStatus>
      <div className="mobile-panel-switch" role="group" aria-label={t.mobilePanelSwitchLabel}>
        <button
          type="button"
          className={mobilePanel === 'editor' ? 'is-active' : ''}
          aria-pressed={mobilePanel === 'editor'}
          onClick={() => setMobilePanel('editor')}
        >
          {t.mobilePanelEditor}
        </button>
        <button
          type="button"
          className={mobilePanel === 'preview' ? 'is-active' : ''}
          aria-pressed={mobilePanel === 'preview'}
          onClick={() => setMobilePanel('preview')}
        >
          {t.mobilePanelPreview}
        </button>
      </div>
      <div className="app-main-content">
        {isPrinting && (missingImageAlt ? <div id="print-layout-container">{t.msgMissingImageAlt}</div> : <PrintLayout
          data={data}
          completionLabel={completionLabel}
          castLabel={t.castPrefix}
          genreLabel={t.genrePrefix}
          authorLabel={t.lblAuthor}
          episodesLabel={t.tabEpisodes}
          noCoverLabel={t.noCover}
          noImageLabel={t.noImage}
          episodeLearningDepthLabel={t.episodeLearningDepthLabel}
          reflectionLabel={t.lblReflection}
          noReflectionLabel={t.noReflection}
          customSectionLabel={t.lblCustomSection}
          sourcesLabel={t.lblSources}
          noSourcesLabel={t.noSources}
        />)}

      {/* Sidebar Editor */}
      <EditorSidebar
        key={projectRevision}
        activeSeasonId={activeSeasonId} 
        setActiveSeasonId={setActiveSeasonId} 
        store={store}
      />

        {/* Main Preview */}
        <main className="preview-main theme-streaming" aria-label={t.mobilePanelPreview}>
        {/* Decorative streaming chrome: it imitates a nav bar but navigates
            nowhere, so it is hidden from assistive tech like the cover art. */}
        <header className="preview-header" aria-hidden="true">
          <div className="preview-header__brand">{data.previewBrand || 'SeriesCreator'}</div>
          <div className="preview-header__nav">
            <span>{t.home}</span>
            <strong>{t.series}</strong>
            <span>{data.previewCategory || t.categoryFallback}</span>
          </div>
        </header>

        <section className="streaming-hero" style={{ backgroundImage: data.coverUrl ? `url(${data.coverUrl})` : 'none', backgroundColor: data.coverUrl ? 'transparent' : '#222' }}>
          <div className="streaming-hero-content">
            <h2 className="streaming-title">{data.title || t.titlePlaceholder}</h2>
            
            <div className="streaming-meta">
              <span className="completion-score" title={t.completionHint}>{completionLabel} {completion}%</span>
              <span>{new Date().getFullYear()}</span>
              <span className="age-rating">{data.ageRating || t.lblAge}</span>
              <span>{data.seasons.length} {data.seasons.length === 1 ? t.season : t.seasonPlural}</span>
            </div>

            <p className="streaming-desc">
              {data.description || t.descPlaceholder}
            </p>

            <div className="streaming-actions">
              <button ref={presentationLauncherRef} type="button" className="btn-play" onClick={() => {
                if (missingImageAlt) showStatus('msgMissingImageAlt', 'error');
                else setShowPresentation(true);
              }}>
                <Presentation aria-hidden="true" size={24} strokeWidth={2.5} /> {t.btnPlay}
              </button>
            </div>

            <div className="streaming-facts">
              {data.author && <p><span>{t.lblAuthor}:</span> {data.author}</p>}
              <p><span>{t.castPrefix}</span> {data.cast}</p>
              <p><span>{t.genrePrefix}</span> {data.genre}</p>
            </div>
          </div>
        </section>

        <section className="preview-section">
          <div className="preview-tabs" role="tablist" aria-label={t.ariaSeriesArea}>
            <button
              type="button"
              role="tab"
              id="tab-episoden"
              aria-controls="panel-episoden"
              aria-selected={activeTab === 'EPISODEN'}
              tabIndex={activeTab === 'EPISODEN' ? 0 : -1}
              onClick={() => setActiveTab('EPISODEN')}
              onKeyDown={(event) => handlePreviewTabKeyDown(event, 'EPISODEN')}
            >
              {t.tabEpisodes}
            </button>
            <button
              type="button"
              role="tab"
              id="tab-details"
              aria-controls="panel-details"
              aria-selected={activeTab === 'DETAILS'}
              tabIndex={activeTab === 'DETAILS' ? 0 : -1}
              onClick={() => setActiveTab('DETAILS')}
              onKeyDown={(event) => handlePreviewTabKeyDown(event, 'DETAILS')}
            >
              {t.tabBackground}
            </button>
            <button
              type="button"
              role="tab"
              id="tab-quellen"
              aria-controls="panel-quellen"
              aria-selected={activeTab === 'QUELLEN'}
              tabIndex={activeTab === 'QUELLEN' ? 0 : -1}
              onClick={() => setActiveTab('QUELLEN')}
              onKeyDown={(event) => handlePreviewTabKeyDown(event, 'QUELLEN')}
            >
              {t.tabSources}
            </button>
          </div>

          {activeTab === 'EPISODEN' && (
            <div role="tabpanel" id="panel-episoden" aria-labelledby="tab-episoden" tabIndex={0}>
              <div className="season-selector">
                <select
                  value={activeSeasonId}
                  onChange={(e) => setActiveSeasonId(e.target.value)}
                  aria-label={t.selSeasonLabel}
                >
                  {data.seasons.map(s => (
                    <option key={s.id} value={s.id}>{s.title}</option>
                  ))}
                </select>
              </div>

              {activeSeason && <EpisodeGrid episodes={activeSeason.episodes} />}
            </div>
          )}

          {activeTab === 'DETAILS' && (
            <div className="preview-text-panel" role="tabpanel" id="panel-details" aria-labelledby="tab-details" tabIndex={0}>
              <h3>{t.lblReflection}</h3>
              <p>{data.reflection || t.noReflection}</p>
              
              {(data.customConceptTitle || data.customConceptText) && (
                <div style={{ marginTop: '2.5rem' }}>
                  <h3>{data.customConceptTitle || t.lblCustomSection}</h3>
                  <p>{data.customConceptText}</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'QUELLEN' && (
            <div className="preview-text-panel" role="tabpanel" id="panel-quellen" aria-labelledby="tab-quellen" tabIndex={0}>
              <h3>{t.lblSources}</h3>
              <p>{data.sources || t.noSources}</p>
            </div>
          )}
        </section>
        <MethodIntro />
        </main>
      </div>
      <AppFooter />
    </div>
  );
}

export default App;
