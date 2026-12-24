// Wheels and brakes. Front and rear corners share the same shapes.

export function wheels(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { merge, mv, rot, box, cyl, ring, lathe, extrude, disc, loft, around, bolts, pipe, geometry, lettering } = kit;
  const FRONT = { x: 0, y: 321, z: 794, name: 'fram', id: 'fram' };
  const REAR = { x: 2776, y: 321, z: 792, name: 'bak', id: 'bak' };
  ctx.axles = { FRONT, REAR };

  // ---- tyre 205/60 R16, modelled around z = 0 with the outside towards +z
  const R = 325;
  const side = [[204, -80], [212, -91], [232, -100], [262, -104], [290, -99], [306, -91], [314, -82]];
  const tread = [[317, -70], [317.5, 0], [317, 70]];
  const outer = side.map(([r, z]) => [r, -z]).reverse();
  const carcass = lathe([[204, -80], ...side.slice(1), ...tread, ...outer, [206, 60], [288, 74], [300, 0], [288, -74], [206, -60], [204, -80]], { axis: 'z', seg: 72, crease: 50 });
  const blocks = () => {
    const P = [];
    const N = [];
    const I = [];
    const quad = (a, b, c, d) => {
      const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
      const v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
      const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      const l = Math.hypot(...n) || 1;
      const k = P.length / 3;
      P.push(...a, ...b, ...c, ...d);
      for (let i = 0; i < 4; i++) N.push(n[0] / l, n[1] / l, n[2] / l);
      I.push(k, k + 1, k + 2, k, k + 2, k + 3);
    };
    const rows = [[-94, -58, 64, 0.35, 311], [-50, -19, 64, 0.8, R], [-13, 13, 32, 0, R], [19, 50, 64, -0.8, R], [58, 94, 64, -0.35, 311]];
    for (const [z0, z1, count, skew, shoulder] of rows) {
      const step = (2 * Math.PI) / count;
      for (let i = 0; i < count; i++) {
        const a0 = i * step;
        const a1 = a0 + step * (count === 32 ? 0.93 : 0.8);
        const at = (a, z, r) => [Math.cos(a) * r, Math.sin(a) * r, z];
        const s0 = (skew * step) / 2;
        const rl = z0 < -80 ? shoulder : R;
        const rh = z1 > 80 ? shoulder : R;
        const lo = [at(a0 - s0, z0, 306), at(a1 - s0, z0, 306), at(a1 + s0, z1, 306), at(a0 + s0, z1, 306)];
        const hi = [at(a0 - s0, z0, rl), at(a1 - s0, z0, rl), at(a1 + s0, z1, rh), at(a0 + s0, z1, rh)];
        quad(hi[0], hi[1], hi[2], hi[3]);
        for (let k = 0; k < 4; k++) quad(lo[k], lo[(k + 1) % 4], hi[(k + 1) % 4], hi[k]);
      }
    }
    return geometry(P, N, I);
  };
  const text = [];
  for (const [word, start] of [['205/60R16', 62], ['205/60R16', 242]]) {
    [...word].forEach((ch, k) => text.push(rot(mv(lettering(ch, 17, { stroke: 3, depth: 1.6 }), 0, 262, 103.6), 0, 0, start - k * 4.4 - 90)));
  }
  const tyre = merge(carcass, blocks(), text);

  // ---- alloy wheel 7 x 16, mounting face 50 mm outside the middle
  const barrel = lathe([
    [203, -96], [214, -99], [216, -93], [206, -86], [203, -72], [193, -58], [178, -30], [178, 30], [186, 52], [202, 66], [205, 84], [214, 92], [216, 99], [209, 99], [199, 90], [193, 70], [176, 44], [170, 30], [170, -30], [184, -62], [195, -76], [203, -96],
  ], { axis: 'z', seg: 72, crease: 40 });
  // Ten spokes in pairs, one on either side of each bolt. A pair points along +y here:
  // [distance from the hub, middle of the spoke, its width, height of the face]. The ends follow the rim.
  const SPOKE = [[50, 35, 23, 77], [74, 36, 25, 79.5], [92, 37, 27, 80], [126, 39.5, 31.5, 83], [164, 42, 37, 88], [198, 44, 42, 94.5], [213, 45, 44, 98.5]];
  const spoke = (side) => loft(SPOKE.map(([r, x, w, z]) => {
    const [a, b] = [x - w / 2, x + w / 2];
    return [[a, z - 34], [a, z - 3], [a + 3, z], [b - 10, z - 0.5], [b - 2, z - 6], [b + 1.5, z - 32]].map(([u, h]) => [u * side, Math.sqrt(r * r - u * u), h]);
  }), { crease: 24 });
  const pcd = 54;
  const holes = Array.from({ length: 5 }, (_, i) => [pcd * Math.cos(((126 + i * 72) * Math.PI) / 180), pcd * Math.sin(((126 + i * 72) * Math.PI) / 180)]);
  const hub = [
    mv(extrude(disc(0, 0, 74, 60), 28, { bevel: 1, holes: [disc(0, 0, 32, 40), ...holes.map(([x, y]) => disc(x, y, 16, 28))] }), 0, 0, 66),
    // The bottom of each pocket, which the bolt head presses against.
    holes.map(([x, y]) => mv(ring(17, 7.5, 8, 'z', { seg: 24 }), x, y, 56)),
  ];
  const rim = merge(barrel, hub, around(merge(spoke(1), spoke(-1)), 5, 'z', 36));
  const nuts = bolts(holes.map(([x, y]) => [x, y, 60]), 15, 46, '+z');
  const cap = {
    satin: [mv(lathe([[0, 82], [24, 82], [31, 79], [32.5, 74], [32.5, 60]], { axis: 'z', seg: 40 }), 0, 0, 0)],
    chrome: [mv(ring(18, 13.5, 2.4, 'z', { seg: 36 }), 0, 0, 82.6), mv(rot(box(3, 9, 2, 0.4), 0, 0, -45), 14.5, 14.5, 82.6)],
    blue: mv(box(38, 9, 2.6, 0.8), 0, 0, 83.4),
  };
  const valve = rot(mv(rot(merge(cyl(4, 34, 'y'), mv(cyl(5.5, 10, 'y'), 0, 18, 0)), 62, 0, 0), 0, 186, 84), 0, 0, 0);

  for (const ax of [FRONT, REAR]) {
    const at = (g) => mv(g, ax.x, ax.y, ax.z);
    const w = model.sides('hjul', ax === FRONT ? apart.frontWheels : apart.rearWheels);
    const n = ax.name;
    w.add(`dack_${ax.id}`, `Däck ${n}`, { rubber: at(tyre.clone()) }, { ex: [0, 0, 0], page: 426, info: '205/60 R16 96H. Rekommenderat tryck är 230 kPa upp till 160 km/h, eller 260 kPa för lägre förbrukning (ECO).' });
    w.add(`falg_${ax.id}`, `Fälg ${n}`, { alloy: at(rim.clone()) }, { ex: [0, 0, 460], page: 422, info: '7Jx16 med inpressning 50 mm. Tio ekrar i fem par, ett par runt varje bult. Fem bultar på delningscirkeln 108 mm.' });
    w.add(`hjulbultar_${ax.id}`, `Hjulbultar ${n}`, { steel: at(nuts.clone()) }, { ex: [0, 0, 760], page: 322, info: 'Fem bultar M14x1,5 per hjul. Dras korsvis med 140 Nm.' });
    w.add(`navkapsel_${ax.id}`, `Navkapsel ${n}`, Object.fromEntries(Object.entries(cap).map(([m, g]) => [m, at(merge(g).clone())])), { ex: [0, 0, 900] });
    w.add(`ventil_${ax.id}`, `Däckventil ${n}`, { rubber: at(valve.clone()) }, { ex: [0, 0, 620], page: 329 });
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
    alu: [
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
