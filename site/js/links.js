// Addresses within the site: #/<car>/<view>?<what>
import { h } from './dom.js';

/** On a phone the chat covers the page, and a PDF opens in a tab of its own. */
export const phone = matchMedia('(max-width: 860px)');

export function to(carId, view, query) {
  const what = new URLSearchParams(Object.entries(query ?? {}).filter(([, v]) => v != null && v !== '')).toString();
  return `#/${carId}/${view}${what ? `?${what}` : ''}`;
}

export function parse(hash) {
  const [path, query] = hash.replace(/^#\/?/, '').split('?');
  const [car, view] = path.split('/');
  return { car, view, query: Object.fromEntries(new URLSearchParams(query)) };
}

/** A link that shows a part on the car: words from a text with the part's number after them, or just "del 123". */
export function partLink(car, { id, number, name }, words) {
  return h('a', { class: 'part-link', title: `Visa på bilen: ${name}`, href: to(car.id, 'sprangskiss', { del: id }) },
    h('span', null, words ?? `del ${number}`), words && h('span', { class: 'ring', 'aria-hidden': 'true' }, String(number)));
}

/** The PDF itself, opened at a printed page and without the browser's own page list. */
export const bookFile = (car, book, page) => `/cars/${car.id}/manuals/${book.file}#page=${page + (book.pageOffset ?? 0)}&navpanes=0`;

/** A link to a page in one of the car's books, or null. The first book is the default. */
export function pageLink(car, page, bookId, text) {
  const book = bookId ? car.manuals.find((m) => m.id === bookId) : car.manuals[0];
  if (!book) return null;
  const name = `${book.title} s. ${page}`;
  // A phone cannot show a PDF inside a page, so there the book opens in a tab of its own.
  const place = phone.matches && book.downloaded ? { href: bookFile(car, book, page), target: '_blank' } : { href: to(car.id, 'handbok', { bok: book.id, sida: page }) };
  return h('a', { class: 'page-link', title: name, ...place }, text ?? (book === car.manuals[0] ? `s. ${page}` : name));
}
