#!/usr/bin/env node
/**
 * Runs scripts/import_catalogo.ts.
 *
 *   npm run import:catalogo              # dry run
 *   npm run import:catalogo -- --write   # write the JSON files
 *
 * Bundles the TypeScript with the esbuild that ships with Vite (no extra
 * dependency) and runs it from the repository root.
 */

import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

function findEsbuild() {
  const candidates = [
    path.join(root, 'node_modules', '.bin', 'esbuild'),
    path.join(root, 'web', 'node_modules', '.bin', 'esbuild'),
  ];
  return candidates.find((candidate) => fs.existsSync(candidate));
}

const esbuild = findEsbuild();
if (!esbuild) {
  console.error(
    'esbuild was not found. Install the project dependencies first:\n' +
      '  npm install && (cd web && npm install)',
  );
  process.exit(1);
}

const bundle = path.join(root, 'node_modules', '.cache', 'import-catalogo.mjs');
fs.mkdirSync(path.dirname(bundle), { recursive: true });

execFileSync(
  esbuild,
  [
    path.join(here, 'import_catalogo.ts'),
    '--bundle',
    '--platform=node',
    '--format=esm',
    `--outfile=${bundle}`,
    '--log-level=warning',
  ],
  { stdio: 'inherit' },
);

execFileSync(process.execPath, [bundle, ...process.argv.slice(2)], {
  stdio: 'inherit',
  cwd: root,
});
