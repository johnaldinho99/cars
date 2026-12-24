// Makes the folder for a new car from _template/.
// Usage: npm run new-car -- volvo_v70_2012 ABC123 "Pappas bil"
import { existsSync } from 'node:fs';
import { cp, readFile, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from '../server/cars.js';

const ID = /^[a-z0-9]+(_[a-z0-9]+)+_(19|20)\d{2}$/;
const PLATE = /^[A-ZÅÄÖ]{3}\d{2}[A-Z\d]$/;

/** volvo_v70_2012 becomes "Volvo V70". */
export const nameOf = (id) => id.split('_').slice(0, -1).map((w) => (/\d/.test(w) || w.length <= 3 ? w.toUpperCase() : w[0].toUpperCase() + w.slice(1))).join(' ');

/** Puts words in the files of a folder, where the template says {{word}}. */
async function fillIn(dir, words) {
  for (const file of (await readdir(dir)).filter((f) => /\.(json|md)$/.test(f))) {
    // In a JSON file the value ends up inside a string, so quotes in it must be escaped.
    const safe = file.endsWith('.json') ? (s) => JSON.stringify(s).slice(1, -1) : (s) => s;
    const text = await readFile(path.join(dir, file), 'utf8');
    await writeFile(path.join(dir, file), text.replace(/"\{\{year\}\}"/g, words.year).replace(/\{\{(\w+)\}\}/g, (all, word) => (word in words ? safe(words[word]) : all)));
  }
}

/** @returns {Promise<string>} the new folder */
export async function createCar({ id, plate, label, root = ROOT, today = new Date().toLocaleDateString('sv-SE') }) {
  const number = (plate ?? '').replace(/\s/g, '').toUpperCase();
  if (!ID.test(id ?? '')) throw new Error('Mappen ska heta märke_modell_årtal med små bokstäver, till exempel volvo_v70_2012');
  if (!PLATE.test(number)) throw new Error('Registreringsnumret ska se ut som ABC123 eller ABC12D');
  const dir = path.join(root, id);
  if (existsSync(dir)) throw new Error(`${id} finns redan`);

  // Git ignores every folder called private/, so the template for it has another name.
  const [template, own] = [path.join(ROOT, '_template'), path.join(ROOT, '_template', '_private')];
  await cp(template, dir, { recursive: true, filter: (file) => file !== own });
  await cp(own, path.join(dir, 'private'), { recursive: true });
  await fillIn(dir, { name: nameOf(id), year: id.slice(-4), today });
  // The number and whose car it is never reach the files that are public.
  await fillIn(path.join(dir, 'private'), { plate: number, plate_lower: number.toLowerCase(), label: label?.trim() || nameOf(id), today });
  return dir;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const [id, plate, ...label] = process.argv.slice(2);
  try {
    await createCar({ id, plate, label: label.join(' ') });
    console.log(`Skapade ${id}/

1. Skriv miltal, besiktningar och annat om just den här bilen i ${id}/private/.
   Där ligger också registreringsnumret, och mappen hamnar aldrig i git.
2. Fyll i fakta om modellen i ${id}/car.json och ${id}/notes.md. De blir publika.
3. Spara bilens handböcker som PDF i ${id}/manuals och kör npm run manuals
4. Ladda om sidan. Bilen har en egen flik.

Kör npm test när du är klar. Testerna hittar skrivfel i filerna.`);
  } catch (err) {
    console.error(`${err.message}\nAnvändning: npm run new-car -- volvo_v70_2012 ABC123 "Pappas bil"`);
    process.exitCode = 1;
  }
}
