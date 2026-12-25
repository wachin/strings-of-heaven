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

const CHORDS_DB_LIB = 'third-party/chords-db/lib';
const missingSources = ['guitar', 'piano', 'ukulele']
  .map((instrument) => `${CHORDS_DB_LIB}/${instrument}.json`)
  .filter((file) => !fs.existsSync(file));
if (missingSources.length > 0) {
  console.error('chords-db source files not found:');
  for (const file of missingSources) console.error(`  - ${file}`);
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

function processGuitarChords(raw) {
  const result = {};
  
  // raw.chords has format: { "C": [{key, suffix, positions}, ...], "C#": {...}, ... }
  const keys = raw.chords || {};
  
  for (const [note, chordList] of Object.entries(keys)) {
    result[note] = [];
    
    for (const chord of chordList) {
      const { key, suffix, positions } = chord;
      
      // Optimize positions - keep only unique ones, remove duplicates.
      // Compare the whole position: same frets/fingers at a different baseFret
      // (or with different barres/capo/midi) is a different voicing.
      const uniquePositions = positions.filter(
        (pos, index, self) =>
          index === self.findIndex((p) => JSON.stringify(p) === JSON.stringify(pos))
      );
      
      result[note].push({
        key,
        suffix,
        displayName: displayName(note, suffix),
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
      const { key, suffix, positions } = chord;
      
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
          midi: position.midi
        }]
      });
    }
  }
  
  return result;
}

function processUkuleleChords(raw) {
  const result = {};
  const keys = raw.chords || {};
  
  for (const [note, chordList] of Object.entries(keys)) {
    result[note] = [];
    
    for (const chord of chordList) {
      const { key, suffix, positions } = chord;
      
      // Ukulele has 4 strings, optimize positions. The whole position must
      // match: the same frets/fingers can be a different voicing when the
      // baseFret (or the barres) differ — comparing only frets+fingers dropped
      // 78 real ukulele positions.
      const uniquePositions = positions.filter(
        (pos, index, self) =>
          index === self.findIndex((p) => JSON.stringify(p) === JSON.stringify(pos))
      );
      
      result[note].push({
        key,
        suffix,
        displayName: displayName(note, suffix),
        positions: uniquePositions
      });
    }
  }
  
  return result;
}

// Generate cleaned files
const guitarChords = normalizeKeys(processGuitarChords(guitarRaw));
const pianoChords = normalizeKeys(processPianoChords(pianoRaw));
const ukuleleChords = normalizeKeys(processUkuleleChords(ukuleleRaw));

// Write output files
fs.writeFileSync('shared/data/guitar_chords.json', JSON.stringify(guitarChords, null, 2));
fs.writeFileSync('shared/data/piano_chords.json', JSON.stringify(pianoChords, null, 2));
fs.writeFileSync('shared/data/ukulele_chords.json', JSON.stringify(ukuleleChords, null, 2));

console.log('✅ Phase 1 data processing complete!');
console.log('   - shared/data/guitar_chords.json');
console.log('   - shared/data/piano_chords.json');
console.log('   - shared/data/ukulele_chords.json');