// All cars, and how to add one more.
import { fill, h, plate } from './dom.js';
import { to } from './links.js';

export function createGarage() {
  const inner = h('div', { class: 'sheet-inner' });
  const element = h('section', { class: 'sheet garage' }, inner);

  const card = (car) =>
    h('a', { class: 'car-card', href: to(car.id, 'sprangskiss') },
      plate(car.plate),
      h('h2', null, `${car.name} ${car.engine ?? ''}`.trim()),
      h('p', null, [car.label, `årsmodell ${car.modelYear}`, car.has3d ? null : 'ingen 3D-modell än'].filter(Boolean).join(', ')));

  return {
    element,
    show(cars) {
      fill(inner,
        h('h1', null, 'Välj bil'),
        h('div', { class: 'car-cards' }, cars.map(card)),
        h('section', { class: 'prose' },
          h('h2', null, 'Lägg till en bil'),
          h('p', null, 'Varje bil har en egen mapp i repot. Skapa den i terminalen med märke, modell, årsmodell och registreringsnummer:'),
          h('pre', null, 'npm run new-car -- volvo_v70_2012 ABC123 "Pappas bil"'),
          h('p', null, 'Fyll sedan i ', h('code', null, 'car.json'), ' och ', h('code', null, 'notes.md'), ' och ladda om sidan. Bilen får en egen flik här uppe.')),
      );
    },
  };
}
