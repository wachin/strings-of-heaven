/**
 * The published catalogue: the bundled `shared/data/catalog/*.json` songs plus
 * every approved submission from Supabase.
 *
 * If Supabase is unreachable (offline, or the free project is paused) the
 * bundled catalogue is used on its own, so the site never breaks.
 */

import { useEffect, useState } from 'react';
import type { SongEntry } from '@shared/types/song';
import { mergePublishedSongs } from '@shared/song/moderation';
import { CATALOG_SONGS } from '../data/catalogSongs';
import { fetchApprovedSubmissions } from '../supabase/moderation';

export interface PublishedCatalogState {
  songs: SongEntry[];
  /** True while the approved submissions are being fetched. */
  loading: boolean;
}

export function usePublishedCatalog(): PublishedCatalogState {
  const [songs, setSongs] = useState<SongEntry[]>(CATALOG_SONGS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchApprovedSubmissions()
      .then((submissions) => {
        if (active) setSongs(mergePublishedSongs(CATALOG_SONGS, submissions));
      })
      .catch(() => {
        // Keep the bundled catalogue — see the comment at the top.
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  return { songs, loading };
}
