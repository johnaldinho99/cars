// Front end: bumper, grille, emblem, intakes and the number plates. The bonnet is in bonnet.js.
// Measured in photos of the car. Places are [distance round the car from the nose, height],
// and a negative distance is on the car's right-hand side.

/** Front edges of the slats in the grille. They stop at the emblem and at the diagonal bar. */
const SLATS = [
  [[-476, 650], [-381, 663], [-277, 662], [-192, 665], [-45, 664]], [[79, 663.5], [163, 664]], [[230, 664], [280, 662], [361, 663], [476, 650]],
  [[-459, 611], [-387, 617], [-274, 614], [-80, 615]], [[60, 615], [272, 614], [370, 617], [457, 611]],
  [[-427, 568], [-346, 567], [-270, 569], [-132, 572]], [[70, 571], [268, 569], [372, 566], [426, 569]],
  [[-324, 533], [-261, 532]], [[-204, 532], [-36, 532]], [[30, 532], [156, 535], [256, 534], [321, 533]],
];
/** The two halves of the bar, from the emblem to the pointed end. */
const BAR = [[[72, 620], [175, 654], [266, 687]], [[-72, 580], [-192, 542], [-268, 520]]];
/** The grey frame round the slats, from the middle at the bottom to the middle at the top: [outer edge, inner edge]. */
const FRAME = [
  [[0, 504], [0, 512]], [[142, 504.5], [142, 512]], [[180, 505], [178, 513]], [[218, 507.5], [212, 516]], [[254, 512.5], [241, 520]], [[291, 519.5], [270, 527]], [[327, 527], [294, 536]], [[360, 536], [314, 547]],
  [[395, 549], [342, 558]], [[422, 563], [363, 572]], [[446, 588], [384, 599]], [[465, 615], [395, 625]], [[478, 645], [402, 646]], [[489, 672], [412, 667]], [[479, 689], [414, 680]], [[447, 695], [408, 688.5]],
  [[409, 696.5], [395, 691]], [[358, 697.8], [353, 692.6]], [[297, 699.7], [297, 694.6]], [[234, 701], [234, 696]], [[150, 702], [150, 697]], [[0, 701.5], [0, 696.5]],
];
/** The silver moulding under the plate and round the dark insert: [inner edge, outer edge]. */
const BLADE = [
  [[0, 391], [0, 376]], [[140, 391], [140, 376]], [[270, 391], [270, 375.4]], [[320, 390], [330, 375]], [[375, 389], [382, 356]], [[408, 386], [408, 335]], [[441, 380], [432, 316]], [[472, 373], [455, 298]],
  [[500, 363], [478, 281]], [[528, 356], [505, 272]], [[557, 347], [535, 267]], [[603, 331], [578, 270]], [[650, 322], [628, 271]], [[699, 320], [677, 275]], [[748, 325], [727, 279]], [[801, 326], [778, 282]],
  [[845, 326], [832, 282]], [[870, 328], [864, 283]], [[886, 332], [890, 285]], [[900, 340], [912, 295]], [[912, 353], [930, 313]], [[921, 367], [944, 335]], [[929, 382], [955, 357]], [[936, 398], [964, 379]], [[948, 414], [970, 400]],
  [[966, 429], [970, 426]],
];
/** Top edge of the dark insert. Its lower edge is the inner edge of the moulding. */
const INSERT = [[441, 380.6], [486, 375], [560, 368], [640, 376], [708, 389], [732, 394], [760, 397], [788, 400], [817, 402], [848, 404], [878, 406], [910, 407], [938, 406]];
/** Lower edge of the paint, and the painted lip under the intake. */
const PAINT_LOW = [[0, 223], [160, 222], [278, 226], [400, 231], [533, 237], [800, 238], [1150, 240]];
/** Lower edge of the black lip: only a narrow band of it shows below the paint. */
const LIP_LOW = [[0, 207], [150, 210], [220, 212], [390, 223], [560, 226], [650, 221], [820, 220], [890, 217], [1150, 215]];
const INTAKE_LOW = [[0, 235], [179, 236], [279, 241], [335, 246], [398, 249], [469, 256], [520, 260.5], [535, 262.5], [549, 264]];
const JOINT = 551; // where the lip under the intake meets the bumper

/**
 * A Swedish number plate in its holder, at a place { p, n } on the car. Used front and rear.
 * Sizes and letters are read off the plate in photos; the holder has a wide strip along its lower edge.
 */
export function plate({ merge, mv, around, cyl, rrect, extrude, lettering, stick }, text, at) {
  const put = (g, lift) => stick(g, at, [0, 1, 0], lift);
  const words = lettering(`${text.slice(0, 3)} ${text.slice(3)}`, 66, { stroke: 11.5, depth: 1.6, wide: 0.737, tracking: 2.76 });
  const stars = around(mv(cyl(1.5, 0.8, 'z', { seg: 6, bevel: 0 }), 0, 16, 0), 12);
  return {
    white: [put(extrude(rrect(520, 110, 9), 2.4, { bevel: 0.4 }), 9), put(mv(stars, -234, 21, 0), 12)],
    blue: put(mv(extrude(rrect(47, 107, 6), 1, { bevel: 0.2 }), -235, 0, 0), 10.8),
    gloss: put(mv(words, 22, 0, 0), 11),
    mark: put(mv(lettering('S', 18, { stroke: 4, depth: 1, wide: 1.05 }), -234, -21, 0), 11.6),
    plastic: [put(extrude(rrect(534, 126, 13), 11, { bevel: 2, holes: [rrect(516, 106, 8)] }), 2), put(mv(extrude(rrect(456, 13, 2), 9, { bevel: 0.8 }), 0, -55.5, 0), 4.4)],
    satin: put(extrude(rrect(525.5, 115.5, 10), 1.6, { bevel: 0.3, holes: [rrect(521.5, 111.5, 9)] }), 11.6),
    black_steel: put(merge(extrude(rrect(520, 112, 8), 4, { bevel: 0 })), 2),
  };
}

export function front(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { mirror, both, polygon, monotone, evenly, mv, dim, lathe, extrude, stripOn, panelOn, rrect, sweep, stick, lettering, lerp, smoothstep } = kit;
  const { lower } = skins;
  const { G } = L;
  const EDGE = { edge: 14 };
  const inFront = (x) => x + 150;
  const onLower = (s, y, inset) => lower.on(s, y, inset);
  /** The same pairs of places on both sides, from the car's right to its left. */
  const bothWays = (pairs) => [...pairs.slice(1).reverse().map((pair) => pair.map(([s, y]) => [-s, y])), ...pairs];

  // ================================================================ bumper
  const nose = model.group('kaross', apart.frontEnd);
  const paintLow = monotone(PAINT_LOW);
  const lipLow = monotone(LIP_LOW);
  const sideIn = L.groove.map(([s, y]) => [s, y]);
  // Everything that is not the plain sheet: the moulding, the insert, the running light and the lower intake.
  const outsideGroove = sideIn.map(([s, y], i) => {
    const [a, b] = [sideIn[Math.max(i - 1, 0)], sideIn[Math.min(i + 1, sideIn.length - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [s + ((b[1] - a[1]) / l) * 5, y - ((b[0] - a[0]) / l) * 5];
  });
  const mouldingTop = BLADE.slice(0, 9).map(([a]) => a);
  const mouth = polygon([[-60, 391], ...mouldingTop.slice(1, 7), ...INSERT.slice(1, 5), ...L.drl.points.slice(1).filter(([, y]) => y > 412), [975, 424], ...[...outsideGroove].reverse(), [JOINT, 180], [-60, 180]]);
  const covers = [[L.washer, 1], [L.washer, -1], [L.towCover, -1]];
  const cover = (side) => (x, y, z, s) => Math.max(
    L.bumper(s, y) + G, inFront(x), -L.lampHole(s, y), -L.bonnetSide(s, y) + G + 1, 11 - L.grille(s, y), -mouth(s, y), -L.arches(x, y), paintLow(s) - y,
    ...covers.filter(([, k]) => k === side).map(([f]) => 1.4 - f(s, y)),
  );
  const sOf = (x) => skins.arcOf([x, 892]);
  const lip = (keep) => ctx.archLip(true, (x, y) => Math.max(L.bumper(sOf(x), y) + G, keep(sOf(x), y)), true);
  // The paint is rolled in round the grille.
  const ROLL = [[-12, 0], [-8, -0.7], [-4.6, -2.3], [-2, -4.8], [-0.5, -8, 0.6], [0, -12, 0.08], [0, -30, 0.03]];
  // The silver moulding turns up towards its outer edge, a little less at the ends.
  const upwards = [[0, -24], [0, 0], [0.15, 0.2], [0.35, 1], [0.55, 2.7], [0.74, 5], [0.88, 7.4], [0.96, 8.6], [1, 7.8], [1, -14]].map(([t, h]) => ([s]) => [t, h > 0 ? h * (1 - 0.65 * smoothstep(880, 962, Math.abs(s))) : h]);
  // Under the groove the paint starts with a narrow shelf that faces up.
  const shelf = stripOn(onLower, sideIn, [[5, -14], [5, -3], [6, -0.8], [9, 1.4], [14, 1.8], [20, 0]], { step: 10, keep: (s) => JOINT + 1 - s });
  const sheet = lower.cut(cover(1), EDGE);
  nose.add('stotfangare_fram', 'Stötfångare fram', {
    paint: [sheet, mirror(lower.cut(cover(-1), EDGE)), stripOn(onLower, L.grille.points, ROLL, { closed: true, step: 9, crease: 45 }), both(shelf, ...lip((s, y) => paintLow(s) - y), ...stripOn(onLower, L.bonnetGap.filter(([s]) => s < 730), L.gapEdge(1), { step: 11, keep: (s, y) => -L.lampHole(s, y) }).map((g) => lower.shine(g)))],
  }, { ex: [-650, 0, 0], info: 'Lackerat plasthölje. Bakom sitter skum och en krockbalk som tar upp energin.' });
  nose.add('stotfangare_fram_list', 'Silverlist i stötfångaren fram', { silver: panelOn(onLower, bothWays(BLADE), upwards, { step: 8 }) }, { ex: [-780, -90, 0], info: 'Matt list under skylten, mellan luftintagen och runt den mörka insatsen.' });
  const underIntake = INTAKE_LOW.map(([s, y]) => [[s, y], [s, paintLow(s)]]);
  nose.add('stotfangare_fram_kant', 'Lackerad kant under luftintaget', {
    paint: panelOn(onLower, bothWays(underIntake), [[0, -34], [0, -5], [0.12, -1], [0.35, 1.4], [0.7, 1.2], [1, 0], [1, -12]], { step: 11 }),
  }, { ex: [-720, -200, 0], info: 'Sitter mellan luftintaget och frontläppen.' });
  const under = Array.from({ length: 118 }, (_, i) => (i - 58.5) * 20).filter((s) => -L.arches(lower.on(s, lipLow(Math.abs(s))).p[0], lipLow(Math.abs(s))) < -4).map((s) => [[s, paintLow(Math.abs(s)) - 1], [s, lipLow(Math.abs(s))]]);
  nose.add('frontlapp', 'Frontläpp', { plastic: panelOn(onLower, under, [[0, -30, 0.2], [0, -1.6, 0.5], [0.2, -1.2], [1, -1.2, 0.8], [1, -36, 0.4]], { step: 14 }) }, { ex: [-650, -350, 0], info: 'Styr luften under bilen och skyddar bumperns underkant.' });

  // ---- covers in the bumper, each with a dark gap round it
  const lid = (f) => lower.cut((x, y, z, s) => Math.max(f(s, y) + 1.4, inFront(x)), { inset: -0.3, edge: 7 });
  const seat = (f) => lower.cut((x, y, z, s) => Math.max(f(s, y) - 5, inFront(x)), { inset: 9, edge: 0 });
  nose.pair('stralkastarspolare_lock', 'Täcklock, strålkastarspolare', { paint: lid(L.washer), plastic: seat(L.washer) }, { ex: [-1000, 120, 160], system: 'el', page: 95, info: 'Spolarmunstycket skjuter ut under locket när strålkastarna spolas.' });
  nose.add('bogserlock_fram', 'Täcklock, bogserögla fram', { paint: mirror(lid(L.towCover)), plastic: mirror(seat(L.towCover)) }, { ex: [-1000, 160, -200], page: 316, info: 'Bogseröglan skruvas in bakom locket, på bilens högra sida.' });

  // ================================================================ grille
  const slats = [];
  const fronts = [];
  /** The light fades from the front edge of a slat and inwards. */
  const fade = (path) => {
    const front = monotone(path.filter(([, , z], i) => i === 0 || z > path[i - 1][2]).map(([x, , z]) => [z, x]));
    return (g, deep) => dim(g, (x, y, z) => lerp(0.8, 0.12, smoothstep(0, deep, x - front(z))));
  };
  for (const line of SLATS) {
    const path = (inset) => evenly(line, 14).map(([s, y]) => lower.on(s, y, inset).p);
    slats.push(fade(path(17))(sweep(path(17), [[-34, 3.5], [0, -2.6], [2, -2.2], [2, 2.2], [0, 2.8], [-34, 7]], { crease: 25 }), 30));
    fronts.push(sweep(path(11.5), [[-4, -2.4], [0.5, -2.4], [2.2, -1.2], [2.6, 0.2], [2, 1.7], [0.4, 2.6], [-4, 2.6]], { crease: 50, scale: (t) => 0.4 + 0.6 * smoothstep(0, 0.02, Math.min(t, 1 - t)) }));
  }
  const ribs = [[-278, -272], [-140, -135], [0, 0], [140, 135], [278, 272]].map(([top, low]) => sweep([506, 540, 600, 660, 697].map((y) => lower.on(lerp(low, top, (y - 506) / 191), y, 33).p), [[-14, -2.2], [14, -2.2], [14, 2.2], [-14, 2.2]], { up: [0, 0, 1] }));
  nose.add('grill', 'Grill', { dark: slats, plastic: ribs, chrome: fronts }, { ex: [-900, 0, 0], info: 'Släpper in luft till kylpaketet: laddluftkylare, kondensor och kylare.' });

  // The grey frame round the slats slopes inwards from a dark gap at the paint. It is wide at both ends.
  const frame = panelOn(onLower, FRAME, [[0, -30, 0.03], [0, -10, 0.1], [0.05, -11, 0.9], [0.5, -20, 0.75], [1, -36, 0.4], [1, -46, 0.1]]);
  nose.add('grillram', 'Grillram', { silver: both(frame) }, { ex: [-1050, 0, 0], info: 'Silvergrå ram innanför den lackerade kanten.' });
  const guide = (x, y, z, s) => Math.max(L.grille(s, y) - 3, 332 - s, inFront(x));
  nose.pair('luftledare', 'Luftledare bakom grillen', { plastic: lower.cut(guide, { inset: 52, edge: 60 }) }, { ex: [-760, 30, 90], info: 'Ser till att luften går genom kylarna och inte förbi dem.' });
  // The bar runs from the lower right-hand corner of the car to the upper left.
  const bars = BAR.map((line, k) => {
    const path = evenly(line, 9).map(([s, y]) => lower.on(s, y, 9).p);
    if (k) path.reverse();
    const thin = (t) => lerp(1, 0.2, (k ? 1 - t : t) ** 1.4);
    return [sweep(path, [[-9, -7.6], [1, -7.6], [3.4, 2.6], [1.6, 6.4], [-9, 6.4]], { scale: thin, crease: 25 }), sweep(path, [[-12, -9], [-3, -9], [-3, 9], [-12, 9]], { scale: thin })];
  });
  nose.add('grillbalk', 'Diagonalbalk i grillen', { satin: bars.map(([a]) => a), plastic: bars.map(([, b]) => b) }, { ex: [-1160, 0, 0], info: 'Volvos klassiska diagonal, från början fästet för märket på 1927 års kylare.' });

  // ---- emblem: a ring with an arrow towards the upper left of the car, and a curved band
  const badge = { p: [-930, 597, 0], n: [-1, 0.02, 0] };
  const put = (g, lift = 0) => stick(g, badge, [0, 1, 0], lift);
  const bulge = (x) => 9 * (1 - (x / 72) ** 2);
  const bend = (g) => {
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + bulge(p.getX(i)));
    return g;
  };
  const band = (w, h, d) => sweep(Array.from({ length: 19 }, (_, k) => lerp(-w, w, k / 18)).map((x) => [x, 0, bulge(x)]), rrect(d, h, 1), { up: [0, 1, 0] });
  // The shaft of the arrow crosses the ring, and there is a gap between the ring and its head.
  const arrow = extrude([[34, 47], [45, 56], [36, 63], [35, 67], [72, 67], [72, 30], [68, 31], [61, 38], [48, 24]], 6, { bevel: 1.2 });
  const behindArrow = extrude([[28, 73], [78, 73], [78, 23], [50, 30], [34, 48]], 8, { bevel: 1.4 });
  nose.add('marke_fram', 'Emblem fram', {
    chrome: [put(lathe([[49, -8], [49, -1], [55.6, 5.2], [56.6, 5.4], [66.4, 1.6], [68, 0], [68, -8]], { axis: 'z', seg: 72, crease: 40 }), 4), put(band(72, 38.6, 4), 8.2)],
    satin: put(arrow, 7),
    white: put(bend(lettering('VOLVO', 17.4, { depth: 1.4, tracking: 0.55, serif: true }).scale(1.61, 1, 1)), 11),
    deep_blue: put(band(68.6, 33.4, 4.6), 8.6),
    gloss: [put(lathe([[0, -14], [49, -14], [49, -8], [75, -8], [75, -2], [68, -1], [68, -6], [0, -9]], { axis: 'z', seg: 56 }), 2), put(behindArrow, -3)],
  }, { ex: [-1320, 0, 0], info: 'Järnmärket: symbolen för järn, med namnet på ett blått band.' });

  // ================================================================ lower intakes
  const inside = [];
  for (const [y, w] of [[337, 402], [297, 450]]) {
    const path = lower.path(-w, w, y, { inset: 20, n: 44 });
    inside.push(fade(path)(sweep(path, [[-40, 4], [-2, -2.4], [2, -1.6], [2.4, 0.6], [0, 2.4], [-40, 8]], { crease: 25 }), 24));
  }
  const collar = stripOn(onLower, L.intake.points, [[-1, -3, 0.6], [1.5, -3, 0.6], [2, -20, 0.25], [3, -60, 0.1]], { closed: true, step: 12 });
  nose.add('luftintag', 'Nedre luftintag', { dark: [inside, collar] }, { ex: [-880, -180, 0], info: 'Leder luft till laddluftkylaren.' });

  // The insert is level with the paint at its inner tip and sinks in towards its lower edge.
  const insertTop = monotone(INSERT);
  const inserts = BLADE.slice(6, 24).map(([[s, y]]) => [[s, Math.max(insertTop(s), y + 1)], [s, y]]);
  const sunk = [[0, 0], [0.06, -2], [0.2, -8], [0.27, -9], [0.33, -6.5], [0.41, -3], [0.46, -3.4], [0.54, -9], [0.61, -12.5], [0.67, -13], [0.8, -9], [1, -5], [1, -30]].map(([t, h]) => (a, [s]) => [t, h * smoothstep(470, 660, s) * (1 - 0.5 * smoothstep(880, 940, s)) - 0.6]);
  const insert = panelOn(onLower, inserts, sunk, { step: 9 });
  const grooves = stripOn(onLower, sideIn, [[-3, -9], [5, -9]], { step: 12 });
  nose.pair('sidointag', 'Mörk insats i stötfångarens hörn', { grey: insert, plastic: grooves }, { ex: [-820, -60, 200], info: 'Matt panel utanför skylten. Varselljuset sitter längs dess överkant.' });

  // Number plate
  nose.add('skylt_fram', 'Registreringsskylt fram', plate(kit, ctx.plate, { p: [-937, 418, 0], n: [-1, 0, 0] }), { ex: [-1050, -60, 0] });

  // Behind the bumper cover
  nose.add('stotabsorbent_fram', 'Stötabsorbent fram', { foam: dim(sweep(lower.path(-640, 640, 462, { inset: 72, n: 30 }), [[-28, -56], [18, -56], [24, -20], [10, 0], [24, 20], [18, 56], [-28, 56]]), 0.12) }, { ex: [-420, 0, 0], info: 'Skumblock som tar upp smällar i låg fart, till exempel vid parkering.' });
}
