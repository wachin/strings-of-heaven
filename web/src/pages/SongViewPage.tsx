/**
 * SongViewPage — view of a single song (/song/:id).
 *
 * Looks for the song in this browser first, then in the published catalog
 * (`shared/data/catalog/`). Published songs are read-only: they belong to every
 * visitor, so they get no Edit button; a song saved in this browser can still be
 * edited in place.
 */

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import type { SongEntry } from '@shared/types';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n';
import { findCatalogSong, type SongSource } from '@shared/song/catalog';
import { selectInstrument } from '@shared/store';
import type { Instrument } from '@shared/types';
import { useAppSelector } from '../hooks';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSongStorage } from '../hooks/useSongStorage';
import { SongBody } from '../components/SongBody';
import { ChordsPanel } from '../components/ChordsPanel';

function MetaChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-baseline gap-1 rounded bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">
      <span className="text-slate-600 dark:text-slate-300">{label}:</span>
      <span className="font-medium text-slate-900 dark:text-slate-50">{value}</span>
    </span>
  );
}

export function SongViewPage() {
  const { id } = useParams<{ id: string }>();
  const { getSong } = useSongStorage();
  const { t } = useI18n();
  const { songs: publishedSongs, loading: catalogLoading } = usePublishedCatalog();
  const storeInstrument = useAppSelector(selectInstrument);
  const [chordInstrument, setChordInstrument] = useState<Instrument>(storeInstrument);

  const [localSong, setLocalSong] = useState<SongEntry | null>(null);
  const [loadingLocal, setLoadingLocal] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Local songs win over published ones (the visitor's own copy is shown first).
  const catalogSong = id ? findCatalogSong(publishedSongs, id) : undefined;
  const song = localSong ?? catalogSong ?? null;
  const source: SongSource = localSong ? 'local' : 'catalog';

  usePageTitle(song ? `${song.title} — Strings Of Heaven` : t('song.title'));

  useEffect(() => {
    let active = true;

    if (!id) {
      setLoadingLocal(false);
      return;
    }

    setLoadingLocal(true);
    setError(null);

    getSong(id)
      .then((found) => {
        if (active) setLocalSong(found);
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof Error ? err.message : t('song.errorLoading'));
      })
      .finally(() => {
        if (active) setLoadingLocal(false);
      });

    return () => {
      active = false;
    };
  }, [id, getSong]);

  // ── Loading ────────────────────────────────────────────────────────────────
  if (loadingLocal || (song === null && catalogLoading)) {
    return (
      <div className="flex items-center justify-center py-16" role="status" aria-label={t('song.loading')}>
        <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-indigo-600" />
      </div>
    );
  }

  // ── Error ──────────────────────────────────────────────────────────────────
  if (error) {
    return (
      <section className="space-y-4">
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 dark:border-red-800 dark:bg-red-900/20">
          <p className="text-sm text-red-600 dark:text-red-400">Error loading song: {error}</p>
        </div>
        <Link to="/songs" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">
          ← Back to my songs
        </Link>
      </section>
    );
  }

  // ── Not found ──────────────────────────────────────────────────────────────
  if (!song) {
    return (
      <section className="space-y-4">
        <div className="rounded-xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-slate-500 dark:text-slate-400">
            {t('song.notFound')}
          </p>
          <Link
            to="/songs"
            className="mt-3 inline-block text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
          >
            {t('song.backToSongs')}
          </Link>
        </div>
      </section>
    );
  }

  // ── Song ───────────────────────────────────────────────────────────────────
  return (
    <section className="space-y-5">
      <nav aria-label="Breadcrumb" className="text-sm">
        <Link to="/songs" className="text-indigo-600 hover:underline dark:text-indigo-400">
          {t('song.breadcrumbSongs')}
        </Link>
        <span className="mx-2 text-slate-400">/</span>
        <span>{song.title}</span>
      </nav>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold">{song.title}</h1>
          <p className="mt-1 text-slate-600 dark:text-slate-300">{song.artist}</p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {source === 'local' && (
            <Link
              to={`/submit?id=${encodeURIComponent(song.id)}`}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
            >
              {t('song.edit')}
            </Link>
          )}
          {source === 'catalog' && (
            <Link
              to={`/submit?suggest=${encodeURIComponent(song.id)}`}
              className="rounded-lg border border-indigo-300 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-900/20"
            >
              {t('song.suggest')}
            </Link>
          )}
          <Link
            to="/songs"
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium hover:bg-slate-100 dark:border-slate-700 dark:hover:bg-slate-800"
          >
            {t('song.allSongs')}
          </Link>
        </div>
      </div>

      {/* Metadata */}
      <div className="flex flex-wrap gap-1.5">
        {source === 'catalog' && (
          <span className="rounded bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
            {t('song.catalogBadge')}
          </span>
        )}
        <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
          {t(`type.${song.type}` as MessageKey)}
        </span>
        <span className="rounded bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200">
          {t(`difficulty.${song.difficulty}` as MessageKey)}
        </span>
        {song.key && <MetaChip label={t('song.key')} value={song.key} />}
        <MetaChip label={t('song.capo')} value={song.capo > 0 ? String(song.capo) : t('song.none')} />
        {song.bpm > 0 && <MetaChip label={t('song.tempo')} value={`${song.bpm} BPM`} />}
        <MetaChip label={t('song.time')} value={song.timeSignature} />
        {song.tuning && <MetaChip label={t('song.tuning')} value={song.tuning} />}
        <MetaChip label={t('song.version')} value={String(song.version)} />
      </div>

      {/* Performance notes */}
      {song.description.trim() && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">{t('song.notes')}</h2>
          <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600 dark:text-slate-300">
            {song.description}
          </p>
        </div>
      )}

      {/* Body + chords panel.
          Phones: the chords panel goes first and the song body runs edge to
          edge (no card frame, no side margins) so the lyrics use the full
          width, like chord sites. Desktop: body on the left, sticky panel on
          the right. */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_clamp(460px,36vw,600px)] lg:items-start">
        <div className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-20">
          <ChordsPanel
            body={song.body}
            instrument={chordInstrument}
            onInstrumentChange={setChordInstrument}
          />
        </div>
        <div className="-mx-4 order-2 min-w-0 overflow-x-auto px-2 py-2 lg:order-1 lg:mx-0 lg:rounded-xl lg:border lg:border-slate-200 lg:bg-white lg:p-5 lg:dark:border-slate-800 lg:dark:bg-slate-900">
          <SongBody body={song.body} instrument={chordInstrument} />
        </div>
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {t('song.lastEdited', { date: new Date(song.updatedAt).toLocaleString() })}
      </p>
    </section>
  );
}

export default SongViewPage;
