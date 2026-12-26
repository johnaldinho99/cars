// Wings, body sides, roof and the windscreen.

/** The clear part of the windscreen seen from the front, [z, y], and the dark patch round the camera. */
const CLEAR = [[0, 1021], [200, 1020], [388, 1016], [483, 1011], [573, 1006], [617, 1012], [649, 1030], [662, 1057], [659, 1095], [643, 1147], [628, 1201], [608, 1258], [587, 1298], [564, 1314], [518, 1324], [264, 1338], [83, 1342], [0, 1343]];
const PATCH = [[-178, 1380], [-178, 1345], [-163, 1313], [-140, 1282], [-110, 1266], [-77, 1267], [-55, 1279], [-10, 1284], [25, 1300], [45, 1330], [50, 1345], [50, 1380]];

export function exterior(model, ctx) {
  const { apart, across } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { merge, mirror, dim, polygon, monotone, mv, stick, box, lathe, extrude, stripOn, panelOn, rrect, sweep, loft, curve, lerp, smoothstep } = kit;
  const { lower, house, roof } = skins;
  const { G } = L;
  const houseC = house.coarse(2);
  const roofC = roof.coarse(2);
  const EDGE = { edge: 14 };
  const onSide = (x, y, inset) => lower.facing(x, y, inset);
  const onHouse = (x, y, inset) => house.facing(x, y, inset);

  // ---- wheel arches: a band round the opening with a small step along its outer edge, and the shell inside it
  const [archF, archR] = skins.archLines;
  /** How high the step is and how wide the band is, both from 1 to 0: it dies away down the legs beside the doors and on the rear bumper. */
  const fades = {
    front: ([x, y]) => (x < 0 ? [lerp(0.5, 1, smoothstep(-290, -215, x)), 1] : [smoothstep(350, 560, y), smoothstep(330, 470, y)]),
    rear: ([x, y]) => (x < 2782 ? [smoothstep(2440, 2640, x), smoothstep(2410, 2520, x)] : [smoothstep(500, 640, y), smoothstep(400, 540, y)]),
  };
  const wideF = monotone([[-290, 42], [-255, 46]]);
  const band = (fade, wide) => {
    const lane = (full, low, light) => (q) => {
      const [high, broad] = fade(q);
      return [lerp(low[0], full[0] - (full[2] ? wide(q) : 0), broad), lerp(low[1], full[1], high), lerp(1, light, high)];
    };
    return [[3.5, -14, 0.2], [3, -2, 0.3], [2, 0.8, 0.55], [-0.5, 2, 0.9], [-5, 2.4], lane([10, 5, 1], [-9, 1.3], 1), lane([2, 5.6, 1], [-13, 0.7], 0.7), lane([-0.6, 4.6, 1], [-16, 0.2], 0.4), lane([-2.4, -1.6, 1], [-19, -1.6], 0.35)];
  };
  // On the front bumper the band has no step.
  const SOFT = [[3.5, -14, 0.2], [3, -2, 0.3], [2, 0.8, 0.55], [-0.5, 2, 0.9], [-20, 3], [-34, 2.6], [-44, 1.4], [-51, 0.2], [-57, -1.6]];
  /** A panel of the side with rounded edges. */
  ctx.pressing = (shape, roll = 2) => lower.cut((...at) => shape(...at) + roll, { edge: 14, roll });
  /** The part of the band that belongs to a panel. */
  ctx.archLip = (front, panel, soft = false) => stripOn(onSide, front ? archF : archR, soft ? SOFT : front ? band(fades.front, ([x]) => wideF(x)) : band(fades.rear, () => 54), { keep: panel, step: 14 });
  const outside = (line, out, low = 178) => {
    const points = kit.evenly(line, 15).filter(([, y]) => y > low);
    return points.map(([x, y], i) => {
      const [a, b] = [points[Math.max(i - 1, 0)], points[Math.min(i + 1, points.length - 1)]];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [x - ((b[1] - a[1]) / l) * out, y + ((b[0] - a[0]) / l) * out];
    });
  };
  const liner = (line) => {
    // Pressed grooves round the shell: [how far in from the outside, z].
    const profile = [[0, 560], [0, 640], [5, 650], [5, 700], [0, 710], [0, 780], [5, 790], [5, 840], [0, 850], [0, 930]];
    const body = outside(line, 9).map(([x, y]) => lower.at(x, y, (a, b, z) => z > 500).p[2] - 12);
    const rings = [0, 5].map((d) => outside(line, 9 - d));
    return dim(loft(rings[0].map((_, i) => profile.map(([d, z]) => [...rings[d ? 1 : 0][i], Math.min(z, body[i])])), { closed: false, crease: 24 }), 0.3);
  };

  // ================================================================ wings
  const wingShape = (x, y, z, s) => Math.max(x - 560, -L.frontDoor(x, y) + G, -L.arches(x, y), -L.bumper(s, y) + G, -L.lampHole(s, y), -L.bonnetSide(s, y) + G + 1, -L.sill(x, y) + G, 780 - s);
  const wingFoot = (x, y, z, s) => Math.max(L.pillarFoot(x, y) + G, 1.6 - L.windscreen(s, y), -L.frontDoor(x, y) + G);
  const sOf = (x) => skins.arcOf([x, 892]);
  const wings = model.sides('kaross', apart.wings);
  wings.add('framskarm', 'Framskärm', {
    paint: [ctx.pressing(wingShape), house.cut(wingFoot, EDGE), stripOn((s, y, inset) => lower.on(s, y, inset), L.bonnetGap.filter(([s]) => s > 1120), L.gapEdge(1), {
      step: 11, keep: (s, y) => Math.max(-L.lampHole(s, y), -L.frontDoor(skins.contour.x(s), y) + G),
    }).map((g) => lower.shine(g)), ctx.archLip(true, (x, y) => Math.max(-L.bumper(sOf(x), y) + G, -L.sill(x, y) + G))],
  }, { ex: [0, 0, 300], info: 'Skruvad mot karossen, så att den kan bytas utan svetsning.' });
  /** The wall inside the wheel, between two directions from its middle (degrees). At the front an opening at the top is left for the strut. */
  const innerWall = (line, x0, r, a0, a1, z) => {
    const around = ([x, y]) => (Math.atan2(y - 318, x - x0) * 180) / Math.PI;
    const out = outside(line, 9).filter((p) => ((around(p) + 390) % 360) - 30 > a0 && ((around(p) + 390) % 360) - 30 < a1);
    const back = [...out].reverse().map((p) => (around(p) * Math.PI) / 180).map((a) => [x0 + r * Math.cos(a), 318 + r * Math.sin(a)]);
    return dim(mv(extrude([...out, ...back], 4, { bevel: 0 }), 0, 0, z), 0.3);
  };
  // The guard behind the front wheel, which leads the spray away from the end of the sill: its front edge and its rear edge.
  const guard = (() => {
    const front = curve([[407, 264, 863], [408.5, 252, 873], [409, 240, 880], [412, 223, 879], [421, 208, 872], [440, 201, 860]], 14);
    const rear = curve([[424, 252, 861], [429, 243, 858], [437, 232, 855], [447, 222, 850], [456, 214, 846], [464, 206, 842]], 14);
    return loft(front.map((f, i) => {
      const r = rear[i];
      const mid = f.map((v, c) => lerp(v, r[c], 0.45) + (c === 2 ? 1.5 : 0));
      return [f, mid, r, [r[0], r[1], r[2] - 14], [mid[0], mid[1], mid[2] - 5], [f[0] + 1, f[1], f[2] - 5]];
    }), { crease: 35 });
  })();
  // Behind the front wheel the shell ends in a flap that hangs down in front of the floor.
  const flap = dim(loft([[869, 223], [832, 205], [779, 176], [730, 152], [620, 150]].map(([z, low]) => [[430, 300], [418, 262], [410, low + 4], [413, low], [417, low + 4], [424, 262], [436, 298]].map(([x, y]) => [x, y, z]))), 0.12);
  // Heads of the clips that hold the shells, on the wall in front of the wheel and the one behind it.
  const clip = lathe([[0, 3.4], [4.5, 3], [7.6, 1.4], [8.4, 0]], { axis: 'z', seg: 14 });
  const clips = (places) => dim(merge(places.map(([x, y, z, nx, ny]) => stick(clip.clone(), { p: [x, y, z], n: [nx, ny, 0] }))), 0.75);
  const guardLit = dim(guard, (x, y, z, k) => (guard.attributes.normal.getZ(k) > 0.1 ? 1 : 0.12));
  wings.add('innerskarm_fram', 'Innerskärm fram', {
    plastic: [liner(archF), innerWall(archF, 30, 236, -22, 56, 556), innerWall(archF, 30, 236, 120, 200, 556), guardLit, flap],
    grey: clips([[-304, 559, 865, 1, -0.55], [-343, 468, 864, 1, -0.2], [-346, 338, 851, 1, 0], [-346, 224, 834, 1, 0.02], [432, 295, 810, -1, -0.3], [409, 232, 828, -1, 0]]),
  }, { ex: [0, 0, -260], info: 'Skyddar hjulhus och motorrum mot vatten, sten och salt.' });

  // ================================================================ body sides
  const rearWing = (x, y) => Math.max(2150 - x, -L.rearDoor(x, y) + G, -L.arches(x, y), -L.tail(x, y) + G, -L.sill(x, y) + G);
  // The roof rail lies in a ditch in the sheet.
  const railDitch = (x, z) => Math.min(skins.roofEdge.z(x) - 1.5 - z, x - 1216);
  const pillars = (x, y, z, s) => Math.max(1.6 - L.windscreen(s, y), -L.windows(x, y), -L.pillarFoot(x, y) + G, -L.frontDoor(x, y) + G, -L.tail(x, y) + G, x - 3500, railDitch(x, z));
  const upper = house.cut(pillars, EDGE);
  const rearLip = merge(...ctx.archLip(false, (x, y) => Math.max(-L.tail(x, y) + G, -L.sill(x, y) + G)));
  const sides = model.sides('kaross', apart.bodySides);
  const sideInfo = { info: 'Ett stort pressat stycke: bakskärm, stolpar och takkant. Svetsas mot karosstommen.' };
  sides.L.add('sidostycke_v', 'Sidostycke med bakskärm, vänster', { paint: [ctx.pressing(rearWing), upper, rearLip] }, { ex: [0, 0, 240], ...sideInfo });
  sides.R.add('sidostycke_h', 'Sidostycke med bakskärm, höger', { paint: mirror(merge(ctx.pressing((x, y) => Math.max(rearWing(x, y), -L.fuelLid(x, y))), upper.clone(), rearLip.clone())) }, { ex: [0, 0, -240], ...sideInfo });

  // ---- strips round the side windows: a dark channel, a trim with a groove, and a seal
  const between = (q, k) => lerp(q[2], q[3], k);
  /** The strips where keep(x, y) < 0, by material. */
  ctx.windowTrim = (keep) => {
    const strip = (lanes) => stripOn(onHouse, L.opening.slice(0, -1), lanes, { keep: (x, y) => Math.max(keep(x, y), L.trimEnd(x, y)), step: 13, crease: 25 });
    const outer = (q) => (q[2] ? G + 1.2 : -3); // over the windows the doors end at the paint, and below them it goes in behind
    return {
      plastic: strip([(q) => [outer(q), -9], (q) => [outer(q), -3.5], (q) => [Math.max(q[2], 0.5) + 1, -3.5]]),
      sash: strip([(q) => [q[2], -9], (q) => [q[2], -1.5], (q) => [q[2] + 2, 0.4], (q) => [between(q, 0.55), 0.6], (q) => [between(q, 0.62), -1.6], (q) => [between(q, 0.72), -1.6], (q) => [between(q, 0.78), 0], (q) => [q[3] - 1.5, -0.6], (q) => [q[3], -2.5], (q) => [q[3], -9]]),
      rubber: strip([(q) => [q[3] - 1, -3], (q) => [q[3] + 1.5, -2.2], (q) => [q[4] - 0.5, -4.5], (q) => [q[4] - 0.5, -9]]),
    };
  };
  const quarter = (x, y) => Math.max(-L.rearDoor(x, y) + G, 2500 - x);
  sides.add('sidoruta_bak', 'Bakre sidoruta', {
    glass: house.cut((x, y) => Math.max(L.glassIn(x, y) - 8, L.sideGlass(x, y) - 7), { inset: 4, edge: 4 }),
    frit: house.cut((x, y) => Math.max(L.glassIn(x, y) - 8, L.sideGlass(x, y) - 7, -L.sideClear(x, y)), { inset: 5.5, edge: 0 }),
  }, { ex: [0, 0, 820], system: 'glas', info: 'Fast ruta som är limmad mot karossen.' });
  const strips = ctx.windowTrim(quarter);
  sides.add('sidoruta_bak_list', 'List runt bakre sidorutan', {
    ...strips,
    sash: [strips.sash, panelOn(onHouse, L.beside(L.sideFront, L.rearEdge.filter(([, y]) => y > 1055), G), [[0, -7], [0, -1.6], [1, -1.6], [1, -7]])],
    rubber: [strips.rubber, stripOn(onHouse, L.clip(L.sideFront, 26), [[-1, -6], [-1, -1], [1.5, -1], [5, -3.7], [5, -8]])],
  }, { ex: [0, 0, 640] });

  // ---- fuel lid
  const LID = [2811, 944];
  const lidAt = lower.at(...LID);
  ctx.fuelLid = lidAt.p;
  sides.R.add('tanklucka', 'Tanklucka', { paint: mirror(lower.cut((x, y) => L.fuelLid(x, y) + 2, { edge: 8 })), plastic: mirror(mv(box(40, 12, 22, 3), lidAt.p[0] - 88, LID[1], lidAt.p[2] - 20)) }, { ex: [0, 0, -950], page: 302, info: 'Öppnas med knappen på belysningspanelen. Det går också att öppna den för hand från lastutrymmet.' });
  sides.R.add('tankror_kapsling', 'Kapsling bakom tankluckan', { plastic: mirror(mv(lathe([[24, -46], [60, -46], [70, -8], [74, -6], [70, -4], [57, -40], [24, -40]], { axis: 'z', seg: 36 }), lidAt.p[0], LID[1], lidAt.p[2] - 26)) }, { ex: [0, 0, -720] });

  // ---- sill
  // Its front end is rounded.
  const sillLow = monotone([[432, 262], [436, 246], [442, 235], [453, 225], [467, 218], [482, 215.3], [500, 215.5], [611, 224], [825, 235], [1026, 243], [1167, 248], [1350, 257], [1524, 265], [1726, 270], [1917, 274.5], [2100, 278], [2387, 280.5]]);
  sides.add('troskel_plat', 'Tröskel, ytterplåt', {
    paint: [
      ctx.pressing((x, y) => Math.max(L.sill(x, y) + 2.4, sillLow(x) - y, -L.arches(x, y)), 3.5),
      ctx.archLip(false, (x, y) => Math.max(L.sill(x, y) + 2.4, sillLow(x) - y)),
    ],
  }, { ex: [0, -260, 420] });
  sides.add('troskel_kapa', 'Tröskelkåpa', { plastic: lower.cut((x, y) => Math.max(L.sill(x, y), y - sillLow(x) + 3, 470 - x, -L.arches(x, y)), { edge: 26, inset: -1 }) }, { ex: [0, -460, 420], info: 'Skyddar tröskeln mot stenskott. Domkraftsfästena sitter innanför.' });
  // The rear liner is made of felt. In front of the wheel it goes down to the sill, and behind it its edge rises towards the middle of the car.
  const feltPath = outside(archR, 9, 215);
  const feltOut = feltPath.map(([x, y]) => lower.at(x, y, (a, b, z) => z > 500).p[2] - 12);
  const feltEdge = monotone([[560, 334], [580, 325], [600, 315], [620, 304], [640, 294], [660, 283], [680, 274], [700, 262], [760, 292], [930, 300]]);
  const groove = monotone([[560, 0], [640, 0], [650, 5], [700, 5], [710, 0], [780, 0], [790, 5], [840, 5], [850, 0], [930, 0]]);
  const felt = kit.skinFrom((u, v) => {
    const i = Math.round(u * (feltPath.length - 1));
    const z = Math.min(lerp(560, 930, v), feltOut[i]);
    const [a, b] = [feltPath[Math.max(i - 1, 0)], feltPath[Math.min(i + 1, feltPath.length - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const inn = groove(lerp(560, 930, v));
    return [feltPath[i][0] + ((b[1] - a[1]) / l) * inn, feltPath[i][1] - ((b[0] - a[0]) / l) * inn, z];
  }, feltPath.length - 1, 37);
  sides.add('innerskarm_bak', 'Innerskärm bak', {
    carpet: [dim(felt.cut((x, y, z) => (x > 2782 ? feltEdge(z) : 232) - y, { edge: 0 }), 0.3), innerWall(archR, 2776, 170, 22, 160, 570)],
    grey: clips([[2387, 366, 859, 1, 0], [2377, 267, 849, 1, 0]]),
  }, { ex: [0, 0, -300], info: 'Klädd med filt som dämpar ljudet av grus och vatten.' });

  // ================================================================ roof
  const roofTop = model.group('kaross', apart.roof);
  const edgeLine = [];
  for (let i = 0; i <= house.nu; i += 4) {
    const p = house.point(i, house.nv);
    if (p[0] < 3190) edgeLine.push([p[0], p[2]]);
  }
  const roofPlan = polygon([...edgeLine, ...edgeLine.slice(1).reverse().map(([x, z]) => [x, -z])]);
  ctx.roofPlan = roofPlan;
  // Flush rails along the edge of the roof, flat on top. [x, height of the top at its outer edge, whole width, width of the outer side]
  const RAIL = [
    [1204, 0.6, 22, 5], [1212, 2, 28, 8], [1225, 4, 34, 11], [1270, 8.5, 45, 13], [1327, 12, 53, 13], [1425, 14.5, 56.5, 13], [1600, 14, 57, 13], [1900, 13.2, 57, 13], [2400, 13.5, 57, 13], [2773, 14, 57, 13], [2872, 12.5, 54.5, 13], [2932, 9, 50, 9.5], [2976, 6, 44.5, 5],
    [3014, 3, 41, 2.5], [3030, 2, 40, 2], [3050, 1, 39, 1.5],
  ];
  const [railHigh, railWide, railSide] = [1, 2, 3].map((c) => monotone(RAIL.map((p) => [p[0], p[c]])));
  /** A place on the rail at x: how far in from the edge of the roof and how high over it. */
  const onRail = (x, inn, up) => [Math.min(x, L.spoilerSeam(skins.roofEdge.z(x) - inn) - 8), skins.roofEdge.y(x) + up, skins.roofEdge.z(x) - inn];
  const railX = [...RAIL.slice(0, 5).map((p) => p[0]), ...Array.from({ length: 61 }, (_, k) => 1351 + k * 26.5), ...RAIL.slice(-4).map((p) => p[0])];
  const railShape = railX.map((x) => {
    const [h, w, side] = [railHigh(x), railWide(x), railSide(x)];
    return [[0, -5], [-0.4, 0.5], [side * 0.2, h * 0.5], [side * 0.55, h * 0.86], [side, h], [w * 0.5, h + 2 * Math.min(h / 8, 1)], [w - 6, h + 2 * Math.min(h / 8, 1)], [w - 2.4, h + 0.4], [w - 0.6, h * 0.6], [w, -1], [w, -5]].map(([inn, up]) => onRail(x, inn, up));
  });
  // The dark bottom of the ditch between the rail and the roof.
  const ditch = [1184, ...railX].map((x) => [[1, -7], [railWide(x) - (x < 1230 ? 4 : 14), x < 1230 ? -9 : -5], [railWide(x) + (x < 1230 ? 34 : 12), x < 1230 ? -8 : -4]].map(([inn, up]) => { const p = onRail(x, inn, up); return [p[0] + (x > 3040 ? 16 : 0), p[1] - (x > 3040 ? 3 : 0), p[2]]; }));
  /** The left rail at a distance x: the middle of its foot, its top, and half its width. */
  ctx.railAt = (x) => {
    const [, y, z] = onRail(x, railWide(x) / 2, 0);
    return { y, z, top: y + railHigh(x) + 1.5, half: railWide(x) / 2 };
  };
  roofTop.pair('takreling', 'Takreling', { plastic: loft(railShape, { crease: 32 }), dark: loft(ditch, { closed: false }) }, { ex: [0, 520, 60], page: 148, info: 'Sluter tätt mot taket. Takräckets fötter kläms fast runt den.' });
  roofTop.add('tak', 'Takplåt', { paint: roofC.cut((x, y, z) => Math.max(roofPlan(x, z) + 4, x < 1204 ? -1e3 : Math.abs(z) - skins.roofEdge.z(x) + railWide(x) - 3, x - L.spoilerSeam(z) + G), EDGE) }, { ex: [0, 380, 0], page: 404, info: 'Högsta taklast är 75 kg, inklusive lasthållare och eventuell takbox.' });
  const bows = [1330, 1700, 2060, 2440, 2800].map((x) => {
    const w = lerp(505, 478, (x - 1300) / 1500);
    const path = [];
    for (let k = -10; k <= 10; k++) path.push([x, skins.roofY(x, (w * k) / 10) - 26, (w * k) / 10]);
    return sweep(path, [[-34, 6], [-20, 6], [-14, -8], [14, -8], [20, 6], [34, 6], [34, 8], [17, 8], [11, -5], [-11, -5], [-17, 8], [-34, 8]]);
  });
  bows.forEach((g, k) => roofTop.add(`takbage_${k + 1}`, `Takbåge ${k + 1}`, { shell: g }, { ex: [0, 150 - k * 10, 0], info: 'Tvärgående balk under takplåten. Styvar upp taket och hjälper till vid sidokrock.' }));
  // The aerial: a low hood with a fin on it, wide at the back. [x, half the width, height of the hood, height of the fin, half the width of the fin]
  const FIN = [
    [2652, 1.5, 2, 2, 0.6], [2656, 6, 6, 6, 2], [2664, 12, 11, 11, 4], [2677, 19, 16.5, 17, 5], [2694, 26, 23, 24, 5], [2714, 31, 27.5, 32, 5], [2737, 34, 30, 40, 5.5], [2762, 36, 30, 46.5, 6], [2786, 37, 28, 51, 6.5],
    [2805, 37, 24, 52.5, 7], [2814, 37, 20, 50, 7.5], [2822, 36.5, 16, 43, 8.5], [2830, 36, 12, 32, 10], [2836, 35, 8, 19, 13], [2839, 34, 4, 8, 16],
  ];
  const foot = (x) => skins.roofC(x) + 2.5;
  const hoodAt = ([x, w, h, top, f]) => {
    const edge = [[w, 0], [w * 0.97, 2.4], [lerp(f, w, 0.8), h * 0.5], [lerp(f, w, 0.5), h * 0.8], [f + 3, h * 0.97], [f, lerp(h, top, 0.35) + 1], [f * 0.8, top - 2.5], [f * 0.35, top]];
    return [...edge, ...edge.map(([z, y]) => [-z, y]).reverse()].map(([z, y]) => [x, foot(x) + y, z]);
  };
  roofTop.add('antenn', 'Takantenn', {
    paint: loft(FIN.map(hoodAt), { crease: 46 }),
    rubber: loft([[-3, 0], [2.6, 0.9], [2.6, -4]].map(([y, more]) => [...FIN, ...FIN.map(([x, w]) => [x, -w]).reverse()].map(([x, w]) => [x + (x > 2800 ? more : 0) - (x < 2660 ? more : 0), foot(x) + y, w + Math.sign(w) * more])), { crease: 30 }),
  }, { ex: [0, 620, 0], system: 'el', info: 'Haj-fena med antenner för bland annat GPS.' });

  // ================================================================ windscreen
  const screen = model.group('glas', apart.windscreen);
  const inFront = (x) => x - 1400;
  const roundHouse = (s, y, inset) => house.on(s, y, inset);
  const pane = (x, y, z, s) => Math.max(inFront(x), s - L.screenHalf(y) - 6);
  const clear = polygon([...CLEAR, ...CLEAR.slice(1, -1).reverse().map(([z, y]) => [-z, y])]);
  // The patch behind the mirror has openings for the camera and the rain sensor. It is not
  // the same on both sides of the car.
  const patch = kit.subtract(polygon(PATCH), polygon(rrect(71, 32, 6, -118, 1314)), polygon(rrect(45, 18, 5, -114, 1284)));
  const frit = (side) => house.cut((x, y, z, s) => Math.max(pane(x, y, z, s), Math.min(-clear(z, y), patch(z * side, y))), { inset: 6, edge: 0 });
  screen.add('vindruta', 'Vindruta', { glass: across(houseC, pane, { inset: 3.5, edge: 5 }), frit: [frit(1), mirror(frit(-1))] }, { ex: [-150, 500, 0], info: 'Laminerat glas som limmas mot karossen och bidrar till dess styvhet.' });
  screen.pair('vindruta_list_sida', 'List vid vindrutans sida', {
    trim: panelOn(roundHouse, L.moulding, [[-0.62, -6], [-0.5, -3.8], [-0.1, -0.4], [0, 0.5], [0.12, 0.9], [0.9, 0.9], [1, 0.4], [1, -12]], { step: 10 }),
    rubber: panelOn(roundHouse, L.moulding, [[0.6, -8], [1.5, -8], [1.5, -10], [0.6, -10]], { step: 20 }),
  }, { ex: [-90, 430, 60] });
  const topEdge = [];
  for (let i = 0; i <= house.nu; i += 3) {
    const p = house.point(i, house.nv);
    if (p[0] < 1180 && p[2] < 596) topEdge.push([p[0] + 3, p[1] - 3, p[2]]);
  }
  screen.add('vindruta_list', 'Gummilist ovanför vindrutan', { rubber: sweep([...topEdge.slice(1).reverse().map(([x, y, z]) => [x, y, -z]), ...topEdge], [[-9, -7], [9, -7], [9, 0], [-9, 0]], { up: [-0.34, 0.94, 0] }) }, { ex: [-60, 560, 0] });
}
