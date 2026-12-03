// Hands Heavy Ink in: copies game/ and screenshots/ to the output folder and writes dossier.json, the
// summary the judge reads, with make.fun's own library (vendor/makefun-game.ts, unchanged).
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { chmodSync, cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repo = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps: 160 KiB of source text, 4 screenshots of at most 256 KiB, and game/'s file limits.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
for (const folder of ['game', 'screenshots']) {
  cpSync(join(repo, folder), join(out, folder), { recursive: true });
}

try {
  const dossier = join(out, 'dossier.json');
  writeFileSync(dossier, buildDossier(out, caps));
  chmodSync(dossier, 0o644); // the grader reads /output as another user
  console.log('Heavy Ink handed in: game/, screenshots/ and dossier.json are in', out);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
