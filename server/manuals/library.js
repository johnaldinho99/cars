// All manuals of a car, divided into articles that can be searched. Reading a 444-page PDF takes
// some seconds, so the result is saved in .cache/ and read from there the next time.
import { existsSync } from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { ROOT, loadCar } from '../cars.js';
import { PARSER_VERSION, parseManual } from './parse.js';
import { createSearch } from './search.js';

async function readBook(dir, cacheDir, book) {
  const saved = path.join(cacheDir, `${book.id}.json`);
  if (existsSync(saved)) {
    try {
      const cache = JSON.parse(await readFile(saved, 'utf8'));
      if (cache.version === PARSER_VERSION && cache.sha256 === book.sha256) return cache.articles;
    } catch {
      // A broken file is simply made again.
    }
  }
  const { articles } = await parseManual(await readFile(path.join(dir, 'manuals', book.file)), { pageOffset: book.pageOffset });
  await mkdir(cacheDir, { recursive: true });
  await writeFile(saved, JSON.stringify({ version: PARSER_VERSION, sha256: book.sha256, articles }));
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
  return { car, articles, search: createSearch(articles) };
}

const loading = new Map();

/** The library of a car: { car, articles, search(question, limit) }, or null for an unknown car. */
export function getLibrary(carId, root = ROOT) {
  const id = `${root}|${carId}`;
  if (!loading.has(id)) {
    loading.set(id, read(carId, root).catch((err) => {
      loading.delete(id); // try again next time
      throw err;
    }));
  }
  return loading.get(id);
}

/** The printed page that a position in an article's text is on. */
export function pageAt(article, position) {
  return article.marks.findLast(([start]) => start <= position)?.[1] ?? article.page;
}
