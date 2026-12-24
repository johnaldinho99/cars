// Puts each car's manuals in place and builds the search index.
// - A PDF in <car>/manuals/ that is not in manuals.json is added to it, so a new book is only a
//   file to save in the folder.
// - A book in the list without a file is fetched from its address. The Internet Archive, where
//   Volvo's old manuals are, often turns scripts away. Then the links are printed, so that the
//   files can be saved with a browser. They are recognised by their contents, whatever their name.
// Usage: npm run manuals [-- <car id> ...]
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, readdir, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, listCarIds, loadCar } from '../server/cars.js';
import { getLibrary } from '../server/manuals/library.js';
import { countPages } from '../server/manuals/parse.js';

const TIMEOUT = 10 * 60_000;
const TURNED_AWAY = [403, 429, 503];
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const mb = (n) => `${(n / 1e6).toFixed(1).replace('.', ',')} MB`;
const isPdf = (bytes) => bytes.subarray(0, 5).toString('latin1') === '%PDF-';
const fingerprint = async (bytes) => ({ pages: await countPages(bytes), bytes: bytes.length, sha256: sha256(bytes) });

/** "V70 Ägarmanual (2012).pdf" becomes v70_agarmanual_2012. */
export const idOf = (name) => name.replace(/\.pdf$/i, '').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'bok';

/** Files that the list does not know: its own books under another name, and new ones. */
async function addLoose(dir, list, log) {
  const loose = (await readdir(dir)).filter((f) => /\.pdf$/i.test(f) && !list.some((b) => b.file === f));
  for (const name of loose) {
    const bytes = await readFile(path.join(dir, name));
    const taken = (file) => existsSync(path.join(dir, file)) && file !== name.toLowerCase();
    let book = isPdf(bytes) && list.find((b) => b.sha256 === sha256(bytes));
    try {
      if (!isPdf(bytes)) throw new Error('filen är ingen PDF');
      if (book && taken(book.file)) throw new Error(`samma bok finns redan som ${book.file}`);
      if (!book) {
        let id = idOf(name);
        while (list.some((b) => b.id === id) || taken(`${id}.pdf`)) id += '_2';
        book = { id, title: name.replace(/\.pdf$/i, ''), about: '', number: '', edition: '', file: `${id}.pdf`, pageOffset: 0, ...(await fingerprint(bytes)), url: '' };
        list.push(book);
        log(`  ${name}: ny i listan. Fyll i titel och beskrivning i manuals.json`);
      }
      await rename(path.join(dir, name), path.join(dir, book.file));
    } catch (err) {
      log(`  ${name}: hoppas över, ${err.message}`);
    }
  }
}

async function download(book, fetch, closed) {
  if (!book.url) throw new Error('saknas, och listan har ingen adress');
  const { host } = new URL(book.url);
  if (closed.has(host)) throw new Error('saknas');
  const res = await fetch(book.url, { signal: AbortSignal.timeout(TIMEOUT) });
  if (!res.ok) {
    if (TURNED_AWAY.includes(res.status)) closed.add(host); // leave the site alone for the rest of the run
    throw new Error(`saknas, ${host} svarade ${res.status}`);
  }
  return Buffer.from(await res.arrayBuffer());
}

/**
 * Goes through the books of one car.
 * @returns {Promise<object[]>} the books that are not in place
 */
export async function shelve(id, { root = ROOT, fetch = globalThis.fetch, log = console.log, closed = new Set() } = {}) {
  const dir = path.join(root, id, 'manuals');
  const listFile = path.join(dir, 'manuals.json');
  await mkdir(dir, { recursive: true });
  const list = existsSync(listFile) ? JSON.parse(await readFile(listFile, 'utf8')) : [];
  const before = JSON.stringify(list);
  await addLoose(dir, list, log);
  const missing = [];
  for (const book of list) {
    const file = path.join(dir, book.file);
    const found = existsSync(file);
    try {
      const bytes = found ? await readFile(file) : await download(book, fetch, closed);
      if (!isPdf(bytes)) throw new Error('filen är ingen PDF');
      if (book.sha256 && sha256(bytes) !== book.sha256) throw new Error('filen är en annan än den i listan (sha256 stämmer inte)');
      if (!book.sha256) Object.assign(book, await fingerprint(bytes));
      if (!found) {
        try {
          await writeFile(`${file}.part`, bytes);
          await rename(`${file}.part`, file);
        } finally {
          await rm(`${file}.part`, { force: true });
        }
      }
      log(`  ${book.title}: ${found ? 'på plats' : `hämtad, ${mb(bytes.length)}`}`);
    } catch (err) {
      missing.push(book);
      log(`  ${book.title}: ${err.message}`);
    }
  }
  if (JSON.stringify(list) !== before) await writeFile(listFile, `${JSON.stringify(list, null, 2)}\n`);
  return missing;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const ids = await listCarIds();
  const wanted = process.argv.slice(2);
  const unknown = wanted.filter((id) => !ids.includes(id));
  if (unknown.length) {
    console.error(`Okänd bil: ${unknown.join(', ')}. Finns: ${ids.join(', ')}`);
    process.exit(1);
  }
  const closed = new Set();
  const byHand = [];
  for (const id of wanted.length ? wanted : ids) {
    const { name, plate } = await loadCar(id);
    console.log(`\n${name} ${plate} (${id})`);
    const missing = await shelve(id, { closed });
    if (missing.length) process.exitCode = 1;
    byHand.push(...missing.filter((b) => b.url).map((b) => `${b.title}, till ${path.join(id, 'manuals')}\n  ${b.url}`));
    const { car, articles } = await getLibrary(id);
    console.log(car.manuals.length ? `  Sökindex klart: ${articles.length} artiklar` : `  Inga böcker än. Spara dem som PDF i ${path.join(id, 'manuals')} och kör kommandot igen`);
  }
  if (byHand.length) console.log(`\nÖppna länkarna i webbläsaren, spara filerna i mappen och kör kommandot igen. Filnamnen spelar ingen roll.\n\n${byHand.join('\n\n')}`);
}
