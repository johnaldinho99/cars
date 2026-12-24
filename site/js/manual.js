// The manuals: search in all of the car's books and read them at the right page.
import { debounce, fill, getJson, h, icon } from './dom.js';
import { bookFile, pageLink } from './links.js';

const narrow = matchMedia('(max-width: 860px)');

/** A snippet from the search, with the hits marked. */
export const highlighted = (snippet) => snippet.map(([text, found]) => (found ? h('mark', null, text) : text));

export function createManual() {
  const field = h('input', { type: 'search', id: 'manual-search', placeholder: 'Sök, till exempel däcktryck', autocomplete: 'off', oninput: debounce(() => search(), 180) });
  const list = h('div', { class: 'manual-list' });
  const title = h('h2', null);
  const newTab = h('a', { target: '_blank', rel: 'noopener' }, 'Öppna i egen flik');
  const reader = h('div', { class: 'reader-frame' });
  const head = h('header', null, title, newTab);
  const element = h('section', { class: 'manual' },
    h('div', { class: 'manual-side' }, h('label', { class: 'field', for: 'manual-search' }, icon('search'), h('span', { class: 'sr' }, 'Sök i handböckerna'), field), list),
    h('div', { class: 'reader' }, head, reader));

  let car = null;
  let at = null; // { book, page } that is open

  function entry(book, page, ...content) {
    const link = pageLink(car, page, book.id, '');
    link.className = 'entry';
    link.append(...content);
    return link;
  }

  const isOpen = (book, page = at?.page) => book === at?.book && page === at.page;

  function books() {
    fill(list, h('ul', null, car.manuals.map((book) => {
      const link = entry(book, 1, h('strong', null, book.title), h('span', null, book.about), h('span', { class: 'meta' }, [`${book.pages} sidor`, book.number].filter(Boolean).join(', ')));
      if (isOpen(book)) link.setAttribute('aria-current', 'true');
      return h('li', null, link);
    })));
  }

  async function search() {
    const question = field.value.trim();
    if (!question) return books();
    const asked = car.id;
    const hits = await getJson(`/api/cars/${car.id}/manuals/search?q=${encodeURIComponent(question)}`).catch(() => null);
    if (field.value.trim() !== question || car.id !== asked) return; // something else was typed meanwhile
    if (!hits) return fill(list, h('p', { class: 'manual-note' }, 'Sökningen svarade inte. Är servern igång?'));
    if (!hits.length) return fill(list, h('p', { class: 'manual-note' }, `Inget om ”${question}” i handböckerna. Prova ett annat ord.`));
    fill(list, h('ul', null, hits.map((hit) => {
      const book = car.manuals.find((b) => b.id === hit.book);
      const link = entry(book, hit.page, h('strong', null, hit.title), h('span', null, highlighted(hit.snippet)), h('span', { class: 'meta' }, `${hit.bookTitle} s. ${hit.page}`));
      if (isOpen(book, hit.page)) link.setAttribute('aria-current', 'true');
      return h('li', null, link);
    })));
  }

  function open(book, page) {
    if (at?.book === book && at.page === page && reader.childElementCount) return;
    at = { book, page };
    title.textContent = page > 1 ? `${book.title}, sidan ${page}` : book.title;
    newTab.href = bookFile(car, book, page);
    newTab.hidden = !book.downloaded;
    // A new frame each time: the PDF viewer does not notice when only the page number changes.
    fill(reader, book.downloaded
      ? h('iframe', { src: bookFile(car, book, page), title: book.title })
      : h('div', { class: 'message' }, h('h2', null, 'Boken är inte hämtad än'), h('p', null, 'Handböckerna är skyddade av upphovsrätt, så de ligger inte i repot. Kör det här kommandot, följ det som skrivs ut och ladda sedan om sidan:'), h('code', null, 'npm run manuals')));
  }

  return {
    element,
    show(next, { bok, sida } = {}) {
      if (car?.id !== next.id) {
        car = next;
        at = null;
        field.value = '';
        fill(reader);
      }
      head.hidden = !car.manuals.length;
      if (!car.manuals.length) {
        fill(list, h('p', { class: 'manual-note' }, 'Inga böcker inlagda för den här bilen. Spara dem som PDF i ', h('code', null, `${car.id}/manuals`), ' och kör ', h('code', null, 'npm run manuals'), '.'));
        return;
      }
      const book = car.manuals.find((b) => b.id === bok) ?? at?.book ?? car.manuals[0];
      const page = Math.min(book.pages, Math.max(1, Number(sida) || (book === at?.book ? at.page : 1)));
      if (!narrow.matches) open(book, page);
      search();
    },
  };
}
