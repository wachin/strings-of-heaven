/**
 * Piano chord voicings as absolute pitches.
 *
 * The piano database stores one voicing per chord, in root position, as note
 * names only (e.g. E major → ["E", "G#", "B"]). To draw an inversion properly
 * the keyboard needs octaves: the bass note moves down (the other notes move up
 * an octave), so the dots actually move on the two-octave keyboard.
 *
 *   root           E4  G#4 B4
 *   inversion #1   G#4 B4  E5     (third in the bass)
 *   inversion #2   B4  E5  G#5    (fifth in the bass)
 */

import { pitchClassOf } from './music_theory';

/** MIDI note of the lowest key in the two-octave keyboard diagram (C4). */
export const PIANO_KEYBOARD_LOW = 60;

/** Index of the octave C4 (MIDI 60) starts in, for the 2-octave keyboard. */
export const PIANO_KEYBOARD_FIRST_OCTAVE = Math.floor(PIANO_KEYBOARD_LOW / 12) - 5;

/**
 * Absolute MIDI pitches of a chord in the given inversion.
 *
 * `notes` are the root-position note names in ascending order (as they come
 * from the piano database). `inversion` 0 is the root position, 1 the first
 * inversion (the second note in the bass), and so on. The bass note is placed
 * on the lowest key of its pitch class inside the keyboard, so every inversion
 * stays in view.
 */
export function pianoInversionPitches(
  notes: string[],
  inversion = 0,
): number[] {
  const n = notes.length;
  if (n === 0) return [];

  const pcs = notes.map((name) => pitchClassOf(name));

  // Semitone offsets of the root position, ascending from the first note.
  const offsets = [0];
  for (let i = 1; i < n; i++) {
    const step = (((pcs[i] - pcs[i - 1]) % 12) + 12) % 12 || 12;
    offsets.push(offsets[i - 1] + step);
  }

  const k = ((inversion % n) + n) % n;
  const lowPc = PIANO_KEYBOARD_LOW % 12;
  const bassMidi =
    PIANO_KEYBOARD_LOW + ((((pcs[k] - lowPc) % 12) + 12) % 12);
  const bassOffset = offsets[k];

  return Array.from({ length: n }, (_, j) => {
    const src = k + j;
    const rel = offsets[src % n] + (src >= n ? 12 : 0) - bassOffset;
    return bassMidi + rel;
  });
}

/** The note names of an inversion, in the order they sound (bass first). */
export function pianoInversionNotes(notes: string[], inversion = 0): string[] {
  const n = notes.length;
  if (n === 0) return [];
  const k = ((inversion % n) + n) % n;
  return [...notes.slice(k), ...notes.slice(0, k)];
}
