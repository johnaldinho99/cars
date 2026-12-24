// Builds every car that has a 3D model and checks what the site relies on.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { pathToFileURL } from 'node:url';
import * as kit from '../site/js/viewer/kit/index.js';
import { EXTRAS, SYSTEMS } from '../site/js/viewer/systems.js';
import { ROOT, listCarIds, loadCar } from '../server/cars.js';
import { listParts, readParts } from '../server/parts.js';

for (const id of await listCarIds()) {
  const file = path.join(ROOT, id, '3d', 'model.js');
  if (!existsSync(file)) continue;

  test(`${id}: 3D model`, async (t) => {
    const { build } = await import(pathToFileURL(file));
    const car = await loadCar(id);
    const model = await build({ kit, plate: car.plate });

    await t.test('has valid geometry and materials', () => {
      for (const part of model.parts) {
        for (const mesh of part.object.children) {
          assert.ok(kit.MATERIAL_NAMES.includes(mesh.userData.material), `${part.id}: material ${mesh.userData.material}`);
          assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite), `${part.id}: broken coordinates`);
        }
      }
    });

    await t.test('every part belongs to a known system', () => {
      for (const part of model.parts) {
        assert.ok(part.systems.length, part.id);
        for (const system of part.systems) assert.ok(system in SYSTEMS, `${part.id}: ${system}`);
        // Otherwise it would stay behind when the extra is taken off the car.
        if (part.systems.some((s) => s in EXTRAS)) assert.equal(part.systems.length, 1, part.id);
      }
    });

    await t.test('the chat has the same list of parts, with names that it can link to', async () => {
      for (const part of model.parts) assert.match(part.id, /^\w+$/);
      assert.deepEqual(await readParts(path.join(ROOT, id)), listParts(model), 'the list is old, run npm run parts');
    });

    await t.test('page references exist in the manual', () => {
      const books = new Map(car.manuals.map((m) => [m.id, m]));
      for (const part of model.parts.filter((p) => p.page)) {
        const book = books.get(part.book ?? 'agarmanual');
        assert.ok(book, `${part.id}: unknown book`);
        assert.ok(part.page >= 1 && part.page <= book.pages, `${part.id}: page ${part.page}`);
      }
    });

    await t.test('comes back together', () => {
      model.explode(1);
      assert.ok(model.parts.some((p) => p.object.position.length() > 500));
      model.explode(0);
      assert.ok(model.parts.every((p) => p.object.position.length() === 0));
    });
  });
}
