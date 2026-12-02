// Sunpatch Garden — entrypoint: stage the built game and its screenshots,
// then ask the kit's dossier builder to seal them into dossier.json.
import { cp, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const folderHere = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

async function stageAndSeal(): Promise<void> {
  await mkdir(outDir, { recursive: true });
  await cp(join(folderHere, 'game'), join(outDir, 'game'), { recursive: true });
  await mkdir(join(outDir, 'screenshots'), { recursive: true });
  await cp(join(folderHere, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
  const sealed = buildDossier(outDir, caps);
  await writeFile(join(outDir, 'dossier.json'), sealed);
  console.log('Sunpatch Garden handed in.');
}

stageAndSeal().catch((problem: unknown) => {
  const reason = problem instanceof Error ? problem.message : String(problem);
  console.error('dossier refused: ' + reason);
  process.exit(1);
});
