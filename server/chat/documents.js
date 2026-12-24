// The car's facts, notes, manual sections and parts as documents that the model can cite. Each
// document is a list of blocks, and each block knows where on the site it can be read.
import { createSearch } from '../manuals/search.js';
import { pageAt } from '../manuals/library.js';
import { PARTS_TITLE } from './prompts.js';

const page = (book, n) => ({ kind: 'page', book, page: n });

function facts(car) {
  const book = car.manuals[0]?.id;
  const from = (row) => {
    if (row.page) return page(row.book ?? book, row.page);
    const source = car.sources?.[row.source];
    return source ? { kind: 'web', title: source.title, url: source.url } : { kind: 'info' };
  };
  const { readings = [], unit = 'mil', source } = car.odometer ?? {};
  return {
    title: `Faktablad för ${car.name} ${car.plate}`,
    blocks: [
      ...(car.facts ?? []).flatMap(({ title, rows }) => rows.map((row) => ({ title: row.label, body: row.value, text: `${title}. ${row.label}: ${row.value}`, from: from(row) }))),
      ...readings.map((r) => ({ title: `Mätarställning ${r.date}`, body: `${r.value} ${unit} (${r.event})`, text: `Mätarställning ${r.date}: ${r.value} ${unit} (${r.event})`, from: from({ source }) })),
      ...(car.paint?.note ? [{ title: 'Lack', body: car.paint.note, text: `Lack: ${car.paint.note}`, from: { kind: 'info' } }] : []),
    ],
  };
}

function notes(car) {
  let heading = '';
  const blocks = [];
  for (const part of (car.notes ?? '').replace(/<!--[\s\S]*?-->/g, '').split(/\n\s*\n/)) {
    const lines = part.trim().split('\n');
    while (lines[0]?.startsWith('#')) heading = lines.shift().replace(/^#+ */, '');
    const text = lines.join('\n').trim();
    if (text) blocks.push({ title: heading, body: text, text: `${heading}: ${text}`, from: { kind: 'info' } });
  }
  return { title: 'Ägarens anteckningar', blocks };
}

function section(article) {
  let at = 0;
  const blocks = [];
  for (const line of article.text.split('\n')) {
    const text = line.replace(/^### /, '').trim();
    if (text) blocks.push({ text, from: page(article.book, pageAt(article, at)) });
    at += line.length + 1;
  }
  return { title: `${article.bookTitle}, sidan ${article.page}: ${article.title}`, blocks };
}

export const carDocuments = (car) => [facts(car), notes(car)].filter((d) => d.blocks.length);
export const sectionDocuments = (articles) => articles.map(section).filter((d) => d.blocks.length);

/** The parts that the answer may link to, written the way that the answer should write them. */
export function partDocuments(entries, car) {
  const mark = ({ id, name }) => `[${name}](del:${id})`;
  const more = ({ page: n, book }) => n && `Mer i ${(car.manuals.find((m) => m.id === book) ?? car.manuals[0])?.title ?? 'handboken'}, s. ${n}.`;
  const blocks = entries.map((entry) => ({ text: [`${entry.parts.map(mark).join(', ')}.`, entry.text, more(entry)].filter(Boolean).join(' '), from: { kind: 'part', ...entry.parts[0] } }));
  return blocks.length ? [{ title: PARTS_TITLE, blocks }] : [];
}

/** Searches the car's own papers, for when there is no model that reads them: [{ title, text, from, stems }]. */
export function searchOwn(car, question, limit) {
  const plain = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/[*`]/g, '');
  const pieces = carDocuments(car).flatMap((d) => d.blocks).map(({ title, body, from }) => ({ title, text: plain(body), from }));
  const hits = createSearch(pieces)(question, 20).map(({ article, stems }) => ({ ...article, stems }));
  return hits.filter((p, i) => hits.findIndex((o) => o.title === p.title) === i).slice(0, limit); // one per heading
}

/** The document as the API wants it. */
export const asContent = ({ title, blocks }) => ({
  type: 'document',
  source: { type: 'content', content: blocks.map(({ text }) => ({ type: 'text', text })) },
  title,
  citations: { enabled: true },
});

/** Where on the site a citation can be read. */
export function placeOf(citation, documents) {
  if (citation.type !== 'content_block_location') return null;
  return documents[citation.document_index]?.blocks[citation.start_block_index]?.from ?? null;
}
