import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import test, { after, before } from 'node:test';
import { createServer } from '../server/index.js';
import { safePath } from '../server/static.js';

let root;
let server;
let base;

before(async () => {
  root = await mkdtemp(path.join(os.tmpdir(), 'cars-'));
  const write = async (file, text) => {
    await mkdir(path.dirname(path.join(root, file)), { recursive: true });
    await writeFile(path.join(root, file), text);
  };
  await write('saab_900_1993/car.json', JSON.stringify({ name: 'Saab 900', plate: 'ABC123', label: 'Provbil', modelYear: 1993 }));
  await write('saab_900_1993/notes.md', 'Kamkedjan byttes 2020.');
  await write('saab_900_1993/images/fram.svg', '<svg xmlns="http://www.w3.org/2000/svg"/>');
  await write('saab_900_1993/manuals/bok.pdf', '0123456789');
  await write('saab_900_1993/manuals/manuals.json', '[]');
  await write('saab_900_1993/private/kvitto.svg', 'hemligt');
  await write('saab_900_1993/private/manuals/kvitto.pdf', 'hemligt');
  await write('volvo_140_1970/car.json', JSON.stringify({ name: 'Volvo 140', plate: 'ABC123', label: 'Exempelbil', modelYear: 1970 }));
  await write('volvo_140_1970/notes.md', '## Rost\n\nTitta i hjulhusen.');
  await write('volvo_140_1970/private/car.json', JSON.stringify({ plate: 'QVI123', label: 'Min bil' }));
  await write('volvo_140_1970/private/notes.md', '## Rost\n\nLagad 2020.');
  await write('saab_900_1993/3d/model.js', 'export const build = () => {};');
  await write('not_a_car/readme.txt', '');
  await write('_template/car.json', '{}');
  server = createServer({ root, env: {} });
  await new Promise((done) => server.listen(0, '127.0.0.1', done));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  server.closeAllConnections(); // answers that a test did not read to the end
  await new Promise((done) => server.close(done));
  await rm(root, { recursive: true });
});

/** fetch() tidies up paths before sending them, so tricky ones are sent by hand. */
const raw = (url, headers) => new Promise((done, fail) => http.get(`${base}`, { path: url, headers }, (res) => done(res.resume().statusCode)).on('error', fail));

test('lists only folders that hold a car', async () => {
  const cars = await (await fetch(`${base}/api/cars`)).json();
  assert.deepEqual(cars, [
    { id: 'saab_900_1993', name: 'Saab 900', plate: 'ABC123', label: 'Provbil', modelYear: 1993, has3d: true },
    { id: 'volvo_140_1970', name: 'Volvo 140', plate: 'QVI123', label: 'Min bil', modelYear: 1970, has3d: false },
  ]);
});

test('gives one car, or 404', async () => {
  const car = await (await fetch(`${base}/api/cars/saab_900_1993`)).json();
  assert.equal(car.plate, 'ABC123');
  assert.equal(car.notes, 'Kamkedjan byttes 2020.');
  assert.deepEqual(car.manuals, []);
  assert.equal((await fetch(`${base}/api/cars/finns_inte`)).status, 404);
  assert.equal((await fetch(`${base}/api/cars/_template`)).status, 404);
  assert.equal((await fetch(`${base}/api/cars/${encodeURIComponent('../server')}`)).status, 404);
});

test('puts the private facts and notes on top of the public ones', async () => {
  const car = await (await fetch(`${base}/api/cars/volvo_140_1970`)).json();
  assert.deepEqual([car.plate, car.label, car.notes], ['QVI123', 'Min bil', '## Rost\n\nTitta i hjulhusen.\n\nLagad 2020.']);
});

test('never gives a file in private/', async () => {
  const ways = ['private/car.json', 'private/notes.md', 'private/', 'private', 'PRIVATE/car.json', 'Private/notes.md', '/private/car.json', './private/car.json', '3d/../private/car.json', '3d/%2e%2e/private/car.json', '3d/.%2e/private/car.json',
    '3d/%252e%252e/private/car.json', '3d/..%2fprivate%2fcar.json', '3d/..%5cprivate%5ccar.json', '3d/...//private/car.json', '3d//../private/car.json', 'images/..;/private/car.json', 'manuals/../private/manuals/kvitto.pdf', 'manuals/%2e%2e%2fprivate%2fmanuals%2fkvitto.pdf', 'private/manuals/kvitto.pdf', 'private/car.json::$DATA', 'private%00/car.json', 'PRIVAT~1/car.json'];
  for (const car of ['saab_900_1993', 'volvo_140_1970']) for (const way of ways) assert.equal(await raw(`/cars/${car}/${way}`), 404, `${car}/${way}`);
  for (const way of ['/volvo_140_1970/private/car.json', '/../volvo_140_1970/private/car.json', '/api/cars/volvo_140_1970/private/car.json', '/api/cars/volvo_140_1970/private', '/vendor/three/../../volvo_140_1970/private/car.json']) assert.equal(await raw(way), 404, way);
});

test('serves the public parts of a car folder only', async () => {
  for (const file of ['images/fram.svg', 'manuals/bok.pdf', '3d/model.js']) assert.equal((await fetch(`${base}/cars/saab_900_1993/${file}`)).status, 200, file);
  for (const file of ['private/kvitto.svg', 'car.json', 'manuals/manuals.json', 'images/../private/kvitto.svg', 'images/%2e%2e/private/kvitto.svg', 'images/..%2fprivate/kvitto.svg', 'images/..%5cprivate%5ckvitto.svg']) {
    assert.equal(await raw(`/cars/saab_900_1993/${file}`), 404, file);
  }
});

test('never serves files outside the site', async () => {
  for (const file of ['/.env', '/%2e%2e/package.json', '/../package.json', '/vendor/three/package.json', '/vendor/three/build/../package.json', '/vendor/unpdf/package.json', '/%00']) assert.equal(await raw(file), 404, file);
  assert.equal((await fetch(`${base}/`)).status, 200);
  assert.equal((await fetch(`${base}/vendor/three/build/three.module.js`)).status, 200);
});

test('answers range requests, so that the PDF viewer can jump in a large file', async () => {
  const get = (range) => fetch(`${base}/cars/saab_900_1993/manuals/bok.pdf`, { headers: { Range: range } });
  const part = await get('bytes=2-4');
  assert.equal(part.status, 206);
  assert.equal(part.headers.get('content-range'), 'bytes 2-4/10');
  assert.equal(await part.text(), '234');
  assert.equal(await (await get('bytes=-3')).text(), '789');
  assert.equal((await get('bytes=20-')).status, 416);
});

test('answers only under its local name', async () => {
  const { port } = server.address();
  assert.equal(await raw('/api/cars', { host: `localhost:${port}` }), 200);
  assert.equal(await raw('/api/cars', { host: `example.com:${port}` }), 403);
});

test('the chat is reached through the server', async () => {
  assert.deepEqual(await (await fetch(`${base}/api/chat`)).json(), { ready: false });
  const post = (origin) => fetch(`${base}/api/chat`, { method: 'POST', headers: { origin, 'content-type': 'application/json' }, body: JSON.stringify({ car: 'saab_900_1993', messages: [{ role: 'user', content: 'Hej' }] }) });
  const res = await post(base);
  assert.equal(res.status, 200);
  assert.deepEqual((await res.text()).trim().split('\n').map((l) => JSON.parse(l).type), ['search_only', 'done']);
  assert.equal((await post('https://example.com')).status, 403);
});

test('refuses to write', async () => {
  assert.equal((await fetch(`${base}/index.html`, { method: 'POST' })).status, 405);
  assert.equal((await fetch(`${base}/api/cars`, { method: 'DELETE' })).status, 404);
});

test('safePath keeps paths inside the folder', () => {
  const dir = path.resolve('/srv/site');
  assert.equal(safePath(dir, '/css/a.css'), path.join(dir, 'css', 'a.css'));
  for (const bad of ['/../x', '/a/../../x', '/.git/config', '/C:/x', '/a\\..\\x', '/%zz', '/%00']) assert.equal(safePath(dir, bad), null, bad);
});
