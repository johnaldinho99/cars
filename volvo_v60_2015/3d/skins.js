// The outer shape of the V60 as smooth surfaces. The numbers are measured in the
// dimension drawing on page 403 of the owner's manual (millimetres, x = 0 at the
// front axle, y = 0 at the ground, z = 0 in the middle and positive to the left).
// The front is adjusted to the 2014 facelift. The rear corners, the shoulders and
// the lower edge of the front are measured in photos of the car.

/** Widest contour seen from above, from the nose round the left side to the tail. */
const CONTOUR = [
  [-943, 0], [-935, 200], [-890, 430], [-703, 633], [-531, 789], [-344, 889], [-100, 920], [200, 928], [440, 928], [560, 928],
  [800, 928], [1150, 928], [1600, 928], [2100, 925], [2500, 921], [2776, 915], [3062, 903], [3280, 886], [3450, 850], [3590, 752], [3655, 610], [3682, 352], [3692, 0],
];

/** Height and distance inwards from the contour, bottom to top, for each contour point. */
const PROFILES = [
  [[205, 118], [242, 56], [292, 22], [380, 5], [465, 0], [550, 0], [655, 12], [722, 26], [775, 45]],
  [[205, 116], [242, 55], [292, 22], [380, 5], [465, 0], [550, 0], [655, 12], [722, 26], [773, 45]],
  [[205, 112], [242, 53], [292, 20], [380, 5], [465, 0], [550, 0], [645, 10], [710, 24], [760, 42]],
  [[208, 104], [246, 50], [300, 20], [385, 6], [470, 0], [555, 0], [640, 3], [700, 9], [743, 20]],
  [[210, 98], [252, 49], [318, 19], [412, 5], [497, 0], [600, 0], [700, 10], [775, 38], [832, 89]],
  [[192, 70], [235, 36], [320, 12], [430, 3], [530, 0], [640, 0], [740, 14], [815, 55], [874, 140]],
  [[170, 70], [225, 40], [320, 14], [450, 3], [580, 0], [700, 2], [790, 22], [868, 72], [918, 150]],
  [[165, 72], [228, 36], [325, 16], [480, 4], [620, 0], [740, 3], [835, 30], [905, 85], [954, 156]],
  [[162, 74], [230, 36], [328, 17], [500, 5], [650, 0], [760, 3], [850, 28], [915, 80], [967, 168]],
  [[162, 78], [233, 35], [330, 19], [510, 6], [680, 0], [780, 3], [850, 16], [903, 52], [945, 128]],
  [[163, 80], [235, 35], [330, 20], [520, 7], [700, 0], [790, 3], [860, 17], [910, 46], [955, 122]],
  [[165, 80], [235, 35], [330, 20], [520, 7], [700, 0], [800, 4], [876, 21], [928, 52], [976, 122]],
  [[165, 80], [235, 35], [330, 20], [520, 7], [700, 0], [815, 5], [896, 27], [955, 62], [1003, 124]],
  [[165, 82], [235, 36], [330, 20], [520, 7], [700, 0], [825, 4], [914, 25], [980, 60], [1034, 126]],
  [[172, 90], [240, 44], [330, 24], [520, 8], [690, 0], [835, 3], [928, 24], [1000, 60], [1057, 131]],
  [[190, 100], [250, 52], [340, 26], [520, 8], [680, 0], [835, 3], [932, 24], [1006, 60], [1067, 137]],
  [[215, 110], [262, 58], [345, 28], [500, 8], [660, 0], [820, 5], [922, 26], [1002, 62], [1071, 137]],
  [[240, 110], [285, 60], [360, 28], [500, 6], [640, 0], [790, 16], [880, 36], [988, 66], [1069, 143]],
  [[262, 110], [305, 64], [375, 36], [510, 8], [600, 0], [720, 30], [850, 56], [965, 76], [1063, 149]],
  [[272, 108], [318, 62], [385, 38], [508, 9], [594, 0], [668, 34], [790, 64], [930, 84], [1042, 145]],
  [[280, 106], [322, 60], [388, 30], [500, 6], [582, 0], [642, 52], [785, 79], [916, 94], [1024, 115]],
  [[285, 105], [322, 60], [390, 16], [480, 0], [566, 3], [612, 82], [780, 97], [905, 112], [1008, 102]],
  [[285, 105], [322, 50], [395, 8], [480, 0], [564, 3], [608, 86], [770, 106], [900, 124], [1004, 97]],
];

/** Windows: from the waist line to the edge of the roof, seen from the front to the tail. */
const HOUSE = [
  [[235, 1003, 0], [1085, 1392, 0]],
  [[248, 1001, 250], [1095, 1389, 230]],
  [[290, 994, 480], [1125, 1378, 430]],
  [[356, 984, 660], [1165, 1362, 552]],
  [[440, 968, 752], [1200, 1354, 594]],
  [[560, 954, 798], [1280, 1356, 618]],
  [[800, 955, 806], [1420, 1371, 626]],
  [[1150, 976, 806], [1600, 1387, 628]],
  [[1600, 1003, 804], [1850, 1394, 622]],
  [[2100, 1034, 799], [2200, 1390, 610]],
  [[2500, 1057, 790], [2520, 1379, 596]],
  [[2800, 1067, 778], [2790, 1366, 582]],
  [[3080, 1072, 766], [3000, 1353, 577]],
  [[3248, 1070, 742], [3118, 1339, 574]],
  [[3428, 1064, 700], [3204, 1322, 560]],
  [[3541, 1026, 575], [3249, 1312, 518]],
  [[3580, 1008, 350], [3266, 1312, 332]],
  [[3590, 1004, 170], [3273, 1313, 165]],
  [[3595, 1004, 0], [3276, 1313, 0]],
];

const ROOF_CENTRE = [
  [1085, 1392], [1192, 1420], [1366, 1452], [1609, 1472], [1888, 1483], [2236, 1482], [2584, 1467], [2863, 1446], [3072, 1424], [3246, 1404], [3345, 1390], [3425, 1370],
];

const HOOD_CENTRE = [
  [-898, 775], [-850, 794], [-810, 811], [-706, 863], [-566, 920], [-410, 963], [-236, 1001], [-44, 1028], [147, 1045], [339, 1058],
];

export function createSkins(kit) {
  const { curve, spline, monotone, surfaceGrid, Skin, skinFrom, polygon, lerp, clamp, smoothstep } = kit;

  // ---- lower body -------------------------------------------------------
  // The contour is mirrored before smoothing, so it crosses the middle at a right angle.
  const loop = [...CONTOUR, ...CONTOUR.slice(1, -1).reverse().map(([x, z]) => [x, -z])];
  const N = 900;
  const dense = curve(loop, N, { closed: true });
  const half = dense.filter(([, z], i) => i <= N * 0.75 && z > -1);
  const arc = [0];
  for (let i = 1; i < half.length; i++) arc.push(arc[i - 1] + Math.hypot(half[i][0] - half[i - 1][0], half[i][1] - half[i - 1][1]));
  const nearest = ([x, z]) => {
    let best = 0;
    half.forEach((p, i) => {
      if (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(half[best][0] - x, half[best][1] - z)) best = i;
    });
    return arc[best];
  };
  const stations = CONTOUR.map(nearest);
  stations[0] = 0;
  stations[stations.length - 1] = arc.at(-1);
  const total = arc.at(-1);
  const xAt = spline(arc.map((s, i) => [s, half[i][0]]));
  const zAt = spline(arc.map((s, i) => [s, Math.max(half[i][1], 0)]));
  const rows = PROFILES[0].map((_, r) => ({
    y: monotone(stations.map((s, i) => [s, PROFILES[i][r][0]])),
    off: monotone(stations.map((s, i) => [s, PROFILES[i][r][1]])),
  }));
  const COLS = 72;
  const net = rows.map(({ y, off }) =>
    Array.from({ length: COLS + 1 }, (_, c) => {
      const s = (total * c) / COLS;
      const d = 6;
      let tx = xAt(Math.min(s + d, total)) - xAt(Math.max(s - d, 0));
      let tz = zAt(Math.min(s + d, total)) - zAt(Math.max(s - d, 0));
      if (c === 0) [tx, tz] = [0, 1];
      if (c === COLS) [tx, tz] = [0, -1];
      const l = Math.hypot(tx, tz);
      const o = off(s);
      return [xAt(s) + (tz / l) * o, y(s), c === 0 || c === COLS ? 0 : zAt(s) - (tx / l) * o];
    }),
  );
  const flat = new Skin(surfaceGrid(net, 440, 90), 440, 90, { half: true, measure: 0.4 });
  const lower = new Skin(flat.pos.slice(), 440, 90, { half: true, measure: 0.4 });

  // Pressed shapes. Front to back: the chin under the grille and the blade below the
  // side intakes, lips round the wheel arches, the hollow along the door bottoms, the
  // shoulder line, and the bowl round the rear plate.
  const chinEdge = monotone([[379, 401], [408, 416], [462, 449], [529, 520]]);
  const blade = polygon([[380, 374], [412, 373], [540, 344], [684, 298], [868, 281], [1110, 280], [1150, 190], [545, 190], [478, 277], [430, 311]]);
  const shoulder = monotone([[500, 842], [921, 859], [1400, 879], [1758, 903], [2181, 931], [2459, 967], [2760, 990]]);
  const hollow = monotone([[480, 350], [1174, 352], [1619, 368], [1997, 388], [2420, 402]]);
  // Measured from the middle of the tail: the crease under the plate and the edge above it.
  const bowlLow = monotone([[0, 702], [244, 717], [324, 737], [376, 770], [432, 819], [500, 891], [604, 995]]);
  const bowlTop = monotone([[0, 904], [244, 909], [404, 921], [520, 934], [604, 995]]);
  lower.displace((x, y, z, s) => {
    let d = 0;
    if (x < -600) d += 14 * (1 - smoothstep(380, 505, y)) * smoothstep(215, 260, y) * (1 - smoothstep(chinEdge(y) - 14, chinEdge(y) + 14, s));
    if (x < -340 && s > 370) d += 7 * (1 - smoothstep(-12, 4, blade(s, y)));
    const t = total - s;
    // It ends above the edge, out of sight behind the strip with the name.
    const up = y - bowlLow(t) + 25;
    if (t < 604 && up > 0 && y < bowlTop(t) + 20) d -= (0.18 * up ** 2) / (up + 50);
    if (z < 500) return d;
    for (const [cx, cy, a, b] of [[15, 318, 382, 376], [2782, 317, 398, 384]]) {
      const r = (Math.hypot((x - cx) / a, (y - cy) / b) - 1) * b;
      if (r < 96) d = Math.max(d, 7 * (1 - smoothstep(14, 96, Math.max(r, 0))));
    }
    if (x > 420 && x < 2800) d += 4 * Math.exp(-(((y - shoulder(x)) / 20) ** 2)) * smoothstep(420, 640, x) * (1 - smoothstep(2640, 2800, x));
    if (x > 480 && x < 2420) {
      const side = smoothstep(480, 640, x) * (1 - smoothstep(2200, 2420, x));
      d -= side * 7 * Math.exp(-(((y - hollow(x)) / 30) ** 2));
      d += side * 3 * Math.exp(-(((y - hollow(x) + 50) / 16) ** 2));
    }
    return d;
  });

  // ---- roof -------------------------------------------------------------
  const side = HOUSE.slice(3, 16).map(([, e]) => e);
  const roofC = spline(ROOF_CENTRE);
  const edgeY = monotone([[1085, 1366], ...side.map(([x, y]) => [x, y]), [3425, 1296]]);
  const edgeZ = monotone([[1085, 520], ...side.map(([x, , z]) => [x, z]), [3425, 470]]);
  const roofY = (x, z) => {
    const c = roofC(x);
    return c - (c - edgeY(x)) * Math.min(Math.abs(z) / edgeZ(x), 1.12) ** 2.4;
  };
  const roof = skinFrom((u, v) => {
    const x = lerp(1040, 3424, v);
    const z = lerp(-660, 660, u);
    return [x, roofY(x, z), z];
  }, 104, 182);

  // ---- windows and pillars ----------------------------------------------
  const houseNet = [[], [], [], [], [], [], []];
  HOUSE.forEach(([a, b], c) => {
    // Unit vector out from the car, square to the line from waist to roof.
    const next = HOUSE[Math.min(c + 1, HOUSE.length - 1)][0];
    const prev = HOUSE[Math.max(c - 1, 0)][0];
    const t = [next[0] - prev[0], next[1] - prev[1], next[2] - prev[2]];
    const w = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
    let n = [t[1] * w[2] - t[2] * w[1], t[2] * w[0] - t[0] * w[2], t[0] * w[1] - t[1] * w[0]];
    const l = Math.hypot(...n);
    n = n.map((v) => v / l);
    if (c === 0 || c === HOUSE.length - 1) n[2] = 0;
    const at = (k, bulge) => [0, 1, 2].map((d) => a[d] + w[d] * k + n[d] * bulge);
    houseNet[0].push(a);
    houseNet[1].push(at(0.25, 12));
    houseNet[2].push(at(0.5, 16));
    houseNet[3].push(at(0.72, 13));
    // Rounded transition to the roof: a curve from the pillar, past the edge, to a
    // point on the roof a little further in.
    const p = at(0.9, 6);
    const front = clamp((c - 2) / 2);
    const rear = clamp((c - 13) / 2);
    const inn = [b[0] + 52 * (1 - front) - 30 * rear, 0, b[2] - 56 * front * (1 - rear)];
    inn[1] = lerp(roofY(inn[0], inn[2]), b[1] + 26, rear);
    const mid = [0, 1, 2].map((d) => 0.25 * p[d] + 0.5 * b[d] + 0.25 * inn[d]);
    if (c === 0 || c === HOUSE.length - 1) [p[2], mid[2], inn[2]] = [0, 0, 0];
    houseNet[4].push(p);
    houseNet[5].push(mid);
    houseNet[6].push(inn);
  });
  const [NU, NV] = [380, 46];
  const grid = surfaceGrid(houseNet, NU, NV);
  // From the front door and back the windows stand on the top edge of the body: move the
  // lowest row there, and the rows above it a little less.
  const rim = Array.from({ length: lower.nu + 1 }, (_, i) => lower.point(i, lower.nv));
  const onRim = (p) => {
    let best = [Infinity];
    for (let i = 1; i < rim.length; i++) {
      const [a, b] = [rim[i - 1], rim[i]];
      const e = b.map((v, c) => v - a[c]);
      const t = clamp(e.reduce((sum, v, c) => sum + v * (p[c] - a[c]), 0) / (e.reduce((sum, v) => sum + v * v, 0) || 1));
      const q = a.map((v, c) => v + e[c] * t);
      const d = Math.hypot(...q.map((v, c) => v - p[c]));
      if (d < best[0]) best = [d, q];
    }
    return best[1];
  };
  for (let i = 0; i <= NU; i++) {
    const p = [...grid.slice(i * 3, i * 3 + 3)];
    const k = smoothstep(400, 470, p[0]);
    if (!k) continue;
    const q = i === NU ? rim.at(-1) : onRim(p);
    for (let j = 0; j < 24; j++) {
      for (let c = 0; c < 3; c++) grid[(j * (NU + 1) + i) * 3 + c] += (q[c] - p[c]) * k * (1 - j / 24) ** 2;
    }
  }
  const house = new Skin(grid, NU, NV, { half: true });

  // ---- bonnet -----------------------------------------------------------
  // Its sides follow the top edge of the lower body, where the bonnet folds down over the wings.
  const hoodSide = rim.filter(([x], i) => i % 3 === 0 && x < 360);
  const hoodC = spline(HOOD_CENTRE);
  const sideY = monotone(hoodSide.map(([x, y]) => [x, y]));
  const sideZ = monotone(hoodSide.map(([x, , z]) => [x, z]));
  const hoodY = (x, z) => {
    const c = hoodC(x);
    const k = Math.min(Math.abs(z) / Math.max(sideZ(x), 1), 1.18);
    return c - (c - sideY(x)) * k ** 4;
  };
  // Two creases run from the corners of the grille towards the windscreen pillars.
  const creaseZ = spline([[-900, 345], [-600, 430], [-200, 520], [343, 610]]);
  const hood = skinFrom((u, v) => {
    const x = lerp(-930, 350, v);
    const z = lerp(-800, 800, u);
    const d = Math.abs(z) - creaseZ(x);
    const ridge = 7 * Math.exp(-((d / (d > 0 ? 26 : 90)) ** 2)) * smoothstep(-920, -700, x) * (1 - smoothstep(40, 340, x));
    return [x, hoodY(x, z) + ridge, z];
  }, 122, 98);

  // Height of the metal edge under the side windows.
  const waist = monotone(HOUSE.slice(5, 14).map(([[x, y]]) => [x, y]));
  // `flat` is the lower body before the pressed shapes, for trims that lie across them.
  return { lower, flat, house, roof, hood, roofY, hoodY, roofC, waist, hoodSide, arcOf: nearest, contour: { x: xAt, z: zAt, total } };
}
