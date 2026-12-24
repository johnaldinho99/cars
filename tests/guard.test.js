// Nothing private or copyrighted may be in the repo. The files of the tests are checked too, so whatever
// looks like a key, a plate or a PDF is put together from pieces here.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import { check } from '../scripts/guard.js';
import { FILES } from '../scripts/guard/approved.js';
import { readKnown } from '../scripts/guard/known.js';
import { createRules } from '../scripts/guard/rules.js';
import { ROOT } from '../server/cars.js';

const hasGit = spawnSync('git', ['rev-parse', '--git-dir'], { cwd: ROOT }).status === 0;

test('the files that are public have nothing private or copyrighted in them', { skip: !hasGit && 'needs git' }, () => {
  const { findings, missing, files } = check();
  for (const text of missing) console.warn(`Varning: ${text}`);
  assert.deepEqual(findings, []);
  assert.ok(files > 80);
});

test('git ignores what is private or copyrighted', { skip: !hasGit && 'needs git' }, () => {
  const ignored = (files) => spawnSync('git', ['check-ignore', '--no-index', '--stdin'], { cwd: ROOT, input: files.join('\n') }).stdout.toString().trim().split('\n').filter(Boolean);
  const own = ['.env', '.env.local', '.cache/volvo_v60_2015/agarmanual.json', 'volvo_v60_2015/private/car.json', 'volvo_v70_2012/private/kvitto.txt', 'private/kvitto.txt', 'volvo_v60_2015/images/fram.svg', 'bok.pdf', 'docs/bok.pdf', 'volvo_v60_2015/manuals/bok.pdf',
    ...['jpg', 'jpeg', 'png', 'heic', 'webp'].flatMap((type) => [`bil.${type}`, `docs/bil.${type}`, `volvo_v60_2015/bil.${type}`, `site/bil.${type}`])];
  assert.deepEqual(ignored(own), own);
  const open = [...Object.keys(FILES), '.env.example', 'volvo_v60_2015/car.json', 'volvo_v60_2015/notes.md', '_template/_private/car.json', '_template/_private/notes.md'];
  assert.deepEqual(ignored(open), []);
});

// A computer with a car, a manual and a key of its own, all made up.
const home = await mkdtemp(path.join(os.tmpdir(), 'cars-'));
after(() => rm(home, { recursive: true, force: true }));
const write = async (root, file, text) => {
  await mkdir(path.dirname(path.join(root, file)), { recursive: true });
  await writeFile(path.join(root, file), text);
};
const page = 'Lyft upp bilen med domkraften under fästet närmast hjulet och lossa sedan bultarna ett halvt varv i taget så att fälgen inte fastnar mot navet när hjulet dras av';
await write(home, 'saab_900_1993/car.json', '{ "plate": "ABC123" }');
await write(home, 'saab_900_1993/private/car.json', JSON.stringify({
  plate: 'QVI123',
  odometer: { readings: [{ date: '2001-02-03', value: 0 }, { date: '2024-05-06', value: 23456 }] },
  facts: [{ title: 'Bilen', rows: [{ label: 'Ägare', value: 'Kalle Anka i Ankeborg' }, { label: 'Färg', value: 'Röd' }, { label: 'Nästa besiktning', value: 'Senast 2027-08-09' }] }],
  sources: { registret: { fetched: '2026-10-11' } },
}));
await write(home, 'saab_900_1993/private/notes.md', '<!-- en kommentar ur mallen som är densamma för alla bilar här -->\nVäxellådan började gnissla på vägen hem från Kiruna i somras.');
await write(home, '.cache/saab_900_1993/bok.json', JSON.stringify({ version: 2, print: 'x', articles: [{ title: 'Byta hjul', text: page }] }));
await write(home, '.env', `CHAT_MODEL=claude-sonnet-5-6\nANTHROPIC_API_KEY=${'hemlig'.repeat(3)}\n`);

const known = readKnown(home);
const rules = createRules(known);
const without = createRules(readKnown(path.join(home, 'saab_900_1993'))); // a computer that has nothing of it
const raw = (text) => Buffer.from(text, 'latin1');
const file = (name, content = '', more) => ({ path: name, mode: '100644', size: content.length, bytes: Buffer.from(content), ...more });
const kinds = (found) => found.map((f) => f.what);

test('knows a file by what is in it and not by its name', () => {
  const pdf = `%${'PDF'}-1.4\n1 0 obj`;
  for (const f of [file('bok.pdf'), file('docs/BOK.PDF'), file('bok.txt', pdf), file('site/js/bok.js', `\n\n${pdf}`), file('site/favicon.svg', pdf, { id: FILES['site/favicon.svg'][0] })]) assert.deepEqual(kinds(rules.inFile(f)), ['en PDF'], f.path);
  for (const f of [file('foto.jpg', raw('\xff\xd8\xff\xe0')), file('foto.txt', raw('\xff\xd8\xff\xe0')), file('README.md', raw('\x89PNG\r\n\x1a\n')), file('bild.json', 'RIFF\x01\x01\x01\x01WEBPVP8 '), file('foto.js', '\0\0\0\x18ftypheic'), file('ritning.md', '<svg xmlns="x">'), file('docs/sprangskiss-farg.webp', 'RIFF', { id: 'a'.repeat(40) })]) {
    assert.deepEqual(kinds(rules.inFile(f)), ['en bild som inte är godkänd'], f.path);
  }
  for (const [name, [id]] of Object.entries(FILES)) assert.deepEqual(rules.inFile(file(name, 'RIFF\0', { id })), [], name);
  assert.deepEqual(kinds(rules.inFile(file('bok.epub', 'PK\x03\x04'))), ['en filtyp som inte är godkänd']);
  assert.deepEqual(kinds(rules.inFile(file('bok.md', 'P\0D\0F\0'))), ['inte läsbar text, så innehållet kan inte kontrolleras']);
  assert.deepEqual(kinds(rules.inFile(file('site/ny.js', 'a'.repeat(999) + ' '.repeat(1e6)))), ['större än 1 MB']);
  assert.deepEqual(kinds(rules.inFile({ path: 'site/ny.js', mode: '100644', size: 9e9 })), ['större än 1 MB']);
  assert.deepEqual(kinds(rules.inFile(file('bok.md', '../bok', { mode: '120000' }))), ['en länk till en annan fil']);
  assert.deepEqual(kinds(rules.inFile(file(`bok.json`, JSON.stringify({ version: 2, print: 'x', articles: [] })))), ['ett sökindex ur en handbok']);
  assert.deepEqual(kinds(rules.inFile(file('site/ny.html', `<img src="data:image/png;${'base64'},iVBO">`))), ['en fil gömd i texten']);
  for (const f of [file('site/tom.js'), file('site/ny.js', 'export const a = 1;\n'), file('LICENSE', page)]) assert.deepEqual(rules.inFile(f), [], f.path);
});

test('knows the folders and files that are never public', () => {
  for (const [name, what] of [['saab_900_1993/private/notes.md', 'ligger i private/'], ['Private/a.md', 'ligger i private/'], ['.cache/a/b.json', 'ligger i .cache/'], ['.env', 'en .env-fil'], ['server/.env.local', 'en .env-fil']]) {
    assert.ok(kinds(without.inFile(file(name))).includes(what), name);
  }
});

test('finds a plate, a VIN and other private facts however they are written', () => {
  const plates = ['QVI123', 'qvi123', 'QVI 123', 'Qvi-123', 'qvi_123', 'QVI%20123', 'QVI&nbsp;123', 'QVI\\u00a0123', 'QVI\u00a0123', 'QVI\n123', 'Q V I 1 2 3', '<b>QVI</b><i>123</i>', 'bilden_qvi123_fram', 'https://exempel.se/fordon/qvi123/'];
  for (const text of plates) assert.ok(kinds(rules.inText(`Bilen ${text} är röd`)).includes('ett registreringsnummer eller chassinummer från private/'), text);
  for (const text of ['QVI 12', 'QVI 124', 'ABC123', 'abc 123', 'ABC12D', 'BOT 350 M3', 'SAE 75W-90', 'TP 17441', 'https://biluppgifter.se/', 'https://biluppgifter.se/fordon/abc123/', 'https://www.car.info/sv-se/license-plate/S/ABC123']) assert.deepEqual(rules.inText(text), [], text);

  // Without private/ a number is known by its form only.
  for (const text of [`${'UFO'}${'123'}`, `${'UFO'} ${'12A'}`, `(${'UFO'}-${'123'})`]) assert.deepEqual(kinds(without.inText(`Mammas ${text}`)), ['något som ser ut som ett registreringsnummer'], text);
  for (const text of [`https://biluppgifter.se/${'fordon'}/qvi123`, `https://www.car.info/sv-se/${'license'}-plate/S/QVI123`, `car.info/${'license'}-plate/qvi123`]) assert.deepEqual(kinds(without.inText(text)), ['en länk till en viss bil'], text);
  assert.deepEqual(kinds(without.inText(`Nummer ${'yv1ax'}${'0000b'}${'0123456'}.`)), ['något som ser ut som ett chassinummer']);
  assert.deepEqual(kinds(without.inText(`${'800101'}-${'0000'}`)), ['något som ser ut som ett personnummer']);

  for (const text of ['23456', '23 456 mil', '23\u00a0456', "number(23456.4), '23\\u00a0456'", '[2024,23456]']) assert.deepEqual(kinds(rules.inText(text)), ['en mätarställning från private/'], text);
  for (const text of ['2024-05-06', '20240506', '2027-08-09', '2024/05/06']) assert.deepEqual(kinds(rules.inText(text)), ['ett datum från private/'], text);
  assert.deepEqual(kinds(rules.inText('Ägs av kalle  anka i ankeborg.')), ['text från private/']);
  assert.deepEqual(rules.inText('Sen började växellådan gnissla.\n\nVäxellådan började gnissla på vägen hem från Kiruna.'), [{ what: 'text från private/', line: 3 }]);
  for (const text of ['1.23456', '123456', '234567', 'Röd', '"fetched": "2024-05-06"', '2026-10-11', 'en kommentar ur mallen som är densamma för alla bilar här']) assert.deepEqual(rules.inText(text), [], text);
});

test('finds long pieces of a manual but lets short ones through', () => {
  const list = page.split(' ');
  assert.deepEqual(rules.inText(`Så här:\n\n${list.slice(3, 23).join(' ').toUpperCase()}`), [{ what: 'ett långt stycke ur en handbok', line: 3 }]);
  assert.deepEqual(kinds(rules.inText(list.join('\n- '))), ['ett långt stycke ur en handbok']);
  assert.deepEqual(rules.inText(list.slice(0, 19).join(' ')), []);
});

test('finds keys and passwords, and never says what they are', () => {
  const secrets = [`sk-ant-${'api03-'}${'a1B2'.repeat(6)}`, `ghp_${'a1B2'.repeat(9)}`, `github_pat_${'a1B2'.repeat(9)}`, `AKIA${'A1B2'.repeat(4)}`, `AIza${'a1B2'.repeat(9)}`, `-----BEGIN RSA ${'PRIVATE'} KEY-----`, `ANTHROPIC_API_${'KEY'}=${'x'.repeat(12)}`, `$env:NY_${'TOKEN'} = "${'x'.repeat(12)}"`,
    `apiKey: '${'x'.repeat(12)}'`, `Lösenord: ${'x'.repeat(8)}`, `https://kalle:${'x'.repeat(8)}@exempel.se/`];
  for (const text of secrets) assert.deepEqual(without.inText(`a\n${text}\n`), [{ what: 'en nyckel eller ett lösenord', line: 2 }], text);
  assert.deepEqual(kinds(rules.inText(`const a = '${'hemlig'.repeat(3)}'`)), ['en nyckel eller ett lösenord']);
  for (const text of ['ANTHROPIC_API_KEY=\n', "env = { ANTHROPIC_API_KEY: 'test' }", 'apiKey: env.ANTHROPIC_API_KEY.trim()', 'CHAT_MODEL=claude-sonnet-5-6', 'API-nycklar och lösenord', 'task-list-for-the-whole-family']) assert.deepEqual(rules.inText(text), [], text);
  assert.equal(rules.mask(`docs/${secrets[0]}.md`), 'docs/***');
  assert.equal(rules.mask('feat/qvi123-foton'), 'feat/***');
  assert.equal(rules.mask('docs/bok.txt'), 'docs/bok.txt');
});

test('the public facts of a car are about the model', () => {
  const facts = (car) => kinds(without.inFile(file('saab_900_1993/car.json', JSON.stringify(car))));
  assert.deepEqual(facts({ plate: 'ABC123', facts: [{ rows: [{ label: 'Registreringsnummer', value: 'ABC123' }] }] }), []);
  assert.deepEqual(facts({ plate: 'QVI123' }), ['ett annat registreringsnummer än ABC123']);
  assert.deepEqual(facts({ plate: 'ABC123', odometer: {} }), ['mätarställningar']);
  for (const label of ['Senaste besiktning', 'Antal ägare', 'Först registrerad']) assert.deepEqual(facts({ plate: 'ABC123', facts: [{ rows: [{ label }] }] }), ['en uppgift om en viss bil'], label);
});

test('says so when there is nothing private to compare with', async () => {
  assert.deepEqual(known.missing, []);
  const bare = path.join(home, 'annan');
  await write(bare, 'saab_900_1993/car.json', '{ "plate": "ABC123" }');
  assert.deepEqual(readKnown(bare).missing.map((text) => /regnumret|handböckerna/.exec(text)[0]), ['regnumret', 'handböckerna']);
  await write(bare, 'saab_900_1993/private/car.json', '{ "plate": "QVI123" ');
  assert.throws(() => readKnown(bare), (err) => /private\/car\.json går inte att läsa/.test(err.message) && !err.message.includes('QVI'));
});
