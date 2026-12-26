// Door mirrors: housing, painted cap, arm, indicator and glass. The shape is measured in six
// photos of the car. The motor inside is simplified.

/** Outline of the opening for the glass, seen from behind: [z, y]. It starts underneath. */
const RIM = [
  [940, 947.5], [913, 947], [886, 948], [867, 957], [853.5, 977], [848.5, 1008], [850.5, 1040], [854.5, 1062], [863, 1084], [880, 1095], [905, 1097.5], [930, 1096.5], [955, 1093], [978, 1087], [1000, 1079],
  [1018, 1066], [1031, 1048], [1038, 1025], [1039, 1003], [1034, 981], [1020, 963], [998, 953.5], [970, 949.5],
];
/** The front of the housing at the height 1030, from the side towards the car and outwards: [z, x]. */
const FRONT = [
  [848, 716], [850.5, 704], [854, 694], [859, 685], [865, 678], [873, 673], [885, 670.5], [900, 672], [915, 677.5], [930, 687], [945, 699.5], [960, 714], [975, 729], [990, 746], [1003, 762], [1014, 779], [1022, 797], [1028, 818], [1034, 840], [1040, 858],
];
/** How much further back the front lies at other heights: [y, mm]. */
const FALL = [[940, 70], [955, 46], [966, 22], [975, 6], [984, 0], [995, -3], [1005, -5], [1018, -4], [1030, 0], [1045, 12], [1060, 30], [1073, 52], [1084, 73], [1092, 94], [1098, 122]];
/** Upper front edge of the arm and of the black cover under the housing: [z, x, y]. */
const LEDGE = [
  [806, 610, 977], [820, 628, 976.5], [832, 644, 976], [845, 660.5, 975.5], [857, 675, 975.5], [876, 685, 976.5], [898, 695, 978.5], [920, 705, 980.5], [940, 714, 982], [955, 718.5, 983.5], [970, 722, 985.5], [984, 730, 987.5],
  [998, 742, 990], [1012, 759, 992], [1025, 780, 993.5], [1036, 806, 995.5], [1042, 820, 996.5], [1047, 831, 999.5], [1050, 838.5, 1003.5],
];
/** Lower front edge of the same: [z, x, y]. */
const KEEL = [
  [806, 620, 929], [820, 636, 938], [832, 650, 942.5], [845, 663, 943.5], [857, 674, 943.5], [876, 689, 945], [898, 702, 948.5], [920, 713, 952], [940, 721, 955], [955, 725, 956], [970, 729, 958.5], [984, 738, 962],
  [998, 751, 967], [1012, 769, 973.5], [1025, 789, 980], [1036, 813, 987], [1042, 825, 991.5], [1047, 834, 996.5], [1050, 840, 1002],
];
/** Upper edge of the indicator: [z, x, y]. */
const LIGHT = [
  [943, 716.5, 985.5], [945, 717, 988.5], [948, 718, 991.2], [952, 719.3, 992.8], [957, 721, 994], [970, 726, 996], [984, 734, 998.3], [998, 746, 1000.5], [1012, 763, 1003], [1025, 784, 1006.5], [1036, 809, 1011], [1042, 822, 1014],
  [1047, 831.5, 1016.5], [1050, 838.5, 1017],
];

export function mirrors(model, ctx) {
  const { kit, skins, lines: L, frontDoor } = ctx;
  const { Skin, mv, box, cyl, loft, panelOn, stripOn, lerp, clamp, smoothstep, monotone, curve, evenly } = kit;
  const { house } = skins;
  const onHouse = (x, y, inset) => house.facing(x, y, inset);
  const m = frontDoor.sides([-60, 120, 420]);

  // The glass is turned towards the driver, so the opening lies further back the further out it is.
  const opening = (z) => 794 + (z - 856) * 0.335;
  const outline = curve(RIM, 96, { closed: true });
  const n = outline.length;
  const across = outline.map((_, i) => {
    const [a, b] = [outline[(i + n - 1) % n], outline[(i + 1) % n]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  });
  const middle = [938, 1018];
  const turn = Math.sign(across[0][0] * (middle[0] - outline[0][0]) + across[0][1] * (middle[1] - outline[0][1]));
  /** A place `inn` mm inside the outline and `deep` mm in front of the opening. */
  const at = (i, inn, deep) => {
    const [z, y] = outline[i % n].map((v, c) => v + across[i % n][c] * turn * inn);
    return [opening(z) - deep, y, z];
  };

  // ---- the housing: a wall forwards from the opening, and then the front with round corners
  const [front, fall] = [FRONT, FALL].map((list) => monotone(list));
  const [ledgeX, ledgeY, keelX, keelY] = [[LEDGE, 1], [LEDGE, 2], [KEEL, 1], [KEEL, 2]].map(([list, c]) => monotone(list.map((p) => [p[0], p[c]])));
  /** Low down the front bends back, so that its lower edge lies over the front edge of the arm. */
  const tuck = (z, y) => {
    const d = ledgeX(z) - front(z) - 1;
    return ((d + Math.hypot(d, 5)) / 2) * smoothstep(1026, 980, y);
  };
  const nose = (z, y) => front(clamp(z, 848, 1040)) + fall(clamp(y, 940, 1098)) + tuck(clamp(z, 848, 1040), y);
  const WALL = [0, 0.08, 0.3, 0.62, 1];
  const IN = [1, 2.6, 5, 8.5, 13, 19, 27];
  const rows = [];
  for (const k of WALL) rows.push(outline.map(([z, y]) => [lerp(opening(z), Math.min(nose(z, y), opening(z) - 9), k), y, z]));
  for (const [d, rest] of [...IN.map((v) => [v, 1]), [27, 0.74], [27, 0.48], [27, 0.22], [27, 0.09], [27, 0.03], [27, 0.006]]) {
    rows.push(outline.map(([z, y]) => {
      const k = (1 - d / Math.hypot(z - middle[0], y - middle[1])) * rest;
      const [zz, yy] = [middle[0] + (z - middle[0]) * k, middle[1] + (y - middle[1]) * k];
      return [Math.min(nose(zz, yy), opening(zz) - 9 - d * 0.4), yy, zz];
    }));
  }
  const shell = new Skin(Float32Array.from(rows.flatMap((r) => [...r, r[0]]).flat()), n, rows.length - 1, { flip: true });
  // All the columns meet in the middle of the front. There they share one direction.
  const [ring, pole] = [rows.length - 4, rows.length - 1].map((r) => r * (n + 1) * 3);
  const away = [0, 1, 2].map((c) => shell.nor.slice(ring, ring + (n + 1) * 3).filter((_, k) => k % 3 === c).reduce((sum, v) => sum + v, 0) / (n + 1));
  for (let k = pole - (n + 1) * 6; k < shell.nor.length; k++) shell.nor[k] = away[k % 3] / Math.hypot(...away);
  /** Lower edge of the paint: over the arm, and then over the indicator. */
  const paintLow = monotone([[840, 980], [900, 982], [936, 984], ...LIGHT.map(([z, , y]) => [z, y + 1.5])]);
  const seam = (x, z) => opening(z) - x - 25;
  const EDGE = { edge: 5, rim: false };
  const cap = shell.cut((x, y, z) => Math.max(paintLow(z) - y, -seam(x, z) + 0.7), EDGE);
  /** Rear edge of the arm and the cover. */
  const back = monotone([[806, 702], [832, 705], [845, 709], [857, 735], [898, 760], [940, 775], [984, 790], [1012, 805], [1036, 821], [1044, 832], [1050, 843]]);
  // Behind the arm and the cover the housing is left out.
  const belly = shell.cut((x, y, z) => Math.max(y - paintLow(z) + 1, -seam(x, z) + 0.7, Math.min(y - keelY(z) - 5, back(z) - 8 - x)), EDGE);
  const collar = shell.cut((x, y, z) => seam(x, z) + 0.7, EDGE);

  // The rim round the glass goes on from the matt collar.
  const LIP = [[0, 0.4], [1, -0.7], [3.5, -0.9], [10.5, 2.5], [12.4, 4.5], [13, 15]];
  const lip = (list) => loft(list.map(([inn, deep]) => outline.map((_, i) => at(i, inn, deep))), { caps: false, crease: 28 });

  // ---- arm, and the black cover that goes on from it round the outer end
  const slice = (z) => {
    const [ux, uy, bx, by, b] = [ledgeX(z), ledgeY(z), keelX(z), keelY(z), back(z)];
    const deep = b - bx;
    const root = 12 * (1 - smoothstep(804, 842, z)); // under its edge the arm draws back towards the door
    const low = 5 * (1 - smoothstep(824, 856, z)); // and its underside goes in over the trim there
    return [
      [b, uy + 1.5], [ux + 14, uy + 0.8], [ux + 2.6, uy], [ux + 0.5, uy - 0.8], [ux, uy - 2.6], [lerp(ux, bx, 0.4) - 1.6 + root * 0.9, lerp(uy, by, 0.4)], [lerp(ux, bx, 0.75) - 0.4 + root, lerp(uy, by, 0.75)], [bx + 1.8 + root * 0.8, by + 3.4 - low * 0.3], [bx + 6 + root * 0.5, by + 0.8 - low * 0.7],
      [bx + Math.min(16, deep * 0.4), by - 0.6 - low], [bx + deep * 0.7, by - 3 * clamp(deep / 60) - low], [b, by - 1 - low],
    ].map(([x, y]) => [x, y, z]);
  };
  const stations = (list) => loft(list.map(slice), { crease: 34 });
  const arm = [stations([806, 814, 822, 832, 840, 848, 857, 866, 876, 887, 898, 909, 920, 930, 939.2]), stations([940.9, 948, 955, 963, 970, 977, 984, 991, 998, 1005, 1012, 1019, 1025, 1031, 1036, 1040, 1044, 1047.5, 1050])];

  // ---- the corner of the window that carries it
  const corner = L.clip(L.panes.front[0], 22);
  const pillar = monotone(L.frame.slice(0, 13).map(([x, y], i, all) => {
    const [a, b] = [all[Math.max(i - 1, 0)], all[Math.min(i + 1, all.length - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [y - ((b[0] - a[0]) / l) * 29.5, x + ((b[1] - a[1]) / l) * 29.5];
  }));
  const spread = (list) => {
    const all = evenly(list, 1);
    return Array.from({ length: 31 }, (_, k) => all[Math.round((k / 30) * (all.length - 1))]);
  };
  const heights = Array.from({ length: 41 }, (_, k) => lerp(L.footY(pillar(917)) + 1.5, corner.at(-1)[1], k / 40));
  const foremost = spread(heights.map((y) => [Math.min(pillar(y), y > 1090 ? corner.at(-1)[0] - 0.5 : 1e3), y]));
  const rearmost = spread([[628.5, L.footY(628) + 1.5], ...[639, 670, 705, 735].map((x) => [x, L.footY(x) + 17.5]), ...corner]);
  m.add('spegel_hus', 'Sidospegel, hus', {
    plastic: [belly, ...arm, lip(LIP.slice(2))],
    dark: [
      loft([14.8, 17].map((deep) => outline.map((_, i) => at(i, 12.4, deep)))),
      loft([936, 944].map((z) => slice(z).map(([x, y], _, all) => [x + (all[0][0] - x) * 0.05, y + (965 - y) * 0.06, z]))), // in the gap between the arm and the cover
    ],
    sash: [collar, lip(LIP.slice(0, 3)), panelOn(onHouse, foremost.map((p, k) => [p, rearmost[k]]).filter(([a, b]) => Math.hypot(a[0] - b[0], a[1] - b[1]) > 7), [[0, -8], [0, -5.5], (a, b) => [Math.min(14 / Math.hypot(b[0] - a[0], b[1] - a[1], 1), 0.6), -1.2], [1, -1.2], [1, -8]], { closed: false, crease: 9 })],
    rubber: stripOn(onHouse, corner, [[-1, -6], [-1, -0.9], [2, -0.9], [8.5, -3.6], [8.5, -8]]),
  }, { ex: [0, 0, 0], page: 99 });
  m.add('spegel_kapa', 'Sidospegel, kåpa', { paint: cap }, { ex: [-150, 60, 60], info: 'Lackerad kåpa som kan bytas separat.' });
  // The glass bulges a little, so that it shows more.
  const pane = [0.25, 0.5, 0.75, 0.9, 1].map((k) => outline.map((_, i) => {
    const [, y, z] = at(i, 16.5, 0);
    const [zz, yy] = [lerp(middle[0], z, k), lerp(middle[1], y, k)];
    return [opening(zz) - 7.5 - 2.6 * k * k, yy, zz];
  }));
  m.add('spegel_glas', 'Sidospegel, spegelglas', {
    mirror: loft(pane, { crease: 60 }),
    plastic: loft([[16.2, 10.6], [16.2, 13], [24, 16]].map(([inn, deep]) => outline.map((_, i) => at(i, inn, deep)))),
  }, { ex: [240, 0, -60], page: 99, info: 'Eluppvärmt glas som ställs in från förardörren.' });
  m.add('spegel_motor', 'Sidospegel, motor', { grey: [mv(cyl(28, 22, 'x'), 786, 1020, 938), mv(box(30, 46, 54, 6), 764, 1020, 934)] }, { ex: [130, -10, 0], system: 'el', page: 99 });

  // ---- indicator: a clear strip along the front, over the black cover
  const [lightX, lightY] = [1, 2].map((c) => monotone(LIGHT.map((p) => [p[0], p[c]])));
  const glow = (z) => {
    const [ax, ay, bx, by] = [ledgeX(z) + 0.6, ledgeY(z) + 1.1, lightX(z), lightY(z)];
    const deep = Math.min(Math.max(bx + 5, nose(z, by + 2) + 4), Math.max(bx + 4, 831)); // it stops at the seam of the cap
    return [[deep, ay], [ax, ay], [lerp(ax, bx, 0.3) - 1.4, lerp(ay, by, 0.3)], [lerp(ax, bx, 0.7) - 1.2, lerp(ay, by, 0.7)], [bx, by], [deep, by + 1.2]].map(([x, y]) => [x, y, z]);
  };
  // The outer end stands out beyond the housing and is rounded.
  const tip = glow(1050);
  const heart = [0, 1, 2].map((c) => tip.reduce((sum, p) => sum + p[c], 0) / tip.length);
  const end = [[1051.2, 0.86], [1052.2, 0.6], [1052.7, 0.25]].map(([z, k]) => tip.map((p) => [lerp(heart[0], p[0], k), lerp(heart[1], p[1], k), z]));
  const long = [943, 944, 945.5, 948, 952, 957, 963, 970, 977, 984, 991, 998, 1005, 1012, 1019, 1025, 1031, 1036, 1040, 1044, 1047.5, 1050];
  m.add('spegel_blinkers', 'Sidospegel, blinkers', { white: loft([...long.map(glow), ...end], { crease: 40 }) }, { ex: [-190, -110, 80], system: 'belysning', page: 368 });
}
