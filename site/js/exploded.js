// The exploded view: the 3D car with its slider, filters, angles and the card about a part.
import { fill, h, icon, svg } from './dom.js';
import { createParts } from './parts.js';
import { EXTRAS, SYSTEMS } from './viewer/systems.js';

const MODES = { color: 'Bilens färg', lines: 'Streckade linjer', xray: 'Röntgen' };
const ANGLES = { start: 'Snett', front: 'Fram', back: 'Bak', left: 'Vänster', right: 'Höger', top: 'Ovan', below: 'Under' };
const STEPS = 1000;
const PLAY_TIME = 5200;
const ZOOM = 1.4; // how much closer one press on + goes
const still = matchMedia('(prefers-reduced-motion: reduce)');

/**
 * @param {object} on ask(question) opens the chat, page(book, number) gives a link to the manual,
 *   picked(part) tells which part is chosen
 */
export function createExploded(on) {
  const canvas = h('canvas', { class: 'stage-canvas', 'aria-label': 'Bilen i 3D. Dra för att vrida, rulla för att zooma.', role: 'img' });
  const progress = h('progress', { max: 1, value: 0 });
  const loadText = h('p');
  const loading = h('div', { class: 'stage-loading', role: 'status' }, loadText, progress);
  const hint = h('p', { class: 'stage-hint' }, 'Dra för att vrida, rulla för att zooma, högerklicka och dra för att flytta. Klicka på en del för att läsa om den.');
  const tag = h('div', { class: 'hover-tag', hidden: true });
  const lead = svg('line', { x1: 0, y1: 0 });
  const ring = h('span', { class: 'ring' });
  const callout = h('div', { class: 'callout', hidden: true, 'aria-hidden': 'true' }, svg('svg', { class: 'callout-line' }, lead, svg('circle', { r: 3 })), ring);
  const card = h('article', { class: 'part-card', hidden: true, 'aria-live': 'polite' });
  const zoom = h('div', { class: 'zoom', role: 'group', 'aria-label': 'Zooma' },
    [['plus', 'Zooma in', ZOOM], ['minus', 'Zooma ut', 1 / ZOOM]].map(([sign, name, times]) => h('button', { type: 'button', title: name, 'aria-label': name, onclick: () => {
      hint.hidden = true;
      viewer?.zoom(times);
    } }, icon(sign))));
  const picture = h('div', { class: 'picture' }, canvas, callout, tag, hint, zoom, loading);
  const stage = h('div', { class: 'stage' }, picture, card);

  const modes = h('fieldset', { class: 'segmented' }, h('legend', { class: 'sr' }, 'Utseende'),
    Object.entries(MODES).map(([key, name]) => h('label', null, h('input', { type: 'radio', name: 'mode', value: key, checked: key === 'color', onchange: () => setMode(key) }), h('span', null, name))));
  const extras = new Map(Object.keys(EXTRAS).map((key) => [key, h('input', { type: 'checkbox', onchange: () => parts.toggle(key) })]));
  const extraBoxes = h('fieldset', { class: 'extras' }, h('legend', { class: 'sr' }, 'Tillbehör'), [...extras].map(([key, box]) => h('label', null, box, SYSTEMS[key])));
  const angles = h('div', { class: 'angles', role: 'group', 'aria-label': 'Vy' },
    Object.entries(ANGLES).map(([key, name]) => h('button', { type: 'button', onclick: () => viewer?.view(key) }, name)),
    h('button', { type: 'button', title: 'Zooma så att allt syns', onclick: () => viewer?.view('here') }, 'Passa in'));

  const slider = h('input', { type: 'range', min: 0, max: STEPS, value: 0, step: 1, 'aria-label': 'Dra isär bilen', oninput: () => {
    stop();
    apart(slider.value / STEPS);
  } });
  const playButton = h('button', { type: 'button', class: 'play', onclick: () => (playing ? stop() : play()) });
  const bar = h('div', { class: 'pull' }, playButton, h('span', { 'aria-hidden': 'true' }, 'Ihop'), h('div', { class: 'pull-track' }, slider), h('span', { 'aria-hidden': 'true' }, 'Isär'));

  const parts = createParts({
    pick: (part) => choose(part, { fromList: true }),
    hover: (part) => viewer?.hover(part),
    hide: (systems) => {
      viewer?.setHidden(systems);
      tickExtras();
    },
  });
  const listButton = h('button', { type: 'button', class: 'button list-button', 'aria-expanded': 'false', onclick: () => toggleList() }, icon('list'), 'Delar');

  const element = h('section', { class: 'exploded', 'data-mode': 'color' }, parts.element, h('div', { class: 'tools' }, listButton, modes, extraBoxes, angles), stage, bar);

  let viewer = null;
  let kit = null;
  let model = null;
  let carId = null;
  let picked = null;
  let playing = null;
  let direction = 1;

  function setMode(mode) {
    element.dataset.mode = mode;
    viewer?.setMode(mode);
  }

  /** The boxes above the car say the same as the eyes in the list, for the extras this car has. */
  function tickExtras() {
    for (const [key, box] of extras) {
      box.checked = !parts.hidden.has(key);
      box.parentElement.hidden = !model.parts.some((p) => p.systems.includes(key));
    }
    extraBoxes.hidden = [...extras.values()].every((box) => box.parentElement.hidden);
  }

  function toggleList(open = !element.classList.contains('shows-list')) {
    element.classList.toggle('shows-list', open);
    listButton.setAttribute('aria-expanded', String(open));
  }

  // ---- pulling apart ----

  function apart(amount) {
    viewer?.explode(amount);
    slider.style.setProperty('--at', `${amount * 100}%`);
    slider.setAttribute('aria-valuetext', amount === 0 ? 'Ihop' : amount === 1 ? 'Helt isär' : `${Math.round(amount * 100)} procent isär`);
    if (!playing) dressButton();
  }

  function dressButton() {
    const next = slider.value >= STEPS / 2 && !playing ? 'Sätt ihop' : 'Dra isär';
    fill(playButton, icon(playing ? 'pause' : 'play'), h('span', null, playing ? 'Pausa' : next));
  }

  function play(to = slider.value >= STEPS / 2 ? 0 : 1, time = PLAY_TIME) {
    direction = to;
    const from = slider.value / STEPS;
    if (still.matches) {
      slider.value = to * STEPS;
      return apart(to);
    }
    const length = time * Math.abs(to - from);
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / length);
      const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
      slider.value = Math.round((from + (direction - from) * eased) * STEPS);
      if (t < 1) playing = requestAnimationFrame(step);
      else playing = null;
      apart(from + (direction - from) * eased);
    };
    playing = requestAnimationFrame(step);
    dressButton();
  }

  function stop() {
    if (playing) cancelAnimationFrame(playing);
    playing = null;
    dressButton();
  }

  // ---- parts ----

  function choose(part, { fromList = false } = {}) {
    picked = part;
    tag.hidden = true;
    if (part && fromList) {
      parts.reveal(part);
      toggleList(false); // where the list covers the car
    }
    if (viewer?.only) {
      viewer.setOnly(part);
      viewer.view('here');
    }
    viewer?.pick(part);
    if (part && fromList) viewer?.bringIn(part);
    parts.mark(part);
    showCard();
    on.picked(part);
  }

  function showCard() {
    card.hidden = !picked;
    if (!picked) return card.classList.remove('is-left');
    const { number, name, info, systems, page, book } = picked;
    const alone = viewer.only === picked;
    fill(card,
      h('header', null, h('span', { class: 'ring' }, String(number)), h('h2', null, name), h('button', { type: 'button', class: 'icon-button', 'aria-label': 'Stäng', onclick: () => choose(null) }, icon('close'))),
      h('p', { class: 'part-systems' }, systems.map((s) => SYSTEMS[s]).join(', ')),
      info && h('p', null, info),
      page && h('p', null, on.page(book, page)),
      h('div', { class: 'part-actions' },
        h('button', { type: 'button', class: 'button', 'aria-pressed': String(alone), onclick: () => {
          viewer.setOnly(alone ? null : picked);
          viewer.view('here');
          showCard();
        } }, alone ? 'Visa hela bilen' : 'Visa bara delen'),
        h('button', { type: 'button', class: 'button', onclick: () => on.ask(`Vad gör ${name.charAt(0).toLowerCase()}${name.slice(1)} och vad behöver jag tänka på?`) }, 'Fråga om delen')),
    );
  }

  function placeCallout() {
    const at = picked && viewer.only !== picked && viewer.shown(picked) ? viewer.locate(picked) : null;
    const { clientWidth: w, clientHeight: ht } = canvas;
    callout.hidden = !at || at[0] < 0 || at[1] < 0 || at[0] > w || at[1] > ht;
    if (callout.hidden) return;
    const [x, y] = at;
    stepAside(x, y);
    const dx = x > w - 380 ? -44 : 44; // away from the card
    const dy = y < 70 ? 44 : -44;
    callout.style.transform = `translate(${x}px, ${y}px)`;
    ring.style.transform = `translate(calc(${dx}px - 50%), calc(${dy}px - 50%))`;
    ring.textContent = picked.number;
    lead.setAttribute('x2', dx);
    lead.setAttribute('y2', dy);
  }

  /** Moves the card to the other side of the car when it is in front of the part that it is about. */
  function stepAside(x, y) {
    const { offsetLeft: here, offsetTop: top, offsetWidth: w, offsetHeight: ht } = card;
    const covers = (left) => x > left - 20 && x < left + w + 20 && y > top - 20 && y < top + ht + 20;
    if (covers(here) && !covers(stage.clientWidth - here - w)) card.classList.toggle('is-left');
  }

  function showTag(part, x, y) {
    tag.hidden = !part || part === picked;
    canvas.style.cursor = part ? 'pointer' : '';
    if (tag.hidden) return;
    fill(tag, h('span', { class: 'ring' }, String(part.number)), part.name);
    const box = stage.getBoundingClientRect();
    const left = Math.min(x - box.left + 14, box.width - tag.offsetWidth - 8);
    tag.style.transform = `translate(${left}px, ${Math.max(8, y - box.top - 40)}px)`;
  }

  // ---- loading ----

  function say(text, value = null) {
    loading.hidden = !text;
    loadText.textContent = text ?? '';
    progress.hidden = value === null;
    if (value !== null) progress.value = value;
  }

  async function load(car) {
    stop();
    carId = car.id;
    model = picked = null;
    viewer?.clear();
    card.hidden = callout.hidden = true;
    element.classList.toggle('is-empty', !car.has3d);
    if (!car.has3d) return say('Den här bilen har ingen 3D-modell än. Fakta och handbok finns under de andra flikarna.');
    say('Hämtar 3D-visaren', 0);
    try {
      if (!viewer) {
        const [{ Viewer }, tools] = await Promise.all([import('./viewer/viewer.js'), import('./viewer/kit/index.js')]);
        kit = tools;
        viewer = new Viewer(canvas, { pick: (part) => choose(part), hover: showTag, draw: placeCallout });
      }
      const { build } = await import(`/cars/${car.id}/3d/model.js`);
      const breathe = () => new Promise((done) => setTimeout(done)); // lets the bar move
      const next = await build({ kit, plate: car.plate, tick: (done) => {
        say('Bygger bilen, del för del', done);
        return breathe();
      } });
      if (carId !== car.id) return; // another car was chosen meanwhile
      model = next;
    } catch (err) {
      console.error(err);
      return say(err.message.includes('WebGL') ? 'Webbläsaren kan inte visa 3D. Slå på maskinvaruacceleration eller prova en annan webbläsare.' : 'Det gick inte att bygga 3D-modellen. Ladda om sidan och försök igen.');
    }
    parts.show(model);
    tickExtras();
    viewer.setModel(model, { paint: car.paint?.hex, hidden: parts.hidden });
    viewer.setMode(element.dataset.mode);
    say(null);
    // The car arrives in pieces and is put together, which shows what the page does.
    slider.value = still.matches ? 0 : 0.42 * STEPS;
    apart(slider.value / STEPS);
    viewer.view('start', false);
    if (!still.matches) play(0, 4600);
  }

  dressButton();
  canvas.addEventListener('pointerdown', () => (hint.hidden = true), { once: true });
  canvas.addEventListener('wheel', () => (hint.hidden = true), { once: true, passive: true });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && picked && element.isConnected && !element.hidden && !e.target.closest?.('#chat')) choose(null);
  });

  return {
    element,
    /** Shows a car, and one of its parts if the address names it. */
    async show(car, partId) {
      if (carId !== car.id) await load(car);
      const part = model?.byId.get(partId) ?? null;
      if (part) choose(part, { fromList: true });
    },
  };
}
