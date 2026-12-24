// The list of parts that the chat looks things up in.
import assert from 'node:assert/strict';
import test from 'node:test';
import { indexParts, listParts, readParts } from '../server/parts.js';

const { byId, find } = indexParts([
  { id: 'lock', name: 'Täcklock, batteri', info: 'Skyddar batteriet.' },
  { id: 'hylla', name: 'Batterihylla', info: 'Batteriet står på den.' },
  { id: 'batteri', name: 'Startbatteri', info: 'Ett 12 V-batteri.', page: 374 },
  { id: 'spannare', name: 'Remspännare, kamrem' },
  { id: 'rem', name: 'Kamrem', info: 'Driver kamaxlarna.' },
  { id: 'skydd', name: 'Stänkskydd under motorn' },
  { id: 'spegel', name: 'Inre backspegel' },
  { id: 'ratt', name: 'Ratt' },
  { id: 'lykta_v', name: 'Baklykta, vänster', info: 'Lyser med LED.' },
  { id: 'lykta_h', name: 'Baklykta, höger', info: 'Lyser med LED.' },
]);
const titles = (...args) => find(...args).map((p) => p.title);

test('the thing itself comes before what belongs to it', () => {
  assert.deepEqual(titles('batteri', 5), ['Startbatteri', 'Täcklock, batteri', 'Batterihylla']);
  assert.deepEqual(titles('kamremmen', 5), ['Kamrem', 'Remspännare, kamrem']);
  assert.deepEqual(titles('batteri', 1), ['Startbatteri']);
});

test('a search for the things themselves leaves out the rest', () => {
  const named = (wanted) => titles(wanted, 5, { named: true });
  assert.deepEqual(named('batteriet'), ['Startbatteri', 'Täcklock, batteri']);
  assert.deepEqual(named('motorn'), []);
  assert.deepEqual(named('backspegeln'), ['Inre backspegel']);
  assert.deepEqual(named('ratten'), ['Ratt']);
});

test('the two of a pair are one entry', () => {
  const [lamp, ...others] = find('bakljuset', 5);
  assert.deepEqual(others, []);
  assert.deepEqual([lamp.title, lamp.text], ['Baklykta', 'Lyser med LED.']);
  assert.deepEqual(lamp.parts, [{ id: 'lykta_v', number: 9, name: 'Baklykta, vänster' }, { id: 'lykta_h', number: 10, name: 'Baklykta, höger' }]);
  assert.equal(byId.get('lykta_h'), lamp);
});

test('the list holds what the chat needs, and is empty for a car without a 3D model', async () => {
  const model = { parts: [{ id: 'rem', name: 'Kamrem', info: 'Driver kamaxlarna.', page: null, number: 1, object: {} }, { id: 'nav', name: 'Nav', info: '', page: 320, book: 'bok' }] };
  assert.deepEqual(listParts(model), [{ id: 'rem', name: 'Kamrem', info: 'Driver kamaxlarna.' }, { id: 'nav', name: 'Nav', page: 320, book: 'bok' }]);
  assert.deepEqual(await readParts('finns/inte'), []);
  assert.deepEqual(indexParts([]).find('batteri', 5), []);
});
