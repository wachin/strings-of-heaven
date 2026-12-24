/**
 * Bulk import of the legacy Catalogo/*.txt files into shared/data/catalog/*.json.
 *
 * Uses the very same shared logic as the desktop editor's "Import from
 * Catalogo/*.txt" button — parseCatalogText, validateSongDraft and
 * catalogFileName from shared/song/authoring.ts — so a file converted here is
 * identical to one saved by hand in the editor.
 *
 * Usage (from the repository root):
 *   npm run import:catalogo              # dry run: report only, writes nothing
 *   npm run import:catalogo -- --write   # actually write the JSON files
 *
 * Rules:
 * - A catalog file that already exists is never overwritten (so the songs
 *   reviewed and saved in the editor are safe). To regenerate, delete the JSON
 *   files first.
 * - Two source files that produce the same title+artist slug get a -2, -3, ...
 *   suffix so nothing collides.
 * - A draft that fails validation is skipped and reported.
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  catalogFileName,
  parseCatalogText,
  validateSongDraft,
} from '../shared/song/authoring';
import type { SongEntry } from '../shared/types/song';

const root = process.cwd();
const catalogoDir = path.join(root, 'Catalogo');
const catalogDir = path.join(root, 'shared', 'data', 'catalog');
const write = process.argv.includes('--write');

if (!fs.existsSync(catalogoDir)) {
  console.error(`No Catalogo/ folder at ${catalogoDir}. Run from the repository root.`);
  process.exit(1);
}
fs.mkdirSync(catalogDir, { recursive: true });

interface Imported {
  source: string;
  fileName: string;
  title: string;
  artist: string;
  warnings: string[];
}

const existing = new Set(
  fs.readdirSync(catalogDir).filter((f) => f.endsWith('.json')),
);

const sources = fs
  .readdirSync(catalogoDir)
  .filter((f) => f.toLowerCase().endsWith('.txt'))
  .sort();

const used = new Set<string>(existing);
const imported: Imported[] = [];
const skippedExisting: string[] = [];
const skippedDuplicate: { file: string; first: string }[] = [];
const skippedInvalid: { file: string; errors: string[] }[] = [];
const renamed: { from: string; to: string }[] = [];
/** title+artist+body of every source already accepted, to drop exact copies. */
const seenContent = new Map<string, string>();

for (const file of sources) {
  const fullPath = path.join(catalogoDir, file);
  const text = fs.readFileSync(fullPath, 'utf8');
  const { draft, warnings } = parseCatalogText(text, file);

  const errors = validateSongDraft(draft);
  if (Object.keys(errors).length > 0) {
    skippedInvalid.push({ file, errors: Object.values(errors) });
    continue;
  }

  // Several .txt files are byte-for-byte the same song (a "- copia" copy, two
  // authors' transcriptions, ...). Keep the first one, drop the rest.
  const contentKey = `${draft.title}\u0000${draft.artist}\u0000${draft.body}`;
  const first = seenContent.get(contentKey);
  if (first) {
    skippedDuplicate.push({ file, first });
    continue;
  }
  seenContent.set(contentKey, file);

  const baseName = catalogFileName(draft);
  let fileName = baseName;
  let counter = 1;
  while (used.has(fileName)) {
    counter += 1;
    fileName = baseName.replace(/\.json$/, `-${counter}.json`);
  }

  // Already there under its base name (saved earlier by the editor or a
  // previous import): leave it untouched.
  if (existing.has(baseName)) {
    skippedExisting.push(file);
    continue;
  }

  used.add(fileName);
  if (fileName !== baseName) renamed.push({ from: baseName, to: fileName });

  imported.push({ source: file, fileName, title: draft.title, artist: draft.artist, warnings });

  if (!write) continue;

  const stamp = fs.statSync(fullPath).mtime.toISOString();
  const entry: SongEntry = {
    id: fileName.replace(/\.json$/, ''),
    title: draft.title,
    artist: draft.artist,
    type: draft.type,
    capo: draft.capo,
    tuning: draft.tuning,
    key: draft.key,
    bpm: draft.bpm,
    timeSignature: draft.timeSignature,
    difficulty: draft.difficulty,
    description: draft.description,
    body: draft.body,
    createdAt: stamp,
    updatedAt: stamp,
    version: 1,
  };
  fs.writeFileSync(
    path.join(catalogDir, fileName),
    JSON.stringify(entry, null, 2) + '\n',
    'utf8',
  );
}

// ── Report ───────────────────────────────────────────────────────────────────

const withWarnings = imported.filter((i) => i.warnings.length > 0);
const warningCounts = new Map<string, number>();
for (const item of imported) {
  for (const w of item.warnings) {
    const key = w.replace(/"[^"]*"/g, '"…"');
    warningCounts.set(key, (warningCounts.get(key) ?? 0) + 1);
  }
}

console.log(write ? 'CATALOG IMPORT — WRITTEN' : 'CATALOG IMPORT — DRY RUN (nothing written)');
console.log(`  source .txt files          : ${sources.length}`);
console.log(`  to be imported             : ${imported.length}`);
console.log(`  skipped (already in catalog): ${skippedExisting.length}`);
for (const f of skippedExisting) console.log(`      · ${f}`);
console.log(`  skipped (identical copy)    : ${skippedDuplicate.length}`);
for (const d of skippedDuplicate) console.log(`      · ${d.file}  (same as ${d.first})`);
console.log(`  skipped (invalid draft)     : ${skippedInvalid.length}`);
for (const s of skippedInvalid) console.log(`      · ${s.file}: ${s.errors.join(' ')}`);
console.log(`  renamed for uniqueness      : ${renamed.length}`);
for (const r of renamed) console.log(`      · ${r.from} → ${r.to}`);
console.log(`  imported with warnings      : ${withWarnings.length}`);
for (const [msg, count] of [...warningCounts].sort((a, b) => b[1] - a[1])) {
  console.log(`      ${String(count).padStart(3)} × ${msg}`);
}
