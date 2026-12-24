// Finds the cars: every folder in the repo root that contains a car.json. That file and notes.md
// are public and say what is true of the model. What belongs to one car and its owner is in
// private/ in the same folder, which git ignores, and is put together with the public part here.
import { existsSync } from 'node:fs';
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CAR_ID = /^[a-z0-9]+(_[a-z0-9]+)*$/;

/** What a JSON file holds, or the fallback if there is no such file. */
export async function readJson(file, fallback) {
  try {
    return JSON.parse(await readFile(file, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return fallback;
    throw new Error(`${path.relative(ROOT, file)}: ${err.message}`);
  }
}

export async function listCarIds(root = ROOT) {
  const entries = await readdir(root, { withFileTypes: true });
  return entries
    .filter((e) => e.isDirectory() && CAR_ID.test(e.name) && existsSync(path.join(root, e.name, 'car.json')))
    .map((e) => e.name)
    .sort();
}

/** What is private wins: a row takes the place of the public one with the same label, new ones go last in their group. */
export function joinFacts(car, own) {
  const groups = new Map();
  for (const { title, rows } of [...(car.facts ?? []), ...(own.facts ?? [])]) {
    if (!groups.has(title)) groups.set(title, new Map());
    for (const row of rows) groups.get(title).set(row.label, row);
  }
  return {
    ...car,
    ...own,
    paint: own.paint ? { ...car.paint, ...own.paint } : car.paint,
    facts: [...groups].map(([title, rows]) => ({ title, rows: [...rows.values()] })),
    sources: { ...car.sources, ...own.sources },
  };
}

/** Texts with headings as one: under a heading that several have, theirs follow each other. */
export function joinNotes(...texts) {
  const section = (level) => ({ level, lines: [''], below: new Map() });
  const top = section(0);
  for (const text of texts) {
    let open = [top];
    top.lines.push('');
    for (const line of text.replace(/<!--[\s\S]*?(-->|$)/g, '').split(/\r?\n/)) {
      const level = /^(#+) /.exec(line)?.[1].length;
      if (!level) {
        open.at(-1).lines.push(line);
        continue;
      }
      open = open.filter((s) => s.level < level);
      const { below } = open.at(-1);
      if (!below.has(line)) below.set(line, section(level));
      open.push(below.get(line));
      open.at(-1).lines.push('');
    }
  }
  const write = ({ lines, below }) => [...lines, ...[...below].flatMap(([heading, s]) => [heading, ...write(s)])];
  return write(top).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export async function loadCar(id, root = ROOT) {
  if (!CAR_ID.test(id)) return null;
  const dir = path.join(root, id);
  const car = await readJson(path.join(dir, 'car.json'), null);
  if (!car) return null;
  const manuals = (await readJson(path.join(dir, 'manuals', 'manuals.json'), [])).map((m) => ({
    ...m,
    downloaded: existsSync(path.join(dir, 'manuals', m.file)),
  }));
  const notes = await Promise.all(['notes.md', 'private/notes.md'].map((f) => readFile(path.join(dir, f), 'utf8').catch(() => '')));
  return {
    id,
    ...joinFacts(car, await readJson(path.join(dir, 'private', 'car.json'), {})),
    notes: joinNotes(...notes),
    manuals,
    has3d: existsSync(path.join(dir, '3d', 'model.js')),
  };
}

export async function listCars(root = ROOT) {
  const cars = await Promise.all((await listCarIds(root)).map((id) => loadCar(id, root)));
  return cars.map(({ id, name, plate, label, modelYear, engine, paint, has3d }) => ({ id, name, plate, label, modelYear, engine, paint, has3d }));
}
