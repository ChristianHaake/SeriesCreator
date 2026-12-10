import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';
import { getExampleProjects } from './domain/exampleProjects';
import { calculateProjectCompletion, displayCompletion } from './domain/completion';
import { parseProjectJson, serializeProject } from './domain/projectCodec';
import { initialProjectData } from './types';
import { LocaleProvider } from './i18n';
import { de } from './i18n/de';
import { en } from './i18n/en';
import { fr } from './i18n/fr';
import { es } from './i18n/es';
import { nl } from './i18n/nl';

vi.mock('./domain/exportPdf', () => ({ exportProjectToPdf: vi.fn(async () => new Uint8Array([37, 80, 68, 70])) }));

// Episode fields live in a dialog opened from the list row.
async function openEpisode(user: ReturnType<typeof userEvent.setup>, index = 0) {
  await user.click(screen.getAllByRole('button', { name: /^Episode \d+:/ })[index]);
}

// Secondary actions live behind the header's overflow menu; open it first.
async function openHeaderMenu(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: 'Menu' }));
}

function renderApp(path = '/') {
  window.history.pushState({}, '', path === '/' || path === '/beispiele' || path === '/lehrkraefte' ? `/en${path === '/' ? '' : path}` : path);
  window.localStorage.setItem('series-creator-locale', 'en');

  return render(
    <LocaleProvider>
      <App />
    </LocaleProvider>,
  );
}

class DeferredImportWorker {
  static latest: DeferredImportWorker | undefined;
  readonly listeners = new Map<string, EventListener>();

  constructor() {
    DeferredImportWorker.latest = this;
  }

  addEventListener(type: string, listener: EventListener) {
    this.listeners.set(type, listener);
  }

  postMessage() {}

  terminate() {}

  respond(data: unknown) {
    this.listeners.get('message')?.({ data } as unknown as Event);
  }
}

describe('App', () => {
  beforeEach(() => {
    window.localStorage.clear();
    vi.spyOn(window, 'print').mockImplementation(() => undefined).mockClear();
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: vi.fn(() => 'blob:test-download'),
    });
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: vi.fn(),
    });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => new Response(new Uint8Array([255, 216, 255, 217]), {
        headers: { 'Content-Type': 'image/jpeg' },
        status: 200,
      })),
    );
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    DeferredImportWorker.latest = undefined;
  });

  it('renders keyboard-operable preview tabs', async () => {
    const user = userEvent.setup();
    renderApp();

    const episodesTab = screen.getByRole('tab', { name: 'Episodes' });
    const backgroundTab = screen.getByRole('tab', { name: 'Concept' });
    episodesTab.focus();
    await user.keyboard('{ArrowRight}');

    expect(backgroundTab).toHaveAttribute('aria-selected', 'true');
    expect(backgroundTab).toHaveFocus();
    expect(
      within(screen.getByRole('tabpanel')).getByText('No project journey or reflections entered yet.'),
    ).toBeInTheDocument();
  });

  it('closes presentation mode with Escape', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: 'Present' }));
    const close = screen.getByRole('button', { name: 'Close Presentation' });
    expect(screen.getByRole('dialog', { name: 'Presentation mode' })).toHaveAttribute('aria-modal', 'true');
    expect(close).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('button', { name: 'Close Presentation' })).not.toBeInTheDocument();
    await waitFor(() => expect(screen.getByRole('button', { name: 'Present' })).toHaveFocus());
  });

  it('uses path routing for the educator link', () => {
    renderApp();
    expect(document.querySelector('.header-actions__links a[href*="lehrkraefte"]')).toHaveAttribute(
      'href',
      expect.stringContaining('/lehrkraefte'),
    );
  });

  it('switches the complete interface language', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Select language' }), 'de');

    expect(document.documentElement.lang).toBe('de');
    expect(screen.getByLabelText('Serientitel')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Präsentieren' })).toBeInTheDocument();
  });

  it('preserves entered content across all five interface languages', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.clear(screen.getByLabelText('Series Title'));
    await user.type(screen.getByLabelText('Series Title'), 'My unchanged series');

    for (const [locale, dictionary] of Object.entries({ de, en, fr, es, nl })) {
      await user.selectOptions(document.querySelector<HTMLSelectElement>('.language-switcher')!, locale);
      expect(document.documentElement.lang).toBe(locale);
      expect(screen.getByLabelText(dictionary.lblTitle)).toHaveValue('My unchanged series');
      expect(screen.getByRole('button', { name: dictionary.btnSave })).toBeInTheDocument();
    }
  });

  it('opens the local example gallery from its direct route', () => {
    renderApp('/beispiele');
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1, name: 'Examples in the app' }));
    expect(document.title).toBe('Classroom project examples · SeriesCreator');
  });

  it('keeps an unsaved draft while opening help and returning', async () => {
    const user = userEvent.setup();
    renderApp();
    const writes = vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    try {
      await user.clear(screen.getByLabelText('Series Title'));
      await user.type(screen.getByLabelText('Series Title'), 'Draft without storage');
      fireEvent.click(screen.getByRole('link', { name: 'Help', hidden: true }));
      expect(await screen.findByRole('heading', { name: 'Help' })).toBeInTheDocument();
      await user.click(screen.getByRole('link', { name: /Back to App/i }));
      expect(screen.getByLabelText('Series Title')).toHaveValue('Draft without storage');
    } finally { writes.mockRestore(); }
  });

  it('preserves the draft when reset is cancelled', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.clear(screen.getByLabelText('Series Title'));
    await user.type(screen.getByLabelText('Series Title'), 'Keep this draft');
    await openHeaderMenu(user);
    await user.click(screen.getByRole('button', { name: 'New / Clear' }));

    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(screen.getByLabelText('Series Title')).toHaveValue('Keep this draft');
  });

  it('validates an import before asking whether it may replace the current draft', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.clear(screen.getByLabelText('Series Title'));
    await user.type(screen.getByLabelText('Series Title'), 'Keep this draft');

    const imported = serializeProject({ ...initialProjectData, title: 'Imported project' });
    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    await user.upload(input!, new File([imported], 'import.seriescreator', {
      type: 'application/json',
    }));

    expect(await screen.findByText('Load this project file? This will replace your current draft.')).toBeInTheDocument();
    expect(screen.getByLabelText('Series Title')).toHaveValue('Keep this draft');

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getByLabelText('Series Title')).toHaveValue('Keep this draft');

    await user.upload(input!, new File([imported], 'import.seriescreator', {
      type: 'application/json',
    }));
    await user.click(await screen.findByRole('button', { name: 'Load project file' }));
    expect(screen.getByLabelText('Series Title')).toHaveValue('Imported project');
  });

  it('uses the current locale when a delayed import finishes', async () => {
    const user = userEvent.setup();
    vi.stubGlobal('Worker', DeferredImportWorker);
    renderApp();

    const input = document.querySelector<HTMLInputElement>('input[type="file"]');
    expect(input).not.toBeNull();
    await user.upload(input!, new File([serializeProject(initialProjectData)], 'import.seriescreator', {
      type: 'application/json',
    }));
    await waitFor(() => expect(DeferredImportWorker.latest).toBeDefined());

    await user.selectOptions(screen.getByRole('combobox', { name: 'Select language' }), 'de');
    DeferredImportWorker.latest?.respond({ ok: true, data: initialProjectData });

    await screen.findByText('Möchtest du diese Projektdatei laden? Dein aktueller Entwurf wird dadurch ersetzt.');
    await user.click(screen.getByRole('button', { name: 'Projektdatei laden' }));
    expect(screen.getByText('Projektdatei wurde geladen.')).toBeInTheDocument();
  });

  it('confirms episode deletion and announces an episode reorder', async () => {
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: /^2\. Episodes$/ }));
    await user.click(screen.getByRole('button', { name: 'Add Episode' }));
    await user.click(screen.getByRole('button', { name: 'Add Episode' }));

    const deleteButtons = screen.getAllByRole('button', { name: /^Delete episode:/ });
    const rowsBeforeDelete = screen.getAllByRole('button', { name: /^Episode \d+:/ }).length;
    await user.click(deleteButtons[0]);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.getAllByRole('button', { name: /^Episode \d+:/ })).toHaveLength(rowsBeforeDelete);
    await waitFor(() => expect(deleteButtons[0]).toHaveFocus());

    const moveDown = screen.getAllByRole('button', { name: /^Move episode down:/ })[0];
    await user.click(moveDown);
    expect(screen.getByText(/is now at position 2\./)).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Select language' }), 'nl');
    expect(screen.getByText(nl.episodeMoved.replace('{title}', en.newEpisode).replace('{position}', '2'))).toBeInTheDocument();
  });

  it('does not render the dead list action', () => {
    renderApp();

    expect(screen.queryByRole('button', { name: /my list/i })).not.toBeInTheDocument();
  });

  // The content page is code-split, so it resolves a tick after the shell.
  it('renders direct content routes', async () => {
    renderApp('/lehrkraefte');

    expect(await screen.findByRole('heading', { name: 'The Netflix Method' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Assessing academic deepening' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /back to app/i })).toHaveAttribute('href', '/en');
  });

  it('renders a not-found page for unknown routes', async () => {
    renderApp('/definitely-not-a-page');

    expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
    expect(document.title).toBe('Page not found · SeriesCreator');
    expect(document.querySelector('.editor-sidebar')).toBeNull();
  });

  it('adds a season, selects it, and updates the preview metadata', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: /^2\. Episodes$/ }));
    await user.click(screen.getByRole('button', { name: 'Add Season' }));

    expect(screen.getAllByRole('option', { name: 'Season 2' }).length).toBeGreaterThan(0);
    expect(screen.getByText(/2 Seasons/)).toBeInTheDocument();
  });

  it('shows status messages for project, HTML, and PDF export actions', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: 'Save project file' }));
    expect(screen.getByText('The project was successfully downloaded.')).toBeInTheDocument();

    await openHeaderMenu(user);
    await user.click(screen.getByRole('button', { name: 'Download as HTML' }));
    expect(screen.getByText('HTML presentation download has been prepared.')).toBeInTheDocument();

    // The menu closes when an action is chosen, so reopen it for the next one.
    await openHeaderMenu(user);
    await user.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(await screen.findByText('PDF is ready to download.')).toBeInTheDocument();
    expect(window.print).not.toHaveBeenCalled();
  });

  it('translates an existing export status when the language changes', async () => {
    const user = userEvent.setup();
    renderApp();

    await user.click(screen.getByRole('button', { name: 'Save project file' }));
    expect(screen.getByText(en.msgExportSuccess)).toBeInTheDocument();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Select language' }), 'fr');

    expect(screen.getByText(fr.msgExportSuccess)).toBeInTheDocument();
    expect(screen.queryByText(en.msgExportSuccess)).not.toBeInTheDocument();
  });

  it('exposes accessible cover upload controls and inline file errors', async () => {
    const user = userEvent.setup({ applyAccept: false });
    const { container } = renderApp();

    expect(screen.getByRole('button', { name: 'Choose cover' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Choose cover from preview' })).toBeInTheDocument();

    const input = container.querySelector<HTMLInputElement>('#cover-upload-input');
    expect(input).not.toBeNull();
    await user.upload(input!, new File(['not image'], 'notes.txt', { type: 'text/plain' }));

    expect(screen.getByRole('alert')).toHaveTextContent('Choose a PNG, JPG, or WebP image.');

    await user.selectOptions(screen.getByRole('combobox', { name: 'Select language' }), 'es');
    expect(screen.getByRole('alert')).toHaveTextContent(es.imageErrorUnsupported);
  });

  it('accepts a class level and continues to episodes', async () => {
    const user = userEvent.setup();
    renderApp();

    const audience = screen.getByLabelText('Audience (age or grade)');
    await user.clear(audience);
    await user.type(audience, 'Grade 8');
    expect(audience).toHaveValue('Grade 8');

    await user.click(screen.getByRole('button', { name: 'Next: 2. Episodes' }));
    expect(screen.getByRole('button', { name: 'Add Episode' })).toBeInTheDocument();
  });

  it('keeps editor and file controls reachable by accessible name', async () => {
    const user = userEvent.setup();
    renderApp();

    expect(screen.getByLabelText('Load', { selector: 'input' })).toHaveAttribute('type', 'file');
    expect(screen.getByLabelText('Choose cover', { selector: 'input' })).toHaveAttribute('type', 'file');
    await user.click(screen.getByText('More preview settings'));
    expect(screen.getByLabelText('Network / Brand')).toBeInTheDocument();
    expect(screen.getByLabelText('Category')).toBeInTheDocument();
    expect(screen.getByLabelText('Series Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Created by')).toBeInTheDocument();
    expect(screen.getByLabelText('Description')).toBeInTheDocument();
    expect(screen.getByLabelText('Audience (age or grade)')).toBeInTheDocument();
    expect(screen.getByLabelText('Genre')).toBeInTheDocument();
    expect(screen.getByLabelText('Cast')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^2\. Episodes$/ }));
    await user.click(screen.getByRole('button', { name: 'Add Episode' }));

    expect(screen.getAllByLabelText('Select season').length).toBeGreaterThan(0);
    await openEpisode(user);
    expect(screen.getByLabelText('Title')).toBeInTheDocument();
    expect(screen.getByLabelText('Short description')).toBeInTheDocument();
    expect(screen.getByLabelText('Academic deepening')).toBeInTheDocument();
    expect(screen.getByText('0 / 5000 characters')).toBeInTheDocument();
    const learningDepth = screen.getByLabelText('Academic deepening');
    expect(learningDepth).toHaveAttribute('aria-describedby', expect.stringContaining('ep-learning-depth-count-'));
    await user.type(learningDepth, 'Evidence');
    expect(screen.getByText('8 / 5000 characters')).toBeInTheDocument();
    expect(screen.getByLabelText('Choose thumbnail')).toHaveAttribute('type', 'file');

    await user.click(screen.getByRole('button', { name: /^3\. Finish$/ }));

    expect(screen.getByLabelText('Project Journey & Reflection')).toBeInTheDocument();
    expect(screen.getByLabelText('Custom Section (Title)')).toBeInTheDocument();
    expect(screen.getByLabelText('Custom Section (Text)')).toBeInTheDocument();
    expect(screen.getByLabelText('Sources')).toBeInTheDocument();
  });

  it('shows example projects inside the app', async () => {
    const user = userEvent.setup();
    renderApp();

    await openHeaderMenu(user);
    fireEvent.click(document.querySelector('.header-actions__links a[href*="beispiele"]')!);

    const main = screen.getByRole('main');
    expect(within(main).getByRole('heading', { level: 1, name: 'Examples in the app' })).toBeInTheDocument();
    expect(within(main).getByRole('heading', { name: 'The School Climate Code' })).toBeInTheDocument();
    expect(within(main).getByRole('heading', { name: 'The Weimar File' })).toBeInTheDocument();
    expect(within(main).getAllByText('Social media copy').length).toBeGreaterThan(0);
    expect(within(main).getAllByText('Image prompts').length).toBeGreaterThan(0);
    expect(within(main).getAllByText(/#SeriesCreator/).length).toBeGreaterThan(0);
    await user.click(within(main).getByRole('link', { name: /Back to App/i }));
    expect(screen.getByLabelText('Series Title')).toBeInTheDocument();
  });

  it('loads the school climate example into the editor and preview', async () => {
    const user = userEvent.setup();
    renderApp();

    await openHeaderMenu(user);
    fireEvent.click(document.querySelector('.header-actions__links a[href*="beispiele"]')!);
    const main = screen.getByRole('main');
    const climateCard = within(main).getByRole('heading', { name: 'The School Climate Code' }).closest('article');
    expect(climateCard).not.toBeNull();
    await user.click(within(climateCard!).getByRole('button', { name: 'Use example' }));

    expect(
      await screen.findByText('Load this example project? This will replace your current draft.'),
    ).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Load example' }));

    expect(await screen.findByText('Example project loaded.')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { name: 'The School Climate Code' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('heading', { name: /1\. The Electricity Detective/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('heading', { name: /2\. Heat on the Run/ }).length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.episode-card img[src^="data:image/jpeg;base64,"]').length).toBe(4);

    await user.click(screen.getByRole('tab', { name: 'Concept' }));
    const conceptPanel = within(screen.getByRole('tabpanel'));
    expect(conceptPanel.getByText('Image prompts and social media kit')).toBeInTheDocument();
    expect(conceptPanel.getByText(/Class 8b turns energy data/)).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: 'Sources' }));
    expect(within(screen.getByRole('tabpanel')).getByText(/Class measurement log/)).toBeInTheDocument();
  });

  it('loads the Weimar example into the editor and preview', async () => {
    const user = userEvent.setup();
    renderApp();

    await openHeaderMenu(user);
    fireEvent.click(document.querySelector('.header-actions__links a[href*="beispiele"]')!);
    const main = screen.getByRole('main');
    const weimarCard = within(main).getByRole('heading', { name: 'The Weimar File' }).closest('article');
    expect(weimarCard).not.toBeNull();
    await user.click(within(weimarCard!).getByRole('button', { name: 'Use example' }));
    await user.click(await screen.findByRole('button', { name: 'Load example' }));

    expect(await screen.findByText('Example project loaded.')).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { name: 'The Weimar File' }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('heading', { name: /1\. A New Start/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('heading', { name: /2\. Inflation in the Street/ }).length).toBeGreaterThan(0);
    expect(document.querySelectorAll('.episode-card img[src^="data:image/jpeg;base64,"]').length).toBe(4);

    await user.click(screen.getByRole('tab', { name: 'Concept' }));
    const weimarConceptPanel = within(screen.getByRole('tabpanel'));
    expect(weimarConceptPanel.getByText('Image prompts and social media kit')).toBeInTheDocument();
    expect(weimarConceptPanel.getByText(/Weimar Republic into a source-based investigation/)).toBeInTheDocument();
  });

  it('announces example loading and failure in the current language and lets the user retry without losing the draft', async () => {
    let fail!: (error: Error) => void;
    vi.mocked(fetch).mockImplementationOnce(() => new Promise<Response>((_resolve, reject) => { fail = reject; }));
    window.localStorage.setItem('series_creator_data', serializeProject({ ...initialProjectData, title: 'Keep original draft' }));
    const user = userEvent.setup();
    renderApp('/beispiele');

    const gallery = screen.getByRole('main');
    await user.click(within(gallery).getAllByRole('button', { name: en.btnUseExample })[0]);
    expect(fetch).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: en.btnLoadExample }));

    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    expect(within(gallery).getByRole('status')).toHaveTextContent(
      en.msgExampleLoading.replace('{title}', getExampleProjects('en')[0].title),
    );
    expect(gallery.querySelector('.example-gallery__list')).toHaveAttribute('aria-busy', 'true');
    const useButtons = within(gallery).getAllByRole('button', { name: en.btnUseExample });
    expect(useButtons).toHaveLength(2);
    expect(useButtons[0]).toHaveFocus();
    for (const button of useButtons) expect(button).toHaveAttribute('aria-disabled', 'true');
    await user.click(useButtons[1]);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();

    await user.selectOptions(document.querySelector<HTMLSelectElement>('.language-switcher')!, 'nl');
    expect(within(gallery).getByRole('status')).toHaveTextContent(nl.msgExampleLoading.replace('{title}', getExampleProjects('nl')[0].title));
    useButtons[0].focus();
    await act(async () => { fail(new Error('Example image network failure')); });
    expect(await within(gallery).findByRole('alert')).toHaveTextContent(nl.msgExampleLoadFailed);
    expect(useButtons[0]).toHaveFocus();
    for (const button of within(gallery).getAllByRole('button', { name: nl.btnUseExample })) expect(button).not.toHaveAttribute('aria-disabled', 'true');
    expect(gallery.querySelector('.example-gallery__list')).not.toHaveAttribute('aria-busy', 'true');
    expect(JSON.parse(window.localStorage.getItem('series_creator_data')!).title).toBe('Keep original draft');

    await user.selectOptions(document.querySelector<HTMLSelectElement>('.language-switcher')!, 'es');
    expect(within(gallery).getByRole('alert')).toHaveTextContent(es.msgExampleLoadFailed);
    await user.selectOptions(document.querySelector<HTMLSelectElement>('.language-switcher')!, 'en');
    await user.click(within(gallery).getAllByRole('button', { name: en.btnUseExample })[0]);
    await user.click(screen.getByRole('button', { name: en.btnLoadExample }));

    expect(await screen.findByText(en.msgExampleLoaded)).toBeInTheDocument();
    expect(screen.getByLabelText(en.lblTitle)).toHaveValue('The School Climate Code');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it.each(['resolve', 'reject'] as const)('clears gallery loading on navigation and ignores a stale %s after reopening', async (outcome) => {
    let finish!: (response: Response) => void;
    let fail!: (error: Error) => void;
    vi.mocked(fetch).mockImplementationOnce(() => new Promise<Response>((resolve, reject) => { finish = resolve; fail = reject; }));
    window.localStorage.setItem('series_creator_data', serializeProject({ ...initialProjectData, title: 'Draft before cancelled example' }));
    const user = userEvent.setup();
    renderApp('/beispiele');
    await user.click(screen.getAllByRole('button', { name: en.btnUseExample })[0]);
    await user.click(screen.getByRole('button', { name: en.btnLoadExample }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    await user.click(screen.getByRole('link', { name: en.backToApp }));
    expect(screen.getByLabelText(en.lblTitle)).toHaveValue('Draft before cancelled example');
    await openHeaderMenu(user);
    fireEvent.click(document.querySelector('.header-actions__links a[href*="beispiele"]')!);

    const gallery = screen.getByRole('main');
    for (const button of within(gallery).getAllByRole('button', { name: en.btnUseExample })) expect(button).not.toHaveAttribute('aria-disabled', 'true');
    await act(async () => {
      if (outcome === 'resolve') finish(new Response(new Uint8Array([255, 216, 255, 217])));
      else fail(new Error('Late image failure'));
    });
    if (outcome === 'resolve') await waitFor(() => expect(fetch).toHaveBeenCalledTimes(7));
    expect(within(gallery).getByRole('heading', { name: en.exampleGalleryTitle })).toBeInTheDocument();
    expect(within(gallery).getByRole('alert')).toBeEmptyDOMElement();
    expect(within(gallery).queryByText(en.msgExampleLoading.replace('{title}', getExampleProjects('en')[0].title))).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: en.backToApp }));
    expect(screen.getByLabelText(en.lblTitle)).toHaveValue('Draft before cancelled example');
    expect(screen.queryByText(en.msgExampleLoaded)).not.toBeInTheDocument();
  });

  it('keeps a persistence error visible after confirming an import', async () => {
    const user = userEvent.setup();
    renderApp();
    const writes = vi.spyOn(Object.getPrototypeOf(window.localStorage) as Storage, 'setItem').mockImplementation(() => { throw new Error('quota'); });
    try {
      const input = screen.getByLabelText('Load', { selector: 'input' });
      await user.upload(input, new File([serializeProject({ ...initialProjectData, title: 'Unsaved import' })], 'import.seriescreator', { type: 'application/json' }));
      await user.click(await screen.findByRole('button', { name: 'Load project file' }));
      expect(screen.getByLabelText('Series Title')).toHaveValue('Unsaved import');
      expect(document.querySelector('.app-status')).toHaveTextContent('Local save failed');
      expect(screen.queryByText('Project file loaded.')).not.toBeInTheDocument();
    } finally { writes.mockRestore(); }
  });

  it('does not keep a print tree during editing and prints the latest state on demand', async () => {
    const user = userEvent.setup();
    const { container } = renderApp();
    expect(container.querySelector('#print-layout-container')).toBeNull();
    await user.clear(screen.getByLabelText('Series Title'));
    await user.type(screen.getByLabelText('Series Title'), 'Latest print title');
    fireEvent(window, new Event('beforeprint'));
    expect(container.querySelector('#print-layout-container')).toHaveTextContent('Latest print title');
    fireEvent(window, new Event('afterprint'));
    expect(container.querySelector('#print-layout-container')).toBeNull();
  });

  it('cancels an example load when its gallery is closed before a confirmed reset', async () => {
    let finish!: (response: Response) => void;
    const pending = new Promise<Response>((resolve) => { finish = resolve; });
    const imageResponse = () => new Response(new Uint8Array([255, 216, 255, 217]));
    vi.mocked(fetch).mockImplementationOnce(() => pending);
    const user = userEvent.setup();
    renderApp();
    await openHeaderMenu(user);
    fireEvent.click(document.querySelector('.header-actions__links a[href*="beispiele"]')!);
    await user.click(screen.getAllByRole('button', { name: 'Use example' })[0]);
    await user.click(screen.getByRole('button', { name: 'Load example' }));
    await waitFor(() => expect(fetch).toHaveBeenCalledTimes(1));
    await user.click(screen.getByRole('link', { name: /Back to App/i }));
    await openHeaderMenu(user);
    await user.click(screen.getByRole('button', { name: 'New / Clear' }));
    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await act(async () => { finish(imageResponse()); });
    expect(screen.getByLabelText('Series Title')).toHaveValue('My New Series');
    expect(screen.queryByText('Example project loaded.')).not.toBeInTheDocument();
  });

  it('keeps project backups available but blocks output of image blocks without alternative text', async () => {
    const project = getExampleProjects('en')[0].project;
    const bytes = new Uint8Array(24);
    bytes.set([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 13, 73, 72, 68, 82]);
    new DataView(bytes.buffer).setUint32(16, 1);
    new DataView(bytes.buffer).setUint32(20, 1);
    project.seasons[0].episodes[0].contentBlocks = [{ id: 'missing-alt', type: 'image', imageUrl: `data:image/png;base64,${btoa(String.fromCharCode(...bytes))}`, altText: '  ' }];
    window.localStorage.setItem('series_creator_data', serializeProject(project));
    const user = userEvent.setup();
    renderApp();
    await user.click(screen.getByRole('button', { name: 'Present' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(document.querySelector('.app-status')).toHaveTextContent('First add alternative text');
    await openHeaderMenu(user);
    await user.click(screen.getByRole('button', { name: 'Download as HTML' }));
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    await openHeaderMenu(user);
    await user.click(screen.getByRole('button', { name: 'Download PDF' }));
    expect(window.print).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Save project file' }));
    expect(URL.createObjectURL).toHaveBeenCalledOnce();
  });

});

describe('example projects', () => {
  it('ship as valid project files', () => {
    for (const locale of ['de', 'en', 'fr', 'es', 'nl'] as const) {
      for (const example of getExampleProjects(locale)) {
        const parsed = parseProjectJson(serializeProject(example.project));
        const availableAgeRatings =
          locale === 'de'
            ? ['ab 0', 'ab 6', 'ab 12', 'ab 16', 'ab 18']
            : ['0+', '6+', '12+', '16+', '18+'];

        expect(parsed.ok).toBe(true);
        if (parsed.ok) {
          expect(parsed.data.seasons).toHaveLength(2);
          expect(parsed.data.seasons.flatMap((season) => season.episodes)).toHaveLength(6);
          expect(parsed.data.author).toBeTruthy();
          expect(parsed.data.reflection).toBeTruthy();
          expect(parsed.data.sources).toBeTruthy();
          expect(parsed.data.customConceptText).toContain('16:9');
          const contentBlocks = parsed.data.seasons.flatMap((season) =>
            season.episodes.flatMap((episode) => episode.contentBlocks ?? []),
          );
          expect(contentBlocks.some((block) => block.type === 'text')).toBe(true);
          expect(contentBlocks.some((block) => block.type === 'image')).toBe(true);
          expect(parsed.data.completionOverride).toBeUndefined();
          expect(availableAgeRatings).toContain(parsed.data.ageRating);
          expect(calculateProjectCompletion(parsed.data)).toBe(100);
          expect(displayCompletion(parsed.data)).toBe(100);
          expect(example.socialCopy).toBeTruthy();
          expect(example.imagePrompts.length).toBeGreaterThan(0);
        }
      }
    }
  });

});
