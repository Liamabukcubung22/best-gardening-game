// Sunvale Garden — the entry program (Node 22, standard library only).
// It hands the game in: copies this repository's game/ and screenshots/
// beside it to /output (or MAKEFUN_OUTPUT_DIR outside the grader) and
// writes /output/dossier.json with the vendored make.fun library, which
// the gate rebuilds and compares byte for byte.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's own caps: game/ holds at most 993 files and 48 MiB, a path
// under it at most 1000 bytes, index.html at most 1 MiB, screenshots at
// most 4 files of 256 KiB each, and the dossier text at most 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function listFiles(dir: string, base = ''): string[] {
  const found: string[] = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const rel = base ? `${base}/${entry.name}` : entry.name;
    if (entry.isDirectory()) found.push(...listFiles(join(dir, entry.name), rel));
    else if (entry.isFile()) found.push(rel);
  }
  return found.sort();
}

function checkCaps(): string[] {
  const problems: string[] = [];
  const gameDir = join(here, 'game');
  const files = listFiles(gameDir);
  let bytes = 0;
  for (const f of files) {
    const size = statSync(join(gameDir, f)).size;
    bytes += size;
    if (new TextEncoder().encode(f).length > caps.game_path_max_bytes) {
      problems.push(`game path over ${caps.game_path_max_bytes} bytes: ${f}`);
    }
  }
  if (files.length > caps.game_max_files) problems.push(`game/ has ${files.length} files, cap ${caps.game_max_files}`);
  if (bytes > caps.game_max_bytes) problems.push(`game/ is ${bytes} bytes, cap ${caps.game_max_bytes}`);
  const indexSize = statSync(join(gameDir, 'index.html')).size;
  if (indexSize > 1024 * 1024) problems.push(`game/index.html is ${indexSize} bytes, cap 1 MiB`);
  const shotsDir = join(here, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((f) => !f.startsWith('.'));
    if (shots.length > caps.screenshots.max) problems.push(`${shots.length} screenshots, cap ${caps.screenshots.max}`);
    for (const s of shots) {
      const size = statSync(join(shotsDir, s)).size;
      if (size > caps.screenshots.max_bytes) problems.push(`screenshot ${s} is ${size} bytes, cap 256 KiB`);
    }
  }
  return problems;
}

const problems = checkCaps();
if (problems.length > 0) {
  for (const p of problems) console.error(`dossier cap: ${p}`);
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) {
    cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
  }
  try {
    writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
    console.log(`dossier written: ${join(out, 'dossier.json')}`);
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`dossier refused: ${err.message}`);
    process.exitCode = 1;
  }
  void readFileSync;
}
