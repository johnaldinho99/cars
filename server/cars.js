// Finds the cars: every folder in the repo root that contains a car.json.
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

export async function loadCar(id, root = ROOT) {
  if (!CAR_ID.test(id)) return null;
  const dir = path.join(root, id);
  const car = await readJson(path.join(dir, 'car.json'), null);
  if (!car) return null;
  const manuals = (await readJson(path.join(dir, 'manuals', 'manuals.json'), [])).map((m) => ({
    ...m,
    downloaded: existsSync(path.join(dir, 'manuals', m.file)),
  }));
  const notes = await readFile(path.join(dir, 'notes.md'), 'utf8').catch(() => '');
  return { id, ...car, notes, manuals, has3d: existsSync(path.join(dir, '3d', 'model.js')) };
}

export async function listCars(root = ROOT) {
  const cars = await Promise.all((await listCarIds(root)).map((id) => loadCar(id, root)));
  return cars.map(({ id, name, plate, label, modelYear, engine, paint, has3d }) => ({ id, name, plate, label, modelYear, engine, paint, has3d }));
}
