// Tail: tailgate with glass, spoiler, handle and badges, and the rear bumper. Lines, letters,
// plate and wiper are measured in photos of the car taken from behind.
import { plate } from './front.js';

/** The letters in the name: distance from the middle of the car, positive to the left, and width. */
const NAME = [['V', 263, 49], ['O', 135, 36], ['L', 0, 36], ['V', -135, 49], ['O', -263, 36]];
/** The badges, traced from the photos: the middle of the strokes in mm from the lower left corner of the first letter. */
const V60 = {
  at: [5250, 824], x: 10.4,
  lines: [
    [[0, 23.8], [8.8, 0.2], [12, 0.2], [30, 23.8]],
    [[66.3, 25.2], [47.1, 14.4], [44.3, 11.3], [44.1, 2.3], [47, -0.2], [67.3, -0.2], [72.5, 3.4], [73.9, 11.4], [71, 14.2], [47.1, 14.4]],
    [[83.4, 2.8], [86, 20.8], [89.6, 24.4], [107.7, 24.4], [111.5, 21.4], [109.2, 4.8], [104.6, 0.2], [86, -0.2], [83.4, 2.8]],
  ],
};
const D2 = {
  at: [-5313, 820], x: 0,
  lines: [
    [[0, 0], [4.8, 23], [29.4, 23], [33.8, 19.4], [30.9, 4.6], [25.8, 0], [0, 0]],
    [[44.7, 16.6], [46.9, 21], [51.4, 23], [71.7, 23], [76.1, 19.6], [74.9, 13.4], [71, 11.2], [46.7, 8.4], [42.2, 6], [40.6, 0], [72.6, 0]],
  ],
};
/** The trailing edge of the spoiler: distance from the middle, and x. */
const TRAIL = [[0, 3329], [100, 3325], [211, 3311], [326, 3295], [382, 3281], [457, 3260], [480, 3251], [503.5, 3240]];
/**
 * The side of the spoiler, from its shoulder down to its lower edge: x on the shoulder and the
 * place on the edge, which follows the gap in front, the top of the lamp and then the lip.
 */
const FLANK = [
  [3050.5, [3052, 1385, 518]], [3056, [3057, 1372, 549]], [3064, [3067, 1357, 564]], [3076, [3083, 1344, 575]], [3090, [3099, 1333.5, 580]], [3102, [3109.5, 1328.5, 582]], [3121, [3130, 1328.5, 574]],
  [3141, [3150, 1330, 563]], [3159, [3167, 1332, 554]], [3175, [3180, 1335.5, 546]], [3193, [3197, 1339.5, 538]], [3211, [3213, 1345, 526]], [3228, [3230, 1349.5, 513]], [3239.5, [3239.5, 1352.5, 504]],
];
/** Lower edge of the lip from its end above the lamp, for the last eight of those places. */
const LIP = [[3130, 1328.2, 574], [3152, 1326.3, 562], [3169, 1324.3, 553], [3181, 1325.5, 545], [3197, 1329, 537.5], [3214, 1334.5, 525.5], [3231, 1339, 512.5], [3240, 1341.5, 503.5]];
/** Half the width of the high brake light, and how far forwards it goes in the middle. */
const BRAKE = [211, 100];
/** The opening for the tailpipe in the lower edge of the bumper, seen from behind: [distance from the middle, height]. */
const OUTLET = [[603, 250], [603, 292], [600, 301], [594, 310], [585, 318], [577, 325], [570, 333], [564, 340], [557, 347], [548, 353], [538, 358], [525, 360.5], [510, 360.5], [495, 359], [479, 352], [467, 343], [460, 334], [457, 325], [456, 313], [452, 302], [440, 296], [424, 250]];
/** The wiper: distance from the middle, height of its upper edge, how tall it is and how far it stands out from the glass. */
const WIPER = [[22, 1057, 20, 8], [17, 1063, 33, 12], [5, 1067, 42, 14], [-20, 1068, 44, 15], [-48, 1068, 42, 15], [-78, 1068, 36, 14], [-149, 1066, 37, 14], [-253, 1063, 35, 12], [-339, 1058, 31, 9], [-385, 1052, 26, 7], [-407, 1048, 21, 5], [-414, 1044, 14, 3]];

export function rear(model, ctx) {
  const { apart, across } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { mirror, both, polygon, mv, rot, box, cyl, extrude, frameOn, rrect, roundRect, sweep, pipe, rod, loft, stick, lettering, ball, bolts, evenly, lerp, monotone, spline, strokes, stripOn, curve, dim, soften } = kit;
  const { lower, flat, tail, bowl, inBowl, bumper: sheet, house, roof } = skins;
  const { G, end } = L;
  const lowerC = lower.coarse(2);
  const houseC = house.coarse(2);
  const onTail = (s, y, inset) => tail.on(s, y, inset);
  const onBumper = (s, y, inset) => sheet.on(s, y, inset);
  /** A place on a skin at a distance from the middle of the tail, positive to the left. */
  const from = (skin, t, y) => skin.on(t < 0 ? -(end + t) : end - t, y);

  // ================================================================ tailgate
  const back = model.group('kaross', apart.tailgate);
  const behind = (x) => 3140 - x;
  const gate = (x, y, z, s) => Math.max(L.tailgate(s, y) + G, 3200 - x);
  const pane = (x, y, z) => Math.max(behind(x), L.backGlass(z, y));
  ctx.zin = L.rearHalf;
  back.add('baklucka', 'Baklucka, ytterplåt', {
    paint: [
      across(tail, (x, y, z, s) => Math.max(gate(x, y, z, s), Math.min(-inBowl(s, y), 1002 - y)), { edge: 14, rim: false }),
      across(bowl, (x, y, z, s) => Math.max(gate(x, y, z, s), inBowl(s, y), y - 1004, -L.nameStrip(s, y) - 8), { edge: 14, rim: false }),
      // A little of the paint is above the edge of the body: up to the glass, and round the foot of the wiper.
      across(house, (x, y, z) => Math.max(3400 - x, z - 556, 1.6 - L.backGlass(z, y)), { edge: 8, rim: false }),
    ],
  }, { ex: [350, 0, 0], page: 172, info: 'Öppnas med handtaget ovanför skylten, med fjärrnyckeln eller med knappen på belysningspanelen.' });
  // The frame hides behind the black border of the glass.
  const frameGlass = across(house, (x, y, z, s, i, j) => Math.max(pane(x, y, z) + 4, j - 43, Math.min(4 - L.backClear(z, y), 39 - j)), { inset: 26, edge: 16 });
  const inner = [polygon([[5340, 895], [end + 80, 895], [end + 80, 700], [5340, 700]], 40), polygon([[5232, 900], [5296, 900], [5296, 730], [5262, 760]], 18)];
  const frameLow = across(lowerC, (x, y, z, s) => Math.max(gate(x, y, z, s) + 14, ...inner.map((p) => -p(s, y)), y - 1000), { inset: 44, edge: 14, edgeLean: -6 });
  back.add('baklucka_ram', 'Baklucka, innerram', { shell: [frameGlass, frameLow] }, { ex: [0, 0, 0] });
  back.add('baklucka_kladsel', 'Baklucka, klädsel', { trim: across(lowerC, (x, y, z, s) => Math.max(gate(x, y, z, s) + 34, y - 978, 676 - y), { inset: 70, edge: 14 }) }, { ex: [-260, 0, 0], system: 'interior' });

  // ---- glass, with a wide black border
  const TOP = 44; // the row in the skin where the glass ends, under the spoiler
  back.add('bakruta', 'Bakruta', {
    glass: across(houseC, (x, y, z, s, i, j) => Math.max(pane(x, y, z) + 1.6, j * 2 - TOP), { edge: 5 }),
    frit: across(house, (x, y, z, s, i, j) => Math.max(pane(x, y, z) + 1.6, j - TOP, -L.backClear(z, y)), { inset: 1.2, edge: 0 }),
  }, { ex: [520, 260, 0], system: 'glas', page: 100, info: 'Eluppvärmd mot imma och is. Den breda svarta kanten döljer limmet och skyddar det mot solen.' });
  /** Point on the rear glass at a distance z from the middle, in row j or at height y. */
  const inRow = (z, j) => {
    for (let i = house.nu; i > 0; i--) {
      const [a, b] = [house.point(i, j), house.point(i - 1, j)];
      if (b[2] >= z) return a.map((v, c) => lerp(v, b[c], (z - a[2]) / (b[2] - a[2] || 1)));
    }
    return house.point(0, j);
  };
  const onGlass = (z, y) => {
    let j = 1;
    while (j < house.nv && inRow(Math.abs(z), j)[1] < y) j++;
    const [a, b] = [inRow(Math.abs(z), j - 1), inRow(Math.abs(z), j)];
    const p = a.map((v, c) => lerp(v, b[c], (y - a[1]) / (b[1] - a[1] || 1)));
    return [p[0], y, z];
  };
  const wires = [];
  const ends = [];
  for (let y = 1066; y < 1290; y += 17) {
    const line = [];
    // They end in a wide strip under the black border.
    for (let z = 0; z < 520; z += 24) if (L.backClear(z, y) < 9) line.push(onGlass(z, y));
    let z = line.at(-1)[2];
    while (L.backClear(z, y) < 9) z += 2;
    line.push(onGlass(z, y));
    ends.push(line.at(-1));
    wires.push(both(pipe(line.map((p) => [p[0] - 5, p[1] - 3, p[2]]), 0.45, { smooth: 0, radial: 3, caps: false })));
  }
  back.add('bakruta_varme', 'Eluppvärmning, bakruta', { dark: [wires, both(sweep(ends.map(([x, y, z]) => [x - 5, y - 3, z]), [[-0.4, -4], [0.4, -4], [0.4, 4], [-0.4, 4]], { up: [0.7, 0.7, 0] }))] }, { ex: [400, 220, 0], system: 'el', page: 100, info: 'Värmetrådar i bakrutan. Värms samtidigt som sidospeglarna.' });

  // ---- spoiler: the roof goes on to a thin lip, which turns down at the sides and meets the lamps
  const trailX = monotone(TRAIL);
  const trail = (z) => trailX(Math.abs(z));
  const half = [0, 40, 80, 120, 160, 190, BRAKE[0], 230, 260, 300, 340, 380, 415, 445, 470, 488].map((z) => {
    const a = [trail(z), skins.roofY(trail(z), z), z];
    return [a, [a[0] + 1, a[1] - 10.5, z]];
  });
  // Three steps between the measured places at the side.
  const smooth = (list) => {
    const at = list[0].map((_, c) => spline(list.map((p, i) => [i, p[c]])));
    return Array.from({ length: (list.length - 1) * 3 + 1 }, (_, i) => at.map((f) => f(i / 3)));
  };
  const side = smooth(FLANK.map(([x, b]) => [x, ...b])).map(([x, ...b]) => [x, b]);
  const low = smooth(LIP);
  const lip = [...half, ...low.map((b, i) => [side[side.length - low.length + i][1], b]).reverse()];
  const strip = (pairs) => loft(pairs.map(([a, b]) => [[a[0] - 8, a[1] - 4, a[2]], a, [lerp(a[0], b[0], 0.3) + 1, lerp(a[1], b[1], 0.3), a[2]], [b[0] + 0.6, lerp(a[1], b[1], 0.8), b[2]], b]), { closed: false, crease: 34 });
  // The side bulges a little under the shoulder. In front and along the lamp its edge is folded in.
  const flank = side.map(([x, b]) => {
    const a = [x, skins.roofEdge.y(x), skins.roofEdge.z(x)];
    const l = Math.hypot(b[1] - a[1], b[2] - a[2]);
    const out = [0.25, (b[2] - a[2]) / l, (a[1] - b[1]) / l];
    const bulge = [[0, 0], [0.12, 0.028], [0.25, 0.038], [0.47, 0.034], [0.73, 0.014], [1, 0]].map(([t, h]) => a.map((v, c) => lerp(v, b[c], t) + out[c] * h * l));
    return { bulge, out, fold: [b, b.map((v, c) => v - out[c] * 10)] };
  });
  const red = (x, z) => Math.max(Math.abs(z) - BRAKE[0] + 0.5, trail(z) - BRAKE[1] * Math.max(0, 1 - (Math.abs(z) / BRAKE[0]) ** 3.3) - x);
  const wing = (x, z) => Math.max(L.spoilerSeam(z) + G - x, x - trail(z), Math.abs(z) - skins.roofEdge.z(Math.min(x, 3240)));
  const nLamp = half.findIndex(([a]) => a[2] === BRAKE[0]);
  // From the lip in towards the glass, dark and out of sight.
  const under = lip.slice(0, -5).map(([, b], i) => {
    const t = i / (lip.length - 1);
    const g = onGlass(Math.min(b[2], 538), lerp(1322, 1309, Math.min(b[2] / 490, 1) ** 2));
    return [[b[0] - 0.4, b[1] - 0.1, b[2]], [b[0] - 7, b[1] - 1.6, b[2]], [lerp(b[0], g[0], 0.4), lerp(b[1], g[1], 0.4) + 3 * (1 - t), lerp(b[2], g[2], 0.4)], [g[0] + 2, g[1] + 1, g[2]], [g[0] - 22, g[1] + 16, g[2]]];
  });
  back.add('takspoiler', 'Takspoiler', {
    paint: [roof.cut((x, y, z) => Math.max(wing(x, z), 1.3 - red(x, z)), { edge: 10 }), both(strip(lip.slice(nLamp))), both(soften(loft(flank.map((f) => f.bulge), { closed: false, crease: 38 }), 60), dim(loft(flank.slice(0, 25).map((f) => f.fold), { closed: false }), 0.15))],
    plastic: both(loft(under, { closed: false, crease: 34 })),
    // Behind the gap in front and along the lamp.
    dark: both(loft(side.slice(0, 28).map(([, b], i) => {
      const { out } = flank[i];
      const [p, q] = [side[Math.max(i - 1, 0)][1], side[i + 1][1]];
      const way = q.map((v, c) => v - p[c]);
      const over = [way[1] * out[2] - way[2] * out[1], way[2] * out[0] - way[0] * out[2], way[0] * out[1] - way[1] * out[0]];
      const w = Math.hypot(...over);
      return [-12, 12].map((d) => b.map((v, c) => v - out[c] * 8 + (over[c] / w) * d));
    }), { closed: false })),
  }, { ex: [120, 700, 0], info: 'Förlänger taket och minskar luftmotståndet och smutsen på bakrutan.' });
  // The red cover over a dark strip, with the diodes behind it.
  const inLip = (d, h) => half.slice(0, nLamp + 1).map(([a, b]) => [a[0] - d, lerp(a[1], b[1], h), a[2] * 0.985]);
  back.add('hogt_bromsljus', 'Högt bromsljus', {
    red_lens: [roof.cut((x, y, z) => Math.max(wing(x, z), red(x, z)), { edge: 6 }), both(strip(half.slice(0, nLamp + 1)))],
    lamp_red: [roof.cut((x, y, z) => Math.max(wing(x, z), red(x, z)) + 3, { inset: 7, edge: 0 }), both(loft([inLip(7, 0.05), inLip(6, 1.1)], { closed: false }))],
    dark: both(loft([inLip(4, 0.2).slice(0, -2), inLip(4, 0.85).slice(0, -2)], { closed: false })),
    led: both([20, 60, 100, 140].map((z) => mv(box(3, 2.5, 14, 0.6), trail(z) - 12, half[0][0][1] - 7 - (z / BRAKE[0]) ** 2, z))),
  }, { ex: [420, 700, 0], system: 'belysning', page: 369, info: 'LED-lampa i spoilerns bakkant. Byts av verkstad.' });

  // ---- the black strip above the plate, with the name, the handle and the plate lamps
  const lamps = from(flat, 150, 946).p;
  back.add('bakluckelist', 'List med handtag och skyltbelysning', {
    gloss: across(flat, (x, y, z, s) => L.nameStrip(s, y), { inset: -0.5, edge: 40, edgeLean: 2 }),
    plastic: mv(box(24, 12, 156, 4), from(flat, 0, 946).p[0] - 20, 942, 0),
    led: both(mv(box(13, 5, 36, 1), lamps[0] - 20, 942, 150)),
  }, { ex: [620, -40, 0], page: 370, info: 'Handtaget sitter under listens kant, mitt över skylten. Där sitter också lamporna som lyser på skylten.' });
  back.add('skylt_bak', 'Registreringsskylt bak', plate(kit, ctx.plate, { p: [3556, 850, 0], n: [0.985, 0.172, 0] }), { ex: [820, -120, 0] });
  const CHROME = { depth: 3, serif: true, bevel: 0.7 };
  back.add('emblem_volvo', 'Bokstäverna VOLVO', {
    chrome: NAME.map(([ch, t, w]) => {
      const g = lettering(ch, 27, CHROME);
      g.computeBoundingBox();
      const { min, max } = g.boundingBox;
      return stick(g.scale(w / (max.x - min.x), 1, 1).translate(0, 0, 0), from(flat, t, 976.5), [0, 1, 0], 2.5);
    }),
  }, { ex: [760, 160, 0] });
  /** The letters of a badge, each one standing flat on the paint at its place. */
  const badge = ({ at: [s0, y0], x: x0, lines }) => {
    // True distance along the skin, to the right as seen from behind.
    const way = Array.from({ length: 60 }, (_, k) => s0 + (k - 12) * 2.5);
    const places = way.map((s) => onTail(s, y0 + 12).p);
    let far = 0;
    const s = monotone(places.map((p, i) => [(far += i ? Math.hypot(...p.map((v, c) => v - places[i - 1][c])) : 0), way[i]]));
    const start = places.slice(0, 12).reduce((sum, p, i) => sum + Math.hypot(...p.map((v, c) => v - places[i + 1][c])), 0);
    return lines.map((line) => {
      const xs = line.map((p) => p[0]);
      const mid = (Math.min(...xs) + Math.max(...xs)) / 2;
      return stick(strokes([line.map(([x, y]) => [x - mid, y - 12])], 4.4, 2.6, { bevel: 0.6 }), onTail(s(start + mid - x0), y0 + 12), [0, 1, 0], 0.4);
    });
  };
  back.add('emblem_modell', 'Modellbeteckning V60 och D2', { chrome: [badge(V60), badge(D2)] }, { ex: [760, -200, 0], info: 'D2 är den mindre dieselmotorn: 1,6 liter och 115 hk.', page: 407 });

  // ---- mechanics
  back.add('bakluckelas', 'Baklucklås', {
    plastic: [mv(box(26, 50, 92, 6), 3566, 676, 0), mv(cyl(14, 48, 'z'), 3562, 700, -10), mv(box(18, 16, 24, 3), 3566, 690, 54)],
    steel: [
      // A plate with a slot for the loop in the body, and the claw that grips it.
      mv(extrude([[-46, 30], [46, 30], [46, -34], [9, -34], [9, -4], [-9, -4], [-9, -34], [-46, -34]], 4, { axis: 'x', r: 4 }), 3550, 668, 0),
      bolts([[3548, 690, -36], [3548, 690, 36], [3548, 644, -32], [3548, 644, 32]], 7, 12, '-x'),
    ],
    black_steel: mv(extrude([[-20, 2], [-12, 16], [6, 18], [18, 8], [20, -16], [12, -18], [10, -2], [2, 5], [-6, 1], [-8, -14], [-17, -12]], 6, { axis: 'x', r: 2 }), 3544, 660, 0),
  }, { ex: [-60, -260, 0], info: 'Klon griper om en bygel i karossen när luckan stängs.' });
  const strut = [[3110, 1254, 510], [3330, 1030, 556], [3404, 950, 562]];
  back.pair('baklucka_gasfjader', 'Gasfjäder, baklucka', { black_steel: rod(strut[0], strut[1], 11), steel: [rod(strut[1], strut[2], 5), mv(ball(9), ...strut[0]), mv(ball(9), ...strut[2])] }, { ex: [-100, 0, 260] });
  back.pair('baklucka_gangjarn', 'Gångjärn, baklucka', { steel: [mv(extrude([[0, 0], [70, -6], [128, -34], [132, -22], [76, 8], [0, 14]], 34, { r: 5 }), 3036, 1346, 360), mv(cyl(8, 46, 'z'), 3048, 1346, 360)] }, { ex: [-150, 420, 60] });
  // The wiper rests just above the lower edge of the glass, with the blade under a long cover.
  const row = [...WIPER[0].keys()].slice(1).map((c) => monotone([...WIPER].reverse().map((r) => [r[0], r[c]])));
  const section = (z) => {
    const [y, h, out] = row.map((f) => f(z));
    const [x] = onGlass(z, y);
    const low = onGlass(z, y - h)[0];
    return [[x + 2, y - 2, z], [x + 4, y + 1, z], [lerp(x, low, 0.3) + out + 8, y - h * 0.2, z], [lerp(x, low, 0.55) + out + 9, y - h * 0.42, z], [low + out, y - h * 0.92, z], [low + out - 3, y - h, z], [low + 3, y - h, z]];
  };
  const cover = loft([22, 17, 11, 5, -8, -20, -34, -48, -62, -78, -110, -149, -200, -253, -300, -339, -365, -385, -400, -407, -411, -414].map(section), { crease: 26 });
  // The cap over the nut of the arm is a part of its own, with a tongue of the cover let into it.
  const joint = [[-45, 1], [-20, 1.05], [-10, 1.2], [-7, 1.5], [-11, 1.8], [-22, 1.95], [-42, 2.05], [-46, 2.3], [-47, 3], [-47, 4]].map(([z, k]) => {
    const list = section(z);
    const i = Math.min(Math.floor(k), list.length - 2);
    return list[i].map((v, c) => lerp(v, list[i + 1][c], k - i));
  });
  const [hx, hy] = onGlass(0, 1040);
  const blade = Array.from({ length: 13 }, (_, k) => lerp(-50, -404, k / 12)).map((z) => {
    const y = row[0](z) - row[1](z) + 2;
    return [onGlass(z, y)[0] + 3, y, z];
  });
  back.add('torkare_bak', 'Bakrutetorkare', {
    plastic: [cover, rot(cyl(13, 20, 'x'), 0, 0, 40).translate(hx, hy, 0)],
    dark: pipe(curve(joint, 30), 0.9, { smooth: 0, radial: 5 }),
    rubber: sweep(blade, [[-7, -1.6], [4, -1.6], [4, 1.6], [-7, 1.6]], { up: [0.7, 0.7, 0] }),
  }, { ex: [900, 330, 0], page: 373, info: 'Bladet sitter under den långa kåpan och ligger mot rutans nederkant när torkaren är av.' });
  back.add('torkarmotor_bak', 'Torkarmotor bak', { alu: [mv(cyl(27, 110, 'z'), 3486, 1000, 70), mv(box(54, 64, 70, 8), 3488, 1006, 0)], steel: mv(rot(cyl(7, 76, 'x'), 0, 0, 40), hx - 26, hy - 24, 0) }, { ex: [-240, 60, 0], system: 'el' });
  const seal = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [lerp(3104, 3476, t), lerp(1300, 990, t), lerp(486, 540, t)]);
  const sealHalf = [[3086, 1372, 0], [3084, 1354, 300], ...seal, [3478, 820, 562], [3482, 700, 536], [3498, 644, 420], [3504, 634, 0]];
  back.add('baklucka_tatning', 'Tätningslist, baklucka', {
    rubber: both(pipe(sealHalf, 8, { smooth: 70, radial: 7, caps: false })),
    // The dark bottom of the gap round the tailgate.
    dark: both(stripOn(onTail, [[end, 624], ...L.gateSide.slice(1), ...L.lampInner], [[-13, -19], [13, -19]], { step: 14 })),
  }, { ex: [-420, 0, 0] });

  // ================================================================ rear bumper
  const bumper = model.group('kaross', apart.rearBumper);
  const body = (x, y, z, s) => Math.max(L.tail(x, y) + G, -L.lampBlock(s, y) + G, -L.arches(x, y), 3000 - x);
  const lowest = monotone([[4640, 296], [4737, 300], [4758, 283], [4801, 283], [4836, 284], [4880, 291], [4940, 304], [5000, 316], [5030, 324], [5063, 331], [5093, 336.5], [5111, 338], [5138, 338], [5165, 337], [5200, 340]]);
  // Lower edge of the panel at its outer end, down to its pointed corner.
  const skirtFoot = monotone([[5120, 341], [5146, 339.5], [5165, 337], [5180, 334], [5203, 324], [5223, 313], [5240, 307], [5300, 305]]);
  // The bank from the ledge up to the tailgate: from the end of the sheet to the gap, and in under it.
  const gapLine = evenly([L.lampInner[0], ...L.gateSide.slice(1).reverse()], 4);
  const beside = gapLine.map(([s, y], i) => {
    const [a, b] = [gapLine[Math.max(i - 1, 0)], gapLine[Math.min(i + 1, gapLine.length - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return onTail(s + ((b[1] - a[1]) / l) * G, y - ((b[0] - a[0]) / l) * G);
  });
  const ledge = [];
  for (let i = 0; i <= sheet.nu; i++) if (sheet.s[i] > 5164) ledge.push(sheet.point(i, sheet.nv));
  let k = 0;
  const bank = evenly(ledge, 9).map((p, i, all) => {
    const middle = i === all.length - 1;
    const far = (q) => Math.hypot(...beside[q].p.map((v, c) => v - p[c]));
    while (k < beside.length - 1 && far(k + 1) <= far(k)) k++;
    const [q, n] = [beside[k].p, beside[k].n].map((v) => (middle ? [v[0], v[1], 0] : v));
    return [p, p.map((v, c) => lerp(v, q[c], 0.5)), q, q.map((v, c) => v - n[c] * 16)];
  });
  bumper.add('stotfangare_bak', 'Stötfångare bak', {
    paint: [
      across(sheet, (x, y, z, s) => Math.max(body(x, y, z, s), s < 5200 ? lowest(s) - y : -1e3, -L.skirt(s, y) + G), { edge: 14, rim: false }), both(loft(bank, { closed: false, crease: 30 })),
      both(ctx.archLip(false, (x, y) => Math.max(L.tail(x, y) + G, 296 - y))),
    ],
  }, { ex: [650, 0, 0], info: 'Lackerat plasthölje. Den plana hyllan nedanför luckan tar emot när man lastar.' });
  bumper.add('stotfangare_bak_panel', 'Lackerad panel i stötfångaren bak', { paint: across(sheet, (x, y, z, s) => Math.max(body(x, y, z, s), L.skirt(s, y), -L.skirtLow(s, y) + 1.6, skirtFoot(s) - y) + 2.2, { edge: 20, inset: 0.5, roll: 2.2 }) }, { ex: [780, -120, 0], info: 'Går att ta loss för sig.' });
  // Room for the tailpipe, on the left side only, and for the towbar and its socket.
  const LOW = 295.5;
  const outlet = curve(OUTLET, 60);
  const inOutlet = polygon(outlet);
  const socket = polygon([[122, 250], [119, 299], [115, 311], [111, 319], [104, 325], [91, 328], [56, 330], [-35, 331], [-44, 314], [-58, 299], [-60, 250]], 5);
  const grey = (side) => (x, y, z, s) => Math.max(body(x, y, z, s), L.skirtLow(s, y) + 1.6, LOW - y, -socket(z * side, y));
  /** A place on the bumper at a distance z from the middle, and that distance along the bumper. */
  const wayAt = (z, y) => {
    let [a, b] = [5160, end];
    for (let n = 0; n < 14; n++) [a, b] = sheet.on((a + b) / 2, y).p[2] > z ? [(a + b) / 2, b] : [a, (a + b) / 2];
    return (a + b) / 2;
  };
  // The sheet turns in round the pipe with a soft edge.
  const collar = [[7.5, -4.8], [5.5, -2.8], [3, -4], [1.2, -7], [0, -13], [-1, -43, 0.1]];
  bumper.add('stotfangare_bak_kant', 'Underkant, stötfångare bak', {
    grey: [
      sheet.cut((x, y, z, s) => Math.max(grey(1)(x, y, z, s), 4 - inOutlet(z, y)) + 2, { edge: 25, inset: 3, roll: 2 }), mirror(sheet.cut((...at) => grey(-1)(...at) + 2, { edge: 25, inset: 3, roll: 2 })),
      stripOn((z, y, inset) => sheet.on(wayAt(z, y), y, inset), outlet, collar, { step: 8, keep: (z, y) => LOW - y }).map((g) => sheet.shine(g)),
    ],
    // The bottom of the gap to the painted panel.
    dark: both(stripOn(sheet.on.bind(sheet), [...L.skirtLow.points.filter(([s]) => s > 5164 && s < end), [end, 384.4]], [[-14, -15], [12, -15]], { step: 14 })),
  }, { ex: [780, -330, 0], info: 'Olackerad plast med urtag för avgasröret, dragkroken och släpvagnskontakten.' });
  bumper.add('bogserlock_bak', 'Täcklock, bogserögla bak', {
    paint: mirror(sheet.cut((x, y, z, s) => roundRect(5406, 533, 68, 61, 16)(s, y), { inset: -0.5, edge: 8 })), dark: mirror(frameOn(onBumper, rrect(68, 61, 16, 5406, 533), { width: 2.4, grow: 2.2, lift: 0.4, depth: 6, step: 8 })),
  }, { ex: [950, 40, -80], page: 316, info: 'Bogseröglan skruvas in bakom locket, på bilens högra sida.' });
  bumper.add('stotabsorbent_bak', 'Stötabsorbent bak', { foam: sweep([...sheet.path(5190, end, 500, { inset: 64, n: 14 }), ...sheet.path(-end, -5190, 500, { inset: 64, n: 14 }).slice(1)], [[-24, -46], [20, -46], [26, -16], [10, 0], [26, 16], [20, 40], [-24, 40]]) }, { ex: [300, 0, 0] });
  // Below, the paint turns in and down to a black strip, which runs straight forwards and ends in a tip behind the wheel.
  // Three lines from the front to the back: where the paint has turned level, and the outer and inner edge of the strip.
  const [foldY, ...STRIP] = [
    [[3180, 249], [3200, 252], [3300, 266], [3400, 283], [3440, 293], [3468, 305], [3490, 319], [3510, 330]],
    [[3190, 706], [3296, 692], [3330, 687], [3360, 684], [3406, 675], [3441, 669], [3468, 669], [3490, 673]],
    [[3190, 668], [3260, 659], [3320, 654], [3355, 651], [3398, 648], [3430, 648], [3468, 655], [3490, 662]],
    [[3190, 656], [3240, 649], [3300, 640], [3357, 633], [3398, 630], [3432, 632], [3468, 640], [3490, 648]],
  ].map((q) => monotone(q));
  const below = Array.from({ length: 33 }, (_, i) => 4748 + i * 11).map((s) => {
    const [x, y, z] = sheet.on(s, lowest(s), 0.5).p;
    return { brim: [x, y, z], at: (n, up = 0) => [x, foldY(x) + up, Math.min(STRIP[n](x), z - 3)] };
  });
  bumper.pair('stotfangare_bak_undersida', 'Undersida, stötfångare bak', {
    paint: dim(loft(below.map(({ brim: q, at }) => [q, q.map((v, c) => lerp(v, at(0)[c], 0.5)), at(0), at(1, -1)]), { closed: false, crease: 40 }), 0.4),
  }, { ex: [780, -330, 0] });
  const [tip] = below;
  bumper.pair('bakstankskydd', 'Skydd bakom bakhjulet', {
    plastic: [
      loft(below.map(({ at }) => [at(1, -2), at(2, -2), at(2, 3), at(1, 3)])),
      loft([tip.brim, tip.at(0), tip.at(1, -2), tip.at(2, -2)].map(([x, y, z]) => [[x + 2, y, z], [x - 3, y, z], [x - 3, y + 14, z], [x + 2, y + 14, z]])),
    ],
  }, { ex: [200, -100, 120], info: 'Leder stänket från hjulet förbi stötfångarens undersida.' });
}
