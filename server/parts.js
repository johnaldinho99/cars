// The parts of a car's 3D model, for the chat: what they are called, what is said about them and
// where the handbook has more. `npm run parts` writes the list, so that the server does not have
// to build the whole car.
import path from 'node:path';
import { readJson } from './cars.js';
import { createSearch, stem, words } from './manuals/search.js';

const SIDE = /, (vänster|höger)$/; // how the 3D kit names the two of a pair
const WHICH = /^(inre|yttre|övre|undre|nedre|främre|bakre|högt|\p{L}+gående) /u; // says which one it is, not what

export const partsFile = (dir) => path.join(dir, '3d', 'parts.json');

/** The list for a model that has been built. Its order gives the parts their numbers. */
export const listParts = (model) => model.parts.map(({ id, name, info, page, book }) => ({ id, name, ...(info && { info }), ...(page && { page }), ...(book && { book }) }));

/** The list as it was saved, or an empty one for a car without a 3D model. */
export const readParts = (dir) => readJson(partsFile(dir), []);

/**
 * How well a name says what is wanted: 3 for the thing itself, 2 for a kind of it (a startbatteri
 * is a battery, a batterihylla is not), 1 for the second thing in names like "Remspännare, kamrem"
 * and "Katalysator och partikelfilter", and 0 for all others, like "Stänkskydd under motorn".
 */
function likeness(name, stems) {
  const [first, ...others] = name.toLowerCase().split(/, | och | med /).map((thing) => {
    const [word] = thing.replace(WHICH, '').split(' ');
    const last = words(word).at(-1) ?? '';
    // The word itself too: "ratten" is looked for as ratt, but the stem of ratt is rat.
    if ([word, stem(word)].some((w) => stems.includes(w))) return 3;
    return stems.some((s) => s.length > 3 && [last, stem(last)].some((w) => w.endsWith(s))) ? 2 : 0;
  });
  return first || (others.some(Boolean) ? 1 : 0);
}

/**
 * The parts by id, and a search for them. The two of a pair say the same, so they are one entry:
 * { title, text, page, book, parts: [{ id, number, name }] }.
 */
export function indexParts(list) {
  const entries = new Map();
  const byId = new Map();
  list.forEach(({ id, name, info = '', page, book }, i) => {
    const title = name.replace(SIDE, '');
    if (!entries.has(title)) entries.set(title, { title, text: '', page, book, parts: [] });
    const entry = entries.get(title);
    entry.text ||= info;
    entry.parts.push({ id, number: i + 1, name });
    byId.set(id, entry);
  });
  const search = createSearch([...entries.values()]);
  return {
    byId,
    /**
     * The thing itself comes before what belongs to it: for "batteri" first the batteries, then
     * the cover over one and the shelf it stands on.
     * @param {object} options named: only the things themselves
     */
    find(wanted, limit, { named = false } = {}) {
      return search(wanted, list.length)
        .map((hit) => ({ ...hit, like: likeness(hit.article.title, hit.stems) }))
        .filter(({ like }) => like || !named)
        .sort((a, b) => b.like - a.like || b.score - a.score)
        .slice(0, limit)
        .map(({ article }) => article);
    },
  };
}
