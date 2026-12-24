/**
 * ChordVoicing — one chord with its diagram and, for piano, its inversions.
 *
 * Piano chords are stored once, in root position. An inversion is the same
 * notes rotated so a different note is the bass (the bass note moves up an
 * octave):
 *
 *   Root            E       E G# B
 *   Inversion #1    E/G#    G# B E
 *   Inversion #2    E/B     B E G#
 *
 * A 3-note chord therefore has Root + 2 inversions, a 4-note chord (7th) has
 * Root + 3 inversions, and so on. The label above the keyboard shows the bass
 * when the voicing is inverted, just like chord sites do.
 */

import { useMemo, useState } from 'react';
import { chordDisplayName, chordShorthand, getChord } from '@shared/engine/chord_engine';
import { selectDataEpoch } from '@shared/store';
import type { Instrument } from '@shared/types';
import { useAppSelector } from '../hooks';
import { ChordDiagram } from './ChordDiagram';
import { PianoChordDiagram } from './PianoChordDiagram';

interface ChordVoicingProps {
  chordKey: string;
  suffix: string;
  instrument: Instrument;
  /** Base label, as written in the song (e.g. "Em"). Defaults to the shorthand name. */
  label?: string;
}

export function ChordVoicing({ chordKey, suffix, instrument, label }: ChordVoicingProps) {
  const dataEpoch = useAppSelector(selectDataEpoch);
  const base = label ?? chordShorthand(chordKey, suffix);
  const chord = useMemo(
    () => getChord(chordKey, suffix, instrument),
    [chordKey, suffix, instrument, dataEpoch],
  );

  // Only piano renders inversions, but the hook must run every time.
  const [inversion, setInversion] = useState(0);

  if (!chord || chord.positions.length === 0) {
    return (
      <div className="space-y-1">
        <p className="text-center text-xs font-semibold">{base}</p>
        <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
          Not available for {instrument}.
        </p>
      </div>
    );
  }

  const fullName = chordDisplayName(chordKey, chord.suffix);

  if (instrument !== 'piano') {
    return (
      <div className="space-y-1">
        <p className="text-center text-xs font-semibold" title={fullName}>
          {base}
        </p>
        <ChordDiagram chordKey={chordKey} suffix={suffix} instrument={instrument} />
      </div>
    );
  }

  // Piano: rotate the notes to build the inversions.
  const notes = chord.positions[0].frets as string[];
  const count = notes.length;
  const index = ((inversion % count) + count) % count;
  const rotated = [...notes.slice(index), ...notes.slice(0, index)];
  const bass = rotated[0];
  const display = index === 0 ? base : `${base}/${bass}`;
  const positionLabel = index === 0 ? 'Root' : `Inversion #${index}`;

  return (
    <div className="space-y-1">
      <p className="text-center text-xs font-semibold" title={fullName}>
        {display}
      </p>
      <PianoChordDiagram position={{ ...chord.positions[0], frets: rotated }} label={display} />
      {count > 1 && (
        <div className="flex items-center justify-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
          <button
            type="button"
            aria-label="Previous inversion"
            onClick={() => setInversion((i) => (i - 1 + count) % count)}
            className="rounded px-1 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            ‹
          </button>
          <span className="min-w-[78px] text-center">{positionLabel}</span>
          <button
            type="button"
            aria-label="Next inversion"
            onClick={() => setInversion((i) => (i + 1) % count)}
            className="rounded px-1 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            ›
          </button>
        </div>
      )}
    </div>
  );
}
