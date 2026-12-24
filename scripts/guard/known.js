// What is private or copyrighted on this computer: what is in the cars' private/, the text of the manuals
// and the keys in .env. The rules look for it in what would be public. None of it is printed or saved.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { NOT_PLATES } from './approved.js';
import { PLATE, VIN } from './rules.js';

/** The files in a folder and the folders in it, with a name like the pattern. */
const list = (dir, pattern) => (existsSync(dir) ? readdirSync(dir, { recursive: true, withFileTypes: true }) : [])
  .filter((f) => f.isFile() && pattern.test(f.name)).map((f) => path.join(f.parentPath, f.name));
const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');

function parse(root, file) {
  try {
    return JSON.parse(read(file) || '{}');
  } catch {
    throw new Error(`${path.relative(root, file).replaceAll(path.sep, '/')} går inte att läsa. Rätta filen, annars kan uppgifterna i den inte kontrolleras.`);
  }
}

export function readKnown(root) {
  const known = { ids: [], readings: [], dates: [], values: [], notes: [], manuals: [], secrets: [], missing: [] };
  const cars = readdirSync(root).filter((name) => /^[a-z0-9]/.test(name) && ['car.json', 'private'].some((file) => existsSync(path.join(root, name, file))));

  for (const car of cars) {
    const dir = path.join(root, car, 'private');
    const own = parse(root, path.join(dir, 'car.json'));
    const values = (own.facts ?? []).flatMap((group) => group.rows ?? []).map((row) => String(row.value ?? ''));
    const texts = list(dir, /\.(json|md|txt)$/i).map(read);
    const plates = texts.flatMap((text) => text.match(PLATE) ?? []).filter((s) => !NOT_PLATES.test(s));
    if (own.plate && own.plate !== 'ABC123') plates.push(own.plate);
    if (!plates.length) known.missing.push(`${car}/private/ saknas eller har inget registreringsnummer, så regnumret kunde inte kontrolleras.`);

    known.ids.push(...plates, ...texts.flatMap((text) => text.match(VIN) ?? []));
    known.readings.push(...(own.odometer?.readings ?? []).map((r) => r.value).filter((n) => n >= 1000));
    known.dates.push(...(JSON.stringify([own.odometer, values]).match(/\d{4}-\d{2}-\d{2}/g) ?? []));
    known.values.push(...values.filter((s) => s.length >= 10));
    known.notes.push(own.paint?.note ?? '', ...list(dir, /\.(md|txt)$/i).map((file) => read(file).replace(/<!--[\s\S]*?-->/g, '')));
  }

  for (const file of list(path.join(root, '.cache'), /\.json$/i)) known.manuals.push(...(parse(root, file).articles ?? []).map((a) => `${a.title}\n${a.text}`));
  if (!known.manuals.length) known.missing.push('Sökindexet i .cache/ saknas, så text ur handböckerna kunde inte kontrolleras. Kör npm run manuals.');

  for (const file of readdirSync(root).filter((name) => /^\.env/.test(name) && name !== '.env.example')) {
    for (const [, value] of read(path.join(root, file)).matchAll(/^[^#\n=]*(?:KEY|TOKEN|SECRET|PASS|PWD)[^=\n]*=\s*["']?([^\s"']{8,})/gim)) known.secrets.push(value);
  }
  return known;
}
