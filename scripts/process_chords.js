/**
 * Phase 1: Process raw chord data from chords-db
 * Generate cleaned, optimized JSON files for shared/data/
 *
 * The chords-db repository is no longer vendored in this repo: its datasets
 * were imported once and now live in shared/data/*_chords.json. To regenerate
 * them (e.g. after a chords-db update), clone the source first:
 *
 *   git clone https://github.com/tombatossals/chords-db.git third-party/chords-db
 *   npm run process:chords
 */

const fs = require('fs');
const path = require('path');

/**
 * Two positions that draw the same picture — same frets, starting fret and
 * barres — are one diagram even when their finger numbers differ. chords-db
 * lists G major's open position twice with different fingers; keep the first.
 */
function uniqueDiagrams(positions) {
  const seen = new Set();
  return positions.filter((position) => {
    const key = JSON.stringify([position.frets, position.baseFret ?? 1, position.barres ?? []]);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * Where the chords-db JSON lives. The repo's canonical place is
 * `third-party/chords-db` (the submodule was removed, so it has to be
 * cloned); a plain checkout under `8vo/chords-db` is accepted too, and
 * `CHORDS_DB_LIB` lets the caller point at any other directory.
 */
const CANDIDATE_LIBS = [
  process.env.CHORDS_DB_LIB,
  'third-party/chords-db/lib',
  '8vo/chords-db/lib',
].filter(Boolean);
const CHORDS_DB_LIB = CANDIDATE_LIBS.find((dir) =>
  ['guitar', 'piano', 'ukulele'].every((instrument) => fs.existsSync(`${dir}/${instrument}.json`)),
);
if (!CHORDS_DB_LIB) {
  console.error('chords-db source files not found. Looked in:');
  for (const dir of CANDIDATE_LIBS) {
    console.error(`  - ${dir}/{guitar,piano,ukulele}.json`);
  }
  console.error('');
  console.error('Clone the source first, then run this script again:');
  console.error('  git clone https://github.com/tombatossals/chords-db.git third-party/chords-db');
  console.error('  npm run process:chords');
  process.exit(1);
}

// Normalize chords-db key names to the app's canonical spelling ("Csharp" -> "C#").
const KEY_NORMALIZE = { Csharp: 'C#', Fsharp: 'F#' };
const normalizeKey = (key) => KEY_NORMALIZE[key] ?? key;

/**
 * Normalize the spelling of a slash-chord bass note.
 *
 * chords-db writes the bass with flats ("/Ab", "/Eb"), while the react-chords
 * site — the reference the owner compares against — writes those two notes as
 * "/G#", "/D#". Using the react-chords spelling makes `/explore` list
 * `E/G#` (it used to show `E/Ab`), and the engine resolves either spelling
 * when a song writes the other one (see `findEquivalentSuffix`).
 */
const BASS_NAMES = { Ab: 'G#', Eb: 'D#', 'A#': 'Bb', Db: 'C#', Gb: 'F#' };
function normalizeSuffix(suffix) {
  const bass = String(suffix).slice(String(suffix).lastIndexOf('/') + 1);
  if (String(suffix).lastIndexOf('/') < 0) return suffix;
  return String(suffix).slice(0, String(suffix).lastIndexOf('/') + 1) + (BASS_NAMES[bass] ?? bass);
}

// ---------------------------------------------------------------------------
// chords-db source files (src/db/<instrument>/chords/<Key>/*.js)
//
// The prebuilt lib JSON is stale: its index files never import the sharp-bass
// slash chords (guitar's _G#.js, _D#.js, m_G#.js, m_D#.js), so the react-chords
// site shows E/G# with the voicings from src/db/guitar/chords/E/_G#.js while
// our lib-derived data only had the E/Ab ones. These helpers read the source
// files and process their positions exactly like chords-db's tools.js.
// ---------------------------------------------------------------------------

const MIDI_NUMBERS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
// chords-db's own tools.js only knows sharp names; its piano files use flats
// (Bb, Eb, Ab, Db, Gb), which made notes2midi drop those notes.
const FLAT_NAMES = { Db: 'C#', Eb: 'D#', Gb: 'F#', Ab: 'G#', Bb: 'A#', Cb: 'B', Fb: 'E' };

function midiNote(name) {
  const last = name.slice(-1);
  const hasOctave = !Number.isNaN(parseInt(last, 10));
  const rawName = (hasOctave ? name.slice(0, -1) : name).replace('sharp', '#');
  const noteName = FLAT_NAMES[rawName] ?? rawName;
  const octave = hasOctave ? parseInt(last, 10) : 4;
  const index = MIDI_NUMBERS.indexOf(noteName);
  return index < 0 ? -1 : (octave + 1) * 12 + index;
}

const hexFrets = (str) =>
  String(str)
    .split('')
    .map((c) => (c.toLowerCase() === 'x' ? -1 : parseInt(c, 16)));

function midiForFrets(frets, tuning) {
  return frets
    .map((fret, string) => (fret >= 0 && tuning[string] ? midiNote(tuning[string]) + fret : -1))
    .filter((note) => note > 0);
}

function processSourcePosition(position, tuning) {
  const rawFrets = Array.isArray(position.frets) ? position.frets : hexFrets(position.frets);
  // Piano: frets are note names (["C", "E", "G"]).
  if (rawFrets.some((f) => typeof f === 'string')) {
    return {
      frets: rawFrets,
      fingers: position.fingers || [],
      midi: rawFrets.map((n) => midiNote(n)).filter((n) => n > 0),
    };
  }
  const positive = rawFrets.filter((f) => f > 0);
  const baseFret = Math.max(...rawFrets) > 4 && positive.length > 0 ? Math.min(...positive) : 1;
  const barres =
    position.barres == null
      ? []
      : (Array.isArray(position.barres) ? position.barres : [position.barres]).map((b) =>
          baseFret > 1 ? b - baseFret + 1 : b,
        );
  const fingers =
    typeof position.fingers === 'string' ? hexFrets(position.fingers) : position.fingers || [];
  return {
    frets: rawFrets.map((f) => (baseFret > 1 && f > 0 ? f - baseFret + 1 : f)),
    fingers,
    baseFret,
    barres,
    midi: midiForFrets(rawFrets, tuning),
    // tools.js mutates the source position with Object.assign, so capo stays.
    ...(position.capo !== undefined ? { capo: position.capo } : {}),
  };
}

/** Read every chord file of an instrument from the chords-db checkout. */
function readSourceChords(instrument, libDir) {
  const base = path.resolve(libDir, '..', 'src', 'db', instrument, 'chords');
  if (!fs.existsSync(base)) return [];
  const chords = [];
  for (const keyDir of fs.readdirSync(base)) {
    const dir = path.join(base, keyDir);
    if (!fs.statSync(dir).isDirectory()) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!file.endsWith('.js') || file === 'index.js') continue;
      let chord;
      try {
        const text = fs.readFileSync(path.join(dir, file), 'utf8');
        const start = text.indexOf('{');
        const end = text.lastIndexOf('}');
        if (start < 0 || end <= start) continue;
        chord = new Function(`return (${text.slice(start, end + 1)});`)();
      } catch {
        continue;
      }
      if (chord && chord.key && chord.suffix && Array.isArray(chord.positions)) chords.push(chord);
    }
  }
  return chords;
}

/**
 * Merge the source files into a key's chord list.
 *
 * - Only chords missing from the lib JSON are added (the lib positions already
 *   match the source; the lib just omits the un-imported sharp-bass files).
 * - When a sharp-named source chord exists ("/G#"), it wins over the renamed
 *   flat one ("/Ab" → "/G#"), so the voicings are the react-chords ones.
 */
function withSourceChords(note, chordList, sourceChords) {
  const have = new Set(chordList.map((chord) => chord.suffix));
  const extra = sourceChords.filter(
    (chord) => normalizeKey(chord.key) === normalizeKey(note) && !have.has(chord.suffix),
  );
  const all = [...chordList, ...extra];
  const canonical = new Set(
    all.filter((chord) => normalizeSuffix(chord.suffix) === chord.suffix).map((chord) => chord.suffix),
  );
  return all.filter((chord) => {
    const name = normalizeSuffix(chord.suffix);
    return chord.suffix === name || !canonical.has(name);
  });
}

/**
 * Human-readable name for a chord.
 *
 * Slash chords are written as the chord over its bass note ("C7/G", "Cm/A"),
 * not "C 7/G". Keep this in sync with `chordDisplayName` in
 * shared/engine/chord_engine.ts, which is what the UI actually renders.
 */
function displayName(note, suffix) {
  const slash = String(suffix).indexOf('/');
  if (slash >= 0) {
    const upper = String(suffix).slice(0, slash);
    const bass = String(suffix).slice(slash + 1);
    return `${note}${upper}/${bass}`;
  }
  return `${note} ${suffix}`;
}

function normalizeKeys(result) {
  const normalized = {};
  for (const [note, chords] of Object.entries(result)) {
    const key = normalizeKey(note);
    normalized[key] = chords.map((chord) => ({ ...chord, key }));
  }
  return normalized;
}

// Read raw data
const guitarRaw = JSON.parse(fs.readFileSync(`${CHORDS_DB_LIB}/guitar.json`, 'utf8'));
const pianoRaw = JSON.parse(fs.readFileSync(`${CHORDS_DB_LIB}/piano.json`, 'utf8'));
const ukuleleRaw = JSON.parse(fs.readFileSync(`${CHORDS_DB_LIB}/ukulele.json`, 'utf8'));

function processGuitarChords(raw, sourceChords = []) {
  const result = {};
  
  // raw.chords has format: { "C": [{key, suffix, positions}, ...], "C#": {...}, ... }
  const keys = raw.chords || {};
  
  for (const [note, chordList] of Object.entries(keys)) {
    result[note] = [];
    
    for (const chord of withSourceChords(note, chordList, sourceChords)) {
      const { key, positions } = chord;
      const suffix = normalizeSuffix(chord.suffix);
      if (result[note].some((c) => c.suffix === suffix)) continue;

      // Keep one diagram per fingering shape: the same frets, starting fret
      // and barres with different finger numbers still draw the same picture.
      const uniquePositions = uniqueDiagrams(positions);

      result[note].push({
        key,
        suffix,
        displayName: displayName(normalizeKey(note), suffix),
        positions: uniquePositions
      });
    }
  }
  
  return result;
}

function processPianoChords(raw) {
  const result = {};
  const keys = raw.chords || {};
  
  for (const [note, chordList] of Object.entries(keys)) {
    result[note] = [];
    
    for (const chord of chordList) {
      const { key, positions } = chord;
      const suffix = normalizeSuffix(chord.suffix);
      if (result[note].some((c) => c.suffix === suffix)) continue;

      // Piano has single position per chord, just normalize
      const position = positions[0];
      if (!position) continue;

      result[note].push({
        key,
        suffix,
        displayName: displayName(key, suffix),
        positions: [{
          frets: position.frets, // note names like ["C", "E", "G"]
          fingers: position.fingers,
          // Recompute it: the lib's midi dropped flat-named notes (Bb, Eb…).
          midi: position.frets.map(midiNote).filter((note) => note > 0)
        }]
      });
    }
  }
  
  return result;
}

function processUkuleleChords(raw, sourceChords = []) {
  const result = {};
  const keys = raw.chords || {};
  
  for (const [note, chordList] of Object.entries(keys)) {
    result[note] = [];
    
    for (const chord of withSourceChords(note, chordList, sourceChords)) {
      const { key, positions } = chord;
      const suffix = normalizeSuffix(chord.suffix);
      if (result[note].some((c) => c.suffix === suffix)) continue;

      // The diagram shape is frets + starting fret + barres: the same frets
      // with a different baseFret (or barres) is a different voicing, while a
      // different finger assignment is not.
      const uniquePositions = uniqueDiagrams(positions);

      result[note].push({
        key,
        suffix,
        displayName: displayName(normalizeKey(note), suffix),
        positions: uniquePositions
      });
    }
  }
  
  return result;
}

// Source files (with the sharp-bass slash chords the stale lib omits).
const sourceFor = (instrument, raw) => {
  const tuning = (raw.tunings && raw.tunings.standard) || [];
  return readSourceChords(instrument, CHORDS_DB_LIB).map((chord) => ({
    key: normalizeKey(chord.key),
    suffix: chord.suffix,
    positions: chord.positions.map((position) => processSourcePosition(position, tuning)),
  }));
};

// Generate cleaned files
const guitarChords = normalizeKeys(
  processGuitarChords(guitarRaw, sourceFor('guitar', guitarRaw)),
);
const pianoChords = normalizeKeys(processPianoChords(pianoRaw));
const ukuleleChords = normalizeKeys(
  processUkuleleChords(ukuleleRaw, sourceFor('ukulele', ukuleleRaw)),
);

// Write output files
fs.writeFileSync('shared/data/guitar_chords.json', JSON.stringify(guitarChords, null, 2));
fs.writeFileSync('shared/data/piano_chords.json', JSON.stringify(pianoChords, null, 2));
fs.writeFileSync('shared/data/ukulele_chords.json', JSON.stringify(ukuleleChords, null, 2));

console.log('✅ Phase 1 data processing complete!');
console.log('   - shared/data/guitar_chords.json');
console.log('   - shared/data/piano_chords.json');
console.log('   - shared/data/ukulele_chords.json');