/**
 * SongsPage — the songs available in this browser plus the published catalog.
 *
 * Two groups:
 *   - "Your songs": saved in this browser's localStorage, private to this
 *     device, editable and deletable.
 *   - "Published catalog": the JSON files in shared/data/catalog/, the same for
 *     every visitor — read-only, so no Edit/Delete buttons.
 *
 * The title of each row links to the song view (/song/:id).
 */

import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import type { SongEntry } from '@shared/types/song';
import { mergeSongs, type SongWithSource } from '@shared/song/catalog';
import { usePageTitle } from '../hooks/usePageTitle';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSongStorage } from '../hooks/useSongStorage';

function SongRow({
  entry,
  onDelete,
}: {
  entry: SongWithSource;
  onDelete: (id: string) => void;
}) {
  const navigate = useNavigate();
  const { t } = useI18n();
  const { song, source } = entry;
  const [confirming, setConfirming] = useState(false);
  const isCatalog = source === 'catalog';

  return (
    <li className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Left: song info */}
        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <Link
              to={`/song/${encodeURIComponent(song.id)}`}
              className="font-semibold text-indigo-700 hover:underline dark:text-indigo-300"
            >
              {song.title}
            </Link>
            <span className="text-slate-500 dark:text-slate-400">—</span>
            <span className="text-slate-600 dark:text-slate-300">{song.artist}</span>
            {isCatalog && (
              <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
                {t('songs.catalogBadge')}
              </span>
            )}
          </div>

          {/* Badges row */}
          <div className="flex flex-wrap gap-1.5 text-xs">
            <span className="rounded bg-indigo-100 px-1.5 py-0.5 font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
              {t(`type.${song.type}` as MessageKey)}
            </span>
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              {t(`difficulty.${song.difficulty}` as MessageKey)}
            </span>
            {song.capo > 0 && (
              <span className="rounded bg-amber-100 px-1.5 py-0.5 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300">
                {t('song.capo')} {song.capo}
              </span>
            )}
            {song.bpm > 0 && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                {song.bpm} BPM
              </span>
            )}
            {song.key && (
              <span className="rounded bg-slate-100 px-1.5 py-0.5 text-slate-600 dark:bg-slate-800 dark:text-slate-400">
                {t('song.key')}: {song.key}
              </span>
            )}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400">
            {t('songs.lastEdited', { date: new Date(song.updatedAt).toLocaleDateString() })}
          </p>
        </div>

        {/* Right: actions — the published catalog is read-only. */}
        {!isCatalog && (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => navigate(`/submit?id=${song.id}`)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {t('songs.edit')}
            </button>

            {confirming ? (
              <>
                <span className="text-xs text-red-600 dark:text-red-400">{t('songs.deleteConfirm')}</span>
                <button
                  type="button"
                  onClick={() => onDelete(song.id)}
                  className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700"
                >
                  {t('songs.yes')}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
                >
                  {t('songs.no')}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setConfirming(true)}
                className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20"
              >
                {t('songs.delete')}
              </button>
            )}
          </div>
        )}
      </div>
    </li>
  );
}

export function SongsPage() {
  const { t } = useI18n();
  usePageTitle(t('songs.songsTitle'));
  const { songs, deleteSong, loadSongs, loading, error } = useSongStorage();
  const { songs: publishedCatalog } = usePublishedCatalog();
  const [searchParams] = useSearchParams();
  const queryFromUrl = searchParams.get('q') ?? '';
  const [query, setQuery] = useState(queryFromUrl);

  useEffect(() => {
    loadSongs();
  }, [loadSongs]);

  // An artist link on the index opens this page with ?q=<artist>.
  useEffect(() => {
    setQuery(queryFromUrl);
  }, [queryFromUrl]);

  const all = useMemo(() => mergeSongs(songs, publishedCatalog), [songs, publishedCatalog]);

  const q = query.trim().toLowerCase();
  const matches = (song: SongEntry) =>
    !q || song.title.toLowerCase().includes(q) || song.artist.toLowerCase().includes(q);

  const local = all.filter((entry) => entry.source === 'local' && matches(entry.song));
  const catalog = all.filter((entry) => entry.source === 'catalog' && matches(entry.song));
  const hasAny = all.length > 0;
  const shown = local.length + catalog.length;

  const summary = (() => {
    if (loading) return t('songs.loading');
    const parts: string[] = [];
    if (songs.length > 0) {
      parts.push(t('songs.summaryLocal', { count: songs.length }));
    }
    if (publishedCatalog.length > 0) {
      parts.push(t('songs.summaryCatalog', { count: publishedCatalog.length }));
    }
    return parts.length > 0 ? `${parts.join(' · ')}.` : t('songs.noSongs');
  })();

  return (
    <section className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t('songs.title')}</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{summary}</p>
        </div>
        <Link
          to="/submit"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          {t('songs.addSong')}
        </Link>
      </div>

      {/* Error state */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-sm text-red-600 dark:text-red-400">
            {t('songs.errorLoading', { message: error })}
          </p>
        </div>
      )}

      {/* Loading state */}
      {loading && (
        <div className="flex items-center justify-center py-8">
          <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
        </div>
      )}

      {/* Search */}
      {!loading && hasAny && (
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('songs.searchPlaceholder')}
          aria-label={t('songs.searchAria')}
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-slate-900"
        />
      )}

      {/* Empty state */}
      {!loading && !error && !hasAny && (
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400">{t('songs.noSongs')}</p>
          <Link
            to="/submit"
            className="mt-3 inline-block text-sm font-medium text-indigo-700 hover:underline dark:text-indigo-300"
          >
            {t('songs.addFirst')}
          </Link>
        </div>
      )}

      {/* Your songs (local, editable) */}
      {!loading && !error && local.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t('songs.yourSongs', { count: local.length })}
          </h2>
          <ul className="space-y-3">
            {local.map((entry) => (
              <SongRow key={`local-${entry.song.id}`} entry={entry} onDelete={deleteSong} />
            ))}
          </ul>
        </div>
      )}

      {/* Published catalog (read-only) */}
      {!loading && !error && catalog.length > 0 && (
        <div className="space-y-3">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            {t('songs.publishedCatalog', { count: catalog.length })}
          </h2>
          <ul className="space-y-3">
            {catalog.map((entry) => (
              <SongRow key={`catalog-${entry.song.id}`} entry={entry} onDelete={deleteSong} />
            ))}
          </ul>
        </div>
      )}

      {!loading && !error && hasAny && shown === 0 && (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t('songs.noMatch')}
        </p>
      )}
    </section>
  );
}
