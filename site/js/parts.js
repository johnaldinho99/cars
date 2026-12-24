// The list of parts beside the 3D view: one row per system, with an eye that hides it,
// and a search field for all parts.
import { debounce, fill, h, icon } from './dom.js';
import { SYSTEMS } from './viewer/systems.js';

const plain = (s) => s.toLowerCase().normalize('NFC');

/** @param {object} on pick(part), hover(part or null), hide(Set of systems) */
export function createParts(on) {
  const total = h('p', { class: 'parts-total' });
  const field = h('input', { type: 'search', id: 'part-search', placeholder: 'Sök del, till exempel kamrem', autocomplete: 'off', spellcheck: 'false', oninput: debounce(() => list(), 120) });
  const showAll = h('button', { type: 'button', class: 'link-button', hidden: true, onclick: () => setHidden([]) }, 'Visa alla system');
  const body = h('div', { class: 'parts-list' });
  const element = h('aside', { class: 'parts', 'aria-label': 'Bilens delar' },
    h('div', { class: 'parts-head' }, total, h('label', { class: 'field', for: 'part-search' }, icon('search'), h('span', { class: 'sr' }, 'Sök del'), field), showAll),
    body);

  let model = null;
  let hidden = new Set();
  let current = null;
  let rows = new Map(); // part -> its rows in the list
  const open = new Set();

  const row = (part) => {
    const el = h('button', {
      type: 'button', class: 'part-row', 'aria-current': part === current ? 'true' : null,
      onclick: () => on.pick(part), onpointerenter: () => on.hover(part), onpointerleave: () => on.hover(null),
    }, h('span', { class: 'part-row-number' }, String(part.number)), part.name);
    rows.set(part, [...(rows.get(part) ?? []), el]);
    return h('li', null, el);
  };

  function group(key, parts) {
    const name = SYSTEMS[key] ?? key;
    const off = hidden.has(key);
    const eye = h('button', {
      type: 'button', class: 'icon-button', 'aria-pressed': String(!off), title: off ? `Visa ${name}` : `Göm ${name}`, 'aria-label': `Visa ${name}`,
      onclick: () => setHidden(off ? [...hidden].filter((k) => k !== key) : [...hidden, key]),
    }, icon(off ? 'hidden' : 'shown'));
    const items = h('ul');
    const addRows = () => items.childElementCount || items.append(...parts.map(row));
    const details = h('details', { open: open.has(key), ontoggle: () => {
      if (details.open) addRows();
      open[details.open ? 'add' : 'delete'](key);
    } }, h('summary', null, name, h('span', { class: 'count' }, String(parts.length))), items);
    if (open.has(key)) addRows();
    return h('section', { class: off ? 'part-group is-off' : 'part-group' }, details, eye);
  }

  function list() {
    if (!model) return;
    rows = new Map();
    const wanted = plain(field.value).split(/\s+/).filter(Boolean);
    showAll.hidden = !hidden.size;
    if (!wanted.length) {
      fill(body, Object.keys(SYSTEMS).map((key) => [key, model.parts.filter((p) => p.systems.includes(key))]).filter(([, parts]) => parts.length).map(([key, parts]) => group(key, parts)));
      return;
    }
    const match = (p, text) => wanted.every((w) => text.includes(w) || String(p.number) === w);
    const named = model.parts.filter((p) => match(p, plain(p.name)));
    const told = model.parts.filter((p) => !named.includes(p) && match(p, plain(`${p.name} ${p.info} ${p.systems.map((s) => SYSTEMS[s]).join(' ')}`)));
    const found = [...named, ...told];
    fill(body, found.length ? h('ul', { class: 'part-hits' }, found.map(row)) : h('p', { class: 'parts-empty' }, 'Ingen del heter så. Prova ett kortare ord.'));
  }

  function setHidden(systems) {
    hidden = new Set(systems);
    list();
    on.hide(hidden);
  }

  return {
    element,
    /** Shows the parts of a car. */
    show(next) {
      model = next;
      hidden = new Set();
      current = null;
      open.clear();
      field.value = '';
      total.textContent = `${model.parts.length} delar`;
      list();
    },
    /** Marks a part in the list. */
    mark(part) {
      for (const el of rows.get(current) ?? []) el.removeAttribute('aria-current');
      current = part;
      for (const el of rows.get(part) ?? []) el.setAttribute('aria-current', 'true');
    },
    /** Makes sure that a part is not in a hidden system. */
    reveal(part) {
      if (part.systems.every((s) => hidden.has(s))) setHidden([...hidden].filter((s) => s !== part.systems[0]));
    },
  };
}
