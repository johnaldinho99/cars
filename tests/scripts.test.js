// npm run manuals, against a made-up internet and a folder of its own.
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { mkdir, mkdtemp, readFile, readdir, rm, utimes, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import { idOf, shelve } from '../scripts/manuals.js';
import { getLibrary } from '../server/manuals/library.js';

const root = await mkdtemp(path.join(os.tmpdir(), 'cars-'));
after(() => rm(root, { recursive: true, force: true }));

/** One page with one line of text. */
const pdf = (text) => {
  const draw = `BT /F1 12 Tf 60 300 Td (${text}) Tj ET`;
  const objects = [
    '<</Type/Catalog/Pages 2 0 R>>',
    '<</Type/Pages/Kids[3 0 R]/Count 1>>',
    '<</Type/Page/Parent 2 0 R/MediaBox[0 0 400 600]/Contents 4 0 R/Resources<</Font<</F1 5 0 R>>>>>>',
    `<</Length ${draw.length}>>stream\n${draw}\nendstream`,
    '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>',
  ];
  let out = '%PDF-1.4\n';
  const at = objects.map((o, i) => {
    const start = out.length;
    out += `${i + 1} 0 obj${o}endobj\n`;
    return start;
  });
  const xref = out.length;
  out += `xref\n0 6\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer<</Size 6/Root 1 0 R>>\nstartxref\n${xref}\n%%EOF`;
  return Buffer.from(out, 'latin1');
};

async function newCar(id, list, files = {}) {
  const dir = path.join(root, id, 'manuals');
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(root, id, 'car.json'), JSON.stringify({ name: 'Saab 900', plate: 'ABC123' }));
  await writeFile(path.join(dir, 'manuals.json'), JSON.stringify(list));
  for (const [name, bytes] of Object.entries(files)) await writeFile(path.join(dir, name), bytes);
  return { dir, list: async () => JSON.parse(await readFile(path.join(dir, 'manuals.json'), 'utf8')) };
}
const offline = async () => assert.fail('nothing should be fetched');

test('a PDF in the folder is added to the list and can be searched', async () => {
  const car = await newCar('saab_900_1993', [], { 'Ägarmanual (Saab 900).PDF': pdf('Byta batteri i nyckeln'), 'sida.pdf': '<!doctype html>' });
  assert.deepEqual(await shelve('saab_900_1993', { root, fetch: offline, log() {} }), []);
  const [book, ...others] = await car.list();
  assert.equal(others.length, 0);
  assert.deepEqual([book.id, book.title, book.file, book.pages], ['agarmanual_saab_900', 'Ägarmanual (Saab 900)', 'agarmanual_saab_900.pdf', 1]);
  assert.deepEqual((await readdir(car.dir)).sort(), ['agarmanual_saab_900.pdf', 'manuals.json', 'sida.pdf']);
  const { search } = await getLibrary('saab_900_1993', root);
  assert.equal(search('byta nyckelbatteri')[0]?.article.book, 'agarmanual_saab_900');
  assert.equal(idOf('___.pdf'), 'bok');
});

test('a missing book is fetched and checked', async () => {
  const good = { id: 'bok', title: 'Bok', file: 'bok.pdf', url: 'https://exempel.se/bok.pdf' };
  const car = await newCar('saab_9000_1990', [good, { ...good, id: 'fel', file: 'fel.pdf', sha256: 'abc' }]);
  const missing = await shelve('saab_9000_1990', { root, log() {}, fetch: async () => new Response(pdf('Hej')) });
  assert.deepEqual(missing.map((b) => b.id), ['fel']);
  assert.deepEqual((await readdir(car.dir)).sort(), ['bok.pdf', 'manuals.json']);
  const [book] = await car.list();
  assert.match(book.sha256, /^[0-9a-f]{64}$/);
  assert.equal(book.pages, 1);
});

test('a site that turns scripts away is asked once, and saved files are recognised', async () => {
  const bytes = pdf('Ljus');
  const car = await newCar('saab_99_1980', [{ id: 'a', title: 'A', file: 'a.pdf', url: 'https://exempel.se/a.pdf' }], { 'a.pdf': bytes });
  await shelve('saab_99_1980', { root, fetch: offline, log() {} }); // writes down the fingerprint
  const [a] = await car.list();
  await writeFile(path.join(car.dir, 'manuals.json'), JSON.stringify([a, { id: 'b', title: 'B', file: 'b.pdf', url: 'https://exempel.se/b.pdf' }]));
  await rm(path.join(car.dir, 'a.pdf'));
  let asked = 0;
  const closed = async () => (asked += 1, new Response('Too many requests', { status: 429 }));
  assert.deepEqual((await shelve('saab_99_1980', { root, fetch: closed, log() {} })).map((b) => b.id), ['a', 'b']);
  assert.equal(asked, 1);

  await writeFile(path.join(car.dir, 'nedladdning (1).pdf'), bytes);
  assert.deepEqual((await shelve('saab_99_1980', { root, fetch: closed, log() {} })).map((b) => b.id), ['b']);
  assert.ok(existsSync(path.join(car.dir, 'a.pdf')));
});

test('another file under the name of a book is left alone', async () => {
  const other = pdf('En annan bok');
  const car = await newCar('saab_96_1970', [{ id: 'a', title: 'A', file: 'a.pdf', sha256: 'abc', url: 'https://exempel.se/a.pdf' }], { 'a.pdf': other });
  assert.equal((await shelve('saab_96_1970', { root, fetch: offline, log() {} })).length, 1);
  assert.deepEqual(await readFile(path.join(car.dir, 'a.pdf')), other);
});

test('the library is read again when a file has been edited', async () => {
  await newCar('saab_95_1965', []);
  const notes = path.join(root, 'saab_95_1965', 'notes.md');
  const first = await getLibrary('saab_95_1965', root);
  assert.equal(await getLibrary('saab_95_1965', root), first);
  await writeFile(notes, 'Kamkedjan byttes 2020.');
  await utimes(notes, 1, 1);
  assert.equal((await getLibrary('saab_95_1965', root)).car.notes, 'Kamkedjan byttes 2020.');
  await mkdir(path.join(root, 'saab_95_1965', 'private'));
  await writeFile(path.join(root, 'saab_95_1965', 'private', 'car.json'), '{ "plate": "QVI123" }');
  assert.equal((await getLibrary('saab_95_1965', root)).car.plate, 'QVI123');
  assert.equal(await getLibrary('saab_finns_inte', root), null);
});
