// Local web server: the site, the cars' public files and the API.
// Listens on 127.0.0.1 only, so nothing is reachable from the network.
import http from 'node:http';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, listCarIds, listCars, loadCar } from './cars.js';
import { getLibrary } from './manuals/library.js';
import { snippet } from './manuals/search.js';
import { safePath, sendFile } from './static.js';

const SITE = path.join(ROOT, 'site');
const MODULES = path.join(ROOT, 'node_modules');
// The only files that are served from node_modules.
const VENDOR = [
  [/^\/vendor\/three\/((?:build|examples\/jsm)\/.+\.js)$/, 'three'],
];
// Only these parts of a car folder are served. private/ never is.
const CAR_FILE = /^\/cars\/([a-z0-9_]+)\/((?:3d|images)\/.+|manuals\/[^/]+\.pdf)$/;

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function searchManuals(carId, question, root) {
  const library = await getLibrary(carId, root);
  if (!library) return null;
  const hits = question ? library.search(question, 20) : [];
  return hits.map(({ article: a }) => ({
    title: a.title, chapter: a.chapter, book: a.book, bookTitle: a.bookTitle, file: a.file, page: a.page, pdfPage: a.pdfPage, snippet: snippet(a.text, question),
  }));
}

async function api(req, res, url, { root }) {
  const [, , resource, id, ...rest] = url.pathname.split('/');
  let body;
  if (req.method === 'GET' && resource === 'cars') {
    if (!id) body = await listCars(root);
    else if (!rest.length) body = await loadCar(id, root);
    else if (rest.join('/') === 'manuals/search') body = await searchManuals(id, (url.searchParams.get('q') ?? '').slice(0, 200), root);
  }
  return body ? sendJson(res, 200, body) : sendJson(res, 404, { error: 'not_found' });
}

function findFile(pathname, root) {
  const carFile = CAR_FILE.exec(pathname);
  if (carFile) return safePath(path.join(root, carFile[1]), carFile[2]);
  for (const [pattern, folder] of VENDOR) {
    const file = pattern.exec(pathname);
    if (file) return safePath(path.join(MODULES, folder), file[1]);
  }
  return /^\/(cars|vendor)\//.test(pathname) ? null : safePath(SITE, pathname);
}

async function route(req, res, options) {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/api/')) return api(req, res, url, options);
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'method_not_allowed' });
  const file = findFile(url.pathname, options.root);
  if (file && (await sendFile(req, res, file))) return;
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Sidan finns inte');
}

export function createServer({ root = ROOT } = {}) {
  return http.createServer((req, res) => {
    route(req, res, { root }).catch((err) => {
      console.error(err);
      if (!res.headersSent) sendJson(res, 500, { error: 'internal' });
      else res.destroy();
    });
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const port = Number(process.env.PORT || 8060);
  createServer().listen(port, '127.0.0.1', async () => {
    console.log(`Garaget är öppet: http://localhost:${port}`);
    // Reads the manuals right away, so that the first search does not have to wait.
    for (const id of await listCarIds()) await getLibrary(id).catch((err) => console.error(`Handböckerna för ${id} kunde inte läsas: ${err.message}`));
  });
}
