// Local web server: the site, the cars' public files and the API.
// Listens on 127.0.0.1 only, so nothing is reachable from the network.
import http from 'node:http';
import path from 'node:path';
import { Readable, pipeline } from 'node:stream';
import { pathToFileURL } from 'node:url';
import { ROOT, listCarIds, listCars, loadCar } from './cars.js';
import { handleChat } from './chat/chat.js';
import { getLibrary } from './manuals/library.js';
import { snippet } from './manuals/search.js';
import { safePath, sendFile } from './static.js';

const SITE = path.join(ROOT, 'site');
const MODULES = path.join(ROOT, 'node_modules');
// The only files that are served from node_modules.
const VENDOR = [
  [/^\/vendor\/three\/((?:build|examples\/jsm)\/.+\.js)$/, 'three'],
];
const LOCAL_HOST = /^(localhost|127\.0\.0\.1)(:\d+)?$/;
// Only these parts of a car folder are served. The files in private/ never are: the page gets what it
// shows from them through the API.
const CAR_FILE = /^\/cars\/([a-z0-9_]+)\/((?:3d|images)\/.+|manuals\/[^/]+\.pdf)$/;

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(JSON.stringify(body));
}

async function searchManuals(carId, question, root) {
  const library = await getLibrary(carId, root);
  if (!library) return null;
  const hits = question ? library.search(question, 20) : [];
  return hits.map(({ article: a, stems }) => ({
    title: a.title, chapter: a.chapter, book: a.book, bookTitle: a.bookTitle, file: a.file, page: a.page, pdfPage: a.pdfPage, snippet: snippet(a.text, stems),
  }));
}

/** The chat is written for web requests and answers, so it can move to another host unchanged. */
async function chat(req, res, url, { root, env, createClient }) {
  const request = new Request(url, { method: 'POST', headers: req.headers, body: Readable.toWeb(req), duplex: 'half' });
  const answer = await handleChat(request, { env, createClient, getLibrary: (id) => getLibrary(id, root) });
  res.writeHead(answer.status, Object.fromEntries(answer.headers));
  // If the reader leaves, the pipeline stops the question too.
  pipeline(Readable.fromWeb(answer.body), res, () => {});
}

async function api(req, res, url, options) {
  const { root, env } = options;
  const [, , resource, id, ...rest] = url.pathname.split('/');
  let body;
  if (resource === 'chat' && !id) {
    if (req.method === 'POST') return chat(req, res, url, options);
    if (req.method === 'GET') return sendJson(res, 200, { ready: Boolean(env.ANTHROPIC_API_KEY?.trim()) });
  }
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
  // A page on the internet could otherwise reach this server under a name of its own.
  if (!LOCAL_HOST.test(req.headers.host ?? '')) return sendJson(res, 403, { error: 'forbidden' });
  const url = new URL(req.url, `http://${req.headers.host}`);
  if (url.pathname.startsWith('/api/')) return api(req, res, url, options);
  if (req.method !== 'GET' && req.method !== 'HEAD') return sendJson(res, 405, { error: 'method_not_allowed' });
  const file = findFile(url.pathname, options.root);
  if (file && (await sendFile(req, res, file))) return;
  res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' }).end('Sidan finns inte');
}

/** @param {object} options root of the car folders, env with the key, and for tests createClient(key) */
export function createServer({ root = ROOT, env = process.env, createClient } = {}) {
  return http.createServer((req, res) => {
    route(req, res, { root, env, createClient }).catch((err) => {
      console.error(err);
      if (!res.headersSent) sendJson(res, 500, { error: 'internal' });
      else res.destroy();
    });
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const port = Number(process.env.PORT || 8060);
  const server = createServer();
  server.on('error', (err) => {
    console.error(err.code === 'EADDRINUSE' ? `Port ${port} är upptagen. Sidan är kanske redan igång i ett annat fönster? Annars: välj en annan med PORT i .env.` : err);
    process.exit(1);
  });
  server.listen(port, '127.0.0.1', async () => {
    console.log(`Garaget är öppet: http://localhost:${port}`);
    // Reads the manuals right away, so that the first search does not have to wait.
    for (const id of await listCarIds()) await getLibrary(id).catch((err) => console.error(`Handböckerna för ${id} kunde inte läsas: ${err.message}`));
  });
}
