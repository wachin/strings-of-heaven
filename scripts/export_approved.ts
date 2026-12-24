/**
 * Copies the approved submissions from Supabase into shared/data/catalog/*.json.
 *
 * The website already shows approved submissions straight from Supabase, so
 * this is the "permanent copy in git" half of the hybrid workflow: run it when
 * you want the published catalogue files to include them too. Committing the
 * result turns them into bundled songs that work offline.
 *
 * Usage (from the repository root):
 *   npm run export:approved              # dry run: report only
 *   npm run export:approved -- --write   # write the JSON files
 *
 * Approved submissions are public (RLS allows anyone to read them), so this
 * uses only the publishable key — no account or secret needed.
 */

import fs from 'node:fs';
import path from 'node:path';
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from '../shared/supabase';
import {
  draftFromSong,
  mergePublishedSongs,
  rowToSubmission,
  type Submission,
  type SubmissionRow,
} from '../shared/song/moderation';
import type { SongEntry } from '../shared/types/song';

const root = process.cwd();
const catalogDir = path.join(root, 'shared', 'data', 'catalog');
const write = process.argv.includes('--write');

function loadBundled(): SongEntry[] {
  if (!fs.existsSync(catalogDir)) return [];
  return fs
    .readdirSync(catalogDir)
    .filter((f) => f.endsWith('.json'))
    .sort()
    .map((f) => JSON.parse(fs.readFileSync(path.join(catalogDir, f), 'utf8')) as SongEntry);
}

async function fetchApproved(): Promise<Submission[]> {
  const response = await fetch(
    `${SUPABASE_URL}/rest/v1/submissions?select=*&status=eq.approved&order=created_at.asc`,
    { headers: { apikey: SUPABASE_PUBLISHABLE_KEY } },
  );
  if (!response.ok) {
    throw new Error(`Supabase answered ${response.status}: ${await response.text()}`);
  }
  const rows = (await response.json()) as SubmissionRow[];
  return rows.map(rowToSubmission);
}

async function main() {
  const bundled = loadBundled();
  const approved = await fetchApproved();

  const bundledById = new Map(bundled.map((song) => [song.id, song]));
  const bundledDrafts = new Set(bundled.map((song) => JSON.stringify(draftFromSong(song))));

  // An approved "new" song that was already exported lives in the bundled
  // catalogue with the same content: don't add it a second time.
  const fresh = approved.filter(
    (sub) => !(sub.kind === 'new' && bundledDrafts.has(JSON.stringify(sub.payload))),
  );

  const merged = mergePublishedSongs(bundled, fresh);

  let adds = 0;
  let updates = 0;
  let unchanged = 0;

  for (const song of merged) {
    const existing = bundledById.get(song.id);
    const sameDraft =
      existing !== undefined &&
      JSON.stringify(draftFromSong(existing)) === JSON.stringify(draftFromSong(song));

    if (sameDraft) {
      unchanged += 1;
      continue;
    }

    const entry: SongEntry = existing
      ? { ...song, createdAt: existing.createdAt, version: existing.version + 1 }
      : { ...song, version: 1 };

    if (existing) updates += 1;
    else adds += 1;

    console.log(`  ${existing ? 'update' : 'add   '}  ${entry.id}.json  — ${entry.title}`);
    if (write) {
      fs.writeFileSync(
        path.join(catalogDir, `${entry.id}.json`),
        JSON.stringify(entry, null, 2) + '\n',
        'utf8',
      );
    }
  }

  console.log('');
  console.log(write ? 'EXPORT — WRITTEN' : 'EXPORT — DRY RUN (nothing written)');
  console.log(`  approved submissions : ${approved.length}`);
  console.log(`  new files            : ${adds}`);
  console.log(`  updated files        : ${updates}`);
  console.log(`  already up to date   : ${unchanged}`);
  if (!write && (adds > 0 || updates > 0)) {
    console.log('\nRun again with --write to save them.');
  }
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
