import type { ChordDatabase } from '../types';
import {
  getChordsForKey,
  getChordPositions,
  getChord,
  getSuffixes,
  chordExists,
  parseFretString,
  chordDisplayName,
  chordShorthand,
  findEquivalentSuffix,
  normalizeKey,
  resolveChordsFromBody,
  setChordDatabases,
  ALL_KEYS,
} from '../engine/chord_engine';
import guitarChords from '../data/guitar_chords.json';
import pianoChords from '../data/piano_chords.json';
import ukuleleChords from '../data/ukulele_chords.json';

setChordDatabases({
  guitar: guitarChords as unknown as ChordDatabase,
  piano: pianoChords as unknown as ChordDatabase,
  ukulele: ukuleleChords as unknown as ChordDatabase,
});

describe('getChordsForKey', () => {
  it('returns chords for a guitar key', () => {
    const chords = getChordsForKey('C', 'guitar');
    expect(chords.length).toBeGreaterThan(30);
    expect(chords[0].key).toBe('C');
  });

  it('returns chords for piano and ukulele', () => {
    expect(getChordsForKey('C', 'piano').length).toBeGreaterThan(10);
    expect(getChordsForKey('C', 'ukulele').length).toBeGreaterThan(10);
  });

  it('returns an empty array for unknown keys', () => {
    expect(getChordsForKey('H', 'guitar')).toEqual([]);
  });
});

describe('getChordPositions', () => {
  it('returns C major guitar positions', () => {
    const positions = getChordPositions('C', 'major', 'guitar');
    expect(positions.length).toBeGreaterThan(2);
    expect(positions[0]).toEqual({
      frets: [-1, 3, 2, 0, 1, 0],
      fingers: [0, 3, 2, 0, 1, 0],
      baseFret: 1,
      barres: [],
      midi: [48, 52, 55, 60, 64],
    });
  });

  it('returns piano positions with note names', () => {
    const positions = getChordPositions('C', 'major', 'piano');
    expect(positions.length).toBe(1);
    expect(positions[0].frets).toEqual(['C', 'E', 'G']);
    expect(positions[0].fingers).toEqual(['1', '3', '5']);
  });

  it('returns ukulele positions with 4 strings', () => {
    const positions = getChordPositions('C', 'major', 'ukulele');
    expect(positions.length).toBeGreaterThan(1);
    expect(positions[0].frets).toEqual([0, 0, 0, 3]);
  });

  it('gives every piano note its MIDI number, flat names included', () => {
    for (const key of ALL_KEYS) {
      for (const chord of getChordsForKey(key, 'piano')) {
        const position = chord.positions[0];
        expect(position.midi).toHaveLength((position.frets as string[]).length);
      }
    }
    expect(getChordPositions('C', 'm', 'piano')[0].midi).toEqual([60, 63, 67]);
    expect(getChordPositions('C', '11', 'piano')[0].midi).toEqual([60, 64, 67, 70, 62, 65]);
  });

  it('supports multiple voicings for the same guitar chord', () => {
    const positions = getChordPositions('C', 'major', 'guitar');
    const uniqueFrets = new Set(positions.map((p) => (p.frets as number[]).join(',')));
    expect(uniqueFrets.size).toBe(positions.length);
    expect(positions.length).toBeGreaterThanOrEqual(2);
  });

  it('returns an empty array for unknown chords', () => {
    expect(getChordPositions('C', 'nonexistent', 'guitar')).toEqual([]);
  });

  it('lists G major once per diagram, not per finger assignment', () => {
    // chords-db repeated the open position (320003) with different fingers.
    const positions = getChordPositions('G', 'major', 'guitar');
    expect(positions).toHaveLength(4);
    const diagrams = positions.map((p) =>
      JSON.stringify([p.frets, p.baseFret ?? 1, p.barres ?? []]),
    );
    expect(new Set(diagrams).size).toBe(4);
    // The first of the two original entries, with its finger numbers, is kept.
    expect(positions[0].frets).toEqual([3, 2, 0, 0, 0, 3]);
    expect(positions[0].fingers).toEqual([2, 1, 0, 0, 0, 3]);
  });

  it('drops two positions that draw the same diagram with different fingers', () => {
    const ALL = {
      guitar: guitarChords as unknown as ChordDatabase,
      piano: pianoChords as unknown as ChordDatabase,
      ukulele: ukuleleChords as unknown as ChordDatabase,
    };
    try {
      setChordDatabases({
        guitar: {
          C: [
            {
              key: 'C',
              suffix: 'major',
              displayName: 'C major',
              positions: [
                { frets: [3, 2, 0, 0, 0, 3], fingers: [2, 1, 0, 0, 0, 3], baseFret: 1, barres: [] },
                { frets: [3, 2, 0, 0, 0, 3], fingers: [3, 2, 0, 0, 0, 4], baseFret: 1, barres: [] },
                { frets: [1, 3, 3, 2, 1, 1], fingers: [1, 3, 4, 2, 1, 1], baseFret: 3, barres: [1] },
              ],
            },
          ],
        } as unknown as ChordDatabase,
      });

      const positions = getChordPositions('C', 'major', 'guitar');
      expect(positions).toHaveLength(2);
      expect(positions[0].fingers).toEqual([2, 1, 0, 0, 0, 3]);
      expect(positions[1].baseFret).toBe(3);
    } finally {
      setChordDatabases(ALL);
    }
  });
});

describe('getChord / getSuffixes / chordExists', () => {
  it('returns the full chord record', () => {
    const chord = getChord('C', 'major', 'guitar');
    expect(chord?.displayName).toBe('C major');
    expect(chord?.key).toBe('C');
  });

  it('lists distinct suffixes', () => {
    const suffixes = getSuffixes('C', 'guitar');
    expect(suffixes).toContain('major');
    expect(suffixes).toContain('minor');
    expect(suffixes).toContain('maj7');
    expect(new Set(suffixes).size).toBe(suffixes.length);
  });

  it('checks chord existence per instrument', () => {
    expect(chordExists('C', 'major', 'guitar')).toBe(true);
    expect(chordExists('C', 'nonexistent', 'piano')).toBe(false);
  });
});

describe('parseFretString', () => {
  it('parses the fallback hex format', () => {
    expect(parseFretString('x02220')).toEqual([-1, 0, 2, 2, 2, 0]);
    expect(parseFretString('577655')).toEqual([5, 7, 7, 6, 5, 5]);
  });

  it('parses frets above 9 with letters', () => {
    expect(parseFretString('xab955')).toEqual([-1, 10, 11, 9, 5, 5]);
  });

  it('rejects invalid characters', () => {
    expect(() => parseFretString('xyz123')).toThrow();
  });
});

describe('normalizeKey', () => {
  it('normalizes sharp key spellings', () => {
    expect(normalizeKey('Csharp')).toBe('C#');
    expect(normalizeKey('C#')).toBe('C#');
    expect(normalizeKey('Bb')).toBe('Bb');
  });
});

describe('findEquivalentSuffix', () => {
  it('returns the suffix when it exists', () => {
    expect(findEquivalentSuffix('major', 'C', 'guitar')).toBe('major');
  });

  it('maps "minor" to "m" on piano', () => {
    expect(findEquivalentSuffix('minor', 'C', 'piano')).toBe('m');
  });

  it('maps "m" to "minor" on guitar', () => {
    expect(findEquivalentSuffix('m', 'C', 'guitar')).toBe('minor');
  });

  it('falls back to "major" for nonexistent suffixes', () => {
    expect(findEquivalentSuffix('alt', 'C', 'piano')).toBe('major');
  });
});

describe('display helpers', () => {
  it('builds display names for known suffixes', () => {
    expect(chordDisplayName('C', 'major')).toBe('C Major');
    expect(chordDisplayName('A', 'm7b5')).toBe('A Half-Diminished');
  });

  it('falls back to the chord-site spelling for unknown types', () => {
    // This used to be "C 13b9": the raw suffix glued on with a space.
    expect(chordDisplayName('C', '13b9')).toBe('C13b9');
    expect(chordDisplayName('C', 'sus2sus4')).toBe('Csus2sus4');
    expect(chordDisplayName('C', 'mmaj11')).toBe('Cmmaj11');
    expect(chordDisplayName('C', 'alt')).toBe('Calt');
    expect(chordDisplayName('C', '69')).toBe('C69');
  });

  it('writes slash chords as the chord over its bass note', () => {
    expect(chordDisplayName('C', '7/G')).toBe('C7/G');
    expect(chordDisplayName('C', 'm/A')).toBe('Cm/A');
    expect(chordDisplayName('C', 'm9/Bb')).toBe('Cm9/Bb');
    expect(chordDisplayName('C', '/G')).toBe('C/G');
  });

  it('exposes all 12 keys', () => {
    expect(ALL_KEYS).toHaveLength(12);
    expect(ALL_KEYS[0]).toBe('C');
    expect(ALL_KEYS[11]).toBe('B');
  });
});

describe('data hygiene', () => {
  it('never spells a key as "Csharp"/"Fsharp" in displayName', () => {
    const offenders: string[] = [];
    for (const [key, chords] of Object.entries(guitarChords as Record<string, { suffix: string; displayName: string }[]>)) {
      for (const chord of chords) {
        if (chord.displayName.includes('sharp') || !chord.displayName.startsWith(key)) {
          offenders.push(`${key}${chord.suffix}: ${chord.displayName}`);
        }
      }
    }
    expect(offenders).toEqual([]);
  });

  it('stores every guitar chord under a canonical bass spelling', () => {
    const bad: string[] = [];
    for (const chords of Object.values(guitarChords as Record<string, { suffix: string }[]>)) {
      for (const chord of chords) {
        const slash = chord.suffix.lastIndexOf('/');
        if (slash < 0) continue;
        if (/^(Ab|Eb|Db|Gb|A#)$/.test(chord.suffix.slice(slash + 1))) bad.push(chord.suffix);
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('slash chords (bass note)', () => {
  it('resolves the bass note, including its enharmonic spelling', () => {
    expect(findEquivalentSuffix('/G#', 'E', 'guitar')).toBe('/G#');
    expect(findEquivalentSuffix('/Ab', 'E', 'guitar')).toBe('/G#');
    expect(findEquivalentSuffix('m/Ab', 'E', 'guitar')).toBe('m/G#');
    expect(findEquivalentSuffix('m/G#', 'E', 'guitar')).toBe('m/G#');
    expect(chordExists('E', '/G#', 'guitar')).toBe(true);
    expect(chordExists('E', '/Ab', 'guitar')).toBe(false); // stored spelling is G#
  });

  it('keeps the bass in resolveChordsFromBody', () => {
    const resolved = resolveChordsFromBody('E/G#  C#m/B', 'guitar');
    expect(resolved).toEqual([
      { raw: 'E/G#', note: 'E', suffix: '/G#' },
      { raw: 'C#m/B', note: 'C#', suffix: 'm/B' },
    ]);
  });

  it('writes the bass with the react-chords spelling in the data', () => {
    expect(getChord('E', '/G#', 'guitar')?.displayName).toBe('E/G#');
    expect(getChord('E', '/G#', 'guitar')?.positions.length).toBeGreaterThan(0);
    expect(chordShorthand('E', '/G#')).toBe('E/G#');
  });
});

describe('resolveKey / enharmonic fallback', () => {
  it('falls back to the flat spelling when the sharp key is missing (ukulele)', () => {
    // Ukulele data spells these with flats, not sharps.
    expect(getChordsForKey('C#', 'ukulele').length).toBeGreaterThan(0);
    expect(getChordsForKey('F#', 'ukulele').length).toBeGreaterThan(0);
    const chord = getChord('C#', 'major', 'ukulele');
    expect(chord).toBeDefined();
    expect(chord?.positions.length).toBeGreaterThan(0);
  });

  it('keeps the sharp spelling when both are present (guitar)', () => {
    expect(getChordsForKey('C#', 'guitar').length).toBeGreaterThan(0);
  });
});
