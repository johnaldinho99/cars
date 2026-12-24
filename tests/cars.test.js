// Checks what is written by hand in the car folders, so that a typing error shows up here
// and not on the page.
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, readdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import { createCar, nameOf } from '../scripts/new-car.js';
import { ROOT, joinFacts, joinNotes, listCarIds, loadCar } from '../server/cars.js';

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const isDate = (s) => DATE.test(s) && !Number.isNaN(Date.parse(s));

// A new car made from the template has to pass the same checks as the real ones.
const temp = await mkdtemp(path.join(os.tmpdir(), 'cars-'));
await createCar({ id: 'volvo_v70_2012', plate: 'abc 12d', label: 'Pappas "gamla" bil', root: temp });
// The public part of the real ones has to make sense on its own, as it is for all who download the repo.
const open = await mkdtemp(path.join(os.tmpdir(), 'cars-'));
const ids = await listCarIds();
for (const id of ids) await cp(path.join(ROOT, id), path.join(open, id), { recursive: true, filter: (file) => !/[\\/](private|3d|images)$|\.pdf$/.test(file) });
after(() => Promise.all([temp, open].map((dir) => rm(dir, { recursive: true, force: true }))));

test('car folders are named make_model_year', () => {
  for (const id of ids) assert.match(id, /^[a-z0-9]+(_[a-z0-9]+)+_(19|20)\d{2}$/, id);
});

test('a new car gets its name, number and year', async () => {
  const car = await loadCar('volvo_v70_2012', temp);
  assert.deepEqual([car.name, car.plate, car.label, car.modelYear], ['Volvo V70', 'ABC12D', 'Pappas "gamla" bil', 2012]);
  assert.match(await readFile(path.join(temp, 'volvo_v70_2012', 'README.md'), 'utf8'), /^# Volvo V70 2012\n/);
  assert.equal(nameOf('volkswagen_golf_2018'), 'Volkswagen Golf');
  await assert.rejects(createCar({ id: 'volvo_v70_2012', plate: 'ABC123', root: temp }), /finns redan/);
  await assert.rejects(createCar({ id: '../fel_2012', plate: 'ABC123', root: temp }), /märke_modell_årtal/);
  await assert.rejects(createCar({ id: 'volvo_v50_2008', plate: 'ABC', root: temp }), /ABC123/);
});

test('the number of a new car and whose it is are only in private/', async () => {
  const dir = path.join(temp, 'volvo_v70_2012');
  const files = (await readdir(dir, { recursive: true, withFileTypes: true })).filter((f) => f.isFile()).map((f) => path.relative(dir, path.join(f.parentPath, f.name)));
  const holds = [];
  for (const file of files) if (/abc12d|pappas/i.test(await readFile(path.join(dir, file), 'utf8'))) holds.push(file);
  assert.deepEqual(holds, [path.join('private', 'car.json')]);
  assert.equal(JSON.parse(await readFile(path.join(dir, 'car.json'), 'utf8')).plate, 'ABC123');
});

test('private facts take the place of the public ones, and new ones go last', () => {
  const car = { name: 'Saab 900', plate: 'ABC123', paint: { name: 'Röd', hex: '#aa0000' }, facts: [{ title: 'Bilen', rows: [{ label: 'Nummer', value: 'ABC123' }, { label: 'Kaross', value: 'Kombi' }] }, { title: 'Motor', rows: [{ label: 'Olja', value: '10W' }] }], sources: { a: { title: 'A' }, b: { title: 'B' } } };
  const own = { plate: 'QVI123', paint: { note: 'Bättrad' }, facts: [{ title: 'Bilen', rows: [{ label: 'Nummer', value: 'QVI123' }, { label: 'Ägare', value: '2' }] }, { title: 'Köpet', rows: [{ label: 'År', value: '2020' }] }], sources: { a: { title: 'A om bilen' } } };
  const both = joinFacts(car, own);
  assert.deepEqual([both.name, both.plate, both.paint], ['Saab 900', 'QVI123', { name: 'Röd', hex: '#aa0000', note: 'Bättrad' }]);
  assert.deepEqual(both.facts.map((g) => [g.title, ...g.rows.map((r) => `${r.label}: ${r.value}`)]), [['Bilen', 'Nummer: QVI123', 'Kaross: Kombi', 'Ägare: 2'], ['Motor', 'Olja: 10W'], ['Köpet', 'År: 2020']]);
  assert.deepEqual(both.sources, { a: { title: 'A om bilen' }, b: { title: 'B' } });
  assert.deepEqual(joinFacts(car, {}), car);
});

test('private notes follow the public ones under the same heading', () => {
  const open = '<!-- publik -->\n## Koll\n\n### Rem\n\nByts vart tionde år.\n\n### Slang\n\nKan läcka.\n\n## Däck\n\nSexton tum.\n';
  const own = '## Koll\r\n\r\n### Rem\r\n\r\nBytt 2020.\r\n\r\n### Lack\r\n\r\nRepa.\r\n\r\n## Service\r\n\r\nOlja.\r\n';
  assert.equal(joinNotes(open, own), '## Koll\n\n### Rem\n\nByts vart tionde år.\n\nBytt 2020.\n\n### Slang\n\nKan läcka.\n\n### Lack\n\nRepa.\n\n## Däck\n\nSexton tum.\n\n## Service\n\nOlja.');
  assert.equal(joinNotes('Bara text.', ''), 'Bara text.');
  assert.equal(joinNotes('', ''), '');
});

for (const [id, root, which] of [...ids.flatMap((id) => [[id, open, 'the public part'], [id, ROOT, 'as it is here']]), ['volvo_v70_2012', temp, 'a new car']]) {
  test(`${id}, ${which}: the facts are complete`, async () => {
    const car = await loadCar(id, root);
    for (const field of ['name', 'plate', 'label', 'modelYear']) assert.ok(car[field], field);
    assert.match(car.plate, /^[A-ZÅÄÖ]{3}\d{2}[A-Z\d]$/);
    assert.match(car.paint.hex, /^#[0-9a-f]{6}$/);

    const books = new Map(car.manuals.map((m) => [m.id, m]));
    for (const { title, rows } of car.facts) {
      assert.equal(new Set(rows.map((r) => r.label)).size, rows.length, `${title}: two rows have the same name`);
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

    const { readings = [], source } = car.odometer ?? {};
    if (source) assert.ok(car.sources[source], source);
    readings.forEach((r, i) => {
      assert.ok(isDate(r.date), r.date);
      if (!i) return;
      assert.ok(r.date > readings[i - 1].date, `${r.date}: wrong order`);
      assert.ok(r.value >= readings[i - 1].value, `${r.date}: the odometer runs backwards`);
    });
  });

  test(`${id}, ${which}: the notes have valid page references`, async () => {
    const { notes, manuals: [manual] } = await loadCar(id, root);
    for (const [, page] of notes.matchAll(/\bs\. (\d+)/g)) assert.ok(manual && page >= 1 && page <= manual.pages, `s. ${page}`);
  });
}
