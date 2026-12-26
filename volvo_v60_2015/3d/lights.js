// Headlamps, daytime running lights and rear lamps. The inside of the headlamps is measured in
// photos taken from two sides, so that the reflectors sit at the right depth behind the glass.

/** Low beam: middle of the bright ring, and which way it faces. */
const LOW = { p: [-541, 677, 728], n: [-0.965, 0.105, 0.24] };
/** Openings of the high beam and the indicator, seen from the front: [z, y]. */
const HIGH = [[507, 572, 4], [542, 577], [567, 584], [608, 597], [628, 609], [639, 631], [642, 650], [640, 670], [627, 686], [606, 689], [573, 674], [547, 642], [523, 601]];
const TURN = [[803, 638, 4], [803, 750, 4], [822, 748], [831, 728], [834, 700], [833, 678], [828, 656], [818, 636, 6]];
/** Outline of the housing behind the glass, [z, y], and a point in the middle of it. */
const HOUSING = [[484, 552], [560, 556], [700, 576], [790, 592], [836, 628], [850, 690], [846, 748], [806, 760], [716, 754], [612, 730], [530, 700], [488, 640]];
const MIDDLE = [690, 660];
/**
 * The bright frame along the glass, from the front at the bottom, round the outer end and forwards at the top: a place on
 * its outer edge and one on its inner edge, each as [distance round the car, height, depth under the glass].
 */
const BAND = [
  [[656, 576, 4], [667, 581, 13]], [[664, 575, 3], [680, 582.5, 14]], [[699, 579, 3], [703, 587.5, 14]], [[739, 584, 3], [741, 593, 13]], [[779, 588.5, 3], [783, 597, 15]], [[820, 594, 3], [824, 603.5, 18]],
  [[862, 600, 3], [869, 610.5, 20]], [[906, 607, 4], [905, 622, 20]], [[945, 612, 5], [943, 637.5, 19]], [[975, 617.5, 5], [974, 643.5, 21]], [[1006, 624, 5], [1003, 649, 21]], [[1034, 631, 5], [1020, 661, 18]],
  [[1060, 643, 5], [1034, 675, 15.5]], [[1084, 662, 5], [1048, 690.5, 15]], [[1107, 689, 5], [1058, 706, 13.5]], [[1129, 717, 5], [1067, 720, 11]], [[1149, 743, 5], [1072, 731, 8]], [[1150, 763, 5], [1071, 739, 6]],
  [[1120, 765, 5], [1062, 744, 5]], [[1074, 763, 5], [1040, 747, 5]], [[1022, 760.5, 5], [1010, 746.5, 5]], [[980, 757.5, 6], [985, 744.5, 5]], [[940, 753.5, 6], [947, 740.5, 7]], [[897, 748.5, 6], [905, 736.6, 8]],
  [[866, 744.5, 6], [871, 733, 11]], [[836, 739, 5], [842, 730, 15]], [[806, 733, 5], [811, 726.5, 18]], [[774, 727, 5], [778, 722, 20]], [[742, 720.5, 5], [746, 715.5, 22]], [[712, 712, 5], [716, 709, 22]],
];
/** The same strip goes on as a grey step to the front corner of the lamp. */
const STEP = [[[584, 572, 5], [588, 582, 14]], [[604, 570, 4], [612, 579, 14]], [[630, 572, 4], [640, 579.5, 14]], [[656, 576, 4], [667, 581, 13]]];
/** In front of the high beam: the bright edge of a tray, and the ridge behind it. */
const CREST = [[-757, 590, 538], [-737, 586, 545], [-721, 587, 563], [-708, 589, 580], [-697, 591, 591], [-684, 592.5, 602], [-668, 594.5, 614], [-643, 599.5, 626], [-610, 606, 637]];
const RIDGE = [[-688, 600, 531], [-680, 598, 540], [-664, 594, 558], [-652, 592, 577], [-649, 593.5, 591], [-648, 597, 602], [-643, 601, 614], [-634, 606, 627], [-608, 610, 637]];
/** The ridge goes on up along the side towards the grille. */
const RISE = [[-628, 660, 567], [-634, 651, 558], [-643, 639, 548], [-660, 624, 543], [-676, 611, 538]];
/** The bright wall towards the grille: from the edge of the glass to the ridge beside it. */
const WALL = [[[582, 606], CREST[0]], [[586, 613], [-722, 595, 534.5]], [[590, 622], RIDGE[0]], [[598, 640], RISE[4]], [[607, 656], RISE[3]], [[618, 672], RISE[2]], [[632, 687], RISE[1]], [[648, 698], RISE[0]]];
/** Dark floor from the glass back to the reflectors: [place on the glass, point at the back]. */
const FLOOR = [
  [[588, 583], [-757, 587, 539]], [[612, 580], [-742, 584, 549]], [[640, 580.5], [-727, 583, 562]], [[668, 582.5], [-709, 587, 585]], [[703, 588.5], [-683, 591, 603]], [[741, 594], [-661, 592, 615]],
  [[783, 598], [-638, 597, 628]], [[824, 604.5], [-600, 602, 645]], [[869, 611.5], [-552, 600, 690]], [[905, 623], [-549, 601, 730]], [[943, 638.5], [-536, 608, 765]], [[974, 644.5], [-512, 624, 790]], [[1003, 650], [-490, 634, 806]],
];
/** Lower and upper edge of the daytime running light. */
const DRL = [[[704, 387], [707, 391]], [[714, 390], [721, 406]], [[746, 397.5], [751, 415]], [[788, 402], [793, 420]], [[835, 405], [835, 425]], [[883, 408], [883, 428]], [[930, 409], [930, 429]], [[958, 409], [963, 429]]];

export function lights(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { mv, rot, box, cyl, lathe, ball, sweep, loft, frameOn, stripOn, panelOn, skinFrom, polygon, fillet, evenly, monotone, stick, lerp, smoothstep } = kit;
  const { lower, corner, jointY } = skins;
  const { G } = L;
  const front = (x) => x + 150;
  const onLower = (s, y, inset) => lower.on(s, y, inset);
  /** A bowl-shaped reflector that opens towards +z. */
  const bowl = (r, d) => lathe([[8, -d], [r * 0.5, -d * 0.82], [r * 0.85, -d * 0.4], [r, 0], [r + 3, 0], [r + 3, -4]], { axis: 'z', seg: 36, crease: 40 });

  // ---- headlamps: halogen bulbs in open reflectors that face forwards, far behind the slanting glass
  const h = model.sides('belysning', apart.headlamps);
  const lamp = (d) => (x, y, z, s) => Math.max(L.lamp(s, y) - d, front(x));
  /** Negative along the lower edge of the lamp and at its front end, where the rim is black. */
  const lowEdge = (s, y) => Math.min(y - lerp(640, 742, (s - 565) / 590), s - 670);
  h.add('stralkastare_glas', 'Strålkastare, glas', { lens: lower.cut(lamp(-1), { edge: 26 }), dark: stripOn(onLower, L.lamp.points, [() => [1, -1.5], ([s]) => [lerp(8, 4.5, smoothstep(600, 690, s)), -2.5], ([s]) => [lerp(10, 7, smoothstep(600, 690, s)), -14]], { closed: true, step: 12, keep: lowEdge }), satin: stripOn(onLower, L.lamp.points, [[1, -1.5], [3.5, -2], [6, -10]], { closed: true, step: 12, keep: (s, y) => -lowEdge(s, y) }) }, { ex: [-520, 40, 0], page: 365, info: 'Klar plastlins. Hela strålkastaren lyfts ut framåt när en lampa ska bytas.' });

  // The housing runs straight back from the glass.
  const rays = (points, n = 48) => Array.from({ length: n }, (_, k) => {
    const a = (k / n) * 2 * Math.PI;
    const [dz, dy] = [Math.cos(a), Math.sin(a)];
    let best = [Infinity];
    points.forEach((p, i) => {
      const q = points[(i + 1) % points.length];
      const [az, ay, bz, by] = [p[2] - MIDDLE[0], p[1] - MIDDLE[1], q[2] - MIDDLE[0], q[1] - MIDDLE[1]];
      const det = dz * (ay - by) - dy * (az - bz);
      const t = (az * (ay - by) - ay * (az - bz)) / det;
      const u = (dz * ay - dy * az) / det;
      if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && t < best[0]) best = [t, p.map((v, c) => lerp(v, q[c], u))];
    });
    return best[1];
  });
  const rimOf = (inset) => evenly(L.lamp.points, 12, true).map(([s, y]) => lower.on(s, y, inset).p);
  const inwards = (x, k) => rays(HOUSING.map(([z, y]) => [x, lerp(MIDDLE[1], y, k), lerp(MIDDLE[0], z, k)]));
  const mouth = rays(rimOf(16));
  // At the outer end the glass bends round to the side of the car, so the housing starts further back there.
  const behind = (x, k, d) => inwards(x, k).map((p, i) => [Math.max(p[0], mouth[i][0] + d), p[1], p[2]]);
  const walls = [mouth, behind(-575, 0.96, 6), behind(-452, 0.92, 12), behind(-436, 0.86, 18), inwards(-430, 0.05)];
  h.add('stralkastare_hus', 'Strålkastare, hus', {
    plastic: [loft(walls, { caps: false, crease: 28 }), [812, 936, 1050].map((s) => stick(box(34, 7, 18, 1.5), lower.on(s, monotone(L.lampTop)(s) - 1, 30)))],
    grey: [mv(box(16, 104, 168, 8), -426, 662, 708), mv(cyl(28, 16, 'x', { seg: 28 }), -420, 700, 792)],
    // The label on top of the housing, which shows when the bonnet is open.
    white: mv(rot(box(66, 1, 44, 0.3), 0, 36, 5), -466, 762, 716),
    // A seal behind the gap to the bumper and the wing, which keeps the engine bay out of sight.
    rubber: [frameOn(onLower, L.lamp.points, { width: 21, grow: 14, lift: -26, depth: 32 }), stripOn(onLower, L.lamp.points, [[-10, -16], [0.5, -5], [0.5, -26]], { closed: true, step: 12 })],
  }, { ex: [140, 0, 0], page: 365, info: 'Bakom de två täcklocken på baksidan sitter lamporna.' });

  // Low beam: a bowl with upright ribs at the bottom, and a thin bright ring in front of it.
  const deep = (r) => -58 * (1 - Math.min(r / 57, 1) ** 2);
  const flutes = [-44, -36, -28, -20, -12, -4, 4, 12, 20, 28, 36, 44].map((x) => {
    const w = Math.sqrt(52 ** 2 - x * x);
    return sweep(Array.from({ length: 9 }, (_, k) => lerp(-w, -8, k / 8)).map((y) => [x, y, deep(Math.hypot(x, y)) - 6]), [[-2.4, -2], [0, 2.4], [2.4, -2]], { up: [0, 0.001, 1] });
  });
  h.add('stralkastare_halvljus', 'Strålkastare, halvljus', {
    reflector: [stick(mv(bowl(58, 58), 0, 0, -9), LOW), flutes.map((g) => stick(g, LOW))],
    satin: [stick(lathe([[74, -3], [74.4, 0.6], [75.6, 1.8], [77, 0.6], [77, -8]], { axis: 'z', seg: 64, crease: 50 }), LOW), stick(mv(lathe([[0, 0], [12, 0], [15, -5], [15, -24], [13, -24], [13, -6], [0, -3]], { axis: 'z', seg: 28 }), 14, 14, -8), LOW)],
    grey: stick(lathe([[58.6, -8.4], [62, -8.2], [72, -3.4], [75, -2]], { axis: 'z', seg: 64, crease: 50 }), LOW),
    bulb: stick(mv(cyl(6, 34, 'z'), 14, 14, -40), LOW),
  }, { ex: [-330, 0, 0], page: 367, info: 'Halogenlampa i en öppen reflektor, med en kåpa framför lampan som hindrar bländning.' });
  // High beam: pointed towards the grille and round towards the low beam, with a dark border.
  const [by, bz] = [652, 607];
  const outline = evenly(fillet(HIGH, 14), 5, true);
  const cut = (k, x) => outline.map(([z, y]) => [x, lerp(by, y, k), lerp(bz, z, k)]);
  /** Points of a list at places between its numbers. */
  const evenlyAt = (list, places) => places.map((t) => {
    const i = Math.min(Math.floor(t), list.length - 2);
    return list[i].map((v, c) => lerp(v, list[i + 1][c], t - i));
  });
  /** The same outline `d` mm further out. */
  const around = (d, x) => outline.map(([z, y], i) => {
    const [a, b] = [outline.at(i - 1), outline[(i + 1) % outline.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [x, y - ((b[0] - a[0]) / l) * d, z + ((b[1] - a[1]) / l) * d];
  });
  /** Upright flutes in the part nearest to the low beam. */
  const fluted = ([x, y, z]) => [x - 1.6 * Math.abs(Math.sin(((z - y * 0.12) / 5) * Math.PI)) * smoothstep(618, 624, z) * smoothstep(648, 640, y), y, z];
  h.add('stralkastare_helljus', 'Strålkastare, helljus', {
    reflector: loft([1, 0.96, 0.9, 0.82, 0.72, 0.6, 0.46, 0.32, 0.18, 0.08].map((k) => cut(k, -586 + 47 * (1 - k * k) ** 0.8).map(fluted)), { caps: false, crease: 50 }),
    dark: loft([around(0, -578), around(0.6, -589), around(3, -592), around(7, -591), around(7.5, -576)], { caps: false, crease: 24 }),
    satin: [mv(lathe([[0, -9], [6.6, -9], [8, -7.4], [8, 12], [6.6, 12], [6.6, -5], [0, -6]], { axis: 'x', seg: 26 }), -590, by, bz), mv(kit.torus(8.6, 1, 'x', { seg: 26 }), -592, by, bz)],
    bulb: mv(cyl(5, 34, 'x'), -558, by, bz),
  }, { ex: [-240, -120, 0], page: 367, info: 'Halogenlampa i en egen, mindre reflektor närmast grillen.' });
  // The bright frame along the glass, with fine ribs, and the dark panel round the reflectors.
  let tooth = 0;
  const FINE = [[0, 9], [0, 0], [0.15, -1.4], [0.5, -2.2], [0.85, -1.4], [1, 0], [1, 5]].map(([t, d], i) => (a, b) => [t, (i > 0 && i < 6 ? (tooth++ % 10 < 5 ? 0.2 : -0.2) : 0) - lerp(a[2], b[2], t) - d]);
  const PLAIN = [[0, 9], [0, 0], [1, 0], [1, 14]].map(([t, d]) => (a, b) => [t, -lerp(a[2], b[2], t) - d]);
  const floor = FLOOR.map(([[s, y], back]) => {
    const p = lower.on(s, y, 17).p;
    return [0, 0.5, 1].map((t) => p.map((v, c) => lerp(v, back[c], t)));
  });
  const silhouette = polygon(rimOf(14).map(([, y, z]) => [z, y]));
  const opening = kit.union(silhouette, polygon([...HIGH, [560, 730], [500, 640]]));
  const low = kit.circle(LOW.p[2], LOW.p[1], 73);
  const high = polygon(HIGH, 14);
  /** How far forward a part can be at a place seen from the front, and still stay `inset` mm behind the glass. */
  const behindGlass = (z, y, inset) => {
    const at = (s) => {
      let h = y;
      for (let k = 0; k < 2; k++) h += y - lower.on(s, h, inset).p[1];
      return lower.on(s, h, inset).p;
    };
    let [a, b] = [560, 1200];
    while (b - a > 1) {
      const m = (a + b) / 2;
      if (at(m)[2] < z) a = m;
      else b = m;
    }
    return at(a)[0];
  };
  // Indicator: a ribbed reflector at the outer end, partly behind the low beam.
  const turn = polygon(TURN, 6);
  const ribbed = skinFrom((u, v) => {
    const [z, y] = [lerp(784, 838, u), lerp(628, 758, v)];
    return [Math.max(-495 + 47 * smoothstep(800, 836, z), behindGlass(z, y, 30)) + 1.8 * Math.abs(Math.sin((y / 6) * Math.PI)) + 1.5 * Math.abs(Math.sin((z / 9) * Math.PI)), y, z];
  }, 18, 88, { flip: true });
  h.add('stralkastare_blinkers', 'Strålkastare, blinkers', { reflector: ribbed.cut((x, y, z) => turn(z, y), { edge: 0 }), amber: mv(ball(5), -472, 722, 815) }, { ex: [-240, 150, 60], page: 368 });

  const panel = skinFrom((u, v) => {
    const [z, y] = [lerp(484, 858, u), lerp(552, 776, v)];
    return [Math.max(-581 + 46 * smoothstep(640, 676, z) + 33 * smoothstep(764, 796, z), behindGlass(z, y, 24)), y, z];
  }, 75, 45, { flip: true });
  // A light collar slopes from the ridge down to the dark border of the high beam.
  const collar = evenly([...RISE, ...RIDGE], 6);
  const border = around(6.5, -591.5);
  // The inner edge of the collar runs from the top of the border, round its lower corner, to the end towards the low beam.
  const nearest = (y, z) => border.reduce((best, q, i) => (Math.hypot(q[1] - y, q[2] - z) < Math.hypot(border[best][1] - y, border[best][2] - z) ? i : best), 0);
  const [from, bend, to] = [nearest(RISE[0][1], RISE[0][2]), nearest(560, 490), nearest(RIDGE.at(-1)[1], RIDGE.at(-1)[2])];
  const n = border.length;
  const way = Array.from({ length: ((to - from + n) % n) + 1 }, (_, k) => border[(from + k) % n]);
  const turning = (bend - from + n) % n;
  const corner1 = collar.reduce((best, q, i) => (Math.hypot(...q.map((v, c) => v - RIDGE[0][c])) < Math.hypot(...collar[best].map((v, c) => v - RIDGE[0][c])) ? i : best), 0);
  const inner = evenlyAt(way, collar.map((_, i) => (i <= corner1 ? (i / corner1) * turning : turning + ((i - corner1) / (collar.length - 1 - corner1)) * (way.length - 1 - turning))));
  const fine = (pairs) => evenly(pairs.map(([a, b]) => [...a, ...b]), 5).map((q) => [q.slice(0, 3), q.slice(3)]);
  h.add('stralkastare_blandram', 'Strålkastare, bländram', {
    satin: panelOn(onLower, BAND, FINE, { step: 2.4 }),
    plastic: [panel.cut((x, y, z) => Math.max(opening(z, y) + 3, -low(z, y), -high(z, y), z - 804), { edge: 4 }), loft(floor, { closed: false, crease: 50 })],
    chrome: [sweep(CREST, [[-1.6, -2], [1.6, -2], [1.6, 2.4], [0, 3.4], [-1.6, 2.4]], { smooth: 24 }), [collar, evenly([CREST[0], RIDGE[0]], 8)].map((line) => sweep(line, [[-1, -1.2], [1, -1.2], [1, 0.8], [-1, 0.8]]))],
    reflector: [loft(fine(CREST.map((p, i) => [p, RIDGE[i]])), { closed: false, crease: 50 }), loft(fine(WALL.map(([[s, y], p]) => [lower.on(s, y, 24).p, p])), { closed: false, crease: 50 })],
    trim: panelOn(onLower, STEP, PLAIN, { step: 8 }),
    light_grey: loft(collar.map((p, i) => [p, inner[i]]), { closed: false, crease: 50 }),
  }, { ex: [-420, 20, 0], page: 366, info: 'Mörk panel runt reflektorerna, med en räfflad ljus ram längs glaset.' });

  // ---- daytime running lights: a bar along the top of the dark insert in the bumper
  const d = model.sides('belysning', apart.daylights);
  const solid = (k, low2, high2) => panelOn(onLower, DRL.map(([a, b]) => [a.map((v, c) => lerp(v, b[c], k)), b.map((v, c) => lerp(v, a[c], k))]), [[0, low2], [0, high2 - 2], [0.2, high2], [0.8, high2], [1, high2 - 2], [1, low2]], { closed: true, step: 14 });
  d.add('varselljus', 'Varselljus', { lens: solid(0, -10, 4), led: solid(0.12, -7, 2.4), plastic: stripOn(onLower, L.drl.points, [[-2, -5], [2, -3], [3, -26]], { closed: true, step: 12 }) }, { page: 86, info: 'LED-ljus som är tända när motorn är igång på dagen. Byts av verkstad.' });

  // ---- rear lamps: the pillar beside the window, and the block in the corner under it
  const onTail = (s, y, inset) => corner.on(s, y, inset);
  const zin = ctx.zin;
  /** Less than zero inside the lamp, d0 mm in from its edge. */
  const inLamp = (d0) => (x, y, z, s) => Math.max(L.tail(x, y) + G + d0, y > jointY(s) + 0.1 ? Math.max(zin(y) + G + d0 - z, y - L.pillarTop(x) + G + d0) : L.lampBlock(s, y) + d0);
  const lampAt = (s, y, d0) => inLamp(d0)(...corner.on(s, y).p, s);
  const r = model.sides('belysning', apart.rearLamps);
  r.add('baklykta_glas', 'Baklykta, glas', {
    red_lens: corner.cut((x, y, z, s) => Math.max(inLamp(0.3)(x, y, z, s), -L.reverse(s, y)), { edge: 16 }),
    lens: corner.cut((x, y, z, s) => L.reverse(s, y) + 0.8, { edge: 6 }),
  }, { ex: [340, 0, 60], page: 369, info: 'Den höga lamplisten längs bakstolpen är typisk för Volvos kombibilar.' });

  // The front edge of the lamp as places [distance round the car, height] on the corner.
  const edgeAt = (y) => {
    let [a, b] = [4640, 5300];
    if (lampAt(b, y, 0) > 0) b = 5000;
    while (b - a > 0.5) {
      const m = (a + b) / 2;
      if (L.tail(corner.on(m, y).p[0], y) + G > 0) a = m;
      else b = m;
    }
    return a;
  };
  /** Follows the surface `d` mm straight into the lamp from a place on that edge, in steps. */
  const waysFrom = (line) => {
    const tangent = line.map((_, i) => {
      const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)]].map(([s, y]) => corner.on(s, y).p);
      return b.map((v, c) => v - a[c]);
    });
    return line.map((start, i) => {
      const way = [start];
      let dir = null;
      for (let k = 0; k < 18; k++) {
        const [s, y] = way.at(-1);
        const { n } = corner.on(s, y);
        const t = tangent[i];
        dir ??= [t[2] * n[1] - t[1] * n[2], t[0] * n[2] - t[2] * n[0], t[1] * n[0] - t[0] * n[1]];
        const off = dir.reduce((sum, v, c) => sum + v * n[c], 0);
        dir = dir.map((v, c) => v - off * n[c]);
        const l = Math.hypot(...dir);
        const [ds, dy] = [[2, 0], [0, 2]].map(([e, f]) => {
          const [q, p] = [corner.on(s + e, y + f).p, corner.on(s - e, y - f).p];
          return q.map((v, c) => (v - p[c]) / 4);
        });
        const dot = (a, b) => a.reduce((sum, v, c) => sum + v * b[c], 0);
        const [aa, ab, bb, da, db] = [dot(ds, ds), dot(ds, dy), dot(dy, dy), dot(dir, ds), dot(dir, dy)].map((v, c) => (c > 2 ? (v / l) * 9 : v));
        const det = aa * bb - ab * ab;
        way.push([s + (da * bb - db * ab) / det, y + (db * aa - da * ab) / det]);
      }
      return (d) => {
        const k = Math.min(Math.floor(d / 9), way.length - 2);
        return way[k].map((v, c) => lerp(v, way[k + 1][c], d / 9 - k));
      };
    });
  };
  const edge = Array.from({ length: 73 }, (_, k) => 1318 - k * 6.5).map((y) => [edgeAt(y), y]);
  const into = waysFrom(edge);
  // Light guides inside the red glass: they start along the front edge and spread out downwards.
  const spread = monotone([[850, 113], [955, 105], [990, 92], [1020, 76], [1060, 65], [1330, 52]]);
  const guide = (k) => {
    const runs = [[]];
    edge.forEach(([, y], i) => {
      const pair = [-2.4, 2.4].map((e) => into[i](k * spread(y) + e));
      const [s1, y1] = pair[0];
      const free = y1 > 890 && y1 < 1244 && L.reverse(s1, y1) > 7 && lampAt(s1, y1, 7) < 0;
      if (free) runs.at(-1).push(pair);
      else if (runs.at(-1).length) runs.push([]);
    });
    return runs.filter((run) => run.length > 2).map((run) => panelOn(onTail, run, [[0, -7], [0.2, -3], [0.8, -3], [1, -7]], { step: 14 }));
  };
  r.add('baklykta_ljusledare', 'Baklykta, röd innerlins med ljusledare', {
    lamp_red: [
      corner.cut((x, y, z, s) => Math.max(inLamp(1)(x, y, z, s), 2 - L.reverse(s, y), 2 - L.fog(s, y)), { inset: 7, edge: 0 }),
      // A smooth window at the top, and the light guides from there on down.
      panelOn(onTail, [[[5049, 1299], [5170, 1297]], [[5028, 1258], [5188, 1263]]], [[0, -7], [0.03, -3], [0.97, -3], [1, -7]], { step: 8 }), ...[0.5, 0.66, 0.82, 1, 1.15, 1.3].flatMap(guide), corner.cut((x, y, z, s) => L.reflex(s, y), { inset: 5, edge: 7 }),
    ],
    dark: [corner.cut((x, y, z, s) => L.fog(s, y), { inset: 9, edge: 12 }), stripOn(onTail, [[4850, 847], [4921, 846], [5048, 849.5], [5156, 847]], [[-1.4, -2.5], [1.4, -2.5]])],
  }, { ex: [200, -20, 30], page: 369, info: 'Röda räfflor som leder ljuset från lysdioderna nedåt. Den ljusare plattan längst ned är en reflex, och den mörka rutan är dimljuset.' });

  const cornerC = corner.coarse(2);
  r.add('baklykta_hus', 'Baklykta, hus', {
    plastic: [cornerC.cut(inLamp(4), { inset: 58, edge: 0 }), cornerC.cut(inLamp(4), { inset: 20, edge: 38, face: false })],
    // A flange that makes the gap round the lamp dark.
    dark: corner.cut(inLamp(-15), { inset: 17, edge: 0 }),
  }, { ex: [-60, 0, 0] });
  // Along the middle of the pillar.
  const leds = Array.from({ length: 14 }, (_, k) => {
    const i = edge.findIndex(([, y]) => y <= 1082 + k * 17);
    return stick(box(24, 9, 5, 2), corner.on(...into[i](26), 26));
  });
  r.add('baklykta_led', 'Baklykta, LED-list', { led: leds, green: cornerC.cut((x, y, z, s) => Math.max(inLamp(12)(x, y, z, s), 1062 - y), { inset: 34, edge: 0 }) }, { ex: [140, 60, 20], page: 369, info: 'Positionsljus med lysdioder.' });
  const cell = (s, y, r0, inset = 34) => stick(bowl(r0, 30), onTail(s, y, inset));
  const point = (s, y, r0, inset = 34) => stick(mv(ball(r0), 0, 0, -13), onTail(s, y, inset));
  // Flutes behind the clear glass, from its upper end down to the lower edge.
  const FLUTES = 11;
  const lanes = [[0, -30], ...Array.from({ length: FLUTES * 4 + 1 }, (_, i) => [i / (FLUTES * 4), -5 - 3 * Math.abs(Math.cos((i / 4) * Math.PI)) ** 2]), [1, -30]];
  const even = (list, n) => evenly(list, list.reduce((sum, p, i) => sum + (i ? Math.hypot(p[0] - list[i - 1][0], p[1] - list[i - 1][1]) : 0), 0) / n).slice(0, n + 1);
  const upper = even([[5222, 1032.5], [5190, 1032], [5160, 1026], [5131, 1016], [5103, 1003.5], [5082.5, 989.5], [5073.5, 975], [5067, 955], [5060.5, 937], [5055.5, 919]], 24);
  const lowerSide = even([[5272.5, 1011.5], [5252.5, 1001.5], [5229.5, 989], [5204, 976.5], [5179, 961], [5156.5, 945.5], [5143, 930.5], [5138.5, 917.5]], 24);
  r.add('baklykta_bromsljus', 'Baklykta, bromsljus', { reflector: cell(4962, 926, 34, 26), led: [[4944, 912], [4980, 912], [4962, 926], [4944, 940], [4980, 940]].map(([s, y]) => stick(cyl(5, 5, 'z'), onTail(s, y, 34))) }, { ex: [100, -40, 80], page: 369 });
  r.add('baklykta_blinkers', 'Baklykta, blinkers', { reflector: cell(5172, 990, 19, 40), amber: point(5172, 990, 9, 40) }, { ex: [80, -20, 20], page: 369, info: 'Orange lampa bakom det räfflade klarglaset.' });
  r.add('baklykta_back', 'Baklykta, backljus och dimljus', {
    reflector: [cell(5102, 950, 20), cell(5094, 899, 12, 26), panelOn(onTail, [[[5243, 1028], [5253, 1023.5]], ...upper.map((p, i) => [p, lowerSide[i]])], lanes, { step: 9, crease: 24 })],
    white: frameOn(onTail, L.reverse.points, { width: 2.4, grow: 0.8, lift: -0.8, depth: 9, step: 7 }),
    bulb: [point(5102, 950, 8), stick(mv(ball(5), 0, 0, -8), onTail(5094, 899, 26))],
  }, { ex: [140, -90, 50], info: 'Dimljuset bak sitter bara på vänster sida.', page: 369 });
}
