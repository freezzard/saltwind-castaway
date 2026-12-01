// Saltwind Castaway: the hand-in program for the make.fun bounty "Make the
// best survival game". It copies game/ and screenshots/ from beside this file
// into /output (or $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the vendored make.fun library, the summary the
// judge reads. Node 22, standard library only, no network, no build step,
// and fully deterministic: the same tree always yields the same dossier.
//
// Local check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';
import { DOSSIER_MAX_BYTES, DOSSIER_MAX_IMAGES, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const saltRoot = fileURLToPath(new URL('.', import.meta.url));
const saltOut = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(saltOut, { recursive: true });
cpSync(join(saltRoot, 'game'), join(saltOut, 'game'), { recursive: true });
mkdirSync(join(saltOut, 'screenshots'), { recursive: true });
if (existsSync(join(saltRoot, 'screenshots'))) cpSync(join(saltRoot, 'screenshots'), join(saltOut, 'screenshots'), { recursive: true });

// The scorer's own caps, as the kit's starter documents them: at most 4
// screenshots of 256 KiB each, game/ under 993 files and 48 MiB in all,
// index.html under its own cap, every game/ path under 1000 bytes.
const saltCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

const saltShotCap = (): number => Math.min(saltCaps.screenshots?.max ?? DOSSIER_MAX_IMAGES, DOSSIER_MAX_IMAGES);
const saltShotBytes = (): number => Math.min(saltCaps.screenshots?.max_bytes ?? DOSSIER_MAX_BYTES, DOSSIER_MAX_BYTES);

try { writeFileSync(join(saltOut, 'dossier.json'), buildDossier(saltOut, saltCaps)); } catch (caughtErr) {
  const refusal = caughtErr instanceof DossierError ? caughtErr.message : String(caughtErr);
  console.error('main.ts: no dossier.json written: buildDossier refuses this entry (' + refusal + ')');
  console.error('main.ts: caps in force: at most ' + saltShotCap() + ' screenshots of ' + saltShotBytes() + ' bytes each; game/ at most ' + saltCaps.game_max_files + ' files');
  process.exitCode = 1;
}
if (process.exitCode !== 1) console.log('main.ts: dossier written to ' + join(saltOut, 'dossier.json'));
