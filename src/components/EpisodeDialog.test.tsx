import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LocaleProvider, useTranslation } from '../i18n';
import { nl } from '../i18n/nl';
import type { Episode } from '../types';
import { processImageUpload } from '../domain/imageUpload';
import { EpisodeDialog } from './EpisodeDialog';

vi.mock('../domain/imageUpload', () => ({ processImageUpload: vi.fn() }));

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => { resolve = done; });
  return { promise, resolve };
}

function Harness({ initialEpisode = { id: 'episode-1', title: 'Episode', summary: '' }, onClose = () => {} }: { initialEpisode?: Episode; onClose?: () => void }) {
  const [episode, setEpisode] = useState<Episode>(initialEpisode);
  const [mounted, setMounted] = useState(true);
  return (
    <LocaleProvider>
      <output data-testid="episode-state">{JSON.stringify(episode)}</output>
      <LocaleSwitch />
      <button onClick={() => setMounted(false)}>Unmount dialog</button>
      {mounted && <EpisodeDialog
        episode={episode}
        seasonId="season-1"
        index={0}
        onUpdate={(_seasonId, _episodeId, updates) => setEpisode((current) => ({
          ...current,
          ...(typeof updates === 'function' ? updates(current) : updates),
        }))}
        onClose={onClose}
      />}
    </LocaleProvider>
  );
}

function LocaleSwitch() {
  const { setLocale } = useTranslation();
  return <button onClick={() => setLocale('nl')}>Use Dutch</button>;
}

function contentImageInput() {
  return document.querySelector<HTMLInputElement>('input[aria-label="Add image block"]')!;
}

beforeEach(() => window.localStorage.setItem('series-creator-locale', 'en'));
afterEach(() => vi.clearAllMocks());

describe('EpisodeDialog image uploads', () => {
  it('translates an existing image upload error when the locale changes', async () => {
    vi.mocked(processImageUpload).mockResolvedValue({ ok: false, error: 'imageErrorUnsupported' });
    render(<Harness />);

    fireEvent.change(screen.getByLabelText('Choose thumbnail'), {
      target: { files: [new File(['text'], 'image.txt', { type: 'text/plain' })] },
    });
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a PNG, JPG, or WebP image.');

    fireEvent.click(screen.getByRole('button', { name: 'Use Dutch' }));
    expect(screen.getByRole('alert')).toHaveTextContent(nl.imageErrorUnsupported);
  });

  it('appends a completed image upload to text edits made while processing', async () => {
    const upload = deferred<{ ok: true; url: string }>();
    vi.mocked(processImageUpload).mockReturnValue(upload.promise);
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Add image block' }));
    fireEvent.change(contentImageInput(), { target: { files: [new File(['image'], 'image.png', { type: 'image/png' })] } });
    await user.click(screen.getByRole('button', { name: 'Add text block' }));
    await user.type(screen.getByLabelText('Content'), 'Text entered during image processing');

    await act(async () => upload.resolve({ ok: true, url: 'data:image/jpeg;base64,IMAGE' }));
    await waitFor(() => {
      const state = JSON.parse(screen.getByTestId('episode-state').textContent!);
      expect(state.contentBlocks).toEqual(expect.arrayContaining([
        expect.objectContaining({ type: 'text', body: 'Text entered during image processing' }),
        expect.objectContaining({ type: 'image', imageUrl: 'data:image/jpeg;base64,IMAGE' }),
      ]));
    });
  });

  it('does not update the episode when an upload resolves after the dialog unmounts', async () => {
    const upload = deferred<{ ok: true; url: string }>();
    vi.mocked(processImageUpload).mockReturnValue(upload.promise);
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getByRole('button', { name: 'Add image block' }));
    fireEvent.change(contentImageInput(), { target: { files: [new File(['image'], 'image.png', { type: 'image/png' })] } });
    await user.click(screen.getByRole('button', { name: 'Unmount dialog' }));
    const before = screen.getByTestId('episode-state').textContent;

    await act(async () => upload.resolve({ ok: true, url: 'data:image/jpeg;base64,IMAGE' }));

    expect(screen.getByTestId('episode-state').textContent).toBe(before);
    expect(JSON.parse(before!).contentBlocks ?? []).toHaveLength(0);
  });
});

describe('EpisodeDialog content blocks', () => {
  const initialEpisode: Episode = {
    id: 'episode-1', title: 'Episode', summary: '',
    contentBlocks: [
      { id: 'text-1', type: 'text', title: 'Evidence', body: 'Keep this explanation' },
      { id: 'image-1', type: 'image', imageUrl: 'data:image/jpeg;base64,IMAGE', altText: 'An archive photograph' },
    ],
  };

  it('preserves a filled text block on cancel and deletes only that block on confirmation', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness initialEpisode={initialEpisode} onClose={onClose} />);

    const trigger = screen.getByRole('button', { name: 'Delete content block: Text 1: Evidence' });
    await user.click(trigger);
    const confirmation = screen.getByRole('dialog', { name: 'Delete content block “Text 1: Evidence”?' });
    expect(JSON.parse(screen.getByTestId('episode-state').textContent!).contentBlocks).toEqual(initialEpisode.contentBlocks);
    await user.click(within(confirmation).getByRole('button', { name: 'Cancel' }));
    expect(trigger).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    expect(JSON.parse(screen.getByTestId('episode-state').textContent!).contentBlocks).toEqual(initialEpisode.contentBlocks);

    await user.click(trigger);
    await user.click(within(screen.getByRole('dialog', { name: 'Delete content block “Text 1: Evidence”?' })).getByRole('button', { name: 'Delete' }));
    expect(JSON.parse(screen.getByTestId('episode-state').textContent!).contentBlocks).toEqual([initialEpisode.contentBlocks![1]]);
    expect(screen.getByRole('button', { name: 'Delete content block: Image 1: An archive photograph' })).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    expect(document.querySelector('dialog.episode-dialog')).toHaveAttribute('open');
  });

  it('requires confirmation for an image and applies its responsive image class', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<Harness initialEpisode={initialEpisode} onClose={onClose} />);
    expect(document.querySelector('.episode-content-blocks__item img')).toHaveClass('episode-content-blocks__image');
    await user.click(screen.getByRole('button', { name: 'Delete content block: Image 2: An archive photograph' }));
    const confirmation = screen.getByRole('dialog', { name: 'Delete content block “Image 2: An archive photograph”?' });
    fireEvent(confirmation, new Event('cancel', { cancelable: true }));
    expect(onClose).not.toHaveBeenCalled();
    expect(JSON.parse(screen.getByTestId('episode-state').textContent!).contentBlocks).toEqual(initialEpisode.contentBlocks);
    await user.click(screen.getByRole('button', { name: 'Delete content block: Image 2: An archive photograph' }));
    await user.click(within(screen.getByRole('dialog', { name: 'Delete content block “Image 2: An archive photograph”?' })).getByRole('button', { name: 'Delete' }));
    expect(JSON.parse(screen.getByTestId('episode-state').textContent!).contentBlocks).toEqual([initialEpisode.contentBlocks![0]]);
  });

  it('deletes an empty text block immediately and returns focus to Add text block', async () => {
    const user = userEvent.setup();
    render(<Harness initialEpisode={{ ...initialEpisode, contentBlocks: [{ id: 'empty', type: 'text', title: ' ', body: '' }] }} />);
    await user.click(screen.getByRole('button', { name: 'Delete content block: Text 1' }));
    expect(document.querySelector('dialog.confirm-dialog')).not.toBeInTheDocument();
    expect(JSON.parse(screen.getByTestId('episode-state').textContent!).contentBlocks).toEqual([]);
    expect(screen.getByRole('button', { name: 'Add text block' })).toHaveFocus();
  });

  it('protects a text block whose heading is its only content', async () => {
    const user = userEvent.setup();
    render(<Harness initialEpisode={{ ...initialEpisode, contentBlocks: [{ id: 'heading', type: 'text', title: 'Keep heading', body: '' }] }} />);
    await user.click(screen.getByRole('button', { name: 'Delete content block: Text 1: Keep heading' }));
    expect(screen.getByRole('dialog', { name: 'Delete content block “Text 1: Keep heading”?' })).toBeVisible();
    expect(JSON.parse(screen.getByTestId('episode-state').textContent!).contentBlocks).toHaveLength(1);
  });

  it('identifies reordered blocks and announces the new position in the active locale', async () => {
    const user = userEvent.setup();
    render(<Harness initialEpisode={initialEpisode} />);
    await user.click(screen.getByRole('button', { name: 'Move content block down: Text 1: Evidence' }));
    expect(JSON.parse(screen.getByTestId('episode-state').textContent!).contentBlocks.map((block: { id: string }) => block.id)).toEqual(['image-1', 'text-1']);
    const announcement = within(screen.getByRole('dialog', { name: 'Episode 1' })).getByRole('status');
    expect(announcement).toHaveTextContent('“Text 2: Evidence” is now at position 2.');
    expect(screen.getByRole('button', { name: 'Move content block up: Text 2: Evidence' })).toBeEnabled();
    fireEvent.click(screen.getByRole('button', { name: 'Use Dutch' }));
    expect(announcement).toHaveTextContent(nl.episodeMoved.replace('{title}', `${nl.contentBlockText} 2: Evidence`).replace('{position}', '2'));
  });
});
