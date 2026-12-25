/**
 * ChordVoicing — one chord with its diagram and the ways to see its other
 * voicings, like the chord panel on chord sites.
 *
 * - Piano: the database stores one voicing, in root position, as note names
 *   only. The inversions are built by rotating the notes and moving the bass an
 *   octave, so the dots actually move on the keyboard:
 *     Root          E     E4  G#4 B4
 *     Inversion #1  E/G#  G#4 B4  E5
 *     Inversion #2  E/B   B4  E5  G#5
 * - Guitar / ukulele: the database already has several fingerings per chord;
 *   the arrows walk through them ("Position 1", "Position 2", …).
 */

import { useMemo, useState } from 'react';
import { chordShorthand, getChord } from '@shared/engine/chord_engine';
import { pianoInversionNotes, pianoInversionPitches } from '@shared/engine/piano_voicings';
import { selectDataEpoch } from '@shared/store';
import type { Instrument } from '@shared/types';
import { useAppSelector } from '../hooks';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n';
import { ChordDiagram } from './ChordDiagram';
import { PianoChordDiagram } from './PianoChordDiagram';

interface ChordVoicingProps {
  chordKey: string;
  suffix: string;
  instrument: Instrument;
  /** Base label, as written in the song (e.g. "Em"). Defaults to the shorthand name. */
  label?: string;
}

function VoicingNav({
  label,
  previousLabel,
  nextLabel,
  wide,
  onPrevious,
  onNext,
}: {
  label: string;
  previousLabel: string;
  nextLabel: string;
  /** Wider label area for "Root" / "Inversion #1" (piano). */
  wide?: boolean;
  onPrevious: () => void;
  onNext: () => void;
}) {
  const button =
    'rounded px-1 text-sm leading-none hover:bg-slate-100 dark:hover:bg-slate-800';
  return (
    <div className="flex items-center justify-center gap-1 text-[11px] text-slate-600 dark:text-slate-300">
      <button
        type="button"
        aria-label={previousLabel}
        onClick={onPrevious}
        className={button}
      >
        ‹
      </button>
      <span className={wide ? 'min-w-[78px] text-center' : 'min-w-[32px] text-center'}>
        {label}
      </span>
      <button
        type="button"
        aria-label={nextLabel}
        onClick={onNext}
        className={button}
      >
        ›
      </button>
    </div>
  );
}

export function ChordVoicing({ chordKey, suffix, instrument, label }: ChordVoicingProps) {
  const { t, chordName } = useI18n();
  const dataEpoch = useAppSelector(selectDataEpoch);
  const base = label ?? chordShorthand(chordKey, suffix);
  const chord = useMemo(
    () => getChord(chordKey, suffix, instrument),
    [chordKey, suffix, instrument, dataEpoch],
  );

  // Shared index for piano inversions / guitar and ukulele positions.
  const [voicing, setVoicing] = useState(0);

  if (!chord || chord.positions.length === 0) {
    return (
      <div className="space-y-1">
        <p className="text-center text-xs font-semibold">{base}</p>
        <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
          {t('voicing.notAvailable', { instrument: t(`instrument.${instrument}` as MessageKey) })}
        </p>
      </div>
    );
  }

  const fullName = chordName(chordKey, chord.suffix);

  if (instrument === 'piano') {
    const notes = chord.positions[0].frets as string[];
    const count = notes.length;
    const index = ((voicing % count) + count) % count;
    const ordered = pianoInversionNotes(notes, index);
    const display = index === 0 ? base : `${base}/${ordered[0]}`;
    const positionLabel = index === 0 ? t('voicing.root') : t('voicing.inversion', { n: index });

    return (
      <div className="space-y-1">
        <p className="text-center text-xs font-semibold" title={fullName}>
          {display}
        </p>
        <PianoChordDiagram
          position={{ ...chord.positions[0], frets: ordered }}
          label={display}
          pitches={pianoInversionPitches(notes, index)}
        />
        {count > 1 && (
          <VoicingNav
            label={positionLabel}
            previousLabel={t('voicing.previousInversion')}
            nextLabel={t('voicing.nextInversion')}
            wide
            onPrevious={() => setVoicing((i) => (i - 1 + count) % count)}
            onNext={() => setVoicing((i) => (i + 1) % count)}
          />
        )}
      </div>
    );
  }

  // Guitar and ukulele: walk through the fingerings of the database.
  const positions = chord.positions;
  const count = positions.length;
  const index = ((voicing % count) + count) % count;

  return (
    <div className="space-y-1">
      <p className="text-center text-xs font-semibold" title={fullName}>
        {base}
      </p>
      <ChordDiagram
        chordKey={chordKey}
        suffix={suffix}
        instrument={instrument}
        positionIndex={index}
      />
      {count > 1 && (
        <VoicingNav
          label={t('voicing.position', { n: index + 1, total: count })}
          previousLabel={t('voicing.previousPosition')}
          nextLabel={t('voicing.nextPosition')}
          onPrevious={() => setVoicing((i) => (i - 1 + count) % count)}
          onNext={() => setVoicing((i) => (i + 1) % count)}
        />
      )}
    </div>
  );
}
