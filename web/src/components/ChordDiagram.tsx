import { useMemo } from 'react';
import { getChord } from '@shared/engine/chord_engine';
import { selectDataEpoch, selectInstrument } from '@shared/store';
import type { Instrument, ProcessedChord } from '@shared/types';
import { useAppSelector } from '../hooks';
import { useI18n } from '../i18n';
import type { MessageKey } from '../i18n';
import { GuitarChordDiagram } from './GuitarChordDiagram';
import { PianoChordDiagram } from './PianoChordDiagram';
import { UkuleleChordDiagram } from './UkuleleChordDiagram';

interface ChordDiagramProps {
  chordKey: string;
  suffix: string;
  positionIndex?: number;
  /**
   * Render the diagram for this instrument instead of the one in the store.
   * Used by the song chords panel and the hover preview, where the user picks
   * the instrument with tabs without changing the global setting.
   */
  instrument?: Instrument;
}

/**
 * Smart wrapper (ROADMAP T2.3): reads ui.instrument from the Redux store,
 * loads the chord from that instrument's database, and renders the matching
 * diagram. Screens never render instrument-specific diagrams directly.
 */
export function ChordDiagram({
  chordKey,
  suffix,
  positionIndex = 0,
  instrument: forcedInstrument,
}: ChordDiagramProps) {
  const storeInstrument = useAppSelector(selectInstrument);
  const dataEpoch = useAppSelector(selectDataEpoch);
  const { t, chordName } = useI18n();
  const instrument = forcedInstrument ?? storeInstrument;
  const chord: ProcessedChord | undefined = useMemo(
    () => getChord(chordKey, suffix, instrument),
    [chordKey, suffix, instrument, dataEpoch],
  );

  if (!chord || chord.positions.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
        {t('chordDiagram.notAvailable', { name: chordName(chordKey, suffix), instrument: t(`instrument.${instrument}` as MessageKey) })}
      </p>
    );
  }

  const safeIndex = Math.min(positionIndex, chord.positions.length - 1);
  const position = chord.positions[safeIndex];
  const label = chordName(chordKey, chord.suffix);

  if (instrument === 'piano') {
    return <PianoChordDiagram position={position} label={label} />;
  }
  if (instrument === 'ukulele') {
    return <UkuleleChordDiagram position={position} label={label} />;
  }
  return <GuitarChordDiagram position={position} label={label} />;
}
