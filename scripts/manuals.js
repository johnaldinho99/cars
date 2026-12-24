// Downloads the manuals listed in each car's manuals/manuals.json, checks that they are the
// right files and builds the search index. Volvo's own links are dead, so the files come from
// the Internet Archive. Usage: npm run manuals [-- <car id> ...]
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, listCarIds, loadCar } from '../server/cars.js';
import { getLibrary } from '../server/manuals/library.js';

const TIMEOUT = 10 * 60_000;
const WAITS = [20, 60, 120]; // seconds between tries when the archive asks us to slow down
const sleep = (s) => new Promise((done) => setTimeout(done, s * 1000));
const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');
const mb = (n) => `${(n / 1e6).toFixed(1).replace('.', ',')} MB`;

async function download(book) {
  let res = await fetch(book.url, { signal: AbortSignal.timeout(TIMEOUT) });
  for (const wait of WAITS) {
    if (res.status !== 429 && res.status !== 503) break;
    const seconds = Math.min(300, Number(res.headers.get('retry-after')) || wait);
    console.log(`  ${book.title}: arkivet är upptaget (${res.status}), försöker igen om ${seconds} s`);
    await sleep(seconds);
    res = await fetch(book.url, { signal: AbortSignal.timeout(TIMEOUT) });
  }
  if (!res.ok) throw new Error(`servern svarade ${res.status}`);
  const bytes = Buffer.from(await res.arrayBuffer());
  if (sha256(bytes) !== book.sha256) throw new Error(`fel fil (${mb(bytes.length)}, väntade ${mb(book.bytes)}). Prova igen, nedladdningen kan ha avbrutits`);
  return bytes;
}

async function fetchBook(dir, book) {
  const file = path.join(dir, book.file);
  if (existsSync(file) && sha256(await readFile(file)) === book.sha256) return 'finns redan';
  const bytes = await download(book);
  const part = `${file}.part`;
  try {
    await writeFile(part, bytes);
    await rename(part, file);
  } finally {
    await rm(part, { force: true });
  }
  return `hämtad, ${mb(bytes.length)}`;
}

const wanted = process.argv.slice(2);
const ids = await listCarIds();
const unknown = wanted.filter((id) => !ids.includes(id));
if (unknown.length) {
  console.error(`Okänd bil: ${unknown.join(', ')}. Finns: ${ids.join(', ')}`);
  process.exit(1);
}

let failed = 0;
for (const id of wanted.length ? wanted : ids) {
  const car = await loadCar(id);
  console.log(`\n${car.name} ${car.plate} (${id})`);
  if (!car.manuals.length) console.log('  Inga böcker i manuals/manuals.json');
  const dir = path.join(ROOT, id, 'manuals');
  await mkdir(dir, { recursive: true });
  for (const book of car.manuals) {
    try {
      console.log(`  ${book.title}: ${await fetchBook(dir, book)}`);
    } catch (err) {
      failed += 1;
      console.error(`  ${book.title}: misslyckades, ${err.message}`);
    }
  }
  if (car.manuals.length) {
    const { articles } = await getLibrary(id);
    console.log(`  Sökindex klart: ${articles.length} artiklar`);
  }
}
process.exitCode = failed ? 1 : 0;
