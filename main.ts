// Sunhaul Lagoon — hand-in program.
// Copies game/ and screenshots/ from this repository into the output
// directory and writes dossier.json there with the kit's buildDossier.
// The grader runs this from an unrelated working directory with a
// read-only repository, so every path is derived from this file's own
// location and nothing is written back into the repo.

import { cpSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function copyTree(from: string, to: string): number {
  mkdirSync(to, { recursive: true });
  let files = 0;
  for (const name of readdirSync(from).sort()) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) {
      files += copyTree(src, dst);
    } else {
      cpSync(src, dst);
      files++;
    }
  }
  return files;
}

mkdirSync(outDir, { recursive: true });
const gameFiles = copyTree(join(root, 'game'), join(outDir, 'game'));
const shotFiles = copyTree(join(root, 'screenshots'), join(outDir, 'screenshots'));
if (shotFiles < 3 || shotFiles > 4) {
  throw new Error(`sunhaul-lagoon: expected 3 or 4 screenshots, found ${shotFiles}`);
}

const dossier = buildDossier(root, {
  text_max_bytes: 1572864,
  screenshots: { max: 4, max_bytes: 262144 },
});
writeFileSync(join(outDir, 'dossier.json'), dossier);

const shotNames = readdirSync(join(root, 'screenshots')).sort().join(', ');
console.log(`sunhaul-lagoon: handed in ${gameFiles} game files, ${shotFiles} screenshots (${shotNames}), dossier ${dossier.length} bytes`);
