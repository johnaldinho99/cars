// Builds the 3D models and writes down which parts they have, in <car>/3d/parts.json. The chat
// reads the list from there. Run it when parts have been added, removed or described differently.
// Usage: npm run parts [-- <car id> ...]
import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, listCarIds, loadCar } from '../server/cars.js';
import { listParts, partsFile } from '../server/parts.js';
import * as kit from '../site/js/viewer/kit/index.js';

const wanted = process.argv.slice(2);
for (const id of wanted.length ? wanted : await listCarIds()) {
  const car = await loadCar(id);
  if (!car?.has3d) {
    console.log(`${id}: ${car ? 'har ingen 3D-modell' : 'finns inte'}`);
    continue;
  }
  const dir = path.join(ROOT, id);
  const { build } = await import(pathToFileURL(path.join(dir, '3d', 'model.js')));
  const parts = listParts(await build({ kit }));
  // One part per line, so that git shows which ones have changed.
  await writeFile(partsFile(dir), `[\n${parts.map((p) => JSON.stringify(p)).join(',\n')}\n]\n`);
  console.log(`${id}: ${parts.length} delar`);
}
