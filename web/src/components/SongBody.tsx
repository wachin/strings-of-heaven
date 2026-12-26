/**
 * SongBody — renders a song body (lyrics + chord lines) with clickable chords
 * and a hover preview of each chord diagram.
 *
 * Lines are classified by the shared parser (`parseSongBody`). Each chord token
 * keeps its original character column, so the chords stay aligned above the
 * syllables they belong to — exactly as the submitter typed them.
 *
 * Clicking a chord opens its diagram at /chord/:key/:suffix, resolved through
 * `resolveChordsFromBody` (shorthand suffixes such as "m" → "minor" are mapped
 * to the spelling used by the chord database). Hovering (or keyboard-focusing)
 * a chord shows a small floating preview — the diagram is rendered in a portal
 * so the scrollable body container does not clip it.
 */

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { parseSongBody, resolveChordsFromBody } from '@shared/engine/chord_engine';
import type { ParsedSongLine } from '@shared/engine/chord_engine';
import { selectDataEpoch, selectInstrument } from '@shared/store';
import type { Instrument } from '@shared/types';
import { useAppSelector } from '../hooks';
import { useI18n } from '../i18n';
import { ChordVoicing } from './ChordVoicing';

interface SongBodyProps {
  /** Raw song body text, as stored in `SongEntry.body`. */
  body: string;
  /** Optional extra classes for the outer container. */
  className?: string;
  /** Instrument for the chord links and the hover preview (defaults to the store). */
  instrument?: Instrument;
}

const CHORD_LINK =
  'text-amber-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 dark:text-amber-400';
const CHORD_PLAIN = 'text-amber-600 dark:text-amber-400';

/** What we know about one chord token. */
interface ChordInfo {
  /** Diagram URL for the current instrument. */
  href: string;
  note: string;
  suffix: string;
}

/** One piece of a chord line: either filler whitespace/text or a chord token. */
interface Segment {
  text: string;
  /** Present when this segment is a chord token. */
  chord?: string;
  /** Present when the chord could be resolved. */
  info?: ChordInfo;
}

/**
 * Split a parsed chord line into ordered segments without losing any
 * whitespace, so the rendered line matches the source layout column by column.
 */
function segmentChordLine(line: ParsedSongLine, infos: Map<string, ChordInfo>): Segment[] {
  const segments: Segment[] = [];
  let cursor = 0;

  for (const token of line.tokens) {
    if (token.column > cursor) {
      segments.push({ text: line.raw.slice(cursor, token.column) });
    }
    segments.push({
      text: token.chord,
      chord: token.chord,
      info: infos.get(token.chord),
    });
    cursor = token.column + token.chord.length;
  }

  if (cursor < line.raw.length) {
    segments.push({ text: line.raw.slice(cursor) });
  }

  return segments;
}

/**
 * True on phones and tablets (no hover): a tap has to behave like the desktop
 * hover — show the diagram in place — instead of leaving the song.
 */
function isTouchPointer(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches
  );
}

/** A chord token: link to the chord page + hover/focus preview of its diagram. */
function ChordToken({
  chord,
  info,
  instrument,
}: {
  chord: string;
  info: ChordInfo;
  instrument: Instrument;
}) {
  const anchor = useRef<HTMLAnchorElement>(null);
  const [rect, setRect] = useState<
    { left: number; top: number; width: number; height: number } | null
  >(null);
  const hideTimer = useRef<number | null>(null);

  function cancelHide() {
    if (hideTimer.current !== null) {
      window.clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }

  function show() {
    cancelHide();
    const el = anchor.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setRect({ left: r.left, top: r.top, width: r.width, height: r.height });
  }

  // Small delay so the pointer can travel from the chord into the popover —
  // its piano inversions are buttons that need a click.
  function hideLater() {
    cancelHide();
    hideTimer.current = window.setTimeout(() => setRect(null), 200);
  }

  useEffect(() => () => cancelHide(), []);

  function handleClick(event: React.MouseEvent<HTMLAnchorElement>) {
    if (isTouchPointer()) {
      // Touch screen: show the same popover that hovering shows on a desktop,
      // and stay on the song.
      event.preventDefault();
      show();
    }
  }

  const POPOVER_WIDTH = 190;
  const viewportWidth = typeof window === 'undefined' ? 1024 : window.innerWidth;
  const left = rect
    ? Math.max(
        8,
        Math.min(
          rect.left + rect.width / 2 - POPOVER_WIDTH / 2,
          viewportWidth - POPOVER_WIDTH - 8,
        ),
      )
    : 0;
  const above = rect ? rect.top > 200 : false;

  return (
    <>
      <Link
        ref={anchor}
        to={info.href}
        title={`${chord} chord diagram`}
        className={`chord-token ${CHORD_LINK}`}
        onMouseEnter={show}
        onMouseLeave={hideLater}
        onFocus={show}
        onBlur={hideLater}
        onClick={handleClick}
      >
        {chord}
      </Link>
      {rect &&
        createPortal(
          <div
            role="tooltip"
            aria-label={`${chord} chord`}
            style={{
              left,
              top: above ? rect.top - 10 : rect.top + rect.height + 10,
              width: POPOVER_WIDTH,
              transform: above ? 'translateY(-100%)' : undefined,
            }}
            onMouseEnter={cancelHide}
            onMouseLeave={hideLater}
            onFocus={cancelHide}
            onBlur={hideLater}
            className="fixed z-50 rounded-lg border border-slate-200 bg-white p-2 shadow-lg dark:border-slate-700 dark:bg-slate-900"
          >
            <ChordVoicing
              chordKey={info.note}
              suffix={info.suffix}
              instrument={instrument}
              label={chord}
            />
          </div>,
          document.body,
        )}
    </>
  );
}

export function SongBody({ body, className = '', instrument: forcedInstrument }: SongBodyProps) {
  const { t } = useI18n();
  const storeInstrument = useAppSelector(selectInstrument);
  const instrument = forcedInstrument ?? storeInstrument;

  // Normalise CRLF so column positions match what the user sees.
  const dataEpoch = useAppSelector(selectDataEpoch);
  const normalized = useMemo(() => body.replace(/\r\n?/g, '\n'), [body]);
  const lines = useMemo(() => parseSongBody(normalized), [normalized]);

  /**
   * Chord as written ("Em", "G/B") → its diagram URL and resolution.
   *
   * `dataEpoch` is in the dependencies on purpose: the suffix resolution needs
   * the chord databases, and before they finish loading `findEquivalentSuffix`
   * falls back to "major" — which would leave every "m"/"7"/"6" pointing at
   * its major chord for good (the memo never recomputed).
   */
  const infos = useMemo(() => {
    const map = new Map<string, ChordInfo>();
    for (const { raw, note, suffix } of resolveChordsFromBody(normalized, instrument)) {
      map.set(raw, {
        href: `/chord/${encodeURIComponent(note)}/${encodeURIComponent(suffix)}`,
        note,
        suffix,
      });
    }
    return map;
  }, [normalized, instrument, dataEpoch]);

  if (!normalized.trim()) {
    return (
      <p className={`text-sm text-slate-500 dark:text-slate-400 ${className}`}>
        {t('songBody.empty')}
      </p>
    );
  }

  return (
    <div className={`font-mono text-sm leading-tight ${className}`}>
      {lines.map((line, i) => {
        if (line.type === 'blank') {
          // One full line, like the reference layout (chords sit close to
          // their lyrics; blank lines keep the same pitch).
          return <div key={i} className="h-[1.25em]" aria-hidden="true" />;
        }

        if (line.type === 'header') {
          return (
            <div key={i} className="font-semibold text-indigo-600 dark:text-indigo-400">
              {line.raw}
            </div>
          );
        }

        if (line.type === 'chord') {
          return (
            <div key={i} className="whitespace-pre">
              {segmentChordLine(line, infos).map((segment, j) =>
                segment.chord && segment.info ? (
                  <ChordToken
                    key={j}
                    chord={segment.chord}
                    info={segment.info}
                    instrument={instrument}
                  />
                ) : (
                  <span key={j} className={segment.chord ? CHORD_PLAIN : undefined}>
                    {segment.text}
                  </span>
                ),
              )}
            </div>
          );
        }

        // lyric
        return (
          <div key={i} className="whitespace-pre text-slate-800 dark:text-slate-200">
            {line.raw}
          </div>
        );
      })}
    </div>
  );
}

export default SongBody;
