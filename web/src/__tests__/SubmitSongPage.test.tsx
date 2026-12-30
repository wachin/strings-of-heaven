import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { emptySongEntry } from '@shared/types';
import type { SongEntry } from '@shared/types';
import { I18nProvider } from '../i18n';
import { SubmitSongPage } from '../pages/SubmitSongPage';

const state = vi.hoisted(() => ({
  user: { id: 'u1', email: 'u@example.com' } as { id: string; email: string } | null,
  songs: [] as SongEntry[],
  submitForReview: vi.fn(async (_input: unknown) => {}),
}));

vi.mock('../hooks/useAuth', () => ({
  useAuth: () => ({ user: state.user, role: null, loading: false, signOut: async () => {} }),
}));
vi.mock('../hooks/usePublishedCatalog', () => ({
  usePublishedCatalog: () => ({ songs: state.songs, loading: false }),
}));
vi.mock('../supabase/moderation', () => ({
  submitForReview: (input: unknown) => state.submitForReview(input),
}));

function renderSubmit(path = '/submit') {
  return render(
    <I18nProvider>
      <MemoryRouter initialEntries={[path]}>
        <SubmitSongPage />
      </MemoryRouter>
    </I18nProvider>,
  );
}

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Title *'), 'Canción');
  await user.type(screen.getByLabelText('Artist *'), 'Alguien');
  await user.type(screen.getByLabelText('Lyrics and chords *'), 'G\nHola');
}

describe('SubmitSongPage — YouTube videos', () => {
  beforeEach(() => {
    localStorage.clear();
    state.user = { id: 'u1', email: 'u@example.com' };
    state.songs = [];
    state.submitForReview.mockClear();
  });

  it('shows the videos field and rejects links that are not from YouTube', async () => {
    const user = userEvent.setup();
    renderSubmit();

    const field = screen.getByLabelText('YouTube videos (0–3)');
    expect(field).toBeInTheDocument();

    await fillRequired(user);
    await user.type(field, 'https://vimeo.com/123');
    await user.click(screen.getByRole('button', { name: 'Save in this browser' }));

    expect(await screen.findByText(/Each video must be a YouTube link/i)).toBeInTheDocument();
  });

  it('sends one video per line with the song for review', async () => {
    const user = userEvent.setup();
    renderSubmit();

    await fillRequired(user);
    await user.type(
      screen.getByLabelText('YouTube videos (0–3)'),
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ{enter}https://youtu.be/9bZkp7q19f0',
    );
    await user.click(screen.getByRole('button', { name: 'Send for review' }));

    await waitFor(() => expect(state.submitForReview).toHaveBeenCalledTimes(1));
    const input = state.submitForReview.mock.calls[0][0] as {
      kind: string;
      payload: { videos?: string[] };
    };
    expect(input.kind).toBe('new');
    expect(input.payload.videos).toEqual([
      'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      'https://youtu.be/9bZkp7q19f0',
    ]);
  });

  it('prefills the videos when suggesting a change to a catalog song', async () => {
    state.songs = [
      {
        ...emptySongEntry(),
        id: 'song-1',
        title: 'Como el ciervo',
        artist: 'Marcos Witt',
        body: 'G\nHola',
        videos: ['https://www.youtube.com/watch?v=dQw4w9WgXcQ'],
      },
    ];
    renderSubmit('/submit?suggest=song-1');

    await waitFor(() =>
      expect(screen.getByLabelText('YouTube videos (0–3)')).toHaveValue(
        'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      ),
    );
  });
});
