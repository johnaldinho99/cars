// The systems a car is divided into. Parts name them by key, the page shows the text.
export const SYSTEMS = {
  kaross: 'Kaross',
  glas: 'Rutor',
  belysning: 'Belysning',
  stomme: 'Karosstomme',
  interior: 'Interiör',
  sakerhet: 'Säkerhet',
  motor: 'Motor',
  drivlina: 'Koppling och växellåda',
  kylning: 'Kylning',
  klimat: 'Klimat',
  bransle: 'Bränsle',
  avgas: 'Avgas',
  chassi: 'Fjädring och styrning',
  bromsar: 'Bromsar',
  hjul: 'Hjul',
  dragkrok: 'Dragkrok',
  el: 'El',
  takracke: 'Takräcke',
  takbox: 'Takbox',
};

/** What can be taken off the car, and what each thing rests on. The page starts without them. */
export const EXTRAS = { takracke: null, takbox: 'takracke' };

/**
 * Switches a system on or off in a set of hidden systems.
 * An extra brings along what it rests on, and what rests on it goes when it goes.
 */
export function toggle(hidden, key) {
  const next = new Set(hidden);
  if (next.has(key)) {
    for (let k = key; k; k = EXTRAS[k]) next.delete(k);
  } else {
    next.add(key);
    for (const [k, base] of Object.entries(EXTRAS)) if (next.has(base)) next.add(k);
  }
  return next;
}
