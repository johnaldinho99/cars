// What is private or copyrighted on this computer: what is in the cars' private/, the text of the manuals
// and the keys in .env. The rules look for it in what would be public. None of it is printed or saved.
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { NOT_PLATES } from './approved.js';
import { PLATE, VIN } from './rules.js';

const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8') : '');
const list = (dir) => (existsSync(dir) ? readdirSync(dir) : []);

function parse(root, file) {
  const text = read(path.join(root, file));
  try {
    return text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`${file} går inte att läsa. Rätta filen, annars kan uppgifterna i den inte kontrolleras.`);
  }
}

export function readKnown(root) {
  const known = { ids: [], readings: [], dates: [], values: [], notes: [], manuals: [], secrets: [], missing: [] };
  const cars = list(root).filter((name) => /^[a-z0-9]/.test(name) && (existsSync(path.join(root, name, 'car.json')) || existsSync(path.join(root, name, 'private'))));

  for (const car of cars) {
    const own = parse(root, `${car}/private/car.json`);
    const values = (own.facts ?? []).flatMap((group) => group.rows ?? []).map((row) => String(row.value ?? ''));
    const files = list(path.join(root, car, 'private')).length ? readdirSync(path.join(root, car, 'private'), { recursive: true }).filter((f) => /\.(json|md|txt)$/i.test(f)) : [];
    const texts = files.map((f) => read(path.join(root, car, 'private', f)));
    const plates = texts.flatMap((text) => text.match(PLATE) ?? []).filter((s) => !NOT_PLATES.test(s));
    if (own.plate && own.plate !== 'ABC123') plates.push(own.plate);
    if (!plates.length) known.missing.push(`${car}/private/ saknas eller har inget registreringsnummer, så regnumret kunde inte kontrolleras.`);

    known.ids.push(...plates, ...texts.flatMap((text) => text.match(VIN) ?? []));
    known.readings.push(...(own.odometer?.readings ?? []).map((r) => r.value).filter((n) => n >= 1000));
    known.dates.push(...(JSON.stringify([own.odometer, values]).match(/\d{4}-\d{2}-\d{2}/g) ?? []));
    known.values.push(...values.filter((s) => s.length >= 10));
    known.notes.push(own.paint?.note ?? '', ...texts.filter((_, i) => !files[i].endsWith('.json')).map((text) => text.replace(/<!--[\s\S]*?-->/g, '')));
  }

  for (const car of list(path.join(root, '.cache'))) {
    for (const book of list(path.join(root, '.cache', car))) known.manuals.push(...(parse(root, `.cache/${car}/${book}`).articles ?? []).map((a) => `${a.title}\n${a.text}`));
  }
  if (!known.manuals.length) known.missing.push('Sökindexet i .cache/ saknas, så text ur handböckerna kunde inte kontrolleras. Kör npm run manuals.');

  for (const file of list(root).filter((f) => /^\.env/.test(f) && f !== '.env.example')) {
    for (const [, value] of read(path.join(root, file)).matchAll(/^[^#\n=]*(?:KEY|TOKEN|SECRET|PASS|PWD)[^=\n]*=\s*["']?([^\s"']{8,})/gim)) known.secrets.push(value);
  }
  return known;
}
