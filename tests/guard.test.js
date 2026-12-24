// Nothing private or copyrighted may be in the repo. The files of the tests are checked too, so whatever
// looks like a key, a plate or a PDF is put together from pieces here.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cp, mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test, { after } from 'node:test';
import { check, checkPush, describe } from '../scripts/guard.js';
import { FILES } from '../scripts/guard/approved.js';
import { readKnown } from '../scripts/guard/known.js';
import { createRules } from '../scripts/guard/rules.js';
import { ROOT } from '../server/cars.js';

// Git tells a hook which repo it is in. If the tests are run from one, that must not lead them to the wrong repo.
for (const name of Object.keys(process.env)) if (name.startsWith('GIT_')) delete process.env[name];
const hasGit = spawnSync('git', ['rev-parse', '--git-dir'], { cwd: ROOT }).status === 0;

test('nothing in the repo or its history is private or copyrighted', { skip: !hasGit && 'needs git' }, () => {
  const { findings, missing, files } = check();
  for (const text of missing) console.warn(`Varning: ${text}`);
  assert.equal(describe(findings).join('\n'), '');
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
  assert.deepEqual(kinds(rules.inFile(file('film.mp4', ' '.repeat(2e6)))), ['större än 1 MB', 'en filtyp som inte är godkänd']);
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

test('a push is stopped by what is in any of its commits', { skip: !hasGit && 'needs git' }, async () => {
  const [repo, remote] = ['repo', 'remote.git'].map((name) => path.join(home, name));
  const env = { ...process.env, GIT_CONFIG_NOSYSTEM: '1', GIT_CONFIG_GLOBAL: path.join(home, 'gitconfig') }; // not the settings of this computer
  const run = (program, ...args) => {
    const { status, stdout, stderr } = spawnSync(program, args, { cwd: repo, env, encoding: 'utf8' });
    return { ok: status === 0, said: `${stdout}${stderr}` };
  };
  const git = (...args) => {
    const { ok, said } = run('git', ...args);
    assert.ok(ok, `git ${args[0]}: ${said}`);
    return said.trim();
  };
  const commit = async (files, message = 'chore: change something') => {
    for (const [name, text] of Object.entries(files)) await (text === null ? rm(path.join(repo, name)) : write(repo, name, text));
    git('add', '-f', ...Object.keys(files));
    git('commit', '-q', '-m', message);
    return git('rev-parse', '--short=7', 'HEAD');
  };
  const none = '0'.repeat(40);

  await write(home, 'gitconfig', '[user]\n\tname = Kalle\n\temail = kalle@exempel.invalid\n[init]\n\tdefaultBranch = main\n');
  await mkdir(repo);
  git('init', '-q', '--bare', remote);
  git('init', '-q');
  await commit({ 'README.md': 'Bilar\n' });
  for (const name of ['package.json', '.gitignore', '.githooks', 'scripts/guard.js', 'scripts/guard', 'server/cars.js']) await cp(path.join(ROOT, name), path.join(repo, name), { recursive: true });
  for (const name of ['saab_900_1993', '.cache']) await cp(path.join(home, name), path.join(repo, name), { recursive: true });
  git('add', '.');
  git('commit', '-q', '-m', 'feat: add the guard');
  git('remote', 'add', 'origin', remote);
  assert.match(run(process.execPath, 'scripts/guard.js', '--install').said, /är på/);

  // A clean push goes through, and the next one only checks what is new.
  const first = run('git', 'push', '-q', 'origin', 'main');
  assert.ok(first.ok, first.said);
  assert.match(first.said, new RegExp(`Kontrollerade 2 commits och ${git('ls-files').split('\n').length} filversioner`));

  // Everything is gone again in the last commit, but it is still in the ones before.
  git('switch', '-q', '-c', 'feat/more');
  const key = `sk-ant-${'api03-'}${'a1B2'.repeat(6)}`;
  const pdf = `%${'PDF'}-1.4\nsida ett\n`;
  const bad = {
    'docs/bok.pdf': pdf, 'docs/lista.txt': pdf, 'server/ny.js': `const a = '${key}';\n`, 'saab_900_1993/private/kvitto.md': 'Tack!\n', 'docs/foto.webp': 'RIFF\x01\x01\x01\x01WEBPVP8 ', 'docs/stor.txt': 'a b '.repeat(3e5),
    'docs/hjul.md': page, '.cache/bok.json': '{}', '.env': 'PORT=8060\n', 'docs/bilen.md': 'Den har nummer QVI 123.\n',
  };
  const where = {};
  for (const [name, text] of Object.entries(bad)) where[name] = await commit({ [name]: text });
  const plate = await commit({ 'README.md': 'Alla bilar\n' }, `docs: tell about ${'qvi'}-123`);
  git('switch', '-q', '-c', 'feat/side', 'main');
  await commit({ 'docs/sida.md': 'Mer\n' });
  git('switch', '-q', 'feat/more');
  git('merge', '-q', '--no-ff', '--no-commit', 'feat/side');
  bad['docs/bara_i_merge.md'] = pdf;
  where['docs/bara_i_merge.md'] = await commit({ 'docs/bara_i_merge.md': pdf }, 'chore: merge the side branch');
  await commit(Object.fromEntries(Object.keys(bad).map((name) => [name, null])));
  const second = run('git', 'push', 'origin', 'feat/more');
  assert.equal(second.ok, false);
  for (const [name, id] of Object.entries(where)) assert.match(second.said, new RegExp(`  ${name.replaceAll('.', '\\.')}: .*commit ${id}`), name);
  assert.match(second.said, new RegExp(`commit-meddelandet: .*commit ${plate}`));
  assert.ok(!second.said.includes(key) && !/qvi.?123/i.test(second.said), second.said);
  assert.equal(git('ls-remote', 'origin', 'refs/heads/feat/more'), '');

  // One that starts over from the clean commit is fine, and so is taking a branch away.
  git('switch', '-q', '-C', 'feat/more', 'main');
  await commit({ 'README.md': 'Alla bilar\n' });
  const third = run('git', 'push', 'origin', 'feat/more:main', ':refs/heads/old');
  assert.ok(third.ok, third.said);
  assert.match(third.said, /Kontrollerade 1 commit och 1 filversion\./);

  // The names of branches and the texts of tags are public too.
  const head = git('rev-parse', 'HEAD');
  const named = checkPush(`refs/heads/x ${head} refs/heads/fix/qvi123-foto ${head}\n`, repo);
  assert.deepEqual(describe(named.findings), ['  refs/heads/fix/***: namnet innehåller ett registreringsnummer eller chassinummer från private/']);
  git('tag', '-a', 'v1', '-m', 'Bilen är QVI123');
  assert.match(describe(checkPush(`refs/tags/v1 ${git('rev-parse', 'v1')} refs/tags/v1 ${none}\n`, repo).findings).join(), /refs\/tags\/v1, taggens text: ett registreringsnummer/);
  assert.throws(() => checkPush(`refs/tags/t ${git('rev-parse', 'HEAD^{tree}')} refs/tags/t ${none}\n`, repo), /leder till en commit/);

  // Without private/ it warns, and from a version without the check nothing can be pushed.
  await rm(path.join(repo, 'saab_900_1993', 'private'), { recursive: true });
  assert.match(checkPush('', repo).missing[0], /regnumret kunde inte kontrolleras/);
  git('switch', '-q', '--detach', 'main~1');
  const old = run('git', 'push', 'origin', 'HEAD:refs/heads/old');
  assert.equal(old.ok, false);
  assert.match(old.said, /har ingen \.githooks\/pre-push/);

  // Somebody else's hook is not written over.
  git('switch', '-q', 'main');
  await write(repo, '.git/hooks/pre-push', '#!/bin/sh\n');
  assert.match(run(process.execPath, 'scripts/guard.js', '--install').said, /finns redan/);
});
