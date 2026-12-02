// SUNBEDS submission packager (Node 22, standard library only).
// Copies game/ and screenshots/ into /output (or MAKEFUN_OUTPUT_DIR) and builds /output/dossier.json.

import { cpSync, existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const PROJECT_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const GARDEN_CAPS: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function packageSunbeds(): void {
  const indexPath = join(PROJECT_ROOT, 'game', 'index.html');
  const shotsPath = join(PROJECT_ROOT, 'screenshots');
  if (!existsSync(indexPath) || !existsSync(shotsPath)) {
    throw new Error('SUNBEDS requires game/index.html and screenshots/');
  }

  mkdirSync(OUT_DIR, { recursive: true });
  cpSync(join(PROJECT_ROOT, 'game'), join(OUT_DIR, 'game'), { recursive: true });
  mkdirSync(join(OUT_DIR, 'screenshots'), { recursive: true });
  cpSync(shotsPath, join(OUT_DIR, 'screenshots'), { recursive: true });

  const dossierFile = join(OUT_DIR, 'dossier.json');
  writeFileSync(dossierFile, buildDossier(OUT_DIR, GARDEN_CAPS));
  if (statSync(dossierFile).size <= 0) {
    throw new Error('SUNBEDS dossier.json was empty');
  }
}

try {
  packageSunbeds();
} catch (err) {
  console.error(err instanceof DossierError ? `SUNBEDS dossier refused: ${err.message}` : err);
  process.exitCode = 1;
}
