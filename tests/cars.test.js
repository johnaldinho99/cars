// Checks what is written by hand in the car folders, so that a typing error shows up here
// and not on the page.
import assert from 'node:assert/strict';
import { mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import { createCar, nameOf } from '../scripts/new-car.js';
import { ROOT, listCarIds, loadCar } from '../server/cars.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (s) => DATE.test(s) && !Number.isNaN(Date.parse(s));

test('car folders are named make_model_year', async () => {
  for (const id of await listCarIds()) assert.match(id, /^[a-z0-9]+(_[a-z0-9]+)+_(19|20)\d{2}$/, id);
});

// A new car made from the template has to pass the same checks as the real ones.
const temp = await mkdtemp(path.join(os.tmpdir(), 'cars-'));
after(() => rm(temp, { recursive: true, force: true }));
await createCar({ id: 'volvo_v70_2012', plate: 'abc 12d', label: 'Pappas "gamla" bil', root: temp });

test('a new car gets its name, number and year', async () => {
  const car = await loadCar('volvo_v70_2012', temp);
  assert.deepEqual([car.name, car.plate, car.label, car.modelYear], ['Volvo V70', 'ABC12D', 'Pappas "gamla" bil', 2012]);
  assert.match(await readFile(path.join(temp, 'volvo_v70_2012', 'README.md'), 'utf8'), /^# Volvo V70 2012, ABC12D\n/);
  assert.equal(nameOf('volkswagen_golf_2018'), 'Volkswagen Golf');
  await assert.rejects(createCar({ id: 'volvo_v70_2012', plate: 'ABC123', root: temp }), /finns redan/);
  await assert.rejects(createCar({ id: '../fel_2012', plate: 'ABC123', root: temp }), /märke_modell_årtal/);
  await assert.rejects(createCar({ id: 'volvo_v50_2008', plate: 'ABC', root: temp }), /ABC123/);
});

for (const [id, root] of [...(await listCarIds()).map((c) => [c, ROOT]), ['volvo_v70_2012', temp]]) {
  test(`${id}: car.json is complete`, async () => {
    const car = await loadCar(id, root);
    for (const field of ['name', 'plate', 'label', 'modelYear']) assert.ok(car[field], field);
    assert.match(car.plate, /^[A-ZÅÄÖ]{3}\d{2}[A-Z\d]$/);
    assert.match(car.paint.hex, /^#[0-9a-f]{6}$/);

    const books = new Map(car.manuals.map((m) => [m.id, m]));
    for (const { title, rows } of car.facts) {
      for (const row of rows) {
        const where = `${title}: ${row.label}`;
        assert.ok(row.label && row.value, where);
        assert.ok(row.page || row.source, `${where} has no source`);
        if (row.page) {
          const book = books.get(row.book ?? car.manuals[0]?.id);
          assert.ok(book && row.page >= 1 && row.page <= book.pages, `${where}: page ${row.page}`);
        }
        if (row.source) assert.ok(car.sources[row.source], `${where}: ${row.source}`);
      }
    }
    for (const s of Object.values(car.sources)) assert.ok(s.title && /^https:\/\//.test(s.url) && isDate(s.fetched), s.title);

    const { readings, source } = car.odometer;
    if (source) assert.ok(car.sources[source], source);
    readings.forEach((r, i) => {
      assert.ok(isDate(r.date), r.date);
      if (!i) return;
      assert.ok(r.date > readings[i - 1].date, `${r.date}: wrong order`);
      assert.ok(r.value >= readings[i - 1].value, `${r.date}: the odometer runs backwards`);
    });
  });

  test(`${id}: notes.md has valid page references`, async () => {
    const { notes, manuals: [manual] } = await loadCar(id, root);
    for (const [, page] of notes.matchAll(/\bs\. (\d+)/g)) assert.ok(manual && page >= 1 && page <= manual.pages, `s. ${page}`);
  });
}

test('nothing private or copyrighted is about to be committed', async () => {
  const ignored = (await readFile(path.join(ROOT, '.gitignore'), 'utf8')).split(/\r?\n/);
  for (const rule of ['.env', 'private/', '*/manuals/*.pdf', '.cache/']) assert.ok(ignored.includes(rule), rule);
  // A VIN has 17 characters and Volvo's begin with YV1 or YV4.
  for (const id of await listCarIds()) {
    for (const file of (await readdir(path.join(ROOT, id))).filter((f) => /\.(json|md)$/.test(f))) {
      assert.doesNotMatch(await readFile(path.join(ROOT, id, file), 'utf8'), /\bYV[0-9A-HJ-NPR-Z]{15}\b/, `${id}/${file} holds a VIN`);
    }
  }
});
