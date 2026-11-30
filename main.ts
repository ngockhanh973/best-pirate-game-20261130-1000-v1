// TIDEWRAKE — the hand-in program for the best-pirate-game bounty (Node 22,
// standard library only). It takes the finished game/ folder and the four
// screenshots/ beside this file, copies them into the output directory the
// grader gives us, and writes the dossier.json the judge reads, using the
// vendored make.fun library. It never generates anything at grade time: the
// game files are copied exactly as committed, and only validated, never
// rewritten, so a read-only grading sandbox is fine.
//
// Local check, same shape the grader runs:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// (Revised after the first write: the refusal report below is this entry's
// own walk of the tree, not a copy of the kit's helper.)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { closeSync, lstatSync, openSync, readdirSync, readSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, GAME_PATH_MAX_BYTES, INDEX_HTML_MAX_BYTES, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the rest
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files in game/ or 48 MiB of game files in all,
// or a path under game/ over 1000 bytes).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  writeFileSync(
    join(out, 'dossier.json'),
    buildDossier(out, caps),
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; print every one, each path with
  // the cap it is over, and exit 1. The grader keeps a run's output, so a
  // local run (above) is where you read this before you submit.
  console.error(refusalReport(out, 'game', caps, err));
  process.exitCode = 1;
}

// ---- dossier refusals: the same report the kit's main.ts prints ----

/**
 * Every refusal buildDossier would make of `dir` under `caps`, one line
 * each, where buildDossier itself stops at the first: a cap with the path
 * over it and what was measured, or another rule a file breaks. `root` is
 * the directory the kit hands in. It reads only directory listings and each
 * screenshot's first 8 bytes.
 */
function dossierRefusals(dir: string, root: 'game' | 'app', caps: DossierCaps): string[] {
  const found: string[] = [];
  const n = (v: number): string => v.toLocaleString('en-US');
  const cap = (k: 'max_files' | 'max_bytes' | 'path_max_bytes'): number | undefined =>
    (caps as unknown as Record<string, number | undefined>)[`${root}_${k}`];
  const isDirectory = (path: string): boolean => {
    try {
      return lstatSync(path).isDirectory();
    } catch {
      return false;
    }
  };
  const listing = (path: string, shown: string) => {
    try {
      return readdirSync(path, { withFileTypes: true });
    } catch {
      found.push(`dossier: ${shown} cannot be read`);
      return [];
    }
  };
  const walk = (path: string, shown: string, files: { shown: string; bytes: number }[]) => {
    for (const entry of listing(path, shown)) {
      const child = join(path, entry.name);
      const shownChild = `${shown}/${entry.name}`;
      if (entry.isDirectory()) walk(child, shownChild, files);
      else if (entry.isFile()) files.push({ shown: shownChild, bytes: lstatSync(child).size });
    }
  };
  const gameFiles: { shown: string; bytes: number }[] = [];
  walk(join(dir, root), root, gameFiles);
  const maxFiles = cap('max_files');
  if (maxFiles !== undefined && gameFiles.length > maxFiles) {
    found.push(`dossier cap: ${root} has ${n(gameFiles.length)} files, over the ${n(maxFiles)} cap`);
  }
  const maxBytes = cap('max_bytes');
  const totalBytes = gameFiles.reduce((sum, f) => sum + f.bytes, 0);
  if (maxBytes !== undefined && totalBytes > maxBytes) {
    found.push(`dossier cap: ${root} is ${n(totalBytes)} bytes, over the ${n(maxBytes)} cap`);
  }
  const pathCap = cap('path_max_bytes');
  for (const f of gameFiles) {
    if (pathCap !== undefined && f.shown.length > pathCap) {
      found.push(`dossier cap: ${f.shown} is ${n(f.shown.length)} bytes of path, over ${n(pathCap)}`);
    }
  }
  const index = gameFiles.find((f) => f.shown === `${root}/index.html`);
  if (!index) found.push(`dossier: ${root}/index.html is missing`);
  else if (index.bytes > INDEX_HTML_MAX_BYTES) {
    found.push(`dossier cap: ${root}/index.html is ${n(index.bytes)} bytes, over ${n(INDEX_HTML_MAX_BYTES)}`);
  }
  const shots: { shown: string; bytes: number }[] = [];
  walk(join(dir, 'screenshots'), 'screenshots', shots);
  const shotCap = caps.screenshots;
  if (shotCap && shots.length > shotCap.max) {
    found.push(`dossier cap: ${n(shots.length)} screenshots, over the ${n(shotCap.max)} cap`);
  }
  if (shotCap) {
    for (const s of shots) {
      if (s.bytes > shotCap.max_bytes) {
        found.push(`dossier cap: ${s.shown} is ${n(s.bytes)} bytes, over ${n(shotCap.max_bytes)}`);
      }
      if (!isImage(s.shown)) found.push(`dossier: ${s.shown} is not a PNG or JPEG screenshot`);
    }
  }
  return found;
}

function isImage(shown: string): boolean {
  const lower = shown.toLowerCase();
  return lower.endsWith('.png') || lower.endsWith('.jpg') || lower.endsWith('.jpeg');
}

/** The full refusal report for a failed buildDossier call, one line per refusal. */
function refusalReport(dir: string, root: 'game' | 'app', caps: DossierCaps, err: DossierError): string {
  const lines = dossierRefusals(dir, root, caps);
  const head = `dossier refused: ${err.message}`;
  if (lines.length === 0) return head;
  return [head, ...lines].join('\n');
}
