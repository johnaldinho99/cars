// A small and safe Markdown: headings, paragraphs, lists, tables, bold, code and links.
// Everything becomes elements with text in them, so nothing in a note or an answer can run.
import { h, unbroken } from './dom.js';

const INLINE = /\*\*(.+?)\*\*|`([^`]+)`|\[([^\]]+)\]\((?:(https?:\/\/[^\s)]+)|del:(\w+))\)|\bs\. ?(\d{1,3})\b|\ue000(\d+)\ue001/g;

/**
 * @param {object} on page(number, text) gives a link for "s. 123", part(id, words) gives one for
 *   "[words](del:id)" or null if there is no such part, and mark(n) gives an element for a mark
 *   that was put in the text with markAt(n)
 */
export function inline(source, on = {}) {
  const text = unbroken(source);
  const out = [];
  let at = 0;
  for (const m of text.matchAll(INLINE)) {
    const [all, bold, code, name, url, part, page, mark] = m;
    let node = null;
    if (bold) node = h('strong', null, inline(bold, on));
    else if (code) node = h('code', null, code);
    else if (url) node = h('a', { href: url, target: '_blank', rel: 'noopener noreferrer' }, name);
    else if (part) node = on.part?.(part, inline(name)) ?? inline(name, on);
    else if (page) node = on.page?.(Number(page), all);
    else if (mark) node = on.mark?.(Number(mark)) ?? '';
    if (node == null) continue;
    out.push(text.slice(at, m.index), ...[node].flat());
    at = m.index + all.length;
  }
  out.push(text.slice(at));
  return out.filter((x) => x !== '');
}

export const markAt = (n) => `\ue000${n}\ue001`;

/** A text that is still being written can end in the middle of a link. Then only its words are shown. */
export const withoutHalfLink = (text) => text.replace(/\[([^\]\n]*)(\]\(?[^)\s]*)?$/, '$1');

const cells = (line) => line.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
const BULLET = /^\s*[-*•] +/;
const STEP = /^\s*\d+[.)] +/;

/** @returns {HTMLElement[]} */
export function markdown(source, on = {}) {
  const lines = source.replace(/<!--[\s\S]*?(-->|$)/g, '').split(/\r?\n/);
  const out = [];
  let i = 0;
  const take = (test) => {
    const got = [];
    while (i < lines.length && test(lines[i])) got.push(lines[i++]);
    return got;
  };
  const list = (tag, mark) => {
    const items = [];
    // A line that is indented below an item belongs to it.
    for (const line of take((l) => mark.test(l) || /^\s{2,}\S/.test(l))) {
      if (mark.test(line)) items.push(line.replace(mark, ''));
      else items.push(`${items.pop()} ${line.trim()}`);
    }
    out.push(h(tag, null, items.map((t) => h('li', null, inline(t, on)))));
  };
  while (i < lines.length) {
    const line = lines[i];
    const heading = /^(#{1,4}) +(.+)$/.exec(line);
    if (!line.trim()) i += 1;
    else if (heading) {
      out.push(h(`h${Math.max(2, heading[1].length)}`, null, inline(heading[2], on)));
      i += 1;
    } else if (BULLET.test(line)) list('ul', BULLET);
    else if (STEP.test(line)) list('ol', STEP);
    else if (line.trim().startsWith('|')) {
      const [head, ...rows] = take((l) => l.trim().startsWith('|')).filter((l) => !/^[\s|:-]+$/.test(l)).map(cells);
      out.push(h('div', { class: 'table-scroll' }, h('table', null, h('thead', null, h('tr', null, head.map((c) => h('th', { scope: 'col' }, inline(c, on))))), h('tbody', null, rows.map((r) => h('tr', null, r.map((c) => h('td', null, inline(c, on)))))))));
    } else {
      const text = take((l) => l.trim() && !/^#{1,4} /.test(l) && !BULLET.test(l) && !STEP.test(l) && !l.trim().startsWith('|')).map((l) => l.trim()).join(' ');
      out.push(h('p', null, inline(text, on)));
    }
  }
  return out;
}
