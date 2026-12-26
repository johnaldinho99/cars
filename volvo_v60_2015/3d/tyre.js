// Tyre 205/60 R16, modelled round z = 0 with the outside towards +z. The outline and the zones of the side were
// read off photos of the car: it stands with the hub 304 mm above the ground, 16 mm less than the free radius.

const RAD = Math.PI / 180;
const FREE = 320; // radius without load
const LOADED = 304; // from the hub to the ground
const BEAD = 204;

/** One side from the bead to the middle of the tread: [distance from the hub, out]. */
const SIDE = [
  [204, 80], [212, 92], [218, 96.6], [222, 98.4], [225, 100.4], [226.6, 99.6], [228.6, 101.2], [238, 103.6], [251, 105.8], [253, 104.8], [264, 104.4], [276, 102], [287, 98],
  [296, 93], [302, 88.6], [308, 83], [311, 75], [312, 40], [312, 0],
];
const INNER = [[206, 62], [240, 88], [272, 90], [296, 76], [303, 40], [303, 0]];

export function tyreShape(kit) {
  const { merge, lathe, loft, geometry, lettering, mv, rot, clamp } = kit;
  const flip = (list) => list.map(([r, z]) => [r, -z]).reverse();
  const carcass = lathe([...SIDE, ...flip(SIDE).slice(1), ...[...flip(INNER)].reverse(), ...[...INNER].reverse().slice(1), SIDE[0]], { axis: 'z', seg: 80, crease: 34 });

  // ---- tread: a row of blocks on each shoulder that fold down over the edge, two skewed rows and a rib in the middle
  const at = (deg, r, z) => [r * Math.cos(deg * RAD), r * Math.sin(deg * RAD), z];
  const row = (count, share, skew, outline, turn = 0) => {
    const step = 360 / count;
    return Array.from({ length: count }, (_, i) => {
      const a = (i + turn) * step;
      const lean = (z) => skew * step * z;
      return loft([0, share * step].map((d) => outline.map(([r, z]) => at(a + d + lean(z), r, z))), { crease: 20 });
    });
  };
  const shoulder = [[311, 55], [319.4, 55], [317.4, 72], [313.4, 81], [306, 87.6], [299, 92.4], [300, 89]];
  const inner = [[311, 18], [320, 18], [319.6, 49], [311, 49]];
  const middle = [[311, -12], [FREE, -12], [FREE, 12], [311, 12]];
  const tread = [
    row(92, 0.76, 0.006, shoulder), row(92, 0.76, 0.006, flip(shoulder), 0.5),
    row(92, 0.74, 0.02, inner, 0.2), row(92, 0.74, 0.02, flip(inner), 0.7), row(46, 0.88, 0.012, middle),
  ];

  // ---- fine ribs on the outer half of the side, and the size in small letters
  const P = [];
  const I = [];
  const height = (r) => { let i = 0; while (r > SIDE[i + 1][0]) i++; const [a, b] = [SIDE[i], SIDE[i + 1]]; return a[1] + ((b[1] - a[1]) * (r - a[0])) / (b[0] - a[0]); };
  for (let i = 0; i < 100; i++) {
    const k = P.length / 3;
    [255, 275, 295].forEach((r, n) => { for (const [d, up] of [[-0.45, 0], [0, 1], [0.45, 0]]) P.push(...at(i * 3.6 + d + n * 1.3, r, height(r) + up)); });
    for (const n of [0, 3]) for (const m of [0, 1]) I.push(k + n + m, k + n + 1 + m, k + n + 4 + m, k + n + m, k + n + 4 + m, k + n + 3 + m);
  }
  const ribs = geometry(P, null, I);
  ribs.computeVertexNormals();
  const text = [62, 242].flatMap((start) => [...'205/60R16 96H'].map((ch, k) => (ch === ' ' ? null : rot(mv(lettering(ch, 8.4, { stroke: 1.7, depth: 1.2 }), 0, 238, 103.6), 0, 0, start - k * 3.1 - 90))));

  // ---- the load: flat against the ground, with the side bulging out beside it
  // The free radius gives way softly to the ground.
  const reach = (y) => {
    const ground = y < 0 ? LOADED / -y : Infinity;
    const k = clamp(0.5 + (FREE - ground) / 28);
    return ground > FREE + 14 ? FREE : FREE + (ground - FREE) * k - 14 * k * (1 - k);
  };
  const g = merge(carcass, tread, ribs, text.filter(Boolean));
  const p = g.attributes.position.array;
  for (let i = 0; i < p.length; i += 3) {
    const r = Math.hypot(p[i], p[i + 1]);
    const ground = reach(p[i + 1] / r);
    if (r <= BEAD || ground === FREE) continue;
    const t = (r - BEAD) / (FREE - BEAD);
    const to = BEAD + (r - BEAD) * ((ground - BEAD) / (FREE - BEAD));
    p[i] *= to / r;
    p[i + 1] *= to / r;
    p[i + 2] *= 1 + 0.0055 * (FREE - ground) * Math.sin(Math.PI * clamp(t * 1.15)) ** 2;
  }
  return g;
}
