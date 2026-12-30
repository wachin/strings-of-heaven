import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { createAppStore } from '@shared/store';
import { emptySongEntry } from '@shared/types';
import type { SongEntry } from '@shared/types';
import { storage } from '@shared/config';
import { SongViewPage } from '../pages/SongViewPage';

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
    body: '[Intro]\nG A Bm F#m',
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
        videos: [
          'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
          'https://youtu.be/9bZkp7q19f0',
        ],
      },
    ],
  };
});

vi.mock('../data/catalogSongs', () => ({ CATALOG_SONGS: mocks.catalog }));

// The YouTube IFrame API creates the player iframes; this stand-in does the
// same without contacting youtube.com.
const youtubeMock = vi.hoisted(() => ({ players: [] as { videoId: string }[] }));
vi.mock('../lib/youtubeApi', () => ({
  loadYouTubeApi: async () => ({
    Player: class {
      constructor(element: HTMLElement, options: { videoId: string }) {
        youtubeMock.players.push({ videoId: options.videoId });
        const frame = document.createElement('iframe');
        frame.src = `https://www.youtube.com/embed/${options.videoId}?rel=0`;
        frame.title = 'YouTube video player';
        element.appendChild(frame);
      }
      destroy() {}
    },
  }),
}));


vi.mock('../supabase/moderation', () => ({
  fetchApprovedSubmissions: async () => [],
  fetchMyRole: async () => 'contributor',
  signInWithEmail: async () => {},
  signOutNow: async () => {},
}));

const SONG: SongEntry = {
  ...emptySongEntry(),
  id: 'song-1',
  title: 'Como el ciervo',
  artist: 'Marcos Witt',
  type: 'chords',
  capo: 2,
  key: 'G',
  bpm: 76,
  difficulty: 'intermediate',
  description: 'Play gently, capo on the 2nd fret.',
  body: '[Verse 1]\nG               Em\nComo el ciervo busca por las aguas,',
  createdAt: '2026-09-01T00:00:00.000Z',
  updatedAt: '2026-09-02T00:00:00.000Z',
  version: 3,
};

function seed(songs: SongEntry[]) {
  localStorage.setItem(storage.keys.songs, JSON.stringify(songs));
}

function renderAt(path: string) {
  return render(
    <Provider store={createAppStore()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/song/:id" element={<SongViewPage />} />
          <Route path="/songs" element={<p>songs list</p>} />
          <Route path="/submit" element={<p>submit form</p>} />
          <Route path="/chord/:key/:suffix" element={<p>chord diagram</p>} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
}

describe('SongViewPage — songs from this browser', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders the song metadata, notes and body', async () => {
    seed([SONG]);
    renderAt('/song/song-1');

    expect(
      await screen.findByRole('heading', { name: 'Como el ciervo' }),
    ).toBeInTheDocument();
    // The artist also appears in the print-only copy; the title area uses <p>.
    expect(screen.getByText('Marcos Witt', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByText('Play gently, capo on the 2nd fret.')).toBeInTheDocument();

    // Body is rendered with clickable chords. The print-only copy has the
    // same lines (as .song-print-section), hence getAllByText.
    expect(screen.getAllByText('[Verse 1]').length).toBeGreaterThan(0);
    expect(document.querySelector('.song-print-section')?.textContent).toBe('[Verse 1]');
    expect(screen.getByRole('link', { name: 'Em' })).toHaveAttribute('href', '/chord/E/minor');

    // Metadata chips.
    expect(screen.getByText('Intermediate')).toBeInTheDocument();
    // The type chip is a span; the chords panel also has a "Chords" heading.
    expect(screen.getByText('Chords', { selector: 'span' })).toBeInTheDocument();
    const chips = Array.from(document.querySelectorAll('span')).map((s) => s.textContent);
    expect(chips).toContain('Key: G');
    expect(chips).toContain('Capo: 2');
    expect(chips).toContain('Tempo: 76 BPM');
    expect(chips).toContain('Time: 4/4');
    expect(chips).toContain('Version: 3');
  });

  it('shows the chords panel with Guitar / Ukulele / Piano tabs', async () => {
    seed([SONG]);
    renderAt('/song/song-1');

    await screen.findByRole('heading', { name: 'Como el ciervo' });
    expect(screen.getByRole('tab', { name: 'Guitar' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Ukulele' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Piano' })).toBeInTheDocument();
  });

  it('links to the edit form for this song', async () => {
    seed([SONG]);
    renderAt('/song/song-1');

    const edit = await screen.findByRole('link', { name: 'Edit' });
    expect(edit).toHaveAttribute('href', '/submit?id=song-1');
  });

  it('shows a not-found message for an unknown id', async () => {
    seed([]);
    renderAt('/song/does-not-exist');

    expect(await screen.findByText('This song was not found.')).toBeInTheDocument();
  });

  it('does not render the song body when the id does not match', async () => {
    seed([SONG]);
    renderAt('/song/other-id');

    await screen.findByText('This song was not found.');
    expect(screen.queryByRole('link', { name: 'Em' })).not.toBeInTheDocument();
  });
});

describe('SongViewPage — songs from the published catalog', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  const catalogId = 'a-quien-ire-luis-enrrique-espinosa';

  it('opens a catalog song even though it is not in this browser', async () => {
    renderAt(`/song/${catalogId}`);

    expect(await screen.findByRole('heading', { name: 'A quién iré' })).toBeInTheDocument();
    expect(screen.getByText('Luis Enrrique Espinosa', { selector: 'p' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'G' })).toHaveAttribute('href', '/chord/G/major');
  });

  it('labels the song as Catalog and offers no Edit button', async () => {
    renderAt(`/song/${catalogId}`);

    await screen.findByRole('heading', { name: 'A quién iré' });
    expect(screen.getByText('Catalog')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Edit' })).not.toBeInTheDocument();
  });

  it('shows the YouTube players under the body', async () => {
    renderAt(`/song/${catalogId}`);

    await screen.findByRole('heading', { name: 'A quién iré' });
    const frames = await screen.findAllByTitle(/YouTube video/);
    expect(frames).toHaveLength(2);
    expect(frames[0]).toHaveAttribute('src', 'https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0');
    expect(screen.getAllByRole('link', { name: /Watch on YouTube/ })[0]).toHaveAttribute(
      'href',
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
    );
  });

  it('shows no video section for a song without videos', async () => {
    seed([SONG]);
    renderAt('/song/song-1');

    await screen.findByRole('heading', { name: 'Como el ciervo' });
    expect(screen.queryByTitle(/YouTube video/)).not.toBeInTheDocument();
  });
});

describe('SongViewPage — transpose controls', () => {
  beforeEach(() => {
    localStorage.clear();
    seed([SONG]);
  });

  it('transposes the body chords, the chords panel and the key', async () => {
    const user = userEvent.setup();
    renderAt('/song/song-1');

    await screen.findByRole('heading', { name: 'Como el ciervo' });
    // At 0 semitones the song is shown as written (Em stays Em).
    expect(screen.getByRole('link', { name: 'Em' })).toHaveAttribute('href', '/chord/E/minor');

    const up = screen.getByRole('button', { name: 'Up one semitone' });
    await user.click(up);
    await user.click(up);

    // Default is sharps: G -> A, Em -> F#m — body and panel both.
    expect(screen.getByRole('link', { name: 'A' })).toHaveAttribute('href', '/chord/A/major');
    expect(screen.getAllByRole('link', { name: 'F#m' })[0]).toHaveAttribute('href', '/chord/F%23/minor');
    // The chords panel shows the transposed label too (its popover label is "F#m").
    expect(screen.getAllByText('F#m').length).toBeGreaterThan(0);
    // The key chip follows the transposition too.
    const chips = Array.from(document.querySelectorAll('span')).map((s) => s.textContent);
    expect(chips).toContain('Key: A');

    // Switch to flats: F#m is spelled Gbm.
    await user.click(screen.getByRole('button', { name: 'Show flats (♭)' }));
    expect(screen.getAllByRole('link', { name: 'Gbm' })[0]).toHaveAttribute('href', '/chord/Gb/minor');

    // Back to 0 semitones: original chords.
    const down = screen.getByRole('button', { name: 'Down one semitone' });
    await user.click(down);
    await user.click(down);
    expect(screen.getByRole('link', { name: 'Em' })).toHaveAttribute('href', '/chord/E/minor');
    expect(screen.getByRole('link', { name: 'G' })).toBeInTheDocument();
    const chips2 = Array.from(document.querySelectorAll('span')).map((s) => s.textContent);
    expect(chips2).toContain('Key: G');
  });
});
