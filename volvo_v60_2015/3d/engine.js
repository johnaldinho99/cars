// The D2 engine: D4162T, a 1.6 litre four-cylinder diesel mounted across the car.
// Bore 75 mm and stroke 88.3 mm are from page 407 of the owner's manual. The layout
// follows how this engine type is built, but castings and housings are simplified.

export function engine(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { mv, rot, box, cyl, ring, lathe, extrude, disc, rrect, sweep, loft, pipe, rod, bolt, bolts, belt, pulley, gear, coil, aim, atX, atY, atZ, lerp, around, torus, stick, lettering } = kit;

  // Crankshaft axis along z. Timing belt on the car's right side, gearbox on the left.
  const X = -175;
  const Y = 395;
  const DECK = 630;
  const BORE = 75;
  const THROW = 44.15;
  const ROD = 146;
  const CYL = [-345, -260, -175, -90];
  const UP = [1, -1, -1, 1]; // pistons 1 and 4 are at the top together
  const cz = (r, x, y, z0, z1, o) => mv(cyl(r, Math.abs(z1 - z0), 'z', o), x, y, (z0 + z1) / 2);
  const cy = (r, x, z, y0, y1, o) => mv(cyl(r, Math.abs(y1 - y0), 'y', o), x, (y0 + y1) / 2, z);
  const cx = (r, y, z, x0, x1, o) => mv(cyl(r, Math.abs(x1 - x0), 'x', o), (x0 + x1) / 2, y, z);
  const tz = (ro, ri, x, y, z0, z1, o) => mv(ring(ro, ri, Math.abs(z1 - z0), 'z', o), x, y, (z0 + z1) / 2);
  ctx.engine = { X, Y, DECK, CYL, cz, cy, cx, tz };

  const e = model.group('motor', apart.engine);
  const mid = -217; // middle of the cylinder block
  const LEN = 368;

  // ================================================================ block and bottom end
  const bores = CYL.map((z) => disc(X, z, BORE / 2 + 3.5, 32));
  const jacket = extrude([[X - 74, mid - LEN / 2], [X + 74, mid - LEN / 2], [X + 74, mid + LEN / 2], [X - 74, mid + LEN / 2]], DECK - 470, { axis: 'y', r: 26, bevel: 3, holes: bores });
  const wallL = [[-74, 478], [-112, 452], [-134, 420], [-136, 345], [-122, 345], [-120, 414], [-100, 442], [-70, 462]];
  const skirt = [wallL, wallL.map(([x, y]) => [-x, y])].map((p) => mv(extrude(p.map(([x, y]) => [X + x, y]), LEN, { bevel: 1 }), 0, 0, mid));
  const wallAt = (z) => {
    const half = [];
    for (let i = 0; i <= 12; i++) half.push([X + 29 * Math.cos((i / 12) * Math.PI), Y + 29 * Math.sin((i / 12) * Math.PI)]);
    return mv(extrude([[X - 128, 345], [X - 128, 424], [X - 96, 470], [X + 96, 470], [X + 128, 424], [X + 128, 345], [X + 29, 345], ...half, [X - 29, 345]], 20, { bevel: 1 }), 0, 0, z);
  };
  const mains = [-394, -302.5, -217.5, -132.5, -43];
  const blockRibs = [-320, -260, -200, -140, -80].flatMap((z) => [mv(box(7, 110, 7, 1), X - 78, 560, z), mv(box(7, 110, 7, 1), X + 78, 560, z)]);
  const plugs = [-300, -217, -134].map((z) => cx(17, 545, z, X + 70, X + 80));
  e.add('motorblock', 'Motorblock', {
    alu: [mv(jacket, 0, (470 + DECK) / 2, 0), skirt, mains.map(wallAt), blockRibs, mv(box(60, 90, 110, 8), X - 92, 545, -110), mv(box(46, 60, 80, 6), X - 96, 470, -330)],
    steel: plugs,
  }, { info: 'Fyra cylindrar i rad. Borrning 75 mm och slaglängd 88,3 mm ger 1 560 cm³.', page: 407 });
  CYL.forEach((z, i) => e.add(`cylinderfoder_${i + 1}`, `Cylinderfoder ${i + 1}`, { iron: mv(ring(BORE / 2 + 3.2, BORE / 2, 152, 'y', { seg: 48, bevel: 0.6 }), X, DECK - 77, z) }, { ex: [0, 170, 0], info: 'Slitstark yta som kolven glider mot.' }));
  e.add('ramlagerbrygga', 'Ramlagerbrygga', { alu: [mains.map((z) => {
    const half = [];
    for (let i = 0; i <= 12; i++) half.push([X - 29 * Math.cos((i / 12) * Math.PI), Y - 29 * Math.sin((i / 12) * Math.PI)]);
    return mv(extrude([[X - 128, 344], [X - 128, 316], [X + 128, 316], [X + 128, 344], [X + 60, 344], [X + 60, 392], [X + 29, 392], ...half.reverse(), [X - 29, 392], [X - 60, 392], [X - 60, 344]], 20, { bevel: 1 }), 0, 0, z);
  }), mv(box(20, 28, LEN, 3), X - 126, 330, mid), mv(box(20, 28, LEN, 3), X + 126, 330, mid)], steel: bolts(mains.flatMap((z) => [[X - 44, 316, z], [X + 44, 316, z]]), 11, 70, '-y') }, { ex: [0, -220, 0], info: 'Håller vevaxeln på plats underifrån.' });
  e.add('ramlager', 'Ramlager', { copper: mains.map((z) => tz(28.5, 25.5, X, Y, z - 9, z + 9, { seg: 36, bevel: 0.4 })) }, { ex: [0, -70, 0], info: 'Glidlager. Vevaxeln flyter på en tunn oljefilm.' });

  const web = (z, up) => {
    const s = up;
    const pts = [];
    for (let i = 0; i <= 14; i++) {
      const a = Math.PI + (i / 14) * Math.PI;
      pts.push([64 * Math.cos(a), s * (10 + 64 * Math.sin(a))]);
    }
    pts.push([34, s * 30], [25, s * 62], [0, s * 72], [-25, s * 62], [-34, s * 30]);
    return mv(extrude(pts, 14, { bevel: 1.5, crease: 40 }), X, Y, z);
  };
  const crank = [];
  CYL.forEach((z, i) => {
    crank.push(web(z - 21, UP[i]), web(z + 21, UP[i]), cz(23, X, Y + UP[i] * THROW, z - 16, z + 16));
  });
  mains.forEach((z) => crank.push(cz(25, X, Y, z - 15, z + 15)));
  crank.push(cz(19, X, Y, -462, -400), cz(37, X, Y, -30, -10), cz(16, X, Y, -12, 2));
  e.add('vevaxel', 'Vevaxel', { steel: crank }, { ex: [0, -130, 0], info: 'Gör om kolvarnas rörelse upp och ner till rotation. Motvikterna minskar vibrationerna.' });
  e.add('vevaxelgivare', 'Vevaxelgivare', { plastic: [cy(8, X + 90, -416, 392, 432), mv(box(22, 16, 30, 3), X + 90, 436, -416)] }, { ex: [120, -60, -160], system: 'el', info: 'Talar om för motorstyrningen hur vevaxeln står och hur fort den snurrar.' });

  // Pistons and rods
  CYL.forEach((z, i) => {
    const pin = Y + UP[i] * THROW;
    const wrist = pin + ROD;
    const top = wrist + 43;
    const n = i + 1;
    const g = e.group([0, 250 + (UP[i] > 0 ? 40 : 128), 0]);
    const r = BORE / 2 - 0.4;
    const bowl = lathe([[r - 9, -58], [r - 1, -58], [r, -52], [r, -17], [r - 3, -17], [r - 3, -14.5], [r, -14.5], [r, -12], [r - 3, -12], [r - 3, -9.8], [r, -9.8], [r, -7.6], [r - 3, -7.6], [r - 3, -5.4], [r, -5.4], [r, -0.8], [r - 0.8, 0], [24, 0], [25, -6], [20, -14], [9, -13], [0, -6], [0, -22], [r - 7, -26], [r - 7, -44], [r - 9, -58]], { axis: 'y', seg: 48, crease: 36 });
    g.add(`kolv_${n}`, `Kolv ${n}`, { alu: [mv(bowl, X, top, z), tz(15, 11, X, wrist, z - 32, z - 16), tz(15, 11, X, wrist, z + 16, z + 32)] }, { ex: [0, 0, 0], info: 'Gropen i kolvtoppen blandar luft och bränsle. Kompressionsförhållandet är 16,0:1.', page: 407 });
    g.add(`kolvringar_${n}`, `Kolvringar ${n}`, { steel: [-15.7, -10.9, -6.5].map((d, k) => mv(ring(r + 0.6, r - 2.8, 2, 'y', { seg: 48, bevel: 0.2 }), X, top + d + k * 0.1, z)) }, { ex: [0, 70, 0], info: 'Två kompressionsringar tätar mot förbränningen och en oljering skrapar ner oljan.' });
    g.add(`kolvbult_${n}`, `Kolvbult ${n}`, { steel: tz(11, 6, X, wrist, z - 30, z + 30) }, { ex: [0, 0, 0], info: 'Ledar kolven mot vevstaken.' });
    const beam = sweep([[X, pin + 30, z], [X, wrist - 14, z]], [[-13, -9], [13, -9], [13, -6], [4, -3], [4, 3], [13, 6], [13, 9], [-13, 9], [-13, 6], [-4, 3], [-4, -3], [-13, -6]], { up: [0, 0, 1], scale: (t) => 1 - 0.28 * t });
    g.add(`vevstake_${n}`, `Vevstake ${n}`, { steel: [beam, tz(35, 25, X, pin, z - 12, z + 12, { seg: 40 }), tz(18, 11.5, X, wrist, z - 11, z + 11), mv(box(16, 40, 22, 2), X - 34, pin, z), mv(box(16, 40, 22, 2), X + 34, pin, z)], copper: tz(25, 23.2, X, pin, z - 11, z + 11, { seg: 36, bevel: 0.3 }), black_steel: bolts([[X - 34, pin - 20, z], [X + 34, pin - 20, z]], 8, 44, '-y') }, { ex: [0, -210, 0], info: 'Överför kraften från kolven till vevaxeln. Vevlagret är delat och skruvat.' });
  });

  // Oil system
  // Down the outside, over the flange and back down the inside.
  const bowlOf = (list, t) => list.map(([y, w, d, dz]) => atY(y, rrect(w - 2 * t, d - 2 * t, 22 - t, X, mid + dz)));
  const outside = [[226, 178, 246, -30], [236, 190, 260, -30], [286, 214, 300, -20], [306, 250, LEN - 16, 0], [330, 262, LEN - 6, 0], [344, 268, LEN, 0]];
  const pan = loft([...bowlOf(outside, 0), ...bowlOf([[344, 244, LEN - 24, 0], [312, 244, LEN - 24, 0], [288, 214, 300, -20], [240, 190, 260, -30], [232, 180, 248, -30]], 5)], { crease: 34 });
  e.add('oljetrag', 'Oljetråg', { alu: pan, steel: [bolts(CYL.flatMap((z) => [[X - 128, 336, z], [X + 128, 336, z]]), 7, 22, '-y')] }, { ex: [0, -400, 0], page: 410, info: 'Rymmer cirka 3,8 liter olja inklusive filterbyte. Kvalitet ACEA A5/B5, viskositet 5W-30.' });
  e.add('oljeplugg', 'Oljeplugg', { steel: mv(rot(bolt(14, 18, { flange: true }), 0, 0, -90), X + 98, 252, -240), copper: mv(ring(11, 7.5, 2, 'x'), X + 97, 252, -240) }, { ex: [170, -430, 0], info: 'Här tappas oljan ur. Kopparbrickan byts varje gång.' });
  e.add('oljepump', 'Oljepump', { alu: [mv(extrude([[-64, -70], [64, -70], [78, -20], [70, 44], [34, 72], [-34, 72], [-70, 44], [-78, -20]], 22, { r: 14, holes: [disc(0, 0, 24)] }), X, Y, -412)], steel: [mv(gear(9, 40, 10, { bore: 20, depth: 7 }), X, Y, -426), bolts([[X - 60, Y - 52, -424], [X + 60, Y - 52, -424], [X - 60, Y + 40, -424], [X + 60, Y + 40, -424]], 7, 18, '-z')] }, { ex: [0, -130, -180], info: 'Sitter direkt på vevaxeln och trycker runt oljan.' });
  e.add('oljesugror', 'Oljesil med sugrör', { black_steel: pipe([[X + 30, 338, -404], [X + 40, 300, -370], [X + 20, 262, -310], [X, 252, -260]], 9), zinc: mv(cyl(34, 14, 'y', { r2: 26 }), X, 246, -250) }, { ex: [0, -300, -60] });
  // The turbo and the particle filter fill the front of the engine, so the filter sits at the back here.
  e.add('oljefilter', 'Oljefilter med hus', { plastic: [cy(40, X + 150, -120, 560, 680, { seg: 32 }), mv(extrude(disc(0, 0, 25, 6), 18, { axis: 'y' }), X + 150, 690, -120)], alu: [mv(box(60, 96, 86, 8), X + 104, 590, -120)], yellow: cy(28, X + 150, -120, 566, 668, { seg: 28 }) }, { ex: [230, 60, 40], info: 'Byts tillsammans med motoroljan.' });
  e.add('oljekylare', 'Oljekylare', { alu: [Array.from({ length: 7 }, (_, k) => mv(box(9, 74, 70, 3), X + 112 + k * 11, 516, -200)), mv(box(4, 86, 82, 2), X + 104, 516, -200)] }, { ex: [300, -80, 60], info: 'Motorns kylvätska kyler oljan i tunna lameller.' });
  e.add('oljetryckgivare', 'Oljetryckgivare', { brass: cx(9, 470, -170, X - 118, X - 142), plastic: cx(12, 470, -170, X - 142, X - 172) }, { ex: [-240, -60, 0], system: 'el', info: 'Tänder den röda varningslampan om oljetrycket är för lågt. Stanna då och stäng av motorn.' });

  // ================================================================ cylinder head
  const h = e.group([0, 430, 0]);
  const headHoles = CYL.map((z) => disc(X, z, 10, 16));
  h.add('topplockspackning', 'Topplockspackning', { steel: mv(extrude([[X - 74, mid - LEN / 2], [X + 74, mid - LEN / 2], [X + 74, mid + LEN / 2], [X - 74, mid + LEN / 2]], 1.6, { axis: 'y', r: 26, bevel: 0, holes: [...bores, ...[-388, -302.5, -217.5, -132.5, -47].flatMap((z) => [disc(X - 58, z, 6, 10), disc(X + 58, z, 6, 10)])] }), 0, DECK + 0.8, 0) }, { ex: [0, -90, 0], info: 'Tätar mellan block och topplock. En trasig packning kan ge vit rök och olja i kylvätskan.' });
  const ports = CYL.flatMap((z) => [cx(17, 676, z - 16, X + 74, X + 96, { seg: 20 }), cx(16, 672, z + 16, X - 92, X - 74, { seg: 20 })]);
  h.add('topplock', 'Topplock', { alu: [mv(extrude([[X - 74, mid - LEN / 2], [X + 74, mid - LEN / 2], [X + 74, mid + LEN / 2], [X - 74, mid + LEN / 2]], 94, { axis: 'y', r: 20, bevel: 3, holes: headHoles }), 0, DECK + 48.6, 0), ports, CYL.flatMap((z) => [mv(box(12, 70, 30, 3), X + 76, 676, z + 26), mv(box(12, 70, 30, 3), X - 76, 676, z - 26)])] }, { info: 'Åtta ventiler, två per cylinder, som öppnas av en enda kamaxel.' });
  const headBolts = [-388, -302.5, -217.5, -132.5, -47].flatMap((z) => [[X - 58, 728, z], [X + 58, 728, z]]);
  h.add('topplocksskruvar', 'Topplocksskruvar', { black_steel: bolts(headBolts, 11, 150, '+y', { flange: true }) }, { ex: [0, 420, 0], info: 'Tio skruvar som dras i en bestämd ordning och till sist med en vinkel.' });
  // Valves stand in the head, inlet and exhaust side by side along the engine.
  const valve = (z, inlet) => lathe([[0, 0], [inlet ? 16.5 : 14.5, 0], [inlet ? 17 : 15, 2.4], [8, 8], [3.4, 20], [3, 40], [3, 112], [0, 113]], { axis: 'y', seg: 24 }).translate(X, DECK - 2, z);
  CYL.forEach((z, i) => {
    const n = i + 1;
    for (const [kind, dz, name] of [['in', -18, 'Insugsventil'], ['ut', 18, 'Avgasventil']]) {
      h.add(`ventil_${kind}_${n}`, `${name} ${n}`, { [kind === 'in' ? 'steel' : 'exhaust']: valve(z + dz, kind === 'in') }, { ex: [0, 130, 0], info: kind === 'in' ? 'Släpper in luft i cylindern.' : 'Släpper ut de heta avgaserna till turbon.' });
      h.add(`ventilfjader_${kind}_${n}`, `Ventilfjäder ${n}, ${kind === 'in' ? 'insug' : 'avgas'}`, { zinc: mv(coil(10.5, 1.7, 36, 5, { perTurn: 14, radial: 5 }), X, 698, z + dz), steel: mv(cyl(12.5, 4, 'y'), X, 736, z + dz) }, { ex: [0, 200, 0] });
      h.add(`vipparm_${kind}_${n}`, `Vipparm ${n}, ${kind === 'in' ? 'insug' : 'avgas'}`, { steel: [sweep([[X - 34, 748, z + dz], [X - 16, 752, z + dz], [X + 2, 744, z + dz]], rrect(13, 8, 2), { smooth: 6 }), cz(8, X - 16, 754, z + dz - 5, z + dz + 5, { seg: 18 }), cy(6.5, X - 34, z + dz, 706, 746)] }, { ex: [0, 280, 0], info: 'Rullvipparm med hydraulisk ventillyftare. Ventilspelet behöver inte justeras.' });
    }
  });
  const lobe = (z, a) => {
    const pts = Array.from({ length: 28 }, (_, i) => {
      const t = (i / 28) * 2 * Math.PI;
      const lift = Math.max(0, Math.cos(t)) ** 5 * 8;
      return [(15 + lift) * Math.cos(t), (15 + lift) * Math.sin(t)];
    });
    return mv(rot(extrude(pts, 11, { bevel: 0.6, crease: 40 }), 0, 0, a), X - 16, 778, z);
  };
  const phase = [90, 0, 180, 270];
  h.add('kamaxel', 'Kamaxel', { steel: [cz(11, X - 16, 778, -424, -26), CYL.flatMap((z, i) => [lobe(z - 18, phase[i] + 110), lobe(z + 18, phase[i])]), [-394, -302.5, -217.5, -132.5, -44].map((z) => cz(14.5, X - 16, 778, z - 8, z + 8))] }, { ex: [0, 370, 0], info: 'Öppnar och stänger ventilerna. Snurrar med halva vevaxelns varvtal.' });
  h.add('kamaxelhus', 'Kamaxelhus', { alu: [mv(extrude([[X - 74, mid - LEN / 2], [X + 70, mid - LEN / 2], [X + 70, mid + LEN / 2], [X - 74, mid + LEN / 2]], 40, { axis: 'y', r: 20, bevel: 2, holes: [rrect(112, LEN - 34, 14, X - 2, mid)] }), 0, 746, 0), [-394, -302.5, -217.5, -132.5, -44].map((z) => mv(box(120, 20, 15, 2), X - 2, 762, z))] }, { ex: [0, 330, 0] });
  h.add('ventilkapa', 'Ventilkåpa med oljeavskiljare', { plastic: [mv(extrude([[X - 76, mid - LEN / 2 - 2], [X + 72, mid - LEN / 2 - 2], [X + 72, mid + LEN / 2 + 2], [X - 76, mid + LEN / 2 + 2]], 36, { axis: 'y', r: 20, bevel: 7 }), 0, 786, 0), mv(box(58, 26, 220, 9), X - 36, 812, -230), mv(cyl(25, 24, 'y'), X - 40, 822, -96)] }, { ex: [0, 470, 0], info: 'Skiljer olja från vevhusgaserna, som leds tillbaka till insuget.' });

  // Injection
  const inj = e.group([90, 900, 0], 'motor');
  CYL.forEach((z, i) => {
    const n = i + 1;
    inj.add(`injektor_${n}`, `Injektor ${n}`, { steel: [cy(8.5, X, z, 690, 800, { seg: 18 }), cy(3.6, X, z, 640, 690, { seg: 12 })], black_steel: [cy(13, X, z, 800, 842, { seg: 20 }), mv(box(16, 12, 34, 3), X, 830, z + 16)], brass: mv(cyl(5.5, 22, 'x'), X + 18, 812, z) }, { ex: [0, 60, 0], info: 'Sprutar in diesel under mycket högt tryck, flera gånger per arbetstakt.' });
    inj.add(`spridarror_${n}`, `Högtrycksrör ${n}`, { steel: [pipe([[X + 28, 812, z], [X + 46, 824, z], [X + 62, 812, z * 0.9 - 22], [X + 78, 790, z * 0.8 - 44]], 3), mv(cyl(7, 12, 'x'), X + 30, 812, z), mv(cyl(7, 12, 'x'), X + 72, 790, z * 0.8 - 44)] }, { ex: [80, 130, 0] });
    h.add(`glodstift_${n}`, `Glödstift ${n}`, { steel: [rod([X - 40, 700, z + 6], [X - 14, 634, z + 2], 3), rod([X - 52, 730, z + 7], [X - 40, 700, z + 6], 6)] }, { ex: [-160, 260, 0], system: 'el', info: 'Värmer förbränningsrummet så att motorn startar när det är kallt.' });
  });
  inj.add('common_rail', 'Common rail', { steel: [cz(13, X + 86, 790, -335, -110, { seg: 24 }), CYL.map((z) => mv(cyl(6, 16, 'x'), X + 76, 790, z * 0.8 - 44))], black_steel: cz(12, X + 86, 790, -110, -76), plastic: mv(box(24, 24, 22, 4), X + 86, 790, -66) }, { ex: [220, 60, 0], info: 'Gemensamt rör som håller högt bränsletryck till alla injektorer.' });
  inj.add('returledning', 'Returledning, bränsle', { rubber: pipe([[X, 846, CYL[0]], [X + 8, 858, -300], [X, 846, CYL[1]], [X + 8, 858, -217], [X, 846, CYL[2]], [X + 8, 858, -130], [X, 846, CYL[3]], [X + 30, 850, -50], [X + 90, 810, -30]], 3.5, { smooth: 60 }) }, { ex: [0, 220, 0] });
  const [px, py] = [X + 120, 588];
  e.add('hogtryckspump', 'Högtryckspump', { alu: [cz(42, px, py, -392, -318, { seg: 32 }), mv(box(56, 44, 54, 6), px, py + 40, -350), mv(box(46, 58, 54, 6), px + 40, py - 6, -350)], steel: [cz(9, px, py, -424, -390), pipe([[px, py + 62, -350], [px + 8, 690, -352], [px + 10, 750, -346], [X + 104, 784, -340], [X + 88, 790, -336]], 3.2)], plastic: mv(box(30, 24, 30, 4), px + 52, py + 34, -350) }, { ex: [260, 330, -60], info: 'Bygger upp trycket till common rail. Drivs av kamremmen.' });

  // ================================================================ timing belt
  const T = -434;
  const t = e.group([0, 200, -520]);
  const crankS = [X, Y, 27];
  const idler = [X + 108, 490, 27, -1];
  const pump = [px, py, 48];
  const cam = [X - 16, 778, 56];
  const tens = [X - 114, 652, 29, -1];
  const water = [X - 92, 528, 30];
  t.add('kamrem', 'Kamrem', { rubber: mv(belt([crankS, idler, pump, cam, tens, water], 25, 4.5), 0, 0, T) }, { ex: [0, 0, -60], info: 'Driver kamaxel, högtryckspump och vattenpump. Går den av kan ventilerna slå i kolvarna. Kontrollera i serviceboken när den byttes.' });
  t.add('kamremsdrev_vev', 'Kamremsdrev, vevaxel', { steel: mv(gear(21, 27, 26, { bore: 19, depth: 2 }), X, Y, T) }, { ex: [0, 0, 160] });
  t.add('kamremsdrev_kam', 'Kamremsdrev, kamaxel', { steel: [mv(gear(42, 56, 24, { bore: 12, depth: 2.4 }), cam[0], cam[1], T), cz(9, cam[0], cam[1], T - 18, T - 8)] }, { ex: [0, 90, 160] });
  t.add('kamremsdrev_pump', 'Kamremsdrev, högtryckspump', { steel: mv(gear(36, 48, 24, { bore: 9, depth: 2.4 }), pump[0], pump[1], T) }, { ex: [140, 40, 160] });
  t.add('remspannare', 'Remspännare, kamrem', { steel: [mv(ring(29, 11, 26, 'z'), tens[0], tens[1], T), cz(6, tens[0], tens[1], T - 18, T + 18)], black_steel: mv(extrude([[-14, -14], [14, -14], [40, 26], [28, 38], [-14, 16]], 5, { r: 6 }), tens[0], tens[1], T + 17) }, { ex: [-160, 0, 120], info: 'Byts alltid tillsammans med kamremmen.' });
  t.add('brytrulle', 'Brytrulle, kamrem', { steel: [mv(ring(27, 9, 26, 'z'), idler[0], idler[1], T), cz(6, idler[0], idler[1], T - 16, T + 18)] }, { ex: [160, -40, 120] });
  t.add('vattenpump', 'Vattenpump', { alu: [mv(extrude([[-46, -40], [40, -46], [52, 10], [30, 50], [-30, 50], [-52, 6]], 18, { r: 14 }), water[0], water[1], -408), cz(26, water[0], water[1], -400, -372)], steel: [mv(gear(22, 30, 26, { bore: 8, depth: 2 }), water[0], water[1], T), cz(8, water[0], water[1], T, -400)], plastic: mv(around(mv(box(20, 3, 22, 1), 16, 0, 0), 6), water[0], water[1], -368) }, { ex: [-170, -90, 210], system: 'kylning', info: 'Drivs av kamremmen och byts oftast samtidigt som den.' });
  const coverShape = [[X - 62, 330], [X + 60, 330], [X + 158, 470], [X + 176, 600], [X + 150, 680], [X + 60, 760], [X + 48, 846], [X - 84, 846], [X - 96, 700], [X - 152, 650], [X - 132, 500]];
  t.add('kamremskapa_ovre', 'Kamremskåpa, övre', { plastic: extrude(coverShape.filter(([, y]) => y > 590).concat([[X - 142, 590]]).sort((a, b) => Math.atan2(a[1] - 700, a[0] - X) - Math.atan2(b[1] - 700, b[0] - X)), 30, { r: 14, bevel: 6 }).translate(0, 0, T - 6) }, { ex: [0, 60, -330] });
  t.add('kamremskapa_nedre', 'Kamremskåpa, nedre', { plastic: extrude([[X - 62, 326], [X + 62, 326], [X + 158, 470], [X + 174, 584], [X - 142, 584], [X - 132, 500]], 30, { r: 14, bevel: 6, holes: [disc(X, Y, 34)] }).translate(0, 0, T - 6) }, { ex: [0, -60, -330] });

  // ================================================================ auxiliary belt
  const A = -478;
  const a = e.group([-180, 60, -820]);
  const alt = [X - 168, 598, 27];
  const ac = [X - 176, 452, 56];
  const aTens = [X - 84, 548, 32, -1];
  a.add('remskiva_vev', 'Remskiva, vevaxel', { black_steel: [mv(pulley(72, 26, { bore: 14, grooves: 6 }), X, Y, A)], rubber: tz(62, 56, X, Y, A - 11, A + 11), steel: mv(rot(bolt(14, 50, { flange: true }), -90, 0, 0), X, Y, A - 8) }, { ex: [180, -40, 0], info: 'Har ett gummilager som dämpar vevaxelns vridningar.' });
  a.add('multirem', 'Multirem', { rubber: mv(belt([[X, Y, 71.5], aTens, alt, ac], 21, 4), 0, 0, A) }, { ex: [0, 0, -160], info: 'Driver generatorn och luftkonditioneringen.' });
  a.add('remspannare_multi', 'Remspännare, multirem', { steel: tz(32, 10, aTens[0], aTens[1], A - 13, A + 13), black_steel: [mv(extrude([[-16, -16], [16, -16], [22, 60], [8, 78], [-14, 66]], 14, { r: 10 }), aTens[0], aTens[1], A + 24), cz(24, aTens[0] + 4, aTens[1] + 62, A + 16, A + 56)] }, { ex: [120, 160, 60] });
  const fins = Array.from({ length: 12 }, (_, k) => tz(66, 58, alt[0], alt[1], -430 + k * 10, -426 + k * 10, { seg: 32, bevel: 0.6 }));
  a.add('generator', 'Generator', { alu: [cz(60, alt[0], alt[1], -440, -306, { seg: 32 }), fins, mv(box(26, 60, 90, 5), alt[0] + 62, alt[1] - 10, -380)], black_steel: [mv(pulley(27, 24, { bore: 8, grooves: 6 }), alt[0], alt[1], A), cz(8, alt[0], alt[1], A, -436)], plastic: [cz(50, alt[0], alt[1], -306, -284), mv(box(40, 22, 26, 4), alt[0], alt[1] + 44, -296)], copper: tz(56, 42, alt[0], alt[1], -400, -346) }, { ex: [-280, 130, 120], system: 'el', info: 'Laddar batteriet när motorn är igång.' });
  a.add('ac_kompressor', 'AC-kompressor', { alu: [cz(56, ac[0], ac[1], -440, -270, { seg: 32 }), mv(box(40, 70, 64, 8), ac[0] + 48, ac[1] + 26, -350), mv(box(56, 36, 60, 8), ac[0] - 8, ac[1] + 58, -316)], black_steel: [mv(pulley(56, 26, { bore: 20, grooves: 6 }), ac[0], ac[1], A), cz(34, ac[0], ac[1], A - 14, A - 8), cz(9, ac[0], ac[1], A, -438)], steel: bolts([[ac[0] - 40, ac[1] - 34, -270], [ac[0] + 40, ac[1] - 34, -270], [ac[0] - 40, ac[1] + 34, -270], [ac[0] + 40, ac[1] + 34, -270]], 8, 12, '+z') }, { ex: [-280, -190, 120], system: 'klimat', info: 'Trycker runt köldmediet i luftkonditioneringen.' });
  a.add('faste_generator', 'Fäste för generator och kompressor', { alu: [
    [-409, -331].map((z) => mv(extrude([[X - 98, 420], [X - 98, 650], [X - 124, 660], [X - 132, 610], [X - 116, 580], [X - 116, 520], [X - 134, 480], [X - 122, 420]], 12, { r: 6, holes: [disc(X - 116, 634, 5.5, 20), disc(X - 118, 452, 5.5, 20)] }), 0, 0, z)),
    mv(extrude(rrect(70, 228, 6), 8, { axis: 'x', holes: [rrect(40, 52, 12, 0, 54), rrect(40, 52, 12, 0, -54)] }), X - 102, 538, -370),
    [440, 538, 634].map((y) => mv(box(20, 9, 70, 2), X - 110, y, -370)),
  ], steel: bolts([[X - 106, 538, -392], [X - 106, 538, -348], [X - 106, 446, -370], [X - 106, 628, -370]], 8, 16, '-x') }, { ex: [-60, 0, 300] });

  // ================================================================ mounts
  const mount = model.group('motor', apart.engineMounts);
  // The right mount: a stepped cap with a cross on top of a cast foot on the side beam.
  const [ux, uz] = [-212, -492];
  mount.add('motorfaste_hoger', 'Motorfäste, höger', {
    alu: [
      mv(lathe([[0, 0], [37, 0], [37, 31], [44.5, 34], [44.5, 45], [40, 49], [38.5, 57], [32, 59], [30.5, 67], [25, 70], [0, 71]], { seg: 44 }), ux, 700, uz), mv(box(42, 4, 5, 1.5), ux, 771, uz), mv(box(5, 4, 42, 1.5), ux, 771, uz),
      loft([[708, 76, 72, 0], [664, 74, 66, 0], [650, 52, 54, 4], [598, 56, 58, 18], [584, 118, 70, 26], [572, 124, 72, 28]].map(([y, w, d, dz]) => atY(y, rrect(w, d, 12, ux, uz + dz)))),
      sweep([[ux - 18, 652, uz - 16], [-250, 668, -532], [-271, 676, -553]], rrect(30, 9, 3), { smooth: 8 }),
      mv(extrude([[X - 60, 620], [X + 40, 620], [X + 50, 660], [X + 10, 716], [X - 56, 716], [X - 70, 660]], 26, { r: 12, holes: [disc(X - 10, 668, 14)] }), 0, 0, -404), mv(box(60, 26, 70, 8), ux + 14, 706, -444),
    ],
    rubber: cy(39, ux, uz, 688, 702, { seg: 36 }),
    steel: bolts([[-271, 681, -553], [ux - 48, 578, uz + 30], [ux + 48, 578, uz + 30]], 11, 24, '+y', { flange: true }),
  }, { ex: [60, 100, -560], info: 'Gummifäste som bär motorn och dämpar vibrationer.' });
  mount.add('momentstag', 'Momentstag', { iron: sweep([[60, 268, 40], [150, 256, 40], [236, 250, 40]], rrect(30, 40, 8), { smooth: 10 }), rubber: [cz(30, 50, 270, 18, 62), cz(24, 244, 250, 20, 60)], steel: [cz(8, 50, 270, 10, 70), cz(8, 244, 250, 12, 68)] }, { ex: [230, -330, 0], info: 'Nedre fästet som hindrar motorn från att vicka när du gasar.' });

}
