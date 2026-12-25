import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { ReviewPage } from '../pages/ReviewPage';
import type { Submission } from '@shared/song/moderation';
import type { SongEntry } from '@shared/types/song';

// Shared, mutable state the module mocks read from.
const state = vi.hoisted(() => ({
  auth: {
    user: { id: 'mod-1', email: 'mod@example.com' } as { id: string; email: string } | null,
    role: 'moderator' as 'moderator' | 'contributor' | null,
    loading: false,
    signOut: async () => {},
  },
  songs: [] as SongEntry[],
  pending: [] as Submission[],
  reviewed: [] as Submission[],
  reviewSubmission: vi.fn(async (_input: unknown) => {}),
}));

vi.mock('../hooks/useAuth', () => ({ useAuth: () => state.auth }));
vi.mock('../hooks/usePublishedCatalog', () => ({
  usePublishedCatalog: () => ({ songs: state.songs, loading: false }),
}));
vi.mock('../supabase/moderation', () => ({
  fetchPendingSubmissions: async () => state.pending,
  fetchReviewedSubmissions: async () => state.reviewed,
  reviewSubmission: (input: unknown) => state.reviewSubmission(input),
}));

const NEW_SONG: Submission = {
  id: 'sub-new',
  kind: 'new',
  targetSongId: null,
  payload: {
    title: 'Nueva canción',
    artist: 'Alguien',
    type: 'chords',
    capo: 0,
    tuning: 'Standard',
    key: '',
    bpm: 0,
    timeSignature: '4/4',
    difficulty: 'beginner',
    description: '',
    body: 'G\nHola',
  },
  status: 'pending',
  submittedBy: 'u-1',
  createdAt: '2026-12-20T00:00:00.000Z',
  reviewedBy: null,
  reviewedAt: null,
  reviewNote: null,
};

const EDIT: Submission = {
  ...NEW_SONG,
  id: 'sub-edit',
  kind: 'edit',
  targetSongId: 's1',
  payload: { ...NEW_SONG.payload, title: 'Alfa corregida', body: 'C\nNueva letra' },
};

const CATALOG_SONG: SongEntry = {
  ...NEW_SONG.payload,
  id: 's1',
  title: 'Alfa',
  artist: 'Alguien',
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
  version: 1,
};

function renderPage() {
  return render(
    <MemoryRouter>
      <ReviewPage />
    </MemoryRouter>,
  );
}

describe('ReviewPage', () => {
  beforeEach(() => {
    state.auth = { user: { id: 'mod-1', email: 'mod@example.com' }, role: 'moderator', loading: false, signOut: async () => {} };
    state.songs = [CATALOG_SONG];
    state.pending = [];
    state.reviewed = [];
    state.reviewSubmission.mockClear();
  });

  it('asks a signed-out visitor to sign in', () => {
    state.auth = { user: null, role: null, loading: false, signOut: async () => {} };
    renderPage();

    expect(screen.getByRole('link', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByText(/moderator account to review/i)).toBeInTheDocument();
  });

  it('tells a non-moderator they cannot review', () => {
    state.auth = { user: { id: 'u-1', email: 'u@example.com' }, role: 'contributor', loading: false, signOut: async () => {} };
    renderPage();

    expect(screen.getByText('Only moderators can review submissions.')).toBeInTheDocument();
  });

  it('shows the pending queue with the submitted body', async () => {
    state.pending = [NEW_SONG, EDIT];
    renderPage();

    expect(await screen.findByText('Nueva canción')).toBeInTheDocument();
    expect(screen.getByText('Alfa corregida')).toBeInTheDocument();
    expect(screen.getByText(/Editing/)).toBeInTheDocument();
    expect(screen.getByText(/title, body/)).toBeInTheDocument();
    const bodies = Array.from(document.querySelectorAll('pre')).map((el) => el.textContent);
    expect(bodies).toContain('G\nHola');
  });

  it('approves a submission with the moderator id and an optional note', async () => {
    const user = userEvent.setup();
    state.pending = [NEW_SONG];
    renderPage();

    await screen.findByText('Nueva canción');
    await user.type(screen.getByLabelText('Note for the author'), 'Gracias');
    await user.click(screen.getByRole('button', { name: 'Approve' }));

    await waitFor(() =>
      expect(state.reviewSubmission).toHaveBeenCalledWith({
        id: 'sub-new',
        status: 'approved',
        note: 'Gracias',
        reviewerId: 'mod-1',
      }),
    );
  });

  it('rejects a submission', async () => {
    const user = userEvent.setup();
    state.pending = [NEW_SONG];
    renderPage();

    await screen.findByText('Nueva canción');
    await user.click(screen.getByRole('button', { name: 'Reject' }));

    await waitFor(() =>
      expect(state.reviewSubmission).toHaveBeenCalledWith(
        expect.objectContaining({ id: 'sub-new', status: 'rejected', note: null }),
      ),
    );
  });
});
