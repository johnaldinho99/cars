// Roof box from Hamron. The outside is measured in photos of the car. The inside is
// simplified from how such boxes are made. Shown on request, together with the rack.
import { BARS } from './rack.js';

export function roofbox(model, ctx) {
  const { kit, apart } = ctx;
  const { mv, rot, box, cyl, ball, extrude, loft, sweep, pipe, rod, rrect, around, polygon, skinFrom, lettering, stick, monotone, smoothstep, lerp, clamp } = kit;
  const b = model.group('takbox', apart.roofbox);
  const [X0, X1] = [938, 2976]; // front and rear end of the rim
  const FLOOR = BARS.top + 1;

  // ================================================================ shape
  // Outline of the rim on the left side, from the middle of the front to the middle of the
  // back. Always the same points, so that rings at different heights can be joined.
  const halfWidth = monotone([[940, 304], [1112, 328], [1300, 347], [1600, 360], [2200, 371], [2980, 384]]);
  const bend = (a, c, e, n) => Array.from({ length: n }, (_, i) => {
    const t = i / n;
    return [0, 1].map((k) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t * t * e[k]);
  });
  const bow = (z) => X0 + 32 * (z / 330) ** 2;
  const [frontZ, rearZ] = [232, 312];
  const side = [1072, X1 - 72];
  const half = [
    ...Array.from({ length: 10 }, (_, i) => [bow((frontZ * i) / 10), (frontZ * i) / 10]),
    ...bend([bow(frontZ), frontZ], [bow(frontZ) + 9, halfWidth(985)], [side[0], halfWidth(side[0])], 10),
    ...Array.from({ length: 46 }, (_, i) => lerp(side[0], side[1], i / 46)).map((x) => [x, halfWidth(x)]),
    ...bend([side[1], halfWidth(side[1])], [X1, halfWidth(X1)], [X1, rearZ], 8),
    ...Array.from({ length: 25 }, (_, i) => [X1, rearZ * (1 - i / 24)]),
  ];
  const inwards = half.map((p, i) => {
    const mirrored = ([x, z]) => [x, -z];
    const a = half[i - 1] ?? mirrored(half[1]);
    const c = half[i + 1] ?? mirrored(half.at(-2));
    const l = Math.hypot(c[0] - a[0], c[1] - a[1]);
    return [(c[1] - a[1]) / l, -(c[0] - a[0]) / l];
  });
  /** A ring round the box: how far inside the rim, and how high. Both can vary round the box. */
  const ring = (inset, height) => {
    const left = half.map(([x, z], i) => {
      const t = typeof inset === 'function' ? inset(x, z, i) : inset;
      const at = x + inwards[i][0] * t;
      return [at, typeof height === 'function' ? height(at) : height, z + inwards[i][1] * t];
    });
    return [...left, ...left.slice(1, -1).reverse().map(([x, y, z]) => [x, y, -z])];
  };

  // The rim climbs towards the back. The lid is lowest at the front and highest over the rear bar.
  const low = (x) => 1621 + (x - 1000) * 0.0358;
  const RIM = 34;
  // A bead runs straight round the box. Above it is a lip that fades out in front, where the
  // lid slopes all the way down to the bead.
  const bead = (x) => 1 - smoothstep(1600, 1950, x);
  const lip = (x) => smoothstep(1040, 1250, x);
  const crease = (x) => low(x) + 83 + 6 * smoothstep(1000, 1160, x) - 22 * smoothstep(2300, 2976, x);
  const edge = monotone([[940, 1705], [1010, 1709], [1084, 1717], [1150, 1737], [1217, 1768], [1317, 1811], [1483, 1859], [1647, 1883], [1810, 1888], [2005, 1884], [2134, 1878], [2295, 1864], [2487, 1840], [2678, 1817], [2852, 1802], [2980, 1797]]);
  const shoulder = (x) => Math.max(edge(x), crease(x) + 12 + 14 * lip(x));
  const ridge = monotone([[940, 1714], [968, 1717], [1000, 1742], [1064, 1772], [1113, 1797], [1204, 1834], [1286, 1860], [1350, 1878], [1491, 1908], [1650, 1930], [1900, 1941], [2200, 1950], [2400, 1951], [2540, 1944], [2700, 1904], [2815, 1866], [2900, 1838], [2946, 1818], [2980, 1799]]);
  // How far inside the rim the lip is. The sides lean in behind the front corners.
  const lean = (x) => lerp(24, 14 + 30 * (1 - smoothstep(1190, 1500, x)), lip(x));

  // ================================================================ lid
  const under = (d) => (x) => shoulder(x) - d * lerp(0.05, 1, lip(x));
  const out = (d) => (x) => lean(x) + d * lip(x);
  const at = (t) => (x) => 20 + t * bead(x);
  const over = (d) => (x) => crease(x) + d;
  const walls = [
    [16, over(-58)], [at(-1), over(-4)], [at(2), over(-1.5)], [at(2), over(0)], [at(-2), over(1.5)], [at(-2.5), over(8)], [at(0), over(10)], [at(3), over(10.5)],
    [(x) => lerp(at(3)(x), lean(x), 0.6), (x) => lerp(crease(x) + 10.5, under(17)(x), 0.6)],
    [lean, under(17)], [out(6), under(15.5)], [out(6), under(9.5)], [out(-1), under(8)], [lean, under(4)], [(x) => lean(x) + 5, under(0.6)],
  ].map(([t, y]) => ring(t, y));
  const plan = polygon(ring((x) => lean(x) + 4.5, 0).map(([x, , z]) => [x, z]));
  // A rounded shoulder, a raised middle and two grooves on each side of the front slope.
  const foot = monotone([[960, 188], [1030, 208], [1113, 240], [1300, 290], [1500, 303], [2400, 304], [2700, 292], [2950, 280]]);
  const inner = monotone([[960, 84], [1113, 105], [1286, 137], [1491, 158], [1700, 165]]);
  const outer = monotone([[960, 160], [1030, 172], [1200, 200], [1491, 230], [1700, 240]]);
  const groove = (z, middle, width) => 1 - smoothstep(width * 0.5, width, Math.abs(z - middle));
  const slope = (x) => smoothstep(985, 1060, x) * (1 - smoothstep(1560, 1800, x));
  const lidAt = (x, z) => {
    const w = Math.abs(z);
    const flat = lerp(8, 3, smoothstep(1200, 1500, x)); // almost level from side to side in front
    const dome = Math.max(0, 1 - (w / foot(x)) ** flat) ** 0.6 * smoothstep(962, 1005, x) * (1 - smoothstep(2915, 2955, x));
    const round = 20 * (1 - (1 - clamp(-plan(x, z) / 55, 0, 1)) ** 2.2);
    const dent = slope(x) * (15 * groove(w, inner(x), 26) + 10 * groove(w, outer(x), 13));
    return shoulder(x) + round + Math.max(0, ridge(x) - shoulder(x) - 20) * dome - dent;
  };
  // The lines of the grid follow the grooves and the shoulder, which keeps them crisp.
  const across = (x) => {
    const [a, c, f, e] = [inner(x), outer(x), foot(x), Math.max(foot(x) + 24, halfWidth(x) - 10)];
    return [0, a * 0.35, a * 0.7, a - 27, a - 20, a - 12, a, a + 12, a + 20, a + 27, c - 14, c - 10, c - 6, c, c + 6, c + 10, c + 14, lerp(c + 14, f - 5, 0.4), lerp(c + 14, f - 5, 0.75), f - 5, f, f + 4, lerp(f, e, 0.4), lerp(f, e, 0.6), lerp(f, e, 0.75), lerp(f, e, 0.87), e];
  };
  const columns = across(1500).length - 1;
  const top = skinFrom((u, v) => {
    const x = lerp(X0, X1, v);
    const k = Math.round((u * 2 - 1) * columns);
    const z = Math.sign(k) * across(x)[Math.abs(k)];
    return [x, lidAt(x, z), z];
  }, columns * 2, 136);
  const rivet = (x, y, z, dir) => mv(ball(5.2, { squash: 0.7, seg: 12 }), x, y, z).translate(dir[0], 0, dir[1]);
  const wallZ = (x) => halfWidth(x) - 17;
  b.add('box_lock', 'Takbox, lock', {
    plastic: [loft(walls, { caps: false, crease: 34 }), top.cut((x, y, z) => plan(x, z), { edge: 4 })],
    steel: [
      ...[2337, 2364, 1477, 1490].flatMap((x) => [-1, 1].map((s) => rivet(x, low(x) + RIM + 22, s * (wallZ(x) + 0.5), [0, 0]))),
      rivet(X0 + 19, low(X0) + RIM + 22, 0, [0, 0]), rivet(X1 - 18, low(X1) + RIM + 24, 0, [0, 0]),
    ],
  }, { ex: [0, 620, 0], cover: true, page: 308, info: 'Hamron, cirka 2 meter lång. Öppnas från höger sida. Boxen ökar luftmotståndet och förbrukningen, så ta av den när den inte behövs.' });
  b.add('box_list', 'Kantlist på locket', { plastic: loft([[3, 0], [0, 3], [0, RIM - 3], [3, RIM], [15, RIM], [17.5, RIM - 4], [17.5, 2], [15, 0]].map(([t, y]) => ring(t, (x) => low(x) + y)), { loop: true, crease: 34 }) }, { ex: [0, 400, 0], cover: true, info: 'Styvar upp locket och går utanpå bottens kant så att vattnet rinner av.' });
  const badge = (s) => stick(lettering('HAMRON', 15, { stroke: 2.7, depth: 1 }).scale(0.92, 1, 1), { p: [2763, low(2763) + RIM + 19, s * (wallZ(2763) - 1)], n: [0, 0, s] }, [0, 1, 0], 2.6);
  const badgePlate = (s) => stick(extrude(rrect(90, 28, 3), 3, { bevel: 0.6 }), { p: [2763, low(2763) + RIM + 19, s * (wallZ(2763) - 1)], n: [0, 0, s] }, [0, 1, 0], 0.8);
  b.add('box_skylt', 'Märkskyltar på takboxen', { gloss: [badgePlate(1), badgePlate(-1)], mark: [badge(1), badge(-1)] }, { ex: [0, 620, -160] });

  // ================================================================ base
  // Flat where it stands on the bars, deeper towards the back and drawn in at the ends.
  const ends = half.map((_, i) => (i < 30 ? lerp(1, 0.55, smoothstep(4, 13, i)) : lerp(1, 0.5, smoothstep(8, 22, half.length - 1 - i))));
  const dents = (x, z, y) => 20 * smoothstep(X1 - 4, X1 - 1, x) * smoothstep(46, 54, z) * (1 - smoothstep(180, 188, z)) * (1 - smoothstep(40, 48, y)); // grips in the back
  const tub = (up, t, thick = 0) => ring((x, z, i) => t * ends[i] + 18 + thick + dents(x, z, up * (low(x) - FLOOR)), (x) => FLOOR + thick + up * (low(x) + 3 - FLOOR - thick));
  const profile = [[0, 62], [0.012, 54], [0.05, 44], [0.12, 35], [0.22, 27], [0.36, 19], [0.42, 16], [0.6, 9], [0.8, 4], [1, 0]];
  b.add('box_botten', 'Takbox, botten', {
    plastic: loft([...profile.map(([up, t]) => tub(up, t)), ...[...profile].reverse().map(([up, t]) => tub(up, t, 3))], { crease: 32 }),
    black_steel: [[2351, 27], [1492, 27]].flatMap(([x, d]) => [-d, d].flatMap((q) => [-1, 1].map((s) => rivet(x + q, low(x) - 17, s * (halfWidth(x) - 19), [0, 0])))),
  }, { ex: [0, 0, 0], cover: true, page: 148, info: 'Står direkt på takräckets rör. Lägg det tyngsta underst och fördela vikten jämnt över rören.' });

  // ================================================================ inside, simplified
  const Z = 190;
  b.pair('box_skena', 'Förstärkningsskena i boxens botten', { zinc: sweep([[1330, FLOOR + 5, Z], [2790, FLOOR + 5, Z]], [[-22, 0], [22, 0], [22, 11], [19, 11], [19, 3], [-19, 3], [-19, 11], [-22, 11]]) }, { ex: [0, 210, 0], info: 'Fördelar vikten mellan rören. Insidan av boxen är förenklad.' });
  for (const [id, name, x] of [['fram', 'främre', BARS.front], ['bak', 'bakre', BARS.rear]]) {
    const jaw = [[-49, 14], [-50, -14], [-46, -29], [-36, -34], [-30, -31], [-33, -27], [-41, -23], [-43, -12], [-42, 14]];
    b.pair(`box_klo_${id}`, `Klo runt ${name} rör`, { black_steel: [1, -1].map((s) => mv(extrude(jaw.map(([a, c]) => [a * s, c]), 26, { bevel: 1, r: 2 }), x, FLOOR, Z)), plastic: mv(box(112, 22, 52, 6), x, FLOOR + 24, Z) }, { ex: [0, 330, 0], page: 148, info: 'Griper om röret genom boxens botten. Kontrollera regelbundet att klorna sitter hårt.' });
    b.pair(`box_vred_${id}`, `Vred till klon, ${name} rör`, { plastic: [mv(cyl(21, 24, 'y', { seg: 32 }), x, FLOOR + 48, Z), mv(around(mv(box(9, 22, 9, 3), 21, 0, 0), 8, 'y'), x, FLOOR + 48, Z)], zinc: mv(cyl(5, 60, 'y'), x, FLOOR + 14, Z) }, { ex: [0, 450, 0], info: 'Dras åt för hand inifrån boxen.' });
  }
  const strap = (x) => {
    const line = [[-Z, 13], [-Z + 40, 19], [-90, 16], [0, 15], [90, 16], [Z - 40, 19], [Z, 13]].map(([z, y]) => [x, FLOOR + y, z]);
    return sweep(line, [[-13, -0.8], [13, -0.8], [13, 0.8], [-13, 0.8]], { smooth: 30 });
  };
  b.add('box_remmar', 'Lastremmar i boxen', { belt: [1500, 2620].map(strap), red: [1500, 2620].map((x) => mv(box(34, 9, 46, 3), x, FLOOR + 20, 36)) }, { ex: [0, 540, 0], info: 'Håller lasten på plats om du bromsar hårt.' });
  // Lock on the right side, hinges on the left.
  const lockX = 1913;
  const right = -(halfWidth(lockX) - 40);
  b.add('box_lasstang', 'Låsstång', { steel: [rod([1440, low(1440) - 6, right + 6], [2400, low(2400) - 6, right], 5), ...[1484, lockX, 2351].map((x) => mv(box(24, 34, 5, 1.5), x, low(x) + 2, right + 3))] }, { ex: [0, 260, 150], info: 'Låser locket på tre ställen samtidigt.' });
  b.add('box_las', 'Lås, takbox', {
    plastic: [mv(extrude(rrect(64, 34, 10), 10, { bevel: 2.5 }), lockX, low(lockX) - 30, -(halfWidth(lockX) - 21)), mv(cyl(15, 40, 'z'), lockX, low(lockX) - 30, right + 14)],
    satin: mv(cyl(10, 5, 'z', { bevel: 1 }), lockX, low(lockX) - 30, -(halfWidth(lockX) - 14.5)),
    black_steel: mv(box(9, 1.8, 1, 0.2), lockX, low(lockX) - 30, -(halfWidth(lockX) - 11.8)),
  }, { ex: [0, 0, -300], info: 'Sitter mitt på höger sida.' });
  b.add('box_gangjarn', 'Gångjärn, takbox', {
    plastic: [1484, lockX, 2351].flatMap((x) => [mv(box(74, 40, 7, 2.5), x, low(x) - 18, halfWidth(x) - 25), mv(box(60, 26, 6, 2), x, low(x) + RIM + 18, halfWidth(x) - 25)]),
    steel: [1484, lockX, 2351].map((x) => mv(cyl(4, 78, 'x'), x, low(x) + 4, halfWidth(x) - 27)),
  }, { ex: [0, 260, 300] });
  const stay = (x, d) => {
    const z = halfWidth(x) - 48;
    return [rod([x, low(x) - 14, z], [x + d, low(x + d) + 4, z - 4], 5), [[x, low(x) - 14, z], [x + d, low(x + d) + 4, z - 4]].map((p) => mv(cyl(9, 12, 'z'), ...p))].flat();
  };
  b.add('box_stod', 'Stöd som håller locket öppet', { zinc: [stay(1240, 330), stay(2720, -330)] }, { ex: [0, 320, 90] });
}
