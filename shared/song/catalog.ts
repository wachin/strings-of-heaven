/**
 * Published catalog vs. the songs saved in this browser.
 *
 * The catalog lives in the repository as one JSON file per song
 * (`shared/data/catalog/<slug>.json`), written by the desktop editor
 * (`tools/song-editor`) and published by committing it. It is the same for
 * every visitor, so its songs are **read-only**: a visitor does not edit or
 * delete something that belongs to everyone. Songs created in the browser stay
 * private to that browser and remain editable.
 *
 * These helpers are pure, so both the web app and (later) the React Native app
 * can use them.
 */

import type { SongEntry } from '../types/song';

export type SongSource = 'local' | 'catalog';

export interface SongWithSource {
  song: SongEntry;
  source: SongSource;
}

/** Alphabetical, case-insensitive, so the catalog reads the same everywhere. */
export function sortCatalogSongs(songs: SongEntry[]): SongEntry[] {
  return [...songs].sort(
    (a, b) =>
      a.title.localeCompare(b.title, undefined, { sensitivity: 'base' }) ||
      a.artist.localeCompare(b.artist, undefined, { sensitivity: 'base' }),
  );
}

/**
 * One list for the songs page: the published catalog first (alphabetical),
 * then the browser's own songs in their stored order. Each entry carries its
 * source so the UI can show the catalog ones as read-only.
 */
export function mergeSongs(local: SongEntry[], catalog: SongEntry[]): SongWithSource[] {
  return [
    ...sortCatalogSongs(catalog).map((song) => ({ song, source: 'catalog' as const })),
    ...local.map((song) => ({ song, source: 'local' as const })),
  ];
}

/** Find a published song by its id (the file's slug). */
export function findCatalogSong(catalog: SongEntry[], id: string): SongEntry | undefined {
  return catalog.find((song) => song.id === id);
}

// ── Search ───────────────────────────────────────────────────────────────────

/**
 * Text prepared for searching: lowercase and without accents, so typing
 * "renuevame" finds "Renúevame" and "cancion" finds "Canción".
 */
export function normalizeSearchText(value: string): string {
  return String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
}

/**
 * True when the song's title or artist contains the query, ignoring case and
 * accents. An empty query matches everything.
 */
export function songMatchesQuery(
  song: Pick<SongEntry, 'title' | 'artist'>,
  query: string,
): boolean {
  const q = normalizeSearchText(query.trim());
  if (!q) return true;
  return (
    normalizeSearchText(song.title).includes(q) ||
    normalizeSearchText(song.artist).includes(q)
  );
}
