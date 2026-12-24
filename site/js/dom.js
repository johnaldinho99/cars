// Small helpers for building the page. Text always goes in as text, never as HTML.

/** What to put in an element: lists are flattened, null and false are left out. */
const real = (children) => children.flat(Infinity).filter((c) => c != null && c !== false);

/** h('a', { class: 'x', href: '#', onclick: fn }, 'text', otherElement) */
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [name, value] of Object.entries(props ?? {})) {
    if (value == null || value === false) continue;
    if (name.startsWith('on')) el.addEventListener(name.slice(2), value);
    else el.setAttribute(name, value === true ? '' : value);
  }
  el.append(...real(children));
  return el;
}

/** Puts new content in an element in place of what it had. */
export const fill = (el, ...children) => el.replaceChildren(...real(children));

export function svg(tag, props, ...children) {
  const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
  for (const [name, value] of Object.entries(props ?? {})) if (value != null) el.setAttribute(name, value);
  el.append(...real(children));
  return el;
}

const ICONS = {
  play: 'M8 5.5v13l11-6.5z',
  pause: 'M8.5 5.5v13M15.5 5.5v13',
  close: 'M6 6l12 12M18 6L6 18',
  stop: 'M7.5 7.5h9v9h-9z',
  search: 'M10.5 4a6.5 6.5 0 1 0 0 13a6.5 6.5 0 0 0 0-13zM15.5 15.5L20.5 20.5',
  shown: 'M2.5 12S6 5.8 12 5.8 21.5 12 21.5 12 18 18.2 12 18.2 2.5 12 2.5 12zM12 9.2a2.8 2.8 0 1 0 0 5.6a2.8 2.8 0 0 0 0-5.6z',
  hidden: 'M4 4l16 16M9.8 6a9.7 9.7 0 0 1 2.2-.2c6 0 9.5 6.2 9.5 6.2a17 17 0 0 1-3.2 3.7M6 7.7A16.5 16.5 0 0 0 2.5 12S6 18.2 12 18.2a9.5 9.5 0 0 0 4-.9',
  chat: 'M4 5h16v11.5H9.5L4 20.5z',
  send: 'M5 12h13.5M12.5 6l6 6-6 6',
  list: 'M4 6.5h16M4 12h16M4 17.5h16',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
};

export const icon = (name) =>
  svg('svg', { viewBox: '0 0 24 24', class: `icon icon-${name}`, 'aria-hidden': 'true' }, svg('path', { d: ICONS[name] }));

/** A Swedish number plate: ABC123 becomes ABC 123. */
export function plate(number) {
  const stars = Array.from({ length: 12 }, (_, i) => svg('circle', { cx: 10 + 5.6 * Math.sin((i * Math.PI) / 6), cy: 14 - 5.6 * Math.cos((i * Math.PI) / 6), r: 1 }));
  const strip = svg('svg', { viewBox: '0 0 20 44', class: 'plate-eu', 'aria-hidden': 'true' }, svg('rect', { width: 20, height: 44 }), stars, svg('text', { x: 10, y: 38, 'text-anchor': 'middle' }, 'S'));
  return h('span', { class: 'plate' }, strip, h('span', { class: 'plate-number' }, `${number.slice(0, 3)} ${number.slice(3)}`));
}

/** 12345 becomes "12 345", with a space that does not break the line. */
export const number = (n) => Math.round(n).toLocaleString('sv-SE').replace(/\s/g, '\u00a0');

/** Keeps numbers like "14 000" in a text on one line. */
export const unbroken = (text) => text.replace(/(\d) (?=\d{3}(?!\d))/g, '$1\u00a0');

export async function getJson(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: ${res.status}`);
  return res.json();
}

/** Waits until nothing has happened for a while before it calls. */
export function debounce(fn, ms) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(fn, ms, ...args);
  };
}
