// Starts the page: one tab per car, and what there is to see about it.
import { createChat } from './chat.js';
import { fill, getJson, h, icon, plate } from './dom.js';
import { createExploded } from './exploded.js';
import { createGarage } from './garage.js';
import { createInfo } from './info.js';
import { pageLink, parse, to } from './links.js';
import { createManual } from './manual.js';

const VIEWS = { sprangskiss: 'Sprängskiss', information: 'Information', handbok: 'Handbok' };
const GARAGE = 'bilar';

const bar = document.querySelector('#bar');
const page = document.querySelector('#page');
const cars = await getJson('/api/cars');
const loaded = new Map(); // car id -> everything about the car
let car = null;

const chat = createChat(document.querySelector('#chat'), { toggled: () => askButton.setAttribute('aria-expanded', String(chat.isOpen())) });
const askButton = h('button', { type: 'button', class: 'button', 'aria-expanded': 'false', 'aria-controls': 'chat', onclick: () => (chat.isOpen() ? chat.close() : chat.open()) }, icon('chat'), 'Fråga om bilen');

const pages = {
  sprangskiss: createExploded({
    ask: (question) => chat.open(question),
    page: (book, n) => pageLink(car, n, book, `${(car.manuals.find((m) => m.id === book) ?? car.manuals[0])?.title} s. ${n}`),
    // The address always tells which part is chosen, so that it can be saved or sent.
    picked: (part) => history.replaceState(null, '', to(car.id, 'sprangskiss', { del: part?.id })),
  }),
  information: createInfo(),
  handbok: createManual(),
  [GARAGE]: createGarage(),
};
for (const { element } of Object.values(pages)) {
  element.hidden = true;
  page.append(element);
}

function drawBar(view) {
  const tab = (c) => h('a', { href: to(c.id, view === GARAGE ? 'sprangskiss' : view), 'aria-current': view !== GARAGE && c.id === car?.id ? 'page' : null }, plate(c.plate), h('span', { class: 'car-name' }, c.name));
  fill(bar,
    h('nav', { class: 'cars', 'aria-label': 'Bilar' }, cars.map(tab), h('a', { href: `#/${GARAGE}`, 'aria-current': view === GARAGE ? 'page' : null }, 'Byt bil')),
    view !== GARAGE && [
      h('nav', { class: 'views', 'aria-label': 'Om bilen' }, Object.entries(VIEWS).map(([key, name]) => h('a', { href: to(car.id, key), 'aria-current': key === view ? 'page' : null }, name))),
      askButton,
    ],
  );
  bar.querySelector('.cars [aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

async function route() {
  const wanted = parse(location.hash);
  const last = cars.find((c) => c.id === localStorage.getItem('car')) ?? cars[0];
  const chosen = cars.find((c) => c.id === wanted.car);
  if (wanted.car !== GARAGE && last && (!chosen || !(wanted.view in VIEWS))) return location.replace(to((chosen ?? last).id, 'sprangskiss'));

  const view = chosen ? wanted.view : GARAGE;
  if (chosen) {
    if (!loaded.has(chosen.id)) loaded.set(chosen.id, await getJson(`/api/cars/${chosen.id}`));
    if (location.hash && parse(location.hash).car !== chosen.id) return; // already on the way somewhere else
    car = loaded.get(chosen.id);
    localStorage.setItem('car', car.id);
    chat.show(car);
  } else chat.close();

  drawBar(view);
  document.title = chosen ? `${car.plate.slice(0, 3)} ${car.plate.slice(3)} ${VIEWS[view]}` : 'Garaget';
  for (const [key, p] of Object.entries(pages)) p.element.hidden = key !== view;
  if (view === GARAGE) pages[view].show(cars);
  else if (view === 'sprangskiss') await pages[view].show(car, wanted.query.del);
  else pages[view].show(car, wanted.query);
}

window.addEventListener('hashchange', route);
// A link to the part that is already chosen does not change the address, but the car may have been
// turned and zoomed since.
document.addEventListener('click', (e) => e.target.closest('a[href^="#"]')?.getAttribute('href') === location.hash && route());
await route();
