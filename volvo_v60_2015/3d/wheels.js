// Wheels and brakes. Front and rear corners share the same shapes.

import { alloy } from './rim.js';
import { tyreShape } from './tyre.js';

export function wheels(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { merge, mv, rot, box, cyl, ring, lathe, extrude, disc, around, pipe } = kit;
  const FRONT = { x: 10, y: 321, z: 782, name: 'fram', id: 'fram' };
  const REAR = { x: 2778, y: 321, z: 784, name: 'bak', id: 'bak' };
  ctx.axles = { FRONT, REAR };

  const tyre = tyreShape(kit);
  // ---- alloy wheel 7 x 16, mounting face 50 mm outside the middle
  const { rim, nuts, cap, polar } = alloy(kit);
  const stem = (r) => { const [x, y] = polar(r, 72); return (g) => mv(g, x, y, 0); };
  const valve = Object.fromEntries(Object.entries({
    rubber: lathe([[8.6, 48], [8.2, 56], [6.4, 60], [5.2, 68], [4.4, 69]], { axis: 'z', seg: 18 }),
    iron: mv(cyl(3.6, 24, 'z', { seg: 14 }), 0, 0, 74),
    dark: mv(cyl(4.6, 13, 'z', { seg: 14, bevel: 1.2 }), 0, 0, 90),
  }).map(([m, g]) => [m, stem(183.5)(g)]));

  for (const ax of [FRONT, REAR]) {
    const at = (g) => mv(g, ax.x, ax.y, ax.z);
    const w = model.sides('hjul', ax === FRONT ? apart.frontWheels : apart.rearWheels);
    const n = ax.name;
    w.add(`dack_${ax.id}`, `Däck ${n}`, { tyre: at(tyre.clone()) }, { turn: ax.x, ex: [0, 0, 0], page: 426, info: '205/60 R16 96H. Rekommenderat tryck är 230 kPa upp till 160 km/h, eller 260 kPa för lägre förbrukning (ECO).' });
    w.add(`falg_${ax.id}`, `Fälg ${n}`, { alloy: at(rim.clone()) }, { turn: ax.x, ex: [0, 0, 460], page: 422, info: '7Jx16 med inpressning 50 mm. Tio ekrar i fem par, ett par runt varje bult. Fem bultar på delningscirkeln 108 mm.' });
    w.add(`hjulbultar_${ax.id}`, `Hjulbultar ${n}`, { steel: at(nuts.clone()) }, { turn: ax.x, ex: [0, 0, 760], page: 322, info: 'Fem bultar M14x1,5 per hjul. Dras korsvis med 140 Nm.' });
    w.add(`navkapsel_${ax.id}`, `Navkapsel ${n}`, Object.fromEntries(Object.entries(cap).map(([m, g]) => [m, at(merge(g).clone())])), { turn: ax.x, ex: [0, 0, 900] });
    w.add(`ventil_${ax.id}`, `Däckventil ${n}`, Object.fromEntries(Object.entries(valve).map(([m, g]) => [m, at(g.clone())])), { turn: ax.x, ex: [0, 0, 620], page: 329 });
  }

  // ---- brakes
  const vented = (r, hat, thick, face) => {
    const plate = (z) => ring(r, r * 0.6, 8, 'z', { seg: 72, bevel: 0.8 }).translate(0, 0, z);
    const vanes = around(mv(box(r * 0.34, 5, thick - 14, 0.5), r * 0.8, 0, 0), 36);
    const bell = lathe([[33, face], [hat, face], [hat + 6, face - 6], [hat + 6, thick / 2 - 4], [r * 0.62, thick / 2 - 4], [r * 0.62, thick / 2 - 10], [hat, thick / 2 - 10], [hat, face - 8], [33, face - 8], [33, face]], { axis: 'z', seg: 48 });
    return { disc: [plate(-(thick / 2 - 4)), plate(thick / 2 - 4), vanes], iron: bell };
  };
  const plain = (r, hat, thick, face) => ({
    disc: ring(r, r * 0.62, thick, 'z', { seg: 72, bevel: 0.8 }),
    iron: lathe([[33, face], [hat, face], [hat + 6, face - 6], [hat + 6, thick / 2], [r * 0.64, thick / 2], [r * 0.64, -thick / 2], [hat, -thick / 2], [hat, face - 8], [33, face - 8], [33, face]], { axis: 'z', seg: 48 }),
  });
  const arc = (r0, r1, a, n = 14) => {
    const p = [];
    for (let i = 0; i <= n; i++) p.push([r1 * Math.cos(-a + (2 * a * i) / n), r1 * Math.sin(-a + (2 * a * i) / n)]);
    for (let i = n; i >= 0; i--) p.push([r0 * Math.cos(-a + (2 * a * i) / n), r0 * Math.sin(-a + (2 * a * i) / n)]);
    return p;
  };
  const caliper = (r, a, piston, depth) => ({
    iron: [
      mv(extrude(arc(r * 0.66, r + 18, a), 20, { r: 6 }), 0, 0, 30),
      mv(extrude(arc(r + 4, r + 20, a * 0.8), 86, { r: 3 }), 0, 0, -8),
      mv(extrude(arc(r * 0.62, r + 20, a * 0.8), 18, { r: 6 }), 0, 0, -44),
      mv(cyl(piston, depth, 'z', { seg: 32 }), r * 0.82, 0, -52 - depth / 2),
    ],
    steel: [mv(cyl(7, 96, 'z'), r * 0.72, r * a * 0.98, -46), mv(cyl(7, 96, 'z'), r * 0.72, -r * a * 0.98, -46)],
    rubber: mv(cyl(4.5, 14, 'x'), r + 6, 20, -66),
  });
  const pad = (r, a) => ({ foam: extrude(arc(r * 0.68, r - 3, a), 11, { r: 3 }), black_steel: mv(extrude(arc(r * 0.66, r + 3, a * 1.06), 5, { r: 3 }), 0, 0, 0) });
  const place = (body, turn, ...p) => Object.fromEntries(Object.entries(body).map(([m, g]) => [m, mv(rot(merge(g), 0, 0, turn), ...p)]));

  const corner = (ax, opt) => {
    const { r, thick, turn, name, id, face } = opt;
    const mid = ax.z + 50 - 8 - face; // the hat reaches the mounting face
    const b = model.sides('bromsar', ax === FRONT ? apart.frontBrakes : apart.rearBrakes);
    const discBody = thick > 20 ? vented(r, 78, thick, face) : plain(r, 78, thick, face);
    b.add(`bromsskiva_${id}`, `Bromsskiva ${name}`, place(discBody, 0, ax.x, ax.y, mid), { ex: [0, 0, 330], info: thick > 20 ? 'Ventilerad skiva: luft sugs in i mitten och slungas ut mellan de två ytorna.' : 'Massiv skiva.' });
    b.add(`stankplat_${id}`, `Stänkplåt ${name}`, { shield: mv(lathe([[58, 0], [r * 0.6, -10], [r + 6, -10], [r + 10, 4]], { axis: 'z', seg: 48, from: turn + 62, to: turn + 298 }), ax.x, ax.y, mid - 34) }, { ex: [0, 0, 60] });
    b.add(`bromsok_${id}`, `Bromsok ${name}`, place(caliper(r, 0.42, opt.piston, opt.depth), turn, ax.x, ax.y, mid), { ex: [opt.out, 90, 230], info: opt.info });
    b.add(`oksfaste_${id}`, `Fäste för bromsok ${name}`, place({ iron: [mv(extrude(arc(r * 0.6, r * 0.78, 0.6), 12, { r: 4 }), 0, 0, -36), rot(mv(extrude(arc(r * 0.7, r + 6, 0.05), 74, { r: 3 }), 0, 0, 0), 0, 0, 27), rot(mv(extrude(arc(r * 0.7, r + 6, 0.05), 74, { r: 3 }), 0, 0, 0), 0, 0, -27)] }, turn, ax.x, ax.y, mid), { ex: [opt.out * 0.6, 50, 130] });
    b.add(`belagg_${id}_yttre`, `Bromsbelägg ${name}, yttre`, place({ foam: mv(pad(r, 0.36).foam, 0, 0, thick / 2 + 6), black_steel: mv(pad(r, 0.36).black_steel, 0, 0, thick / 2 + 14) }, turn, ax.x, ax.y, mid), { ex: [opt.out * 0.55, 160, 480], info: 'Slitdel som pressas mot bromsskivan. Byts på båda sidor samtidigt.' });
    b.add(`belagg_${id}_inre`, `Bromsbelägg ${name}, inre`, place({ foam: mv(pad(r, 0.36).foam, 0, 0, -thick / 2 - 6), black_steel: mv(pad(r, 0.36).black_steel, 0, 0, -thick / 2 - 14) }, turn, ax.x, ax.y, mid), { ex: [opt.out * 0.55, 160, 180] });
    return { b, mid };
  };
  const f = corner(FRONT, { r: 150, thick: 26, turn: 168, name: 'fram', id: 'fram', face: 44, piston: 32, depth: 34, out: -260, info: 'Ok med en kolv som klämmer beläggen mot skivan.' });
  const q = corner(REAR, { r: 151, thick: 12, turn: 22, name: 'bak', id: 'bak', face: 46, piston: 24, depth: 46, out: 260, info: 'Oket har en inbyggd elmotor för parkeringsbromsen.' });
  q.b.add('pbroms_motor', 'Elmotor, parkeringsbroms', place({ plastic: [mv(cyl(22, 74, 'z'), 124, 36, -92), mv(box(46, 78, 26, 6), 124, 18, -72)] }, 22, REAR.x, REAR.y, q.mid), { ex: [330, 90, 90], system: 'el', page: 296, info: 'Parkeringsbromsen är elektrisk och styrs med ett reglage till vänster om ratten.' });
  f.b.add('bromsslang_fram', 'Bromsslang fram', { rubber: pipe([[-124, 380, 700], [-150, 440, 640], [-120, 500, 580], [-90, 520, 530]], 5.5) }, { ex: [-260, 200, -80] });
  q.b.add('bromsslang_bak', 'Bromsslang bak', { rubber: pipe([[2900, 384, 690], [2870, 440, 640], [2820, 450, 590], [2800, 420, 540]], 5.5) }, { ex: [260, 200, -80] });
  for (const [ax, id] of [[FRONT, 'fram'], [REAR, 'bak']]) {
    model.sides('el', [ax === FRONT ? -320 : 380, 0, 700]).add(`abs_givare_${id}`, `ABS-givare ${id}`, { plastic: [mv(cyl(7, 34, 'z'), ax.x + 40, ax.y + 46, ax.z - 78), pipe([[ax.x + 40, ax.y + 46, ax.z - 96], [ax.x + 70, ax.y + 110, ax.z - 150], [ax.x + 60, ax.y + 210, ax.z - 190]], 3)] }, { ex: [0, 220, 0], info: 'Mäter hjulets fart för ABS, antisladd och hastighetsmätare.', page: 294 });
  }
}
