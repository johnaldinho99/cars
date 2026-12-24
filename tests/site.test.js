// The parts of the page that work with text and numbers. A few lines stand in for the browser.
import assert from 'node:assert/strict';
import test from 'node:test';

const escape = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
class Element {
  constructor(tag) {
    Object.assign(this, { tag, attributes: [], children: [] });
  }
  setAttribute(name, value) {
    this.attributes.push(` ${name}="${value}"`);
  }
  append(...children) {
    this.children.push(...children);
  }
  replaceChildren(...children) {
    this.children = children;
  }
  addEventListener(name, fn) {
    this[`on${name}`] = fn;
  }
  get childElementCount() {
    return this.children.length;
  }
  toString() {
    return `<${this.tag}${this.attributes.join('')}>${this.children.map((c) => (c instanceof Element ? c : escape(c))).join('')}</${this.tag}>`;
  }
}
globalThis.document = { createElement: (tag) => new Element(tag), createElementNS: (_, tag) => new Element(tag) };
globalThis.matchMedia = () => ({ matches: false });

const { number, unbroken } = await import('../site/js/dom.js');
const { paintName } = await import('../site/js/info.js');
const { pageLink, parse, partLink, to } = await import('../site/js/links.js');
const { inline, markAt, markdown, withoutHalfLink } = await import('../site/js/markdown.js');
const { estimate, perYear } = await import('../site/js/odometer.js');
const { createParts } = await import('../site/js/parts.js');
const { toggle } = await import('../site/js/viewer/systems.js');
const html = (source, on) => markdown(source, on).join('');

test('markdown becomes headings, paragraphs, lists and tables', () => {
  assert.equal(html('# Bilen\n\nEn rad\noch en till.'), '<h2>Bilen</h2><p>En rad och en till.</p>');
  assert.equal(html('- ett\n- två\n  och mer\n\n1. a\n2. b'), '<ul><li>ett</li><li>två och mer</li></ul><ol><li>a</li><li>b</li></ol>');
  assert.equal(html('| A | B |\n|---|---|\n| 1 | **2** |'), '<div class="table-scroll"><table><thead><tr><th scope="col">A</th><th scope="col">B</th></tr></thead><tbody><tr><td>1</td><td><strong>2</strong></td></tr></tbody></table></div>');
  assert.equal(html('Före <!-- hemligt\nmer --> efter'), '<p>Före  efter</p>');
  assert.equal(html('Syns <!-- glömde stänga'), '<p>Syns</p>');
});

test('nothing in a text can run', () => {
  assert.equal(html('<img src=x onerror=alert(1)>'), '<p>&lt;img src=x onerror=alert(1)></p>');
  assert.equal(html('[klicka](javascript:alert(1))'), '<p>[klicka](javascript:alert(1))</p>');
  assert.equal(html('[Volvo](https://volvocars.com)'), '<p><a href="https://volvocars.com" target="_blank" rel="noopener noreferrer">Volvo</a></p>');
});

test('page numbers and marks in a text become links', () => {
  const on = { page: (n, text) => (n < 400 ? `[${text}]` : null), mark: (n) => `(${n})` };
  assert.equal(inline(`Se s. 329${markAt(0)} och s. 999.`, on).join(''), 'Se [s. 329](0) och s. 999.');
  assert.equal(inline('Se s. 329.').join(''), 'Se s. 329.');
});

test('parts in a text become links, but only the ones that exist', () => {
  const on = { part: (id, words) => (id === 'batteri' ? `<${words.join('')}>` : null) };
  assert.equal(inline('Lyft ut [batteriet](del:batteri) och [**en** annan](del:finns_inte).', on).join(''), 'Lyft ut <batteriet> och <strong>en</strong> annan.');
  assert.equal(inline('Lyft ut [batteriet](del:batteri).').join(''), 'Lyft ut batteriet.');
  const battery = { id: 'batteri', number: 5, name: 'Startbatteri' };
  assert.equal(String(partLink({ id: 'x' }, battery, ['batteriet'])), '<a class="part-link" title="Visa på bilen: Startbatteri" href="#/x/sprangskiss?del=batteri"><span>batteriet</span><span class="ring" aria-hidden="true">5</span></a>');
  assert.match(String(partLink({ id: 'x' }, battery)), /><span>del 5<\/span><\/a>$/);
});

test('a link that is still being written shows its words only', () => {
  for (const half of ['Ta ut [batt', 'Ta ut [batteri](', 'Ta ut [batteri](del:batt']) assert.match(withoutHalfLink(half), /^Ta ut batt(eri)?$/, half);
  for (const whole of ['Ta ut [batteri](del:batteri)', 'Ta ut [batteri](del:batteri). Sedan', 'Kod [A] först']) assert.equal(withoutHalfLink(whole), whole);
});

test('addresses within the site can be read back', () => {
  assert.equal(to('volvo_v60_2015', 'handbok', { bok: 'agarmanual', sida: 329, q: '' }), '#/volvo_v60_2015/handbok?bok=agarmanual&sida=329');
  assert.deepEqual(parse('#/volvo_v60_2015/handbok?sida=329'), { car: 'volvo_v60_2015', view: 'handbok', query: { sida: '329' } });
  const car = { id: 'x', manuals: [{ id: 'a', title: 'Ägarmanual', file: 'a.pdf' }, { id: 'b', title: 'Radio', file: 'b.pdf' }] };
  assert.match(String(pageLink(car, 5)), /href="#\/x\/handbok\?bok=a&sida=5".*>s\. 5</);
  assert.match(String(pageLink(car, 5, 'b')), />Radio s\. 5</);
  assert.equal(pageLink(car, 5, 'finns_inte'), null);
});

test('numbers stay on one line', () => {
  assert.equal(number(12345.4), '12\u00a0345');
  assert.equal(unbroken('14 000 mil, 2 av 100'), '14\u00a0000 mil, 2 av 100');
});

test('the odometer is estimated from the last two readings', () => {
  const readings = [{ date: '2023-01-01', value: 10000 }, { date: '2025-01-01', value: 14000 }, { date: '2025-01-20', value: 14100 }];
  assert.equal(Math.round(perYear(readings.slice(0, 2)) / 10), 200);
  assert.equal(Math.round(estimate(readings.slice(0, 2), Date.parse('2026-01-01')) / 10), 1600);
  // Two readings close together say little about a year, so the pace is taken from further back.
  assert.ok(Math.abs(perYear(readings) - 2000) < 20);
  assert.equal(estimate(readings, Date.parse('2025-01-25')), null);
  assert.equal(perYear(readings.slice(0, 1)), null);
});

test('a paint with a code keeps its capital letters', () => {
  assert.equal(paintName({ name: 'Savile Grey', code: '492' }), 'Savile Grey (492)');
  assert.equal(paintName({ name: 'Röd' }), 'röd');
  assert.equal(paintName({ hex: '#7d8387' }), undefined);
});

test('the roof box needs its rack', () => {
  const set = (...keys) => new Set(keys);
  assert.deepEqual(toggle(set('takracke', 'takbox'), 'takbox'), set());
  assert.deepEqual(toggle(set('takracke', 'takbox'), 'takracke'), set('takbox'));
  assert.deepEqual(toggle(set(), 'takracke'), set('takracke', 'takbox'));
  assert.deepEqual(toggle(set('motor'), 'takbox'), set('motor', 'takbox'));
  assert.deepEqual(toggle(set('motor'), 'motor'), set());
});

test('the list of parts starts without the extras and counts what is on the car', () => {
  const part = (number, ...systems) => ({ number, name: `Del ${number}`, info: '', systems });
  const [door, plug, bar, lid] = [part(1, 'kaross'), part(2, 'el', 'dragkrok'), part(3, 'takracke'), part(4, 'takbox')];
  let told = null;
  const parts = createParts({ hide: (systems) => (told = [...systems].sort()) });
  const [total, , showAll] = parts.element.children[0].children;
  parts.show({ parts: [door, plug, bar, lid] });
  assert.deepEqual([...parts.hidden], ['takracke', 'takbox']);
  assert.equal(total.textContent, '2 delar');
  assert.equal(showAll.hidden, true);
  // Looking up a part of the box puts both the box and the rack on the car.
  parts.reveal(lid);
  assert.deepEqual(told, []);
  assert.equal(total.textContent, '4 delar');
  // Everything back means the systems of the car, whatever is on its roof.
  parts.toggle('takbox');
  parts.toggle('kaross');
  assert.equal(showAll.hidden, false);
  showAll.onclick();
  assert.deepEqual(told, ['takbox']);
  assert.equal(total.textContent, '3 delar');
});
