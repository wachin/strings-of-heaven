import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createAppStore } from '@shared/store';
import { emptySongEntry } from '@shared/types';
import type { SongEntry } from '@shared/types';
import { storage } from '@shared/config';
import { SongsPage } from '../pages/SongsPage';

// One published song, as if it came from shared/data/catalog/*.json.
const mocks = vi.hoisted(() => {
  const base = {
    type: 'chords' as const,
    capo: 0,
    tuning: 'Standard',
    key: 'D',
    bpm: 0,
    timeSignature: '4/4' as const,
    difficulty: 'beginner' as const,
    description: '',
    body: '[Intro]\nG A Bm',
    createdAt: '2026-09-14T00:00:00.000Z',
    updatedAt: '2026-09-14T00:00:00.000Z',
    version: 1,
  };
  return {
    catalog: [
      {
        ...base,
        id: 'a-quien-ire-luis-enrrique-espinosa',
        title: 'A quién iré',
        artist: 'Luis Enrrique Espinosa',
      },
    ],
  };
});

vi.mock('../data/catalogSongs', () => ({ CATALOG_SONGS: mocks.catalog }));

vi.mock('../supabase/moderation', () => ({
  fetchApprovedSubmissions: async () => [],
  fetchMyRole: async () => 'contributor',
  signInWithEmail: async () => {},
  signOutNow: async () => {},
}));

const LOCAL: SongEntry = {
  ...emptySongEntry(),
  id: 'local-1',
  title: 'Como el ciervo',
  artist: 'Marcos Witt',
  key: 'G',
  body: 'G\nLetra',
  createdAt: '2026-09-01T00:00:00.000Z',
  updatedAt: '2026-09-02T00:00:00.000Z',
};

function seed(songs: SongEntry[]) {
  localStorage.setItem(storage.keys.songs, JSON.stringify(songs));
}

function renderPage(initialEntry = '/songs') {
  return render(
    <Provider store={createAppStore()}>
      <MemoryRouter initialEntries={[initialEntry]}>
        <SongsPage />
      </MemoryRouter>
    </Provider>,
  );
}

describe('SongsPage — catalog and local songs', () => {
  beforeEach(() => {
    localStorage.clear();
    seed([LOCAL]);
  });

  it('lists the published catalog and the local songs in separate groups', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Your songs · 1' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Published catalog · 1' })).toBeInTheDocument();
    expect(screen.getByText('A quién iré')).toBeInTheDocument();
    expect(screen.getByText('Como el ciervo')).toBeInTheDocument();
  });

  it('links every song to its view page', async () => {
    renderPage();

    expect(await screen.findByRole('link', { name: 'A quién iré' })).toHaveAttribute(
      'href',
      '/song/a-quien-ire-luis-enrrique-espinosa',
    );
    expect(screen.getByRole('link', { name: 'Como el ciervo' })).toHaveAttribute(
      'href',
      '/song/local-1',
    );
  });

  it('marks the catalog song and offers no Edit or Delete for it', async () => {
    renderPage();

    const catalogHeading = await screen.findByRole('heading', { name: 'Published catalog · 1' });
    const catalogSection = catalogHeading.parentElement as HTMLElement;
    expect(within(catalogSection).getByText('Catalog')).toBeInTheDocument();
    expect(within(catalogSection).queryByRole('button', { name: 'Edit' })).not.toBeInTheDocument();
    expect(within(catalogSection).queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument();
  });

  it('keeps Edit and Delete for the local song', async () => {
    renderPage();

    const localHeading = await screen.findByRole('heading', { name: 'Your songs · 1' });
    const localSection = localHeading.parentElement as HTMLElement;
    expect(within(localSection).getByRole('button', { name: 'Edit' })).toBeInTheDocument();
    expect(within(localSection).getByRole('button', { name: 'Delete' })).toBeInTheDocument();
  });

  it('filters both groups with the search box', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('heading', { name: 'Your songs · 1' });

    await user.type(screen.getByRole('searchbox', { name: 'Search songs' }), 'ciervo');

    expect(screen.getByText('Como el ciervo')).toBeInTheDocument();
    expect(screen.queryByText('A quién iré')).not.toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Published catalog · 1' })).not.toBeInTheDocument();
  });

  it('says so when the search matches nothing', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('heading', { name: 'Your songs · 1' });

    await user.type(screen.getByRole('searchbox', { name: 'Search songs' }), 'zzz');

    expect(screen.getByText('No songs match your search.')).toBeInTheDocument();
  });

  it('finds a song when the user types its title without the accents', async () => {
    seed([
      LOCAL,
      { ...LOCAL, id: 'local-2', title: 'Renúevame', artist: 'Marcos Witt' },
    ]);
    renderPage('/songs?q=Renuevame');

    expect(await screen.findByText('Renúevame')).toBeInTheDocument();
    expect(screen.queryByText('Como el ciervo')).not.toBeInTheDocument();
    expect(screen.queryByText('A quién iré')).not.toBeInTheDocument();
  });

  it('ignores the accents of a catalog song title', async () => {
    renderPage('/songs?q=a quien ire');

    expect(await screen.findByText('A quién iré')).toBeInTheDocument();
    expect(screen.queryByText('Como el ciervo')).not.toBeInTheDocument();
  });

  it('opens filtered by the artist in ?q=', async () => {
    renderPage('/songs?q=Espinosa');

    expect(await screen.findByText('A quién iré')).toBeInTheDocument();
    expect(screen.queryByText('Como el ciervo')).not.toBeInTheDocument();
    expect(screen.getByRole('searchbox', { name: 'Search songs' })).toHaveValue('Espinosa');
  });

  it('deletes a local song', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('heading', { name: 'Your songs · 1' });

    await user.click(screen.getByRole('button', { name: 'Delete' }));
    await user.click(screen.getByRole('button', { name: 'Yes' }));

    await waitFor(() => expect(screen.queryByText('Como el ciervo')).not.toBeInTheDocument());
    // The published catalog song is untouched.
    expect(screen.getByText('A quién iré')).toBeInTheDocument();
  });
});
