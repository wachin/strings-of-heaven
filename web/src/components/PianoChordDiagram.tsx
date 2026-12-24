import { pianoKeys, type PianoKey } from '@shared/diagrams/piano';
import { pianoInversionPitches } from '@shared/engine/piano_voicings';
import type { ChordPosition } from '@shared/types';

interface PianoChordDiagramProps {
  position: ChordPosition;
  label: string;
  /**
   * Absolute MIDI pitches to mark (the inversions place the notes in different
   * octaves). Defaults to the root position built from `position.frets`.
   */
  pitches?: number[];
}

/**
 * Piano keyboard, plain black and white like chord sites: white keys, black
 * keys, and the notes of the chord marked with a dot (black on a white key,
 * white on a black key). Not tied to the app theme — the keyboard is always
 * black and white so it stays easy to read in dark mode too.
 */
export function PianoChordDiagram({ position, label, pitches }: PianoChordDiagramProps) {
  const noteNames = position.frets as string[];
  const layout = pianoKeys(2);
  const midis = pitches ?? pianoInversionPitches(noteNames, 0);

  // A key is identified by pitch class and octave (layout octave 0 = C4..B4).
  const active = new Set<string>(
    midis.map((midi) => {
      const octave = Math.floor(midi / 12) - 5;
      return `${((midi % 12) + 12) % 12}:${octave}`;
    }),
  );
  const isActive = (k: PianoKey) => active.has(`${k.pitchClass}:${k.octave}`);

  const ariaLabel = `${label} chord on piano: press ${noteNames.join(', ')}`;

  const whiteKeys = layout.keys.filter((k) => k.type === 'white');
  const blackKeys = layout.keys.filter((k) => k.type === 'black');

  return (
    <svg
      viewBox={`0 0 ${layout.width} ${layout.height + 4}`}
      role="img"
      aria-label={ariaLabel}
      className="mx-auto block h-auto max-w-full"
    >
      {/* White keys */}
      {whiteKeys.map((k) => (
        <rect
          key={`w${k.index}`}
          x={k.x}
          y={0}
          width={k.width - 1}
          height={k.height}
          rx={2}
          className="fill-white stroke-slate-400"
          strokeWidth={1}
        />
      ))}

      {/* Black keys */}
      {blackKeys.map((k) => (
        <rect
          key={`b${k.index}`}
          x={k.x}
          y={0}
          width={k.width}
          height={k.height}
          rx={2}
          className="fill-slate-900 stroke-slate-900"
          strokeWidth={1}
        />
      ))}

      {/* Chord notes: black dot near the bottom of a white key */}
      {whiteKeys
        .filter(isActive)
        .map((k) => (
          <circle
            key={`wd${k.index}`}
            cx={k.x + (k.width - 1) / 2}
            cy={k.height - 12}
            r={4.5}
            className="fill-slate-900"
          />
        ))}

      {/* Chord notes: white dot on a black key */}
      {blackKeys
        .filter(isActive)
        .map((k) => (
          <circle
            key={`bd${k.index}`}
            cx={k.x + k.width / 2}
            cy={k.height - 10}
            r={4}
            className="fill-white"
          />
        ))}
    </svg>
  );
}
