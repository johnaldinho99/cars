// Wings, body sides, roof and the windscreen with its wipers.

/** Middle of the fuel lid, seen from the side. */
const FLAP = [2818, 943];

export function exterior(model, ctx) {
  const { apart, across } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { merge, mirror, both, polygon, mv, rot, box, cyl, lathe, frameOn, rrect, sweep, rod, loft, lerp, smoothstep } = kit;
  const { lower, house, roof } = skins;
  const { G } = L;
  const houseC = house.coarse(2);
  const roofC = roof.coarse(2);
  const EDGE = { edge: 14 };

  // ================================================================ wings
  const wingShape = (x, y, z, s) => Math.max(x - 560, -L.frontDoor(x, y) + G, -L.arches(x, y), -L.bumper(s, y) + G, -(L.lamp(s, y) - G), -L.bonnetSide(s, y) + G, x > 250 ? Math.max(-L.sill(x, y) + G, 210 - y) : -1e3, 780 - s);
  const wings = model.sides('kaross', apart.wings);
  wings.add('framskarm', 'Framskärm', { paint: lower.cut(wingShape, EDGE) }, { ex: [0, 0, 300], info: 'Skruvad mot karossen, så att den kan bytas utan svetsning.' });
  // Ribbed shell inside the wheel arch, from angle a0 to a1, that ends just inside the body.
  const liner = (cx, cy, r, a0, a1) => {
    const profile = [[r, 560], [r, 640], [r - 5, 650], [r - 5, 700], [r, 710], [r, 780], [r - 5, 790], [r - 5, 840], [r, 850], [r, 930]];
    const rows = Array.from({ length: 65 }, (_, k) => {
      const a = (lerp(a0, a1, k / 64) * Math.PI) / 180;
      const body = lower.at(cx + r * Math.cos(a), cy + r * Math.sin(a), (x, y, z) => z > 500).p[2] - 12;
      return profile.map(([q, z]) => [cx + q * Math.cos(a), cy + q * Math.sin(a), Math.min(z, body)]);
    });
    return loft(rows, { closed: false, crease: 24 });
  };
  // The inner walls leave an opening at the top for the strut.
  const innerWall = (a0, a1) => mv(lathe([[236, 556], [388, 561]], { axis: 'z', seg: 16, from: a0, to: a1 }), 30, 318, 0);
  wings.add('innerskarm_fram', 'Innerskärm fram', { plastic: [liner(30, 318, 388, -20, 196), innerWall(-20, 56), innerWall(120, 196)] }, { ex: [0, 0, -260], info: 'Skyddar hjulhus och motorrum mot vatten, sten och salt.' });

  // ================================================================ body sides
  const flap = kit.roundRect(FLAP[0], FLAP[1], 196, 146, 60);
  const rearWing = (x, y) => Math.max(2150 - x, -L.rearDoor(x, y) + G, -L.arches(x, y), L.tail(x, y) < 0 ? 5 : -L.tail(x, y) + G, -L.sill(x, y) + G);
  const pillars = (x, y, z) => Math.max(-L.windscreen(x, y) + G, -L.doors(x, y) + G, -L.sideWindow(x, y) + 1, -L.tail(x, y) + G, x > 3500 ? 100 : -100, z < 60 ? 100 : -100);
  const upper = house.cut(pillars, EDGE);
  const sides = model.sides('kaross', apart.bodySides);
  const sideInfo = { info: 'Ett stort pressat stycke: bakskärm, stolpar och takkant. Svetsas mot karosstommen.' };
  sides.L.add('sidostycke_v', 'Sidostycke med bakskärm, vänster', { paint: [lower.cut(rearWing, EDGE), upper] }, { ex: [0, 0, 240], ...sideInfo });
  sides.R.add('sidostycke_h', 'Sidostycke med bakskärm, höger', { paint: mirror(merge(lower.cut((x, y) => Math.max(rearWing(x, y), -flap(x, y)), EDGE), upper.clone())) }, { ex: [0, 0, -240], ...sideInfo });
  const quarter = (x, y, inset) => house.facing(x, y, inset);
  // One pane with a wide black border, clear in the middle.
  sides.add('sidoruta_bak', 'Bakre sidoruta', {
    glass: houseC.cut((x, y) => L.sideClear(x, y) - 8, { inset: 4, edge: 4 }),
    gloss: [house.cut((x, y) => Math.max(L.sideWindow(x, y) + 1, -L.sideClear(x, y)), { inset: 1, edge: 0 }), frameOn(quarter, L.sideWindow.points, { width: 5, grow: 0, lift: 0, depth: 9, step: 12 })],
  }, { ex: [0, 0, 820], system: 'glas', info: 'Fast ruta som är limmad mot karossen.' });
  const lidAt = lower.at(...FLAP);
  ctx.fuelLid = lidAt.p;
  sides.R.add('tanklucka', 'Tanklucka', { paint: mirror(lower.cut((x, y) => flap(x, y) + 2, { edge: 8 })), plastic: mirror(mv(box(40, 12, 22, 3), lidAt.p[0] - 84, FLAP[1], lidAt.p[2] - 28)) }, { ex: [0, 0, -950], page: 302, info: 'Öppnas med knappen på belysningspanelen. Det går också att öppna den för hand från lastutrymmet.' });
  sides.R.add('tankror_kapsling', 'Kapsling bakom tankluckan', { plastic: mirror(mv(lathe([[24, -46], [60, -46], [70, -8], [74, -6], [70, -4], [57, -40], [24, -40]], { axis: 'z', seg: 36 }), lidAt.p[0], FLAP[1], lidAt.p[2] - 14)) }, { ex: [0, 0, -720] });
  const sillLow = kit.monotone([[430, 215], [611, 217], [859, 221], [1167, 232], [1468, 236], [1765, 246], [2100, 264], [2400, 289]]);
  sides.add('troskel_plat', 'Tröskel, ytterplåt', { paint: lower.cut((x, y) => Math.max(L.sill(x, y), sillLow(x) - y, -L.arches(x, y)), EDGE) }, { ex: [0, -260, 420] });
  sides.add('troskel_kapa', 'Tröskelkåpa', { plastic: lower.cut((x, y) => Math.max(L.sill(x, y), y - sillLow(x) + 3, -L.arches(x, y)), { edge: 26, inset: -1 }) }, { ex: [0, -460, 420], info: 'Skyddar tröskeln mot stenskott. Domkraftsfästena sitter innanför.' });
  sides.add('innerskarm_bak', 'Innerskärm bak', { plastic: liner(2782, 317, 408, -12, 200) }, { ex: [0, 0, -300] });

  // ================================================================ roof
  const roofTop = model.group('kaross', apart.roof);
  const edgeLine = [];
  for (let i = 0; i <= house.nu; i += 4) {
    const p = house.point(i, house.nv);
    if (p[0] < 3190) edgeLine.push([p[0], p[2]]);
  }
  const roofPlan = polygon([...edgeLine, ...edgeLine.slice(1).reverse().map(([x, z]) => [x, -z])]);
  ctx.roofPlan = roofPlan;
  roofTop.add('tak', 'Takplåt', { paint: roofC.cut((x, y, z) => Math.max(roofPlan(x, z) + 9, x - L.spoilerSeam(z) + G), EDGE) }, { ex: [0, 380, 0], page: 404, info: 'Högsta taklast är 75 kg, inklusive lasthållare och eventuell takbox.' });
  // Rails without a gap under them, along the groove between the roof and the body side.
  const ditch = [];
  for (let i = 0; i <= house.nu; i += 4) {
    const p = house.point(i, house.nv);
    if (p[2] > 440 && p[0] > 1196 && p[0] < 3050) ditch.push(p);
  }
  const RAIL = [[-20, -10], [15, -14], [19, -7], [17, 5], [9, 19], [0, 26], [-8, 28], [-15, 24], [-24, 11], [-26, 2]];
  const railSize = (t) => lerp(0.82, 1.14, smoothstep(0, 0.65, t)) * (0.3 + 0.7 * smoothstep(0, 0.07, t)) * (1 - 0.72 * smoothstep(0.93, 1, t));
  /** The left rail at a distance x: its middle, its top, and how large it is there. */
  ctx.railAt = (x) => {
    const i = Math.max(1, ditch.findIndex((p) => p[0] >= x));
    const [a, b] = [ditch[i - 1], ditch[i]];
    const t = (x - a[0]) / (b[0] - a[0]);
    const size = railSize((i - 1 + t) / (ditch.length - 1));
    return { y: lerp(a[1], b[1], t), z: lerp(a[2], b[2], t), top: lerp(a[1], b[1], t) + 28 * size, size };
  };
  roofTop.pair('takreling', 'Takreling', { gloss: sweep(ditch, RAIL, { scale: railSize }) }, { ex: [0, 520, 60], page: 148, info: 'Sluter tätt mot taket. Takräckets fötter kläms fast runt den.' });
  const bows = [1330, 1700, 2060, 2440, 2800].map((x) => {
    const w = kit.lerp(545, 500, (x - 1300) / 1500);
    const path = [];
    for (let k = -10; k <= 10; k++) path.push([x, skins.roofY(x, (w * k) / 10) - 26, (w * k) / 10]);
    return sweep(path, [[-34, 6], [-20, 6], [-14, -8], [14, -8], [20, 6], [34, 6], [34, 8], [17, 8], [11, -5], [-11, -5], [-17, 8], [-34, 8]]);
  });
  bows.forEach((g, k) => roofTop.add(`takbage_${k + 1}`, `Takbåge ${k + 1}`, { shell: g }, { ex: [0, 150 - k * 10, 0], info: 'Tvärgående balk under takplåten. Styvar upp taket och hjälper till vid sidokrock.' }));
  const fin = loft([[0, 1], [6, 0.98], [14, 0.91], [23, 0.81], [32, 0.69], [41, 0.55], [49, 0.4], [55, 0.26], [58, 0.14]].map(([y, k]) => atY0(y, k)).map((s) => s.map(([x, y, z]) => [x + 2810, y + skins.roofC(2810) - 6 - (x > 0 ? x * 0.05 : 0), z])), { crease: 60 });
  function atY0(y, k) {
    return Array.from({ length: 20 }, (_, i) => {
      const a = (i / 20) * 2 * Math.PI;
      return [80 * k * Math.cos(a) + (1 - k) * 46, y, 26 * k * Math.sin(a)];
    });
  }
  roofTop.add('antenn', 'Takantenn', { gloss: fin }, { ex: [0, 620, 0], system: 'el', info: 'Haj-fena med antenner för bland annat GPS.' });

  // ================================================================ windscreen area
  const screen = model.group('glas', apart.windscreen);
  const screenShape = (x, y, z, s, i, j) => Math.max(L.windscreen(x, y) + G, j - skins.house.nv * 0.985);
  const hc = (f) => (x, y, z, s, i, j) => f(x, y, z, s, i, j * 2);
  const glassEdge = hc(screenShape);
  screen.add('vindruta', 'Vindruta', {
    glass: across(houseC, glassEdge, { edge: 5 }),
    frit: across(house, (x, y, z, s, i, j) => Math.max(screenShape(x, y, z, s, i, j), -Math.max(L.windscreen(x, y) + 34, 5.5 - j, j - 40)), { inset: 2.5, edge: 0 }),
  }, { ex: [-150, 500, 0], info: 'Laminerat glas som limmas mot karossen och bidrar till dess styvhet.' });
  const topEdge = [];
  for (let i = 0; i <= house.nu; i += 3) {
    const p = house.point(i, house.nv);
    if (p[0] < 1202) topEdge.push([p[0] + 9, p[1] - 1, p[2]]);
  }
  screen.add('vindruta_list', 'Gummilist ovanför vindrutan', { rubber: sweep([...topEdge.slice(1).reverse().map(([x, y, z]) => [x, y, -z]), ...topEdge], [[-12, -6], [12, -6], [12, 1], [-12, 1]], { up: [-0.34, 0.94, 0] }) }, { ex: [-60, 560, 0] });
  const cowlEdge = ctx.hoodRear.map(([x, z]) => [x, skins.hoodY(x, z) - 30, z]).reverse();
  const foot = [[262, 994, 0], [274, 991, 200], [298, 986, 400], [350, 974, 600], [420, 954, 735]];
  const mid = cowlEdge.map((p, k) => [lerp(p[0], foot[k][0], 0.5), Math.min(p[1], foot[k][1]) - 16, lerp(p[2], foot[k][2], 0.5)]);
  const cowlSkin = new kit.Skin(kit.surfaceGrid([cowlEdge, mid, foot], 40, 8), 40, 8, { half: true });
  const cowl = cowlSkin.cut(() => -1, { edge: 22 });
  const louvres = [];
  for (let k = 0; k < 22; k++) louvres.push(mv(rot(box(34, 3, 9, 1), 0, 0, -14), 236 + (k * k) * 0.13, 990 - (k * k) * 0.055, 34 + k * 24));
  screen.add('torpedkapa', 'Torpedkåpa', { plastic: [cowl, mirror(cowl), both(merge(louvres))] }, { ex: [0, 0, 0], info: 'Leder bort vatten från vindrutan och släpper in luft till kupéfläkten.' });

  // Wipers, parked along the lower edge of the glass. Points are [distance, height].
  const wiper = (id, name, pivot, tip, root, ex) => {
    const at = (t, d) => {
      const { p, n } = house.on(lerp(root[0], tip[0], t), lerp(root[1], tip[1], t));
      return p.map((v, c) => v + n[c] * d);
    };
    const line = (d) => Array.from({ length: 15 }, (_, k) => at(k / 14, d));
    const hub = house.on(pivot[0], pivot[1]).p.map((v, c) => v + [-34, -4, 0][c]);
    const centre = at(0.5, 24);
    const knee = [lerp(hub[0], centre[0], 0.42), lerp(hub[1], centre[1], 0.42) + 16, lerp(hub[2], centre[2], 0.42)];
    screen.add(id, name, {
      plastic: [sweep(line(15), [[-9, -2], [-5, 6], [5, 6], [9, -2], [0, -4]], { up: [-0.45, 0.89, 0] }), mv(cyl(14, 18, 'y'), hub[0], hub[1] + 12, hub[2]), mv(box(34, 14, 24, 4), ...at(0.5, 21))],
      black_steel: sweep([[hub[0], hub[1] + 16, hub[2]], knee, centre], [[-8, -4], [8, -4], [7, 4], [-7, 4]], { smooth: 14, up: [-0.3, 0.95, 0] }),
      rubber: sweep(line(5), [[-1.8, -4], [1.8, -4], [1.2, 9], [-1.2, 9]], { up: [-0.45, 0.89, 0] }),
    }, { ex, page: 371, info: 'Torkarbladen byts med torkararmen i serviceläge.' });
  };
  wiper('torkare_v', 'Torkararm och blad, förarsidan', [610, 990], [-30, 1032], [640, 1010], [-420, 240, 120]);
  wiper('torkare_h', 'Torkararm och blad, passagerarsidan', [-40, 1003], [-590, 1012], [-80, 1036], [-420, 240, -120]);
  screen.add('torkarmotor', 'Torkarmotor med länkage', {
    alu: [mv(cyl(30, 92, 'x'), 210, 900, 250), mv(box(72, 46, 80, 8), 262, 905, 250)],
    black_steel: [rod([262, 926, 250], [246, 944, 560], 8), rod([262, 926, 250], [214, 958, -60], 8), sweep([[230, 936, -80], [250, 922, 250], [262, 928, 580]], rrect(26, 18, 6), { smooth: 10 })],
    steel: [mv(cyl(8, 60, 'y'), 246, 956, 590), mv(cyl(8, 60, 'y'), 205, 976, -50)],
  }, { ex: [-420, -260, 0], system: 'el', page: 95 });
}
