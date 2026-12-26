#!/usr/bin/env node
/**
 * Audit shared/data/*_chords.json against the chords-db source checkout.
 *
 * Every chord file under src/db/<instrument>/chords/<Key>/*.js is parsed and
 * its positions processed exactly like chords-db's tools.js. The audit then
 * checks, chord by chord:
 *   - that every source chord exists in our data (same key + canonical suffix),
 *   - that no extra chord exists in our data,
 *   - that every position matches (frets, fingers, baseFret, barres, midi),
 *   - that displayName matches the expected spelling.
 *
 * Source lookup mirrors process_chords.js: CHORDS_DB_LIB, third-party/chords-db
 * or 8vo/chords-db. Run with: npm run audit:chords
 */
const fs = require('fs');
const path = require('path');

const CANDIDATE_LIBS = [
  process.env.CHORDS_DB_LIB,
  'third-party/chords-db/lib',
  '8vo/chords-db/lib',
].filter(Boolean);
const LIB_DIR = CANDIDATE_LIBS.find((dir) =>
  ['guitar', 'piano', 'ukulele'].every((instrument) => fs.existsSync(`${dir}/${instrument}.json`)),
);
if (!LIB_DIR) {
  console.error('chords-db source not found (looked in:', CANDIDATE_LIBS.join(', '), ')');
  process.exit(2);
}

const KEY_NORMALIZE = { Csharp: 'C#', Fsharp: 'F#' };
const normalizeKey = (key) => KEY_NORMALIZE[key] ?? key;

// Same canonical bass spelling as process_chords.js (react-chords convention).
const BASS_NAMES = { Ab: 'G#', Eb: 'D#', 'A#': 'Bb', Db: 'C#', Gb: 'F#' };
function normalizeSuffix(suffix) {
  const slash = String(suffix).lastIndexOf('/');
  if (slash < 0) return suffix;
  return String(suffix).slice(0, slash + 1) + (BASS_NAMES[String(suffix).slice(slash + 1)] ?? String(suffix).slice(slash + 1));
}

function displayName(note, suffix) {
  const slash = String(suffix).indexOf('/');
  if (slash >= 0) {
    return `${note}${String(suffix).slice(0, slash)}/${String(suffix).slice(slash + 1)}`;
  }
  return `${note} ${suffix}`;
}

// --- chords-db tools.js port (stringed positions + piano note names) ---
const MIDI_NUMBERS = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
function midiNote(name) {
  const last = name.slice(-1);
  const hasOctave = !Number.isNaN(parseInt(last, 10));
  const noteName = (hasOctave ? name.slice(0, -1) : name).replace('sharp', '#');
  const octave = hasOctave ? parseInt(last, 10) : 4;
  const index = MIDI_NUMBERS.indexOf(noteName);
  return index < 0 ? -1 : (octave + 1) * 12 + index;
}
const hexFrets = (str) =>
  String(str).split('').map((c) => (c.toLowerCase() === 'x' ? -1 : parseInt(c, 16)));
function processPosition(position, tuning) {
  const rawFrets = Array.isArray(position.frets) ? position.frets : hexFrets(position.frets);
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
  const processed = {
    frets: rawFrets.map((f) => (baseFret > 1 && f > 0 ? f - baseFret + 1 : f)),
    fingers,
    baseFret,
    barres,
    midi: rawFrets
      .map((f, s) => (f >= 0 && tuning[s] ? midiNote(tuning[s]) + f : -1))
      .filter((n) => n > 0),
  };
  // chords-db keeps the `capo` flag on the position; our data has it too.
  if (position.capo) processed.capo = true;
  return processed;
}

function readSource(instrument) {
  const base = path.resolve(LIB_DIR, '..', 'src', 'db', instrument, 'chords');
  if (!fs.existsSync(base)) return null;
  const out = [];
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
      if (chord && chord.key && chord.suffix && Array.isArray(chord.positions)) {
        out.push({ chord, file: `${keyDir}/${file}` });
      }
    }
  }
  return out;
}

/** Expected canonical dataset: source chords, canonical suffix, sharp-named wins. */
function expectedFor(instrument, tuning) {
  const src = readSource(instrument);
  if (!src) return null;
  const byKey = new Map();
  for (const { chord, file } of src) {
    const key = normalizeKey(chord.key);
    if (!byKey.has(key)) byKey.set(key, []);
    const positions = chord.positions
      .map((p) => processPosition(p, tuning))
      .filter((p, i, self) => i === self.findIndex((q) => JSON.stringify(q) === JSON.stringify(p)));
    byKey.get(key).push({ key, suffix: chord.suffix, file, positions });
  }
  const expected = new Map();
  for (const [key, list] of byKey) {
    const canon = new Map();
    for (const entry of list) {
      const name = normalizeSuffix(entry.suffix);
      const current = canon.get(name);
      // Prefer the chord whose file already uses the canonical spelling.
      const isCanonical = entry.suffix === name;
      if (!current || (isCanonical && current.suffix !== current.canonicalName)) {
        canon.set(name, { ...entry, canonicalName: name });
      }
    }
    expected.set(key, canon);
  }
  return expected;
}

const same = (a, b) => {
  if (a === b) return true;
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    return a.every((item, i) => same(item, b[i]));
  }
  if (a && b && typeof a === 'object' && typeof b === 'object') {
    const ka = Object.keys(a).sort();
    const kb = Object.keys(b).sort();
    if (ka.length !== kb.length || ka.some((k, i) => k !== kb[i])) return false;
    return ka.every((k) => same(a[k], b[k]));
  }
  return false;
};

function compare(instrument) {
  const lib = JSON.parse(fs.readFileSync(`${LIB_DIR}/${instrument}.json`, 'utf8'));
  const data = JSON.parse(fs.readFileSync(`shared/data/${instrument}_chords.json`, 'utf8'));
  const tuning = (lib.tunings && lib.tunings.standard) || [];
  const expected = expectedFor(instrument, tuning);
  const issues = { missing: [], extra: [], positionMismatch: [], displayName: [] };
  let matched = 0;
  let matchedPositions = 0;

  for (const [key, canon] of expected) {
    const actual = new Map((data[key] || []).map((c) => [c.suffix, c]));
    for (const [suffix, exp] of canon) {
      if (!actual.has(suffix)) {
        issues.missing.push(`${key}${suffix}`);
        continue;
      }
      const act = actual.get(suffix);
      matched += 1;
      if (!same(act.positions, exp.positions)) {
        // Describe the first difference so the report is actionable.
        let detail = `expected ${exp.positions.length} positions, data ${act.positions.length}`;
        const fields = ['frets', 'fingers', 'baseFret', 'barres', 'midi'];
        for (let i = 0; i < Math.min(exp.positions.length, act.positions.length); i += 1) {
          for (const f of fields) {
            if (!same(act.positions[i][f], exp.positions[i][f])) {
              detail = `pos ${i + 1} ${f}: data ${JSON.stringify(act.positions[i][f])} ≠ source ${JSON.stringify(exp.positions[i][f])}`;
              break;
            }
          }
          if (!detail.startsWith('expected')) break;
        }
        issues.positionMismatch.push(`${key}${suffix} (${exp.file}) — ${detail}`);
      } else {
        matchedPositions += act.positions.length;
      }
      const expectedName = displayName(key, suffix);
      if (act.displayName !== expectedName) {
        issues.displayName.push(`${key}${suffix}: "${act.displayName}" ≠ "${expectedName}"`);
      }
    }
    for (const suffix of actual.keys()) {
      if (!canon.has(suffix)) issues.extra.push(`${key}${suffix}`);
    }
  }
  const totalPositions = [...expected.values()].reduce(
    (sum, canon) => sum + [...canon.values()].reduce((n, c) => n + c.positions.length, 0),
    0,
  );
  const sourceFiles = [...expected.values()].reduce((n, canon) => n + canon.size, 0);
  console.log(`\n${instrument}: source chords (canonical) ${sourceFiles} · positions ${totalPositions} · in data ${matched} · matched positions ${matchedPositions}`);
  for (const [label, list] of Object.entries(issues)) {
    if (list.length === 0) continue;
    console.log(`  ${label} (${list.length}):`);
    for (const line of list.slice(0, 40)) console.log(`    - ${line}`);
    if (list.length > 40) console.log(`    … y ${list.length - 40} más`);
  }
  return Object.values(issues).every((l) => l.length === 0);
}

let ok = true;
for (const instrument of ['guitar', 'ukulele', 'piano']) ok = compare(instrument) && ok;
console.log(ok ? '\n✅ every source chord is in the data with identical positions' : '\n❌ differences found');
process.exit(ok ? 0 : 1);
