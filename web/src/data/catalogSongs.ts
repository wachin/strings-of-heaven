import type { SongEntry } from '@shared/types/song';

/**
 * The published catalog, bundled at build time.
 *
 * The desktop editor (`tools/song-editor`) writes one JSON file per song into
 * `shared/data/catalog/`; committing that file publishes it. Vite resolves this
 * glob while building the app, so the catalog ships with the site and works
 * offline like the chord data — no runtime request, no server.
 *
 * With no songs yet the glob matches nothing and this is simply an empty list.
 */
const modules = import.meta.glob('@shared/data/catalog/*.json', {
  eager: true,
  import: 'default',
}) as Record<string, SongEntry>;

export const CATALOG_SONGS: SongEntry[] = Object.values(modules);
