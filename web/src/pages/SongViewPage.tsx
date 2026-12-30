/**
 * SongViewPage — view of a single song (/song/:id).
 *
 * Looks for the song in this browser first, then in the published catalog
 * (`shared/data/catalog/`). Published songs are read-only: they belong to every
 * visitor, so they get no Edit button; a song saved in this browser can still be
 * edited in place.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link, useParams } from 'react-router-dom';
import type { SongEntry } from '@shared/types';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n';
import { findCatalogSong, type SongSource } from '@shared/song/catalog';
import { resetSongControls, selectInstrument, selectSongControls, setStuck, speedBy } from '@shared/store';
import { transposeChordName, transposeSongBody } from '@shared/engine/chord_engine';
import { parseSongBody } from '@shared/engine/music_theory';
import type { Instrument } from '@shared/types';
import { useAppDispatch, useAppSelector } from '../hooks';
import { usePageTitle } from '../hooks/usePageTitle';
import { usePublishedCatalog } from '../hooks/usePublishedCatalog';
import { useSongStorage } from '../hooks/useSongStorage';
import { SongBody } from '../components/SongBody';
import { SongVideos } from '../components/SongVideos';
import { SongActions } from '../components/SongActions';
import { ChordsPanel } from '../components/ChordsPanel';
import { SongControls } from '../components/SongControls';

function MetaChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="rounded bg-slate-100 px-2 py-0.5 text-xs dark:bg-slate-800">
      <span className="text-slate-600 dark:text-slate-300">{label}:</span>{' '}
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
  const dispatch = useAppDispatch();
  const controls = useAppSelector(selectSongControls);
  const barRef = useRef<HTMLDivElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);

  const [localSong, setLocalSong] = useState<SongEntry | null>(null);
  const [loadingLocal, setLoadingLocal] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Local songs win over published ones (the visitor's own copy is shown first).
  const catalogSong = id ? findCatalogSong(publishedSongs, id) : undefined;
  const song = localSong ?? catalogSong ?? null;
  const source: SongSource = localSong ? 'local' : 'catalog';

  usePageTitle(song ? `${song.title} — Strings Of Heaven` : t('song.title'));

  // Print: a class on <body> lets the print CSS (index.css) print only the
  // song sheet (title, artist, body) for any print path, not only our button.
  useEffect(() => {
    document.body.classList.add('song-print');
    return () => {
      document.body.classList.remove('song-print');
      document.body.classList.remove('song-print-twocols');
    };
  }, []);

  // ── Transpose / accidentals ────────────────────────────────────────────────
  // Same pipeline as chord_autoscroll.py: transpose only the chord lines and
  // re-spell roots as flats or sharps; lyrics stay untouched.  The body fed to
  // the song and the chords panel is already transposed, so the diagrams, the
  // hover popover and the chord pages all match what is shown.
  const displayedBody = useMemo(
    () => (song ? transposeSongBody(song.body, controls.semitones, controls.useSharps) : ''),
    [song, controls.semitones, controls.useSharps],
  );
  // Line classification for the print sheet (section headers in blue, like the
  // desktop export / PDF).
  const printLines = useMemo(() => parseSongBody(displayedBody), [displayedBody]);
  const displayedKey = useMemo(
    () => (song?.key ? transposeChordName(song.key, controls.semitones, controls.useSharps) : ''),
    [song?.key, controls.semitones, controls.useSharps],
  );

  // Forget transposition, speed and the header swap when leaving the song or
  // switching to another one.
  useEffect(() => {
    dispatch(resetSongControls());
  }, [id, dispatch]);
  useEffect(
    () => () => {
      dispatch(resetSongControls());
    },
    [dispatch],
  );

  // ── Auto-scroll ────────────────────────────────────────────────────────────
  // 0% stops; 1% = 4.2 px/s … 99% ≈ 416 px/s (speed × 4.2 px/s, 1% steps).
  //
  // Chrome snaps window scroll to whole CSS pixels and does not accumulate
  // fractional deltas of scrollBy, so scrolling only integer pixels looked like a
  // staircase (1 px every ~160 ms at 3%). We keep the window on the integer
  // part and move the song body by the fractional remainder with a CSS
  // transform — the compositor renders fractions, so the text glides instead
  // of jumping.
  //
  // Two details keep it from bouncing at very slow speeds (1% = 4.2 px/s):
  //  - the programmatic scroll is `behavior: 'instant'`, because some browsers
  //    (Firefox with smooth scrolling on) animate even scrollTo() and then the
  //    real position lags behind; and
  //  - the transform compensates the remainder in BOTH directions: a browser
  //    that snaps scrollY to device pixels can report slightly MORE than the
  //    integer we asked for (e.g. 2.8 for 2), and the body has to move down a
  //    little in that case instead of skipping the compensation.
  useEffect(() => {
    if (!song || controls.speed <= 0 || controls.paused) return;
    const pxPerSecond = controls.speed * 4.2;
    let raf = 0;
    let last = performance.now();
    let pos = window.scrollY;
    let wholeScroll = window.scrollY;

    // 'instant' skips any smooth animation (some browsers animate even a plain
    // scrollTo); engines that do not know the option fall back to the 2-arg form.
    const scrollToInstant = (top: number) => {
      try {
        window.scrollTo({ top, left: 0, behavior: 'instant' });
      } catch {
        window.scrollTo(0, top);
      }
    };

    const apply = (p: number) => {
      const whole = Math.floor(p);
      if (whole !== wholeScroll) {
        wholeScroll = whole;
        scrollToInstant(whole);
      }
      const el = bodyRef.current;
      if (el) {
        // Android Chrome (and other high-DPI setups) report a fractional
        // scrollY snapped to device pixels, so the offset is measured against
        // the real scroll position, not the integer we asked for. It can be
        // slightly negative; moving the body down by that bit keeps the text
        // exactly on the targets instead of jumping back and forth.
        const offset = p - window.scrollY;
        el.style.transform =
          Math.abs(offset) > 0.0001 && Math.abs(offset) < 2
            ? `translateY(${-offset}px)`
            : '';
      }
    };

    const resetTransform = () => {
      const el = bodyRef.current;
      if (el) el.style.transform = '';
    };

    const step = (now: number) => {
      const dt = Math.min(now - last, 120) / 1000;
      last = now;

      // Someone scrolled by hand: continue from where the page really is.
      // A tolerance is needed because mobile Chrome snaps the scroll to device
      // pixels and reports fractions (311.24 instead of 311) — that is our own
      // scroll, not the user's.
      if (Math.abs(window.scrollY - wholeScroll) > 1.5) {
        wholeScroll = window.scrollY;
        pos = wholeScroll;
      }

      pos += pxPerSecond * dt;
      const maxPos = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      if (pos >= maxPos) {
        // Reached the end: stop, drop the fractional offset and show 0%.
        pos = maxPos;
        apply(pos);
        resetTransform();
        dispatch(speedBy(-controls.speed));
        return;
      }
      apply(pos);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      resetTransform();
      if (wholeScroll !== window.scrollY) {
        scrollToInstant(wholeScroll);
      }
    };
  }, [song, controls.speed, controls.paused, dispatch]);

  // ── Swap the search box for the controls bar ────────────────────────────────
  // The bar sits before the body in the flow. Once it scrolls under the sticky
  // header (top <= header height) the header shows the same controls instead
  // of the search box; scrolling back up restores the search box.
  useEffect(() => {
    if (!song) return;
    let stuck = false;

    const update = () => {
      const header = document.getElementById('site-header');
      const bar = barRef.current;
      if (!bar) return;
      const headerHeight = header?.getBoundingClientRect().height ?? 0;
      const next = bar.getBoundingClientRect().top <= headerHeight;
      if (next !== stuck) {
        stuck = next;
        dispatch(setStuck(next));
      }
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [song, id, dispatch]);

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
    <>
    <section className="space-y-5">
      {/* Desktop: the song content sits in a centred 928px column (like the
          mock-up); the title row below spans the full width so its buttons stay
          at the right edge, and the last-edited line stays at the left edge. */}
      <div className="mx-auto w-full max-w-[928px]">
        <nav aria-label="Breadcrumb" className="text-sm">
          <Link to="/songs" className="text-indigo-600 hover:underline dark:text-indigo-400">
            {t('song.breadcrumbSongs')}
          </Link>
          <span className="mx-2 text-slate-400">/</span>
          <span>{song.title}</span>
        </nav>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4 md:pl-[max(0px,calc((100%_-_928px)/2))]">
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

      <div className="mx-auto w-full max-w-[928px] space-y-5">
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
        {song.key && <MetaChip label={t('song.key')} value={displayedKey} />}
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

      {/* Transpose / auto-scroll / accidentals — a copy replaces the header
          search box while scrolling down past it.
          On desktop the in-flow bar is the same compact box as the header copy
          and sits right under the search box (same x, same 320px width), so the
          swap is seamless; on phones it stays full width like before. */}
      <div ref={barRef} className="md:pl-[36px]">
        <SongControls />
      </div>

      {/* Body + chords panel.
          Phones: the chords panel goes first and the song body runs edge to
          edge (no card frame, no side margins) so the lyrics use the full
          width, like chord sites. Desktop: body on the left, sticky panel on
          the right. */}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_clamp(460px,36vw,600px)] lg:items-start">
        <div className="order-1 min-w-0 lg:order-2 lg:sticky lg:top-20">
          <ChordsPanel
            body={displayedBody}
            instrument={chordInstrument}
            onInstrumentChange={setChordInstrument}
          />
        </div>
        <div
          ref={bodyRef}
          className="-mx-4 order-2 min-w-0 overflow-x-auto px-2 py-2 lg:order-1 lg:mx-0 lg:rounded-xl lg:border lg:border-slate-200 lg:bg-white lg:p-5 lg:dark:border-slate-800 lg:dark:bg-slate-900"
        >
          {displayedBody.trim() ? (
            <SongActions
              title={song.title}
              artist={song.artist}
              body={displayedBody}
              songKey={song.key}
            />
          ) : null}
          <SongBody body={displayedBody} instrument={chordInstrument} />
          <SongVideos videos={song.videos} />
        </div>
      </div>

      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {t('song.lastEdited', { date: new Date(song.updatedAt).toLocaleString() })}
      </p>
    </section>

    {/* Print-only copy of the song, portalled to <body> so the print CSS can
        hide every sibling with display:none and let this flow naturally on A4
        (two columns when the toolbar checkbox is on). Hidden on screen. */}
    {createPortal(
      <div className="song-print-area" aria-hidden="true">
        <div className="song-print-title">{song.title}</div>
        {song.artist.trim() ? <div className="song-print-artist">{song.artist}</div> : null}
        <div className="song-print-body">
          {printLines.map((line, index) => (
            <div
              key={index}
              className={
                line.type === 'header'
                  ? 'song-print-section'
                  : line.type === 'blank'
                    ? 'song-print-blank'
                    : 'song-print-line'
              }
            >
              {line.type === 'blank' ? '\u00A0' : line.raw}
            </div>
          ))}
        </div>
      </div>,
      document.body,
    )}
    </>
  );
}

export default SongViewPage;
