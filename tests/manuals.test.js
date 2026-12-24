import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { ROOT, listCarIds, loadCar } from '../server/cars.js';
import { getLibrary, pageAt } from '../server/manuals/library.js';
import { clean, cleanTitle, joinLines, toParagraphs, withoutRelated } from '../server/manuals/parse.js';
import { createSearch, snippet, stem } from '../server/manuals/search.js';

test('words divided at the end of a line are healed', () => {
  assert.equal(joinLines('Kontrollera däck-', 'trycket ofta'), 'Kontrollera däcktrycket ofta');
  assert.equal(joinLines('Hel- och', 'halvljus'), 'Hel- och halvljus');
  assert.equal(joinLines('Fram-', 'och bakdörr'), 'Fram- och bakdörr');
  assert.equal(joinLines('Volvo V60-', 'Modell'), 'Volvo V60- Modell');
});

test('an Ö that the font calls a Greek letter is healed, real Greek is left alone', () => {
  assert.equal(clean('\u039appna luckan om lampan är R\u039aD'), 'Öppna luckan om lampan är RÖD');
  assert.equal(clean('\u039a\u0391\u0399'), '\u039a\u0391\u0399');
});

test('footnotes glued to a bookmark title are removed', () => {
  assert.equal(cleanTitle('BilmodemEndast bilar med Sensus Connect.'), 'Bilmodem');
  assert.equal(cleanTitle('Start/Stop– funktion'), 'Start/Stop – funktion');
  assert.equal(cleanTitle('Däck – lufttryck'), 'Däck – lufttryck');
});

test('lines become paragraphs, headings and table rows', () => {
  const line = (text, x, y, extra) => ({ text, x, y, size: 10, ...extra });
  const out = toParagraphs(
    [line('Lufttryck', 40, 200, { heading: true }), line('Kontrollera varje', 40, 180), line('månad.', 40, 168), line('205/60R16', 40, 140), line('230 kPa', 120, 140)],
    (l) => l.heading,
  );
  assert.deepEqual(out, ['### Lufttryck', 'Kontrollera varje månad.', '205/60R16 | 230 kPa']);
});

test('lists of related articles are left out', () => {
  assert.equal(withoutRelated('Text.\n### Relaterad information\n• Däck (s. 320)\n### Nästa\nMer.'), 'Text.\n### Nästa\nMer.');
});

const articles = [
  { title: 'Däck – lufttryck', text: 'Kontrollera däcktrycket varje månad.', page: 329, marks: [[0, 329], [20, 330]] },
  { title: 'Motorolja – kontroll', text: 'Oljenivån mäts med stickan. Tryck in stickan helt.', page: 357, marks: [[0, 357]] },
  { title: 'Rattlås', text: 'Rattlåset låser upp när bilen startas.', page: 268, marks: [[0, 268]] },
];

test('search finds inflected and compound words', () => {
  const search = createSearch(articles);
  assert.equal(search('Vilket däcktryck ska jag ha?')[0].article.page, 329);
  assert.equal(search('hur kontrollerar jag oljan')[0].article.page, 357);
  assert.equal(search('ratten är låst')[0].article.page, 268);
  assert.deepEqual(search('hur är det med den'), []);
  assert.deepEqual(search('kontrollera kamremmen och vevaxeln'), []); // one common word is not enough
  assert.deepEqual(search(''), []);
  assert.equal(stem('lamporna'), stem('lampan'));
  assert.equal(stem('lampor'), stem('lampa'));
  for (const [word, other] of [['strålkastare', 'strålkastaren'], ['filter', 'filtret'], ['cylinder', 'cylindern'], ['kamrem', 'kamremmen']]) assert.equal(stem(word), stem(other));
  for (const word of ['motor', 'sensor', 'generator']) assert.equal(stem(word), stem(`${word}n`));
});

test('a compound that the manual does not use is searched for as two words', () => {
  const search = createSearch([
    { title: 'Fjärrnyckel', text: 'Öppna nyckeln och byt batteri.', page: 163 },
    { title: 'Startbatteri', text: 'Ett batteri i motorrummet.', page: 376 },
    { title: 'Lås', text: 'Vrid nyckeln.', page: 170 },
  ]);
  assert.deepEqual(search('nyckelbatteri').map((h) => [h.article.page, h.stems]), [[163, ['nyckel', 'batteri']]]);
  assert.deepEqual(search('nyckelring'), []);
});

test('everyday words find the word that the manual has for the same thing', () => {
  const search = createSearch([
    { title: 'Parkeringsbroms', text: 'Parkeringsbromsen är elektrisk.', page: 296 },
    { title: 'Biltvätt', text: 'Håll i slangen med en hand. Prova bromsarna efteråt.', page: 393 },
  ]);
  assert.deepEqual(search('handbromsen').map((h) => h.article.page), [296]);
  assert.ok(snippet('Lossa parkeringsbromsen.', search('handbroms')[0].stems).some(([text, hit]) => hit && text === 'parkeringsbromsen'));
});

test('the snippet marks what was found', () => {
  const parts = snippet(articles[0].text, ['däcktryck']);
  assert.equal(parts.map(([text]) => text).join(''), articles[0].text);
  assert.deepEqual(parts.filter(([, hit]) => hit).map(([text]) => text), ['däcktrycket']);
});

test('a position in the text gives the printed page', () => {
  assert.equal(pageAt(articles[0], 5), 329);
  assert.equal(pageAt(articles[0], 20), 330);
});

for (const id of await listCarIds()) {
  test(`${id}: the list of manuals is complete`, async () => {
    const { manuals } = await loadCar(id);
    assert.equal(new Set(manuals.map((m) => m.id)).size, manuals.length);
    for (const m of manuals) {
      for (const field of ['id', 'title', 'file', 'pages', 'bytes', 'sha256']) assert.ok(m[field], `${m.id}: ${field}`);
      assert.match(m.file, /^[a-z0-9_]+\.pdf$/);
      if (m.url) assert.match(m.url, /^https:\/\//);
    }
  });
}

// Runs only where the books have been downloaded (npm run manuals).
const v60 = 'volvo_v60_2015';
const ready = existsSync(path.join(ROOT, v60, 'manuals', 'agarmanual_tp17441.pdf'));
test(`${v60}: everyday questions lead to the right page`, { skip: !ready && 'handböckerna är inte hämtade' }, async () => {
  const { articles: all, search } = await getLibrary(v60);
  assert.ok(all.length > 700);
  assert.ok(all.every((a) => a.title && a.page >= 1));
  const expected = { 'vilket däcktryck ska jag ha': 329, 'byta halvljuslampa': 367, 'byta batteri i nyckeln': 163, 'fylla på spolarvätska': 373, partikelfilter: 307, 'lossa handbromsen': 296, kylarvätska: 361, oljestickan: 358 };
  for (const [question, page] of Object.entries(expected)) {
    const pages = search(question, 5).map((h) => h.article.page);
    assert.ok(pages.includes(page), `${question}: ${pages}`);
  }
  assert.deepEqual(search('är det dags att byta kamrem'), []); // the manual does not mention the belt
});
