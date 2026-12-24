import { emptySongEntry } from '../types/song';
import type { SongDraft, SongEntry } from '../types/song';
import {
  describeChanges,
  draftFromSong,
  mergePublishedSongs,
  rowToSubmission,
  type PublishedSubmission,
  type SubmissionRow,
} from '../song/moderation';

function song(id: string, title: string, patch: Partial<SongEntry> = {}): SongEntry {
  return {
    ...emptySongEntry(),
    id,
    title,
    artist: 'Artist',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-01-01T00:00:00.000Z',
    version: 1,
    ...patch,
  };
}

function draft(patch: Partial<SongDraft> = {}): SongDraft {
  return {
    title: 'Nueva',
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
    ...patch,
  };
}

function sub(patch: Partial<PublishedSubmission> = {}): PublishedSubmission {
  return {
    kind: 'new',
    targetSongId: null,
    payload: draft(),
    status: 'approved',
    createdAt: '2026-12-01T00:00:00.000Z',
    reviewedAt: '2026-12-01T01:00:00.000Z',
    ...patch,
  };
}

describe('draftFromSong', () => {
  it('keeps only the editable fields', () => {
    const source = song('s1', 'Título', { body: 'C\nTexto' });
    const d = draftFromSong(source);

    expect(d.title).toBe('Título');
    expect(d.body).toBe('C\nTexto');
    expect('id' in d).toBe(false);
    expect('createdAt' in d).toBe(false);
    expect('updatedAt' in d).toBe(false);
    expect('version' in d).toBe(false);
  });
});

describe('describeChanges', () => {
  it('names the fields that differ', () => {
    const before = draft({ title: 'A', body: 'G' });
    const after = draft({ title: 'B', body: 'G', key: 'D' });

    expect(describeChanges(before, after)).toEqual(['title', 'key']);
  });

  it('is empty when nothing changed', () => {
    expect(describeChanges(draft(), draft())).toEqual([]);
  });
});

describe('rowToSubmission', () => {
  it('translates the snake_case row to camelCase', () => {
    const row: SubmissionRow = {
      id: 'sub-1',
      kind: 'edit',
      target_song_id: 'song-1',
      payload: draft(),
      status: 'pending',
      submitted_by: 'user-1',
      created_at: '2026-12-01T00:00:00.000Z',
      reviewed_by: null,
      reviewed_at: null,
      review_note: null,
    };

    const s = rowToSubmission(row);
    expect(s.targetSongId).toBe('song-1');
    expect(s.submittedBy).toBe('user-1');
    expect(s.createdAt).toBe('2026-12-01T00:00:00.000Z');
    expect(s.reviewNote).toBeNull();
  });
});

describe('mergePublishedSongs', () => {
  const bundled = [song('s1', 'Alfa'), song('s2', 'Zeta')];

  it('ignores pending and rejected submissions', () => {
    const merged = mergePublishedSongs(bundled, [
      sub({ status: 'pending' }),
      sub({ status: 'rejected' }),
    ]);
    expect(merged.map((s) => s.id)).toEqual(['s1', 's2']);
  });

  it('adds an approved new song with a slug id', () => {
    const merged = mergePublishedSongs(bundled, [
      sub({ payload: draft({ title: 'Mi Canción', artist: 'Autor' }) }),
    ]);

    const added = merged.find((s) => s.title === 'Mi Canción');
    expect(added?.id).toBe('mi-cancion-autor');
    expect(added?.version).toBe(1);
    expect(added?.createdAt).toBe('2026-12-01T00:00:00.000Z');
    // Sorted alphabetically: Alfa, Mi Canción, Zeta
    expect(merged.map((s) => s.title)).toEqual(['Alfa', 'Mi Canción', 'Zeta']);
  });

  it('disambiguates an approved new song whose slug is taken', () => {
    // The bundled song already owns the slug "alfa-artist".
    const withSlugId = [song('alfa-artist', 'Alfa')];
    const merged = mergePublishedSongs(withSlugId, [
      sub({ payload: draft({ title: 'Alfa', artist: 'Artist' }) }),
    ]);

    expect(merged.find((s) => s.id === 'alfa-artist')?.title).toBe('Alfa');
    expect(merged.find((s) => s.id === 'alfa-artist-2')?.title).toBe('Alfa');
  });

  it('applies an approved edit to the target song and bumps its version', () => {
    const merged = mergePublishedSongs(bundled, [
      sub({
        kind: 'edit',
        targetSongId: 's1',
        payload: draft({ title: 'Alfa corregida', body: 'C\nNueva letra' }),
      }),
    ]);

    const edited = merged.find((s) => s.id === 's1');
    expect(edited?.title).toBe('Alfa corregida');
    expect(edited?.body).toBe('C\nNueva letra');
    expect(edited?.version).toBe(2);
    expect(merged).toHaveLength(2);
  });

  it('ignores an edit whose target does not exist', () => {
    const merged = mergePublishedSongs(bundled, [
      sub({ kind: 'edit', targetSongId: 'nope' }),
    ]);
    expect(merged.map((s) => s.id)).toEqual(['s1', 's2']);
  });
});
