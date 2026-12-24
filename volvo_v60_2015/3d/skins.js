// The outer shape of the V60 as smooth surfaces. The numbers are measured in the
// dimension drawing on page 403 of the owner's manual (millimetres, x = 0 at the
// front axle, y = 0 at the ground, z = 0 in the middle and positive to the left).
// The front is adjusted to the 2014 facelift.

/** Widest contour seen from above, from the nose round the left side to the tail. */
const CONTOUR = [
  [-943, 0], [-935, 200], [-890, 430], [-703, 633], [-531, 789], [-344, 889], [-100, 920], [200, 928], [440, 928], [560, 928],
  [800, 928], [1150, 928], [1600, 928], [2100, 925], [2500, 921], [2776, 915], [3062, 883], [3280, 820], [3467, 727], [3592, 571], [3655, 352], [3692, 0],
];

/** Height and distance inwards from the contour, bottom to top, for each contour point. */
const PROFILES = [
  [[262, 120], [300, 58], [345, 20], [410, 3], [480, 0], [560, 0], [660, 12], [725, 25], [775, 45]],
  [[262, 118], [300, 56], [345, 20], [410, 3], [480, 0], [560, 0], [660, 12], [725, 25], [773, 45]],
  [[258, 115], [296, 55], [345, 18], [410, 4], [480, 0], [560, 0], [650, 10], [712, 23], [760, 42]],
  [[245, 105], [285, 52], [340, 18], [410, 5], [480, 0], [560, 0], [640, 3], [700, 9], [743, 20]],
  [[222, 100], [262, 50], [330, 18], [420, 5], [500, 0], [600, 0], [700, 10], [775, 38], [832, 89]],
  [[192, 70], [235, 36], [320, 12], [430, 3], [530, 0], [640, 0], [740, 14], [815, 55], [874, 140]],
  [[170, 70], [225, 40], [320, 14], [450, 3], [580, 0], [700, 2], [790, 22], [868, 72], [918, 150]],
  [[165, 72], [228, 36], [325, 16], [480, 4], [620, 0], [740, 3], [835, 30], [905, 85], [954, 156]],
  [[162, 74], [230, 36], [328, 17], [500, 5], [650, 0], [760, 3], [850, 28], [915, 80], [967, 168]],
  [[162, 78], [233, 35], [330, 19], [510, 6], [680, 0], [780, 3], [850, 16], [903, 52], [945, 128]],
  [[163, 80], [235, 35], [330, 20], [520, 7], [700, 0], [790, 3], [855, 17], [900, 46], [935, 116]],
  [[165, 80], [235, 35], [330, 20], [520, 7], [700, 0], [800, 4], [870, 22], [915, 55], [950, 113]],
  [[165, 80], [235, 35], [330, 20], [520, 7], [700, 0], [815, 5], [890, 30], [938, 66], [978, 113]],
  [[165, 82], [235, 36], [330, 20], [520, 7], [700, 0], [825, 4], [905, 28], [957, 62], [998, 113]],
  [[172, 90], [240, 44], [330, 24], [520, 8], [690, 0], [835, 3], [918, 26], [972, 60], [1013, 113]],
  [[190, 100], [250, 52], [340, 26], [520, 8], [680, 0], [835, 3], [922, 26], [980, 60], [1022, 116]],
  [[215, 110], [262, 58], [345, 28], [500, 8], [660, 0], [830, 4], [918, 28], [975, 62], [1020, 113]],
  [[240, 110], [285, 60], [360, 28], [500, 6], [640, 0], [820, 8], [905, 28], [965, 55], [1014, 88]],
  [[262, 110], [305, 62], [375, 28], [490, 3], [600, 0], [780, 12], [880, 26], [950, 42], [1007, 60]],
  [[275, 110], [318, 62], [385, 24], [490, 0], [585, 2], [650, 62], [800, 74], [905, 82], [1004, 63]],
  [[285, 105], [322, 60], [390, 16], [500, 0], [590, 3], [648, 84], [790, 98], [908, 112], [1004, 82]],
  [[285, 105], [322, 50], [395, 5], [510, 0], [592, 3], [648, 88], [790, 108], [905, 124], [1004, 97]],
];

/** Windows: from the waist line to the edge of the roof, seen from the front to the tail. */
const HOUSE = [
  [[235, 1003, 0], [1085, 1392, 0]],
  [[248, 1001, 250], [1095, 1389, 230]],
  [[290, 994, 480], [1125, 1378, 430]],
  [[356, 984, 660], [1165, 1362, 552]],
  [[440, 968, 752], [1200, 1354, 594]],
  [[560, 945, 800], [1280, 1356, 618]],
  [[800, 935, 812], [1420, 1371, 626]],
  [[1150, 950, 815], [1600, 1384, 628]],
  [[1600, 978, 815], [1850, 1388, 622]],
  [[2100, 998, 812], [2200, 1380, 610]],
  [[2500, 1013, 808], [2520, 1364, 595]],
  [[2800, 1022, 799], [2790, 1345, 578]],
  [[3080, 1020, 772], [2990, 1325, 560]],
  [[3248, 1014, 738], [3110, 1312, 546]],
  [[3428, 1007, 680], [3195, 1304, 531]],
  [[3536, 1004, 545], [3240, 1300, 495]],
  [[3577, 1004, 337], [3264, 1303, 325]],
  [[3590, 1004, 170], [3273, 1305, 165]],
  [[3595, 1004, 0], [3276, 1306, 0]],
];

const ROOF_CENTRE = [
  [1085, 1392], [1192, 1419], [1366, 1449], [1609, 1467], [1888, 1476], [2236, 1466], [2584, 1445], [2863, 1424], [3072, 1393], [3246, 1364], [3345, 1331],
];

const HOOD_CENTRE = [
  [-898, 775], [-850, 794], [-810, 811], [-706, 863], [-566, 920], [-410, 963], [-236, 1001], [-44, 1028], [147, 1045], [339, 1058],
];
/** Gap between bonnet and wing: x, height, distance from the middle. */
const HOOD_SIDE = [
  [-898, 775, 1], [-890, 773, 200], [-846, 760, 415], [-780, 750, 535], [-689, 743, 618], [-590, 788, 668], [-480, 832, 716], [-303, 874, 755], [-60, 918, 771], [200, 954, 772], [343, 978, 772],
];

export function createSkins(kit) {
  const { curve, spline, monotone, surfaceGrid, Skin, skinFrom, lerp, clamp, smoothstep } = kit;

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
  const lower = new Skin(surfaceGrid(net, 440, 70), 440, 70, { half: true, measure: 0.4 });

  // Pressed shapes: lips round the wheel arches and the hollow along the door bottoms.
  const arch = (x, y, cx, cy, r) => Math.hypot(x - cx, y - cy) - r;
  lower.displace((x, y, z) => {
    if (z < 500) return 0;
    let d = 0;
    for (const [cx, cy, r] of [[15, 318, 366], [2780, 275, 369]]) {
      const a = arch(x, y, cx, cy, r);
      if (a < 70) d = Math.max(d, 7 * (1 - smoothstep(18, 70, Math.max(a, 0))));
    }
    if (x > 480 && x < 2420) {
      const side = smoothstep(480, 640, x) * (1 - smoothstep(2200, 2420, x));
      d -= side * 7 * Math.exp(-(((y - 372) / 30) ** 2));
      d += side * 3 * Math.exp(-(((y - 322) / 16) ** 2));
    }
    return d;
  });

  // ---- roof -------------------------------------------------------------
  const side = HOUSE.slice(3, 16).map(([, e]) => e);
  const roofC = spline(ROOF_CENTRE);
  const edgeY = monotone([[1085, 1366], ...side.map(([x, y]) => [x, y]), [3345, 1290]]);
  const edgeZ = monotone([[1085, 520], ...side.map(([x, , z]) => [x, z]), [3345, 440]]);
  const roofY = (x, z) => {
    const c = roofC(x);
    return c - (c - edgeY(x)) * Math.min(Math.abs(z) / edgeZ(x), 1.12) ** 2.4;
  };
  const roof = skinFrom((u, v) => {
    const x = lerp(1040, 3352, v);
    const z = lerp(-660, 660, u);
    return [x, roofY(x, z), z];
  }, 104, 176);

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
  // The columns are close where the glass bends, so smooth the net before use.
  const house = new Skin(surfaceGrid(houseNet, 380, 46), 380, 46, { half: true });

  // ---- bonnet -----------------------------------------------------------
  const hoodC = spline(HOOD_CENTRE);
  const sideY = monotone(HOOD_SIDE.map(([x, y]) => [x, y]));
  const sideZ = monotone(HOOD_SIDE.map(([x, , z]) => [x, z]));
  const hoodY = (x, z) => {
    const c = hoodC(x);
    const k = Math.min(Math.abs(z) / Math.max(sideZ(x), 1), 1.18);
    return c - (c - sideY(x)) * k ** 2.3;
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

  return { lower, house, roof, hood, roofY, hoodY, roofC, hoodSide: HOOD_SIDE, arcOf: nearest, contour: { x: xAt, z: zAt, total } };
}
