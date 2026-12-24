// What there is to look up about a car: its manuals, divided into articles that can be searched,
// and the parts of its 3D model. Reading a 444-page PDF takes some seconds, so the result is saved
// in .cache/ and read from there the next time.
import { existsSync } from 'node:fs';
import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, loadCar } from '../cars.js';
import { indexParts, readParts } from '../parts.js';
import { PARSER_VERSION, parseManual } from './parse.js';
import { createSearch } from './search.js';

async function readBook(dir, cacheDir, book) {
  const saved = path.join(cacheDir, `${book.id}.json`);
  const file = path.join(dir, 'manuals', book.file);
  // Tells whether the saved result is from this file. Books added by hand may lack a sha256.
  const print = book.sha256 ?? `${(await stat(file)).size}`;
  if (existsSync(saved)) {
    try {
      const cache = JSON.parse(await readFile(saved, 'utf8'));
      if (cache.version === PARSER_VERSION && cache.print === print) return cache.articles;
    } catch {
      // A broken file is simply made again.
    }
  }
  const { articles } = await parseManual(await readFile(file), { pageOffset: book.pageOffset });
  await mkdir(cacheDir, { recursive: true });
  await writeFile(saved, JSON.stringify({ version: PARSER_VERSION, print, articles }));
  return articles;
}

async function read(carId, root) {
  const car = await loadCar(carId, root);
  if (!car) return null;
  const articles = [];
  for (const book of car.manuals.filter((m) => m.downloaded)) {
    for (const a of await readBook(path.join(root, carId), path.join(root, '.cache', carId), book)) {
      articles.push({ ...a, n: articles.length + 1, book: book.id, bookTitle: book.title, file: book.file, pdfPage: a.page + (book.pageOffset ?? 0) });
    }
  }
  return { car, articles, search: createSearch(articles), parts: indexParts(await readParts(path.join(root, carId))) };
}

/** Changes when a file that the library is made from does. The folder changes when a book is added. */
async function versionOf(dir) {
  const files = ['car.json', 'notes.md', 'private/car.json', 'private/notes.md', 'manuals', 'manuals/manuals.json', '3d/parts.json'];
  return (await Promise.all(files.map((f) => stat(path.join(dir, f)).then((s) => s.mtimeMs, () => 0)))).join();
}

const loaded = new Map();

/**
 * The library of a car: { car, articles, search(question, limit), parts }, or null for an unknown car.
 * It is kept in memory and read again when somebody has edited the car's files.
 */
export async function getLibrary(carId, root = ROOT) {
  const dir = path.join(root, carId);
  const version = await versionOf(dir);
  if (loaded.get(dir)?.version !== version) {
    const entry = { version, library: read(carId, root) };
    loaded.set(dir, entry);
    entry.library.catch(() => loaded.get(dir) === entry && loaded.delete(dir)); // try again next time
  }
  return loaded.get(dir).library;
}

/** The printed page that a position in an article's text is on. */
export function pageAt(article, position) {
  return article.marks.findLast(([start]) => start <= position)?.[1] ?? article.page;
}
