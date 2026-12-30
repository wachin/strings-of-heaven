import type { SongEntry } from '../types/song';
import { emptySongEntry } from '../types/song';
import { findCatalogSong, mergeSongs, sortCatalogSongs, normalizeSearchText, songMatchesQuery, } from '../song/catalog';

function song(id: string, title: string, artist = 'Artist'): SongEntry {
  return {
    ...emptySongEntry(),
    id,
    title,
    artist,
    // Fixed timestamps: emptySongEntry() stamps "now", so two calls would differ.
    createdAt: '2026-09-14T00:00:00.000Z',
    updatedAt: '2026-09-14T00:00:00.000Z',
  };
}

describe('sortCatalogSongs', () => {
  it('sorts alphabetically, ignoring case', () => {
    const sorted = sortCatalogSongs([
      song('b', 'brilla'),
      song('a', 'Al estar aquí'),
      song('c', 'Cantad'),
    ]).map((s) => s.title);
    expect(sorted).toEqual(['Al estar aquí', 'brilla', 'Cantad']);
  });

  it('breaks ties on artist', () => {
    const sorted = sortCatalogSongs([
      song('1', 'Gracia', 'Vertical'),
      song('2', 'Gracia', 'Danilo Montero'),
    ]).map((s) => s.artist);
    expect(sorted).toEqual(['Danilo Montero', 'Vertical']);
  });
});

describe('mergeSongs', () => {
  it('puts the catalog first (sorted) and keeps local songs in their order', () => {
    const merged = mergeSongs(
      [song('l1', 'Mi canción local'), song('l2', 'Otra local')],
      [song('c2', 'Zeta'), song('c1', 'Alpha')],
    );

    expect(merged.map((e) => `${e.source}:${e.song.id}`)).toEqual([
      'catalog:c1',
      'catalog:c2',
      'local:l1',
      'local:l2',
    ]);
    expect(merged[0].source).toBe('catalog');
    expect(merged[3].source).toBe('local');
  });

  it('works with an empty catalog or no local songs', () => {
    expect(mergeSongs([song('l1', 'Local')], [])).toEqual([
      { song: song('l1', 'Local'), source: 'local' },
    ]);
    expect(mergeSongs([], [song('c1', 'Catalog')])).toEqual([
      { song: song('c1', 'Catalog'), source: 'catalog' },
    ]);
  });
});

describe('findCatalogSong', () => {
  const catalog = [song('c1', 'Alpha'), song('c2', 'Zeta')];

  it('finds a published song by id', () => {
    expect(findCatalogSong(catalog, 'c2')?.title).toBe('Zeta');
  });

  it('returns undefined for an id that is not published', () => {
    expect(findCatalogSong(catalog, 'nope')).toBeUndefined();
  });
});

describe('normalizeSearchText', () => {
  it('lowercases and removes the accents', () => {
    expect(normalizeSearchText('Renúevame')).toBe('renuevame');
    expect(normalizeSearchText('CANCIÓN')).toBe('cancion');
    expect(normalizeSearchText('A quién iré')).toBe('a quien ire');
  });
});

describe('songMatchesQuery', () => {
  const song = { title: 'Renúevame', artist: 'Marcos Witt' };

  it('matches without accents or capitalisation', () => {
    expect(songMatchesQuery(song, 'Renuevame')).toBe(true);
    expect(songMatchesQuery(song, 'renue')).toBe(true);
    expect(songMatchesQuery(song, 'MARCOS')).toBe(true);
    expect(songMatchesQuery(song, '  ')).toBe(true);
    expect(songMatchesQuery(song, 'otra cosa')).toBe(false);
  });
});
