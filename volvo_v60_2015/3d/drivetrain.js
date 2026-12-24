// Clutch, six-speed manual gearbox (MMT6), differential and drive shafts.

export function drivetrain(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { mv, rot, box, cyl, ring, lathe, extrude, disc, loft, pipe, rod, bolts, gear, coil, bellows, aim, atZ, around, ball } = kit;
  const { X, Y } = ctx.engine;
  const cz = (r, x, y, z0, z1, o) => mv(cyl(r, Math.abs(z1 - z0), 'z', o), x, y, (z0 + z1) / 2);
  const tz = (ro, ri, x, y, z0, z1, o) => mv(ring(ro, ri, Math.abs(z1 - z0), 'z', o), x, y, (z0 + z1) / 2);
  // Shaft positions: input, two output shafts and the differential.
  const UPPER = [X + 86, Y + 62];
  const LOWER = [X + 62, Y - 84];
  const DIFF = [18, 318];

  // ================================================================ clutch
  const c = model.group('drivlina', apart.clutch);
  c.add('svanghjul', 'Tvåmassesvänghjul', {
    iron: [tz(118, 30, X, Y, 4, 18, { seg: 56 }), tz(118, 70, X, Y, 24, 42, { seg: 56 })],
    steel: [mv(gear(116, 125, 11, { bore: 117, depth: 5 }), X, Y, 12), bolts(Array.from({ length: 8 }, (_, i) => [X + 26 * Math.cos((i * Math.PI) / 4), Y + 26 * Math.sin((i * Math.PI) / 4), 18]), 9, 24, '+z')],
    zinc: Array.from({ length: 2 }, (_, k) => rot(kit.torus(92, 8, 'z', { seg: 40, radial: 8, arc: 160 }), 0, 0, 10 + k * 180)).map((g) => mv(g, X, Y, 22)),
  }, { ex: [0, 0, 0], info: 'Två massor med fjädrar emellan som dämpar dieselns ryck. Kuggkransen används av startmotorn.' });
  const splines = around(mv(box(3, 2.4, 22, 0.4), 12.5, 0, 0), 12);
  c.add('kopplingslamell', 'Kopplingslamell', {
    foam: [tz(114, 76, X, Y, 45, 48.5, { seg: 56 }), tz(114, 76, X, Y, 50.5, 54, { seg: 56 })],
    steel: [tz(80, 20, X, Y, 48.5, 50.5, { seg: 40 }), tz(22, 13, X, Y, 40, 62), mv(splines, X, Y, 51)],
    zinc: Array.from({ length: 6 }, (_, i) => mv(rot(mv(coil(8, 2, 34, 6, { perTurn: 12, radial: 5 }), 0, -17, 0), 0, 0, i * 60), X + 48 * Math.cos((i * Math.PI) / 3), Y + 48 * Math.sin((i * Math.PI) / 3), 49.5)),
  }, { ex: [0, 0, 130], info: 'Slitdel. Slirar kopplingen stiger varvtalet utan att bilen accelererar.' });
  const fingers = around(extrude([[34, -3.4], [92, -9], [92, 9], [34, 3.4]], 2.4, { bevel: 0 }), 18);
  c.add('tryckplatta', 'Tryckplatta', {
    iron: tz(116, 78, X, Y, 56, 70, { seg: 56 }),
    black_steel: mv(lathe([[60, 34], [92, 30], [118, 12], [126, 0], [136, 0], [136, -3], [124, -3], [115, 10], [90, 27], [60, 31], [60, 34]], { axis: 'z', seg: 56 }), X, Y, 72),
    steel: [mv(fingers, X, Y, 98), bolts(Array.from({ length: 6 }, (_, i) => [X + 131 * Math.cos((i * Math.PI) / 3 + 0.3), Y + 131 * Math.sin((i * Math.PI) / 3 + 0.3), 72]), 8, 22, '+z')],
  }, { ex: [0, 0, 260], info: 'Tallriksfjädern pressar lamellen mot svänghjulet.' });
  c.add('urtrampningslager', 'Urtrampningslager med slavcylinder', { alu: [tz(46, 22, X, Y, 118, 146), mv(box(30, 40, 24, 4), X - 40, Y + 44, 132)], steel: tz(38, 22, X, Y, 102, 118), rubber: tz(40, 24, X, Y, 114, 120), plastic: pipe([[X - 40, Y + 60, 132], [X - 60, Y + 130, 134], [X - 40, Y + 200, 150]], 5) }, { ex: [0, 0, 390], info: 'Trycks fram hydrauliskt när du trampar ner kopplingen. Delar vätska med bromsarna.', page: 362 });

  // ================================================================ gearbox
  const g = model.group('drivlina', apart.gearbox);
  const shell = (z, grow, n = 40) => {
    // Outline that wraps the shafts: the convex hull of four circles.
    const circles = [[X, Y, 70], [...UPPER, 78], [...LOWER, 74], [...DIFF, 112]].map(([x, y, r]) => [x, y, r + grow]);
    const cx = -70;
    const cy = 385;
    return atZ(z, Array.from({ length: n }, (_, i) => {
      const a = (i / n) * 2 * Math.PI;
      const d = [Math.cos(a), Math.sin(a)];
      let best = 0;
      for (const [x, y, r] of circles) {
        const px = x - cx;
        const py = y - cy;
        const along = px * d[0] + py * d[1];
        const off = Math.abs(px * d[1] - py * d[0]);
        if (off < r) best = Math.max(best, along + Math.sqrt(r * r - off * off));
      }
      return [cx + d[0] * best, cy + d[1] * best];
    }));
  };
  const bell = (z, r, n = 40) => atZ(z, Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    const hull = shell(0, 14, n)[i];
    const p = [X + r * Math.cos(a), Y + r * Math.sin(a)];
    const dh = Math.hypot(hull[0] + 70, hull[1] - 385);
    const dp = Math.hypot(p[0] + 70, p[1] - 385);
    return dh > dp ? [hull[0], hull[1]] : p;
  }));
  const ribs = (z0, z1, grow) => [20, 65, 110, 155, 200, 245, 290, 335].map((deg) => {
    const i = Math.round((deg / 360) * 40) % 40;
    const a = shell(z0, grow)[i];
    const b = shell(z1, grow)[i];
    return rod(a, b, 5, { radial: 6 });
  });
  g.add('kopplingskapa', 'Kopplingskåpa', { alu: [loft([bell(0, 156), bell(14, 156), bell(16, 148), bell(70, 142), shell(118, 16), shell(128, 26), shell(138, 26)], { caps: false, crease: 34 }), tz(62, 24, X, Y, 124, 134)], steel: bolts([[X - 146, Y + 40, 12], [X - 110, Y - 112, 12], [X + 30, Y + 152, 12], [X - 60, Y + 148, 12]], 12, 40, '+z') }, { ex: [0, 0, -330], info: 'Skruvas mot motorblocket och skyddar kopplingen.' });
  g.add('vaxellada_hus', 'Växellådshus', { alu: [loft([shell(140, 26), shell(150, 26), shell(153, 14), shell(330, 8), shell(352, -8)], { caps: false, crease: 34 }), ribs(156, 330, 12)] }, { ex: [0, 0, 420], page: 413, info: 'Växellåda MMT6 med sex växlar. Rymmer cirka 1,7 liter växellådsolja (BOT 350 M3).' });
  g.add('vaxellada_lock', 'Växellådans gavel', { alu: loft([shell(353, -8), shell(362, -8), shell(378, -26), shell(384, -44)], { crease: 34 }), steel: bolts([0, 5, 10, 15, 20, 25, 30, 35].map((i) => shell(362, -14)[i]), 7, 20, '+z') }, { ex: [0, 0, 640] });

  // Gears: [z, teeth in, teeth out, output shaft]
  const pairs = [
    ['1', 176, 24, 74, LOWER], ['2', 214, 34, 72, LOWER], ['3', 262, 46, 66, UPPER], ['4', 300, 54, 58, UPPER], ['5', 322, 58, 52, LOWER], ['6', 338, 62, 48, UPPER],
  ];
  const gears = g.group([0, 0, 40]);
  const input = [cz(14, X, Y, 60, 350), cz(11, X, Y, 36, 62)];
  gears.add('ingaende_axel', 'Ingående axel', { steel: [input, pairs.map(([, z, r1]) => mv(gear(Math.round(r1 * 0.55), r1, 15, { bore: 13, depth: 5 }), X, Y, z)), tz(31, 14, X, Y, 140, 154), tz(28, 14, X, Y, 346, 358)] }, { ex: [0, 40, 0], info: 'Tar emot kraften från kopplingen.' });
  const shaftParts = (axis, z0, z1) => [cz(16, ...axis, z0, z1), tz(36, 16, ...axis, 136, 152), tz(32, 16, ...axis, 344, 358), mv(gear(17, 26, 30, { bore: 10, depth: 6 }), ...axis, 158 - 10)];
  gears.add('utgaende_axel_undre', 'Utgående axel, undre', { steel: shaftParts(LOWER, 130, 356) }, { ex: [60, -190, 0], info: 'Bär en del av kugghjulen. Två utgående axlar gör växellådan kort nog att sitta på tvären.' });
  gears.add('utgaende_axel_ovre', 'Utgående axel, övre', { steel: shaftParts(UPPER, 130, 356) }, { ex: [110, 190, 0], info: 'Bär resten av kugghjulen.' });
  for (const [n, z, , r2, axis] of pairs) {
    const low = axis === LOWER;
    gears.add(`kugghjul_${n}`, `Kugghjul, ${n}:ans växel`, { steel: [mv(gear(Math.round(r2 * 0.55), r2, 15, { bore: 18, depth: 5 }), ...axis, z), mv(gear(36, 30, 6, { bore: 18, depth: 2.4 }), ...axis, z + 10)] }, { ex: [low ? 60 : 110, low ? -330 : 330, 0] });
  }
  const sync = (id, name, axis, z, ex) => gears.add(id, name, { brass: [tz(33, 27, ...axis, z - 14, z - 9), tz(33, 27, ...axis, z + 9, z + 14)], steel: [mv(gear(36, 36, 13, { bore: 28, depth: 2 }), ...axis, z), tz(41, 35, ...axis, z - 6, z - 2.5), tz(41, 35, ...axis, z + 2.5, z + 6)] }, { ex, info: 'Bromsar in kugghjulen till samma fart innan växeln läggs i. Skrap vid växling kan bero på slitna synkringar.' });
  sync('synkring_12', 'Synkronisering 1–2', LOWER, 195, [60, -470, 0]);
  sync('synkring_34', 'Synkronisering 3–4', UPPER, 281, [110, 470, 0]);
  gears.add('backhjul', 'Backdrev', { steel: [mv(gear(24, 38, 15, { bore: 9, depth: 5 }), X + 130, Y - 10, 238), cz(9, X + 130, Y - 10, 210, 266)] }, { ex: [330, 40, 0], info: 'Ett extra kugghjul vänder rotationen, så att bilen går bakåt.' });
  const fork = (axis, z, turn) => mv(rot(extrude(forkShape(42, 50), 7, { bevel: 1 }), 0, 0, turn), ...axis, z);
  function forkShape(r0, r1) {
    const p = [];
    for (let i = 0; i <= 14; i++) p.push([r1 * Math.cos((i / 14) * Math.PI), r1 * Math.sin((i / 14) * Math.PI)]);
    p.push([-r0, 0]);
    for (let i = 14; i >= 0; i--) p.push([r0 * Math.cos((i / 14) * Math.PI), r0 * Math.sin((i / 14) * Math.PI)]);
    return p;
  }
  gears.add('vaxelgafflar', 'Växelgafflar', { brass: [fork(LOWER, 195, -110), fork(UPPER, 281, 20)], steel: [cz(7, X + 150, Y + 132, 150, 340), cz(7, X + 20, Y - 150, 150, 340), mv(box(16, 44, 12, 2), X + 128, Y + 118, 281), mv(box(44, 14, 12, 2), X + 40, Y - 144, 195)] }, { ex: [250, 160, 0], info: 'Flyttar synkringarna när du rör växelspaken.' });

  // Differential
  const d = g.group([330, -160, 60]);
  d.add('kronhjul', 'Kronhjul', { steel: mv(gear(68, 106, 26, { bore: 62, depth: 6 }), ...DIFF, 156), black_steel: bolts(Array.from({ length: 8 }, (_, i) => [DIFF[0] + 72 * Math.cos((i * Math.PI) / 4), DIFF[1] + 72 * Math.sin((i * Math.PI) / 4), 143]), 10, 20, '-z') }, { ex: [0, 0, -140], info: 'Sista utväxlingen innan drivaxlarna.' });
  d.add('differentialhus', 'Differentialhus', { iron: [mv(lathe([[24, -62], [34, -62], [34, -34], [80, -26], [80, -14], [60, -10], [60, 40], [40, 52], [34, 54], [34, 78], [24, 78], [24, -62]], { axis: 'z', seg: 40 }), DIFF[0], DIFF[1], 182), tz(46, 34, ...DIFF, 122, 138), tz(46, 34, ...DIFF, 242, 258)] }, { ex: [0, 0, 60], info: 'Låter hjulen snurra olika fort i kurvor.' });
  const bevelGear = (r, h) => lathe([[8, 0], [r, 0], [r, 5], [r * 0.62, h], [8, h], [8, 0]], { axis: 'y', seg: 18, crease: 10 });
  d.add('differentialdrev', 'Differentialdrev', { steel: [aim(bevelGear(36, 18), [...DIFF, 212], [...DIFF, 190]), aim(bevelGear(36, 18), [...DIFF, 160], [...DIFF, 182]), aim(bevelGear(24, 16), [DIFF[0], DIFF[1] + 40, 186], [DIFF[0], DIFF[1], 186]), aim(bevelGear(24, 16), [DIFF[0], DIFF[1] - 40, 186], [DIFF[0], DIFF[1], 186]), rod([DIFF[0], DIFF[1] - 52, 186], [DIFF[0], DIFF[1] + 52, 186], 8)] }, { ex: [230, 0, 60], info: 'Fyra koniska kugghjul fördelar kraften mellan vänster och höger hjul.' });

  // Gear change
  const s = model.group('drivlina', apart.gearbox);
  s.add('vaxelforare', 'Växelförare', { alu: [mv(cyl(30, 60, 'y', { seg: 28 }), X + 40, 560, 250), mv(box(90, 14, 80, 4), X + 40, 536, 250)], black_steel: [mv(box(96, 10, 16, 3), X + 76, 600, 250), mv(box(16, 10, 90, 3), X + 40, 612, 286), mv(ball(8), X + 122, 610, 250), mv(ball(8), X + 40, 622, 326)] }, { ex: [0, 420, 60] });
  s.add('vaxellada_plugg', 'Pluggar för växellådsolja', { steel: [mv(rot(kit.bolt(14, 14, { flange: true }), 0, 0, -90), DIFF[0] + 118, 330, 220), mv(rot(kit.bolt(14, 14, { flange: true }), 180, 0, 0), DIFF[0] + 10, 206, 220)] }, { ex: [300, -330, 420] });
  s.add('vaxellada_faste', 'Växellådsfäste', { alu: mv(box(120, 22, 90, 6), X + 90, 640, 390), rubber: mv(cyl(40, 50, 'y', { seg: 28 }), X + 90, 668, 420), black_steel: mv(box(150, 8, 70, 3), X + 90, 696, 430) }, { ex: [0, 330, 760], info: 'Vänster upphängning för motor och växellåda.' });

  // ================================================================ drive shafts
  const wheelY = 321;
  const shafts = model.sides('drivlina', apart.driveshafts);
  const boot = (a, b, r1, r2) => aim(bellows(r1, r2, Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]), 6, 'y', { depth: 0.16, seg: 28 }), a, b);
  shafts.add('drivknut_inre', 'Inre drivknut', { steel: [cz(40, ...DIFF, 286, 344, { seg: 32 }), cz(17, ...DIFF, 236, 290), tz(26, 17, ...DIFF, 272, 286)] }, { ex: [0, 0, -190], info: 'Tripodled som tillåter att axeln ändrar längd när fjädringen arbetar.' });
  shafts.add('damask_inre', 'Drivaxeldamask, inre', { rubber: boot([18, 318, 344], [14, 318.5, 440], 39, 17), zinc: [tz(41, 39, 18, 318, 344, 350), aim(ring(17, 15.5, 5, 'y'), [14, 318.5, 440], [12, 319, 500])] }, { ex: [0, 90, -110], info: 'Håller kvar fettet. En sprucken damask förstör snabbt drivknuten och är en vanlig anmärkning vid besiktning.' });
  shafts.add('drivaxel', 'Drivaxel', { black_steel: [rod([...DIFF, 330], [2, 320.6, 664], 13, { radial: 18 }), mv(cyl(21, 40, 'z', { seg: 24 }), 9, 319.4, 520)] }, { ex: [0, 0, 0] });
  shafts.add('damask_yttre', 'Drivaxeldamask, yttre', { rubber: boot([2, 320.7, 668], [7, 320, 572], 41, 17), zinc: [tz(43, 41, 2, 320.7, 662, 668)] }, { ex: [0, 90, 110] });
  shafts.add('drivknut_yttre', 'Yttre drivknut', { steel: [mv(lathe([[0, 0], [38, 0], [43, 10], [43, 40], [30, 54], [16, 58], [15, 128], [10, 130], [0, 130]], { axis: 'z', seg: 36 }), 0, wheelY, 668)], black_steel: mv(extrude(disc(0, 0, 19, 6), 14), 0, wheelY, 806) }, { ex: [0, 0, 190], info: 'Kulled som klarar stora vinklar. Klickar den i skarpa svängar är den på väg att ta slut.' });
  model.group('drivlina', apart.middleShaft).add('mellanaxel_hoger', 'Mellanaxel med stödlager', { black_steel: rod([18, 318, 40], [18, 318, -276], 15, { radial: 18 }), steel: tz(34, 15, 18, 318, -246, -226), alu: [tz(46, 34, 18, 318, -248, -224), mv(box(70, 40, 18, 4), -24, 336, -236)] }, { ex: [0, 0, 60], info: 'Motorn sitter till höger och differentialen till vänster om mitten. Den extra axeln gör att drivaxlarna blir ungefär lika långa.' });

  // ================================================================ starter
  model.group('motor', apart.engine).add('startmotor', 'Startmotor', { black_steel: [cz(36, X - 154, Y + 44, -150, -30, { seg: 28 }), cz(22, X - 154, Y + 96, -128, -44, { seg: 24 })], alu: [cz(40, X - 154, Y + 44, -30, 0, { seg: 28 }), mv(box(30, 60, 14, 4), X - 154, Y + 80, -26)], steel: [mv(gear(10, 14, 18, { bore: 5, depth: 4 }), X - 138, Y + 40, 12)], copper: [mv(cyl(4, 16, 'z'), X - 154, Y + 104, -134)] }, { ex: [-420, 0, 160], system: 'el', info: 'Drar runt svänghjulet när motorn startar.' });
}
