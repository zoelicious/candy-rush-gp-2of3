// main.ts — hands Candy Rush GP in: copies game/ and screenshots/ from this
// repository into the output directory and writes dossier.json with the
// kit's buildDossier. Node 22 stdlib only, deterministic, no network.
// Paths resolve from import.meta.url; the output directory comes from
// MAKEFUN_OUTPUT_DIR outside the grader (where it stands in for /output).
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const dossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 48 * 1024 * 1024,
  game_path_max_bytes: 1000,
};

function copySugarTree(name: string): void {
  const from = join(repoRoot, name);
  const to = join(outDir, name);
  mkdirSync(to, { recursive: true });
  cpSync(from, to, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copySugarTree('game');
copySugarTree('screenshots');
const dossier = buildDossier(outDir, dossierCaps);
writeFileSync(join(outDir, 'dossier.json'), dossier);

// A tiny receipt on stdout so a run's result is visible without reading files.
console.log(`candy-rush-gp: wrote ${join(outDir, 'dossier.json')} (${dossier.length} bytes)`);
