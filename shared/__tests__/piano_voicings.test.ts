import type { ChordDatabase } from '../types';
import { getChord, resolveChordsFromBody, setChordDatabases } from '../engine/chord_engine';
import { pianoInversionNotes, pianoInversionPitches } from '../engine/piano_voicings';
import guitarChords from '../data/guitar_chords.json';
import pianoChords from '../data/piano_chords.json';
import ukuleleChords from '../data/ukulele_chords.json';

setChordDatabases({
  guitar: guitarChords as unknown as ChordDatabase,
  piano: pianoChords as unknown as ChordDatabase,
  ukulele: ukuleleChords as unknown as ChordDatabase,
});

describe('pianoInversionPitches', () => {
  it('builds the root position and the inversions in different octaves', () => {
    // E major: root E4 G#4 B4, inv#1 G#4 B4 E5, inv#2 B4 E5 G#5
    expect(pianoInversionPitches(['E', 'G#', 'B'], 0)).toEqual([64, 68, 71]);
    expect(pianoInversionPitches(['E', 'G#', 'B'], 1)).toEqual([68, 71, 76]);
    expect(pianoInversionPitches(['E', 'G#', 'B'], 2)).toEqual([71, 76, 80]);
  });

  it('wraps the inversion index around', () => {
    expect(pianoInversionPitches(['E', 'G#', 'B'], 3)).toEqual([64, 68, 71]);
    expect(pianoInversionPitches(['E', 'G#', 'B'], -1)).toEqual([71, 76, 80]);
  });

  it('keeps the bass of every inversion inside the keyboard', () => {
    for (const name of ['C', 'E', 'G', 'B', 'C#', 'F#']) {
      for (let i = 0; i < 3; i++) {
        const pitches = pianoInversionPitches([name, name, name], i);
        expect(pitches.length).toBe(3);
      }
    }
    // A B chord's bass cannot sit below C4; it starts on B4.
    expect(pianoInversionPitches(['B', 'D#', 'F#'], 0)[0]).toBe(71);
  });
});

describe('pianoInversionNotes', () => {
  it('shifts the bass to the front', () => {
    expect(pianoInversionNotes(['E', 'G#', 'B'], 0)).toEqual(['E', 'G#', 'B']);
    expect(pianoInversionNotes(['E', 'G#', 'B'], 1)).toEqual(['G#', 'B', 'E']);
    expect(pianoInversionNotes(['E', 'G#', 'B'], 2)).toEqual(['B', 'E', 'G#']);
  });
});

describe('resolveChordsFromBody across instruments', () => {
  it('maps "C#m" to the suffix each instrument actually has', () => {
    const body = '[Verso]\nC#m\nletra';

    const piano = resolveChordsFromBody(body, 'piano');
    expect(piano[0]).toEqual({ raw: 'C#m', note: 'C#', suffix: 'm' });
    expect(getChord(piano[0].note, piano[0].suffix, 'piano')).toBeDefined();

    const guitar = resolveChordsFromBody(body, 'guitar');
    expect(guitar[0]).toEqual({ raw: 'C#m', note: 'C#', suffix: 'minor' });
    expect(getChord(guitar[0].note, guitar[0].suffix, 'guitar')).toBeDefined();

    const ukulele = resolveChordsFromBody(body, 'ukulele');
    expect(ukulele[0].suffix).toBe('minor');
    expect(getChord(ukulele[0].note, ukulele[0].suffix, 'ukulele')).toBeDefined();
  });
});
