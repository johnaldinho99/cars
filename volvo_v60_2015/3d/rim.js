// The alloy wheel. Every edge was measured on two photos of the car's own wheels, in all ten half sectors at once,
// which gives both its place and its height. Modelled round z = 0, the middle of the rim, with the outside towards +z.
// A half sector lies between a bolt (straight up, x = 0) and the middle of the wide opening beside it (36 degrees, x > 0).

const RAD = Math.PI / 180;
const BOLT = 54; // radius of the bolt circle

/** From a frame that points along the middle of the wide opening. */
const wide = (x, y, z) => {
  const [c, s] = [Math.cos(36 * RAD), Math.sin(36 * RAD)];
  return [y * s - x * c, y * c + x * s, z];
};
const polar = (r, deg, z) => [r * Math.sin(deg * RAD), r * Math.cos(deg * RAD), z];

// Lines along a spoke, from the middle of the star on the hub out to the lip, place by place abreast of each other:
// the edge towards the slot, where the bright crest turns into the slope, and the edge towards the wide opening.
const SPOKE = [
  [polar(56, 36, 78.2), wide(0, 66.9, 77.8), wide(0, 101.4, 65.5)],
  [polar(56, 30.5, 78.6), wide(5.5, 68.2, 78.2), wide(3.2, 101.9, 65.3)],
  [polar(56, 25, 80.4), [33.2, 66, 79.2], wide(6.8, 104.4, 64.4)],
  [[20.4, 52.6, 83.6], [31.9, 72, 80.4], wide(9.4, 108.2, 63.6)],
  [[20.7, 60, 83.9], [31, 78, 81.2], wide(12.2, 112.6, 63.3)],
  [[21.7, 73, 84.4], [30.2, 87, 82.2], wide(17.4, 121, 63)],
  [[22.8, 89, 85.5], [29.7, 99, 83.4], wide(22.6, 129.6, 63)],
  [[24, 107, 87.1], [29.4, 113, 85], wide(28.4, 139.6, 64.2)],
  [[25.1, 128, 89.4], [28.9, 131, 87.6], wide(35, 151, 67)],
  [[25.9, 150, 91.7], [28.7, 152, 90.3], wide(41.6, 162.4, 72)],
  [[26.3, 170, 93.6], [28.7, 171, 92.6], wide(48.4, 174.4, 78.5)],
  [[26.6, 190, 95.6], [28.9, 190.5, 94.9], wide(56.6, 188, 86.5)],
  [[26.6, 202, 96.9], [29, 202, 96.4], wide(62, 197.6, 93.2)],
  [[25.8, 209, 97.7], [28.6, 208.6, 97.4], wide(63.6, 203.6, 96.6)],
  [[22.4, 213.4, 98.2], [27.4, 212.8, 98], wide(62.4, 207.2, 98)],
  [polar(216.4, 4.7, 98.4), polar(216.4, 7.4, 98.4), wide(58.4, 208.4, 98.4)],
];
// The slot's edge seen from the front is 55 mm out: round the inner end and up along the side.
const SLOT = [[0, 87.5], [4, 87.5], [8, 88.1], [11, 89.4], [13.6, 92.2], [15, 95.6], [15.8, 99.5], [16.9, 110], [17.8, 122], [18.6, 134], [19.4, 146], [20.3, 158], [21.2, 170], [22.3, 186]];
const DEEP = 55;

/** Goes through a table of points evenly by index. */
const along = (kit, table) => {
  const lines = [0, 1, 2].map((k) => kit.spline(table.map((p, i) => [i, p[k]])));
  return (t) => lines.map((f) => f(t * (table.length - 1)));
};

export function alloy(kit) {
  const { merge, mv, rot, lathe, loft, extrude, disc, around, cyl, box, dim, lettering, strokes, lerp, clamp, smoothstep, monotone } = kit;
  const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
  const [edge, ridge, opening] = [0, 1, 2].map((k) => along(kit, SPOKE.map((row) => row[k])));
  const pair = (g) => [g, mirrorX(kit, g)];

  // Steep sides see little light: they face the next spoke and the dark behind the wheel.
  const lit = (g, low, high = 1) => { const n = g.attributes.normal; return dim(g, (x, y, z, k) => lerp(low, high, smoothstep(0.25, 0.8, Math.abs(n.getZ(k))))); };
  // The middle of the barrel's wall, where the spokes end.
  const wallAt = monotone([[172, 30], [178, 42], [184, 51], [190, 60], [196, 70], [200, 80], [204, 88], [208, 91], [213, 94], [217, 97]]);

  // ---- the face of a spoke, from the slot over the crest and down the slope to the wide opening
  const N = 36;
  const face = loft(
    Array.from({ length: N + 1 }, (_, i) => {
      const t = i / N;
      const [a, b, c] = [edge(t), ridge(t), opening(t)];
      const l = Math.hypot(c[0] - b[0], c[1] - b[1]);
      const out = [(c[0] - b[0]) / l, (c[1] - b[1]) / l]; // towards the wide opening
      const slope = (q, dip) => { const p = mix(b, c, q); return [p[0], p[1], p[2] - dip]; };
      const wall = (far, z) => { const p = [c[0] + out[0] * far, c[1] + out[1] * far]; return [p[0], p[1], Math.max(z, Math.min(c[2] - 0.6, wallAt(Math.hypot(...p))))]; };
      const foot = lerp(46, 40, smoothstep(0, 0.4, t));
      const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const crest = (d, down) => { const p = mix(a, b, d / w); return [p[0], p[1], lerp(a[2], b[2], (d / w) ** 1.6) - down]; };
      return [
        crest(0, 1.6), crest(0.3, 0.6), crest(1.1, 0), crest(w * 0.6, 0), b,
        slope(0.1, -0.4), slope(0.24, 0.2), slope(0.45, 0.6), slope(0.68, 0.5), slope(0.86, 0.1), slope(0.95, 0),
        wall(0, c[2] - 0.5), wall(1, c[2] - 1.9), wall(1.7, c[2] - 4.6), wall(3.4, foot), wall(2.2, foot - 2.5),
      ];
    }), { closed: false, crease: 46 });
  lit(face, 0.24);

  // ---- inside the slot: the web beyond the bolt and the side of the spoke, down to the edge that shows
  const slot = along(kit, SLOT.map(([x, y]) => [x, y, DEEP]));
  const from = 3.2 / (SPOKE.length - 1); // where the crest leaves the bolt's pocket
  const M = 30;
  const web = 0.36;
  const share = (s) => (s < web ? (s / web) * 0.45 : lerp(0.45, 1, (s - web) / (1 - web)));
  const top = (s) => {
    if (s >= web) { const p = edge(lerp(from, 0.965, (s - web) / (1 - web))); return [p[0], p[1], p[2] - 1.6]; }
    const p = polar(19.6, (s / web) * 78, 83);
    return [p[0], p[1] + BOLT, 83];
  };
  const inside = loft([
    ...[0, 0.05, 0.14, 0.28, 0.44, 0.6, 0.76, 0.9, 1].map((f) => Array.from({ length: M + 1 }, (_, i) => {
      const [a, b] = [top(i / M), slot(share(i / M))];
      const p = mix(a, b, f);
      return [p[0], p[1], lerp(lerp(a[2], DEEP, f ** 1.75), p[2], smoothstep(web - 0.1, web + 0.04, i / M))];
    })),
    Array.from({ length: M + 1 }, (_, i) => {
      const p = slot(share(i / M));
      return [p[0] + 1.6 * smoothstep(0, 9, p[0]), p[1] - 1.6 * smoothstep(100, 88, p[1]) - 8 * smoothstep(150, 186, p[1]), 44];
    }),
  ], { closed: false, crease: 38 });
  lit(inside, 0.24, 0.52);

  // ---- the back of the spoke
  const back = loft(
    Array.from({ length: 15 }, (_, i) => {
      const t = (i / 14) * 0.62;
      const c = opening(t);
      const q = clamp((t - 0.24) / 0.38);
      const low = slot(q * 0.9);
      const s = q > 0 ? [low[0] + 1.6, low[1], 44] : polar(lerp(72, 87, t / 0.24), lerp(36, 0, t / 0.24), 50);
      const m = mix(c, s, 0.5);
      return [[c[0], c[1], lerp(43.5, 37.5, smoothstep(0, 0.4, t))], [m[0], m[1], 39], s];
    }), { closed: false, crease: 40 });
  dim(back, 0.3);

  // ---- the hollow round the cap
  const pocket = (deg) => { const s = BOLT * Math.sin(deg * RAD); return Math.abs(s) < 19 ? BOLT * Math.cos(deg * RAD) - Math.sqrt(19 * 19 - s * s) : 50.6; };
  const floor = monotone([[33, 64], [36, 67.5], [42, 70.5], [50, 74], [56, 78.2]]);
  const angles = [0, 5, 10, 14, 17, 19, 20.6, 21.2, 23, 26, 30, 36];
  const hollow = loft(angles.map((deg) => {
    const out = deg < 21 ? pocket(deg) : 56;
    const top = deg < 21 ? floor(out) : edge(lerp(3, 0, (deg - 21.2) / 14.8) / (SPOKE.length - 1))[2] - 0.9;
    return Array.from({ length: 8 }, (_, k) => { const r = lerp(out, 31.5, k / 7); return polar(r, deg, lerp(floor(r), top, smoothstep(0.75, 1, (r - 31.5) / (out - 31.5)) * (deg < 21 ? 0 : 1))); });
  }), { closed: false, crease: 40 });
  dim(hollow, (x, y, z) => lerp(0.4, 0.9, smoothstep(66, 78, z)));

  // ---- the pocket for a bolt: a collar that is lowest towards the cap, a worn cone and the hole
  const collar = loft(Array.from({ length: 41 }, (_, i) => {
    const deg = i * 9;
    const c = Math.cos(deg * RAD);
    const top = lerp(76.5, 83.6, smoothstep(-0.95, -0.15, c)) - 2.6 * smoothstep(0.35, 0.1, Math.abs(c));
    const at = (r, z) => { const p = polar(r, deg, z); return [p[0], p[1] + BOLT, z]; };
    return [at(21.4, top - 6), at(20.3, top - 2), at(19.2, top - 0.3), at(18.2, top), at(17.2, top - 1.4), at(16.2, Math.min(top - 3, 79)), at(15, 75), at(13.9, 72), at(11.2, 66.5), at(10.9, 60), at(7.4, 59), at(7.4, 50)];
  }), { closed: false, crease: 34 });
  dim(collar, (x, y, z) => lerp(0.2, 0.62, smoothstep(66, 84, z)));

  const sector = merge(pair(face), pair(inside), pair(back), pair(hollow), collar);
  const plate = mv(extrude(disc(0, 0, 76, 60), 8, { bevel: 0.8, holes: [disc(0, 0, 31.8, 40), ...Array.from({ length: 5 }, (_, i) => { const p = polar(BOLT, i * 72); return disc(p[0], p[1], 7.6, 20); })] }), 0, 0, 54);
  dim(plate, 0.3);

  // ---- the rim itself: lip, bead seats, hump and well. Its inner side shows between the spokes.
  const barrel = lathe([
    [203, -96], [214, -99.5], [219.5, -98.5], [220.3, -95], [216, -91], [206, -87], [203.2, -72], [195, -60], [180, -36], [178.5, 34], [186, 47], [197, 58], [203.2, 69], [203.6, 85], [207, 88.8], [218, 90.4], [220.4, 93], [220.6, 96.4], [219.6, 98.4],
    [218, 98.9], [216.4, 98.3], [214.6, 96.7], [211, 94.4], [206, 91], [201.6, 86.4], [198.4, 80], [195.4, 72], [191, 63.4], [185.4, 54.6], [179.6, 46.2], [175.4, 38], [173.2, 28], [173, 15], [173, -28], [180, -47], [190, -62], [196, -76], [198, -90], [203, -96],
  ], { axis: 'z', seg: 96, crease: 38 });
  dim(barrel, (x, y, z) => (z < 34 ? 0.22 : lerp(0.36, 1, smoothstep(178, 212, Math.hypot(x, y)))));
  const turned = rot(sector, 0, 0, 180); // one bolt straight down
  const rim = merge(barrel, plate, around(turned, 5));

  // ---- bolts: 19 mm hexagon over a cone, M14
  const places = Array.from({ length: 5 }, (_, i) => polar(BOLT, 180 + i * 72));
  const hex = (r, turn) => Array.from({ length: 6 }, (_, k) => [r * Math.cos((turn + k * 60) * RAD), r * Math.sin((turn + k * 60) * RAD)]);
  const nuts = merge(places.map(([x, y], i) => [
    mv(loft([[10.9, 64], [10.9, 81.2], [9.7, 83], [6, 83.6]].map(([r, z]) => hex(r, 12 + i * 31).map(([a, b]) => [a, b, z])), { crease: 20 }), x, y, 0),
    mv(lathe([[7, 64], [10.6, 66], [13.2, 72], [11, 73.4], [8, 73.4]], { axis: 'z', seg: 24 }), x, y, 0), mv(cyl(7, 46, 'z'), x, y, 43),
  ]));

  // ---- cap: grey, with a raised ring, the blue bar and an arrow that only shows as fine lines
  const cap = {
    silver: [
      lathe([[0, 79.4], [16, 79.4], [16, 78]], { axis: 'z', seg: 48, crease: 26 }),
      lathe([[21, 78], [21, 79.6], [29.6, 78.9], [30.9, 77.7], [30.9, 74], [28, 62]], { axis: 'z', seg: 56, crease: 26 }),
    ],
    satin: lathe([[15.2, 79], [15.6, 80.9], [21, 80.7], [21.4, 79]], { axis: 'z', seg: 56, crease: 26 }),
    chrome: mv(box(45.2, 12, 3.4, 0.8), 0, 0, 81.6),
    deep_blue: mv(box(43.8, 10.7, 3.2, 0.5), 0, 0, 82.2),
    white: mv(lettering('VOLVO', 4.7, { stroke: 0.95, depth: 0.5, serif: true, wide: 1.25 }), 0, 0, 83.9),
    iron: mv(strokes([[[10.2, 21.2], [21.2, 21.2], [21.2, 10.2]], [[10.2, 21.2], [13.4, 18]], [[21.2, 10.2], [18, 13.4]]], 0.45, 0.3), 0, 0, 79.6),
  };
  return { rim, nuts, cap, places, polar };
}

/** The same shape on the other side of the bolt. */
function mirrorX(kit, g) {
  return kit.rot(kit.mirror(g), 0, 180, 0);
}
