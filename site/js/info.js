// Everything that is known about a car: odometer, facts with their sources, and notes.
import { fill, h, number, plate, unbroken } from './dom.js';
import { pageLink } from './links.js';
import { markdown } from './markdown.js';
import { counter, estimate, longDate, odometerChart, perYear } from './odometer.js';

/** Where a fact comes from, as a link. */
function sourceLink(car, row) {
  if (row.page) return pageLink(car, row.page, row.book);
  const source = car.sources?.[row.source];
  return source && h('a', { href: source.url, target: '_blank', rel: 'noopener noreferrer' }, source.title);
}

/** A paint with a code is written as the name it is, a plain colour as a common word. */
export const paintName = ({ name, code }) => (code ? `${name} (${code})` : name?.toLowerCase());

function odometer(car) {
  const { readings = [], unit = 'mil' } = car.odometer ?? {};
  const last = readings.at(-1);
  if (!last) return null;
  const [now, pace] = [estimate(readings), perYear(readings)];
  return h('section', { class: 'odometer', 'aria-labelledby': 'odometer-title' },
    h('h2', { id: 'odometer-title' }, 'Miltal'),
    h('div', { class: 'odometer-now' }, counter(last.value, unit),
      h('p', null, `${last.event}, ${longDate(last.date)}.`, pace && ` Bilen går omkring ${number(Math.round(pace / 10) * 10)} ${unit} om året`, now ? `, så mätaren står på ungefär ${number(Math.round(now / 100) * 100)} i dag.` : pace && '.')),
    readings.length > 1 && odometerChart(readings, unit));
}

const factTable = (car, { title, rows }) =>
  h('section', { class: 'facts-group' }, h('h3', null, title),
    h('table', null, h('tbody', null, rows.map((row) => h('tr', null, h('th', { scope: 'row' }, row.label), h('td', null, unbroken(row.value)), h('td', { class: 'from' }, sourceLink(car, row)))))));

/** Each second-level heading and what follows it as a section of its own. */
function sections(nodes) {
  const out = [];
  for (const node of nodes) {
    if (node.tagName === 'H2' || !out.length) out.push(h('section', { class: 'prose' }));
    out.at(-1).append(node);
  }
  return out;
}

export function createInfo() {
  const inner = h('div', { class: 'sheet-inner' });
  const element = h('section', { class: 'sheet info' }, inner);
  let shown = null;

  return {
    element,
    show(car) {
      if (shown === car.id) return;
      shown = car.id;
      element.scrollTop = 0;
      const handy = (car.facts ?? []).flatMap((group) => group.rows).filter((row) => row.handy);
      const sources = Object.values(car.sources ?? {});
      fill(inner,
        h('header', { class: 'info-head' }, plate(car.plate), h('div', null, h('h1', null, `${car.name} ${car.engine ?? ''}`.trim()), h('p', null, [car.label, `årsmodell ${car.modelYear}`, car.paint && paintName(car.paint)].filter(Boolean).join(', ')))),
        h('div', { class: 'info-top' }, odometer(car),
          handy.length > 0 && h('section', { class: 'handy' }, h('h2', null, 'Bra att ha nära till hands'), h('dl', null, handy.map((row) => h('div', null, h('dt', null, row.label), h('dd', null, unbroken(row.handy === true ? row.value : row.handy), ' ', h('span', { class: 'from' }, sourceLink(car, row)))))))),
        car.notes && h('div', { class: 'notes' }, sections(markdown(car.notes, { page: (n, text) => pageLink(car, n, null, text) }))),
        car.facts?.length > 0 && h('section', { class: 'facts' }, h('h2', null, 'Fakta'), h('div', { class: 'facts-groups' }, car.facts.map((group) => factTable(car, group)))),
        h('footer', { class: 'info-foot' },
          h('p', null, car.manuals[0] && `Sidnummer gäller boken ${[car.manuals[0].title, car.manuals[0].number && `(${car.manuals[0].number})`].filter(Boolean).join(' ')}. `, sources.length > 0 && [car.manuals[0] ? 'Övrigt är hämtat från ' : 'Uppgifterna är hämtade från ', sources.map((s, i) => [i > 0 && (i === sources.length - 1 ? ' och ' : ', '), h('a', { href: s.url, target: '_blank', rel: 'noopener noreferrer' }, s.title), ` ${s.fetched}`]), '.']),
          h('p', null, 'Miltal, datum och annat om just den här bilen ändras i ', h('code', null, `${car.id}/private/`), ', som aldrig hamnar i git. Fakta om modellen står i ', h('code', null, `${car.id}/car.json`), ' och ', h('code', null, 'notes.md'), ', som är publika.')),
      );
    },
  };
}
