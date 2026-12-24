// How far the car has gone: the last reading on an odometer and all of them as a line.
import { fill, h, number, svg } from './dom.js';

const DAY = 86_400_000;
const YEAR = 365.25 * DAY;
const time = (r) => Date.parse(r.date);
export const longDate = (date) => new Date(date).toLocaleDateString('sv-SE', { day: 'numeric', month: 'long', year: 'numeric' });

/** How far the car goes in a year, counted between the last two readings that are far enough apart. */
export function perYear(readings) {
  const last = readings.at(-1);
  const before = readings.findLast((r) => time(last) - time(r) > 90 * DAY);
  return before ? ((last.value - before.value) / (time(last) - time(before))) * YEAR : null;
}

/** What the odometer probably says today, or null if the last reading is new. */
export function estimate(readings, now = Date.now()) {
  const pace = perYear(readings);
  const since = now - time(readings.at(-1));
  return pace && since > 14 * DAY ? readings.at(-1).value + (pace * since) / YEAR : null;
}

/** The number as on a real odometer, one window per digit. */
export function counter(value, unit) {
  const digits = String(Math.round(value)).padStart(5, '0');
  return h('p', { class: 'counter' }, h('span', { class: 'counter-digits', role: 'img', 'aria-label': `${number(value)} ${unit}` }, [...digits].map((d) => h('span', { 'aria-hidden': 'true' }, d))), h('span', { 'aria-hidden': 'true' }, unit));
}

const niceStep = (max) => [1000, 2000, 2500, 5000, 10000, 20000, 50000].find((s) => max / s <= 5) ?? 100000;

export function odometerChart(readings, unit) {
  const box = h('div', { class: 'chart' });
  const tip = h('div', { class: 'chart-tip', hidden: true });
  const H = 230;
  const pad = { top: 14, right: 92, bottom: 26, left: 52 };
  const t0 = time(readings[0]);
  const t1 = time(readings.at(-1));
  const step = niceStep(readings.at(-1).value);
  const top = Math.ceil(readings.at(-1).value / step) * step;
  let active = null;

  function draw() {
    const W = Math.max(280, box.clientWidth);
    const x = (t) => pad.left + ((t - t0) / (t1 - t0)) * (W - pad.left - pad.right);
    const y = (v) => H - pad.bottom - (v / top) * (H - pad.top - pad.bottom);
    const points = readings.map((r) => [x(time(r)), y(r.value)]);
    const path = points.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' L');
    const every = Math.ceil(((t1 - t0) / YEAR) / Math.max(2, Math.floor((W - pad.left - pad.right) / 70)));
    const years = [];
    for (let yr = new Date(t0).getFullYear() + 1; Date.UTC(yr) < t1; yr += every) years.push(yr);

    const line = svg('line', { class: 'cross', y1: pad.top, y2: H - pad.bottom, visibility: 'hidden' });
    const dots = points.map(([cx, cy]) => svg('circle', { class: 'dot', cx, cy, r: 5 }));
    const picture = svg('svg', { width: W, height: H, viewBox: `0 0 ${W} ${H}`, tabindex: 0, role: 'img', 'aria-label': `Mätarställning över tid, från ${number(readings[0].value)} till ${number(readings.at(-1).value)} ${unit}. Piltangenterna går mellan avläsningarna.` },
      Array.from({ length: top / step + 1 }, (_, i) => i * step).map((v) => [
        svg('line', { class: v ? 'grid' : 'axis', x1: pad.left, x2: W - pad.right, y1: y(v), y2: y(v) }),
        svg('text', { class: 'tick', x: pad.left - 10, y: y(v) + 4, 'text-anchor': 'end' }, number(v)),
      ]),
      years.map((yr) => svg('text', { class: 'tick', x: x(Date.UTC(yr)), y: H - 6, 'text-anchor': 'middle' }, String(yr))),
      svg('path', { class: 'area', d: `M${points[0][0]},${y(0)} L${path} L${points.at(-1)[0]},${y(0)} Z` }),
      svg('path', { class: 'line', d: `M${path}` }),
      line, dots,
      svg('text', { class: 'end', x: points.at(-1)[0] + 12, y: points.at(-1)[1] + 5 }, `${number(readings.at(-1).value)} ${unit}`));

    const show = (n) => {
      active = n;
      tip.hidden = n === null;
      line.setAttribute('visibility', n === null ? 'hidden' : 'visible');
      dots.forEach((d, i) => d.classList.toggle('is-active', i === n));
      if (n === null) return;
      const r = readings[n];
      const [px, py] = points[n];
      line.setAttribute('x1', px);
      line.setAttribute('x2', px);
      fill(tip, h('strong', null, `${number(r.value)} ${unit}`), h('span', null, longDate(r.date)), h('span', null, r.event));
      tip.style.left = `${Math.min(Math.max(px, 90), W - 90)}px`;
      tip.style.top = `${py > 100 ? py - 14 : py + 14}px`;
      tip.classList.toggle('is-below', py <= 100);
    };
    picture.addEventListener('pointermove', (e) => {
      const at = e.clientX - picture.getBoundingClientRect().left;
      show(points.reduce((best, p, i) => (Math.abs(p[0] - at) < Math.abs(points[best][0] - at) ? i : best), 0));
    });
    picture.addEventListener('pointerleave', () => show(null));
    picture.addEventListener('focus', () => show(active ?? readings.length - 1));
    picture.addEventListener('blur', () => show(null));
    picture.addEventListener('keydown', (e) => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
      if (!way) return;
      e.preventDefault();
      show(Math.min(readings.length - 1, Math.max(0, (active ?? 0) + way)));
    });
    fill(box, picture, tip);
  }

  let width = 0;
  new ResizeObserver(() => {
    if (!box.clientWidth || box.clientWidth === width) return;
    width = box.clientWidth;
    draw();
  }).observe(box);

  const gap = readings.slice(1).find((r, i) => time(r) - time(readings[i]) > 3 * YEAR);
  const table = h('details', { class: 'chart-table' }, h('summary', null, 'Visa avläsningarna som tabell'),
    h('table', null, h('thead', null, h('tr', null, h('th', { scope: 'col' }, 'Datum'), h('th', { scope: 'col', class: 'num' }, `Mätare (${unit})`), h('th', { scope: 'col' }, 'Händelse'))),
      h('tbody', null, readings.toReversed().map((r) => h('tr', null, h('td', null, r.date), h('td', { class: 'num' }, number(r.value)), h('td', null, r.event))))));
  return h('figure', { class: 'odometer-figure' }, box,
    h('figcaption', null, 'Varje prick är en avläsning.', gap && ` Mellan ${new Date(time(readings[readings.indexOf(gap) - 1])).getFullYear()} och ${new Date(time(gap)).getFullYear()} finns inga.`), table);
}
