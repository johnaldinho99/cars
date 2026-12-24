// Outside of the body: panels, trims, grille, wipers, tailgate and bumpers.

export function exterior(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { merge, mirror, both, polygon, rim, grow, mv, rot, box, cyl, ring, lathe, extrude, frameOn, rrect, sweep, pipe, rod, loft, stick, lettering, ball, bolts, lerp } = kit;
  const { lower, house, roof, hood } = skins;
  const { G, end } = L;
  const lowerC = lower.coarse(2);
  const houseC = house.coarse(2);
  const roofC = roof.coarse(2);
  const hoodC = hood.coarse(2);

  /** Cuts a panel that crosses the middle of the car. */
  const across = (skin, f, opts) => {
    const g = skin.cut(f, opts);
    return merge(g, mirror(g));
  };
  ctx.across = across;
  const EDGE = { edge: 14 };
  const inFront = (x) => x + 150;

  // ================================================================ bonnet
  const lid = model.group('kaross', apart.bonnet);
  const outline = skins.hoodSide.map(([x, , z]) => [x, z]);
  const half = [...outline, [343, 772, 10], [270, 600], [215, 400], [185, 200], [178, 0]];
  const hoodPlan = polygon([...half, ...half.slice(1, -1).reverse().map(([x, z]) => [x, -z])]);
  ctx.hoodPlan = hoodPlan;
  lid.add('motorhuv', 'Motorhuv', { paint: hood.cut((x, y, z) => hoodPlan(x, z) + G, EDGE) }, {
    ex: [0, 620, 0], page: 355, info: 'Öppnas med handtaget vid pedalerna och en spärr under huvens framkant.',
  });
  // Inner frame: a rim and ribs around deep pockets.
  const pockets = [];
  for (const z of [-1, 1]) {
    pockets.push(polygon([[-560, z * 60], [-120, z * 60], [-120, z * 330], [-500, z * 300]], 50));
    pockets.push(polygon([[-60, z * 60], [120, z * 60], [150, z * 300], [-60, z * 340]], 40));
    pockets.push(polygon([[-480, z * 380], [-150, z * 420], [-150, z * 640], [-360, z * 620]], 45));
    pockets.push(polygon([[-90, z * 420], [170, z * 400], [220, z * 640], [-90, z * 660]], 45));
  }
  pockets.push(polygon([[-760, -300], [-620, -330], [-620, 330], [-760, 300]], 40));
  const holes = (x, z) => Math.max(...pockets.map((p) => -p(x, z)));
  lid.add('motorhuv_ram', 'Motorhuv, innerram', { shell: hoodC.cut((x, y, z) => Math.max(hoodPlan(x, z) + 16, holes(x, z)), { inset: 22, edge: 14, edgeLean: -6 }) }, {
    ex: [0, 500, 0], info: 'Pressad ram som styvar upp huven och är formad för att ge efter vid en krock med en fotgängare.',
  });
  lid.add('motorhuv_matta', 'Ljudisolering under huven', { foam: hoodC.cut((x, y, z) => Math.max(hoodPlan(x, z) + 70, -540 - x, polygonRib(x, z)), { inset: 34, edge: 8 }) }, {
    ex: [0, 200, 0], info: 'Dämpar motorljud och värme mot huven.',
  });
  function polygonRib(x, z) {
    return 9 - Math.min(Math.abs(((x + 1000) % 190) - 95), Math.abs(((Math.abs(z) + 40) % 210) - 105)) > 0 ? 0.5 : -0.5;
  }
  lid.pair('motorhuv_gangjarn', 'Gångjärn, motorhuv', {
    steel: [mv(extrude([[0, 0], [120, 18], [170, 60], [150, 74], [100, 44], [0, 24]], 5, { r: 6 }), 176, 866, 690), mv(cyl(7, 26, 'z'), 320, 926, 690), mv(box(80, 5, 34, 1), 221, 874, 700)],
  }, { ex: [0, 0, 150] });
  lid.pair('motorhuv_gasfjader', 'Gasfjäder, motorhuv', { black_steel: rod([120, 780, 706], [-150, 838, 680], 9), steel: [rod([-150, 838, 680], [-300, 862, 662], 4), mv(ball(8), -300, 862, 662), mv(ball(8), 120, 780, 706)] }, { ex: [0, 0, 320] });
  lid.add('motorhuv_las', 'Huvlås', {
    steel: [mv(box(52, 60, 70, 4), -846, 716, 0), mv(rod([-846, 746, -18], [-846, 746, 18], 5), 0, 0, 0)],
    black_steel: [mv(extrude([[0, 0], [60, 0], [74, 30], [60, 34], [48, 14], [0, 14]], 6, { r: 4 }), -880, 742, 46)],
  }, { ex: [-150, 150, 0], page: 355, info: 'Lås med säkerhetsspärr, som hindrar att huven flyger upp om låset skulle släppa.' });
  lid.pair('spolmunstycke', 'Spolarmunstycke, vindruta', { plastic: [mv(box(26, 10, 30, 3), 120, skins.hoodY(120, 262) + 1, 262), mv(cyl(5, 26, 'y'), 120, skins.hoodY(120, 262) - 14, 262)] }, { ex: [60, 800, 40], system: 'el', page: 95 });
  lid.add('huvtatning', 'Tätningslist mot torpedväggen', { rubber: pipe([[215, 978, -650], [168, 1002, -400], [140, 1012, 0], [168, 1002, 400], [215, 978, 650]], 9, { smooth: 40 }) }, { ex: [250, 0, 0] });

  // ================================================================ front end
  const front = model.group('kaross', apart.frontEnd);
  const lipTop = (s) => 284 - 30 * kit.smoothstep(700, 1200, s);
  const bumperShape = (x, y, z, s) => Math.max(L.bumper(s, y) + G, inFront(x), -(L.lamp(s, y) - G), -L.grille(s, y), -L.intake(s, y), -L.sideIntake(s, y), -L.arches(x, y));
  const bumperFront = across(lower, (x, y, z, s) => Math.max(bumperShape(x, y, z, s), lipTop(s) - y), EDGE);
  front.add('stotfangare_fram', 'Stötfångare fram', { paint: bumperFront }, { ex: [-650, 0, 0], info: 'Lackerat plasthölje. Bakom sitter skum och en krockbalk som tar upp energin.' });
  front.add('frontlapp', 'Frontläpp', { plastic: across(lower, (x, y, z, s) => Math.max(L.bumper(s, y) + G, inFront(x), y - lipTop(s) + 3, -L.arches(x, y)), { edge: 34 }) }, { ex: [-650, -350, 0], info: 'Styr luften under bilen och skyddar bumperns underkant.' });

  const onLower = (s, y, inset) => lower.on(s, y, inset);
  // Grille
  const halfWidth = (y) => lerp(326, 396, kit.clamp((y - 572) / 130));
  const slats = [];
  for (let k = 0; k < 6; k++) {
    const y = 594 + k * 28;
    const w = halfWidth(y) - (k === 0 ? 26 : 4);
    slats.push(sweep(lower.path(-w, w, y, { inset: 26, n: 26 }), [[-9, -4], [9, 1], [9, 5], [-9, 1]], { crease: 30 }));
  }
  const ribs = [];
  for (const s of [-300, -200, -100, 0, 100, 200, 300]) ribs.push(sweep([590, 640, 700, 750].map((y) => lower.on(s, y, 34).p), [[-2, -9], [2, -9], [2, 9], [-2, 9]], { up: [0, 0, 1] }));
  front.add('grill', 'Grill', { gloss: [slats, ribs] }, { ex: [-900, 0, 0], info: 'Släpper in luft till kylpaketet: laddluftkylare, kondensor och kylare.' });
  front.add('grillram', 'Grillram', { chrome: frameOn(onLower, L.grille.points, { width: 14, grow: 3, lift: 4, depth: 26 }) }, { ex: [-1050, 0, 0] });
  // The bar runs from the lower right-hand corner of the car to the upper left.
  const bar = [];
  for (let k = 0; k <= 16; k++) {
    const t = k / 16;
    bar.push(lower.on(lerp(-322, 390, t), lerp(584, 752, t), 8).p);
  }
  front.add('grillbalk', 'Diagonalbalk i grillen', { chrome: sweep(bar, [[-9, -13], [3, -13], [6, -9], [6, 9], [3, 13], [-9, 13]], { up: [0, 0, 1] }) }, { ex: [-1160, 0, 0], info: 'Volvos klassiska diagonal, från början fästet för märket på 1927 års kylare.' });
  const badge = { p: [-946, 668, 0], n: [-1, 0.03, 0] };
  const arrow = [mv(rot(box(11, 34, 5, 1.5), 0, 0, -45), 44, 44, 0), mv(rot(extrude([[-17, 0], [17, 0], [0, 26]], 5, { bevel: 1 }), 0, 0, -45), 54, 54, 0)];
  front.add('marke_fram', 'Emblem fram', {
    satin: stick(merge(ring(54, 40, 10, 'z', { seg: 48 }), arrow), badge, [0, 1, 0], 14),
    blue: stick(box(104, 24, 6, 2), badge, [0, 1, 0], 15),
    mark: stick(lettering('VOLVO', 14, { depth: 2 }), badge, [0, 1, 0], 19),
    plastic: stick(cyl(40, 6, 'z', { seg: 40 }), badge, [0, 1, 0], 9),
  }, { ex: [-1320, 0, 0] });

  // Lower intakes
  const net = [];
  for (let k = 0; k < 4; k++) {
    const y = 312 + k * 28;
    const w = lerp(440, 380, (y - 292) / 128) - 4;
    net.push(sweep(lower.path(-w, w, y, { inset: 34, n: 26 }), [[-8, -3], [8, 0], [8, 4], [-8, 1]]));
  }
  for (let k = -8; k <= 8; k++) net.push(sweep([300, 350, 412].map((y) => lower.on(k * 46, y, 40).p), [[-2, -7], [2, -7], [2, 7], [-2, 7]], { up: [0, 0, 1] }));
  front.add('luftintag', 'Nedre luftintag', { plastic: net }, { ex: [-880, -180, 0] });
  const inBack = lowerC.cut((x, y, z, s) => Math.max(L.sideIntake(s, y) - 5, inFront(x)), { inset: 40, edge: 0 });
  const inFrame = frameOn(onLower, L.sideIntake.points, { width: 13, grow: 1, depth: 40 });
  const fins = [330, 362, 394].map((y, k) => sweep(lower.path(590 - k * 10, 850, y + 4, { inset: 24, n: 10 }), [[-9, -3], [9, -1], [9, 3], [-9, 1]]));
  front.pair('sidointag', 'Sidointag i stötfångaren', { plastic: [inBack, fins], gloss: inFrame }, { ex: [-820, -60, 200] });

  // Number plate
  const plateAt = { p: [-951, 486, 0], n: [-1, 0, 0] };
  const plate = (at) => ({
    white: stick(extrude(rrect(520, 110, 9), 2.4, { bevel: 0.4 }), at, [0, 1, 0], 9),
    blue: stick(mv(extrude(rrect(38, 104, 5), 1, { bevel: 0.2 }), -237, 0, 0), at, [0, 1, 0], 10.8),
    gloss: stick(mv(lettering(`${ctx.plate.slice(0, 3)} ${ctx.plate.slice(3)}`, 72, { stroke: 11.5, depth: 1.6 }), 18, 0, 0), at, [0, 1, 0], 11),
    mark: stick(mv(lettering('S', 20, { stroke: 3.6, depth: 1 }), -237, -28, 0), at, [0, 1, 0], 11.6),
    plastic: stick(extrude(rrect(530, 120, 10), 9, { bevel: 1.5 }), at, [0, 1, 0], 3),
  });
  front.add('skylt_fram', 'Registreringsskylt fram', plate(plateAt), { ex: [-1050, -60, 0] });
  front.add('bogserlock_fram', 'Täcklock, bogserögla fram', { paint: mirror(lower.cut((x, y, z, s) => kit.roundRect(580, 520, 62, 62, 10)(s, y), { inset: -0.6, edge: 8 })), plastic: mirror(frameOn(onLower, kit.rrect(62, 62, 10, 580, 520), { width: 2, grow: 1.4, lift: 0.8, depth: 6 })) }, { ex: [-1000, 160, -200], page: 316, info: 'Bogseröglan skruvas in bakom locket, på bilens högra sida.' });

  // Behind the bumper cover
  const foamPath = lower.path(-640, 640, 520, { inset: 66, n: 30 });
  front.add('stotabsorbent_fram', 'Stötabsorbent fram', { foam: sweep(foamPath, [[-28, -52], [22, -52], [28, -20], [12, 0], [28, 20], [22, 52], [-28, 52]]) }, { ex: [-420, 0, 0], info: 'Skumblock som tar upp smällar i låg fart, till exempel vid parkering.' });

  // ================================================================ wings
  const wingShape = (x, y, z, s) => Math.max(x - 560, -L.frontDoor(x, y) + G, -L.arches(x, y), s < 1500 ? -L.bumper(s, y) + G : -1e3, s < 1500 ? -(L.lamp(s, y) - G) : -1e3, x > 250 ? 257 + G - y : -1e3, 780 - s);
  const wings = model.sides('kaross', apart.wings);
  wings.add('framskarm', 'Framskärm', { paint: lower.cut(wingShape, EDGE) }, { ex: [0, 0, 300], info: 'Skruvad mot karossen, så att den kan bytas utan svetsning.' });
  const liner = (cx, cy, r, a0, a1) => {
    const p = [[r, 560], [r, 640], [r - 5, 650], [r - 5, 700], [r, 710], [r, 780], [r - 5, 790], [r - 5, 840], [r, 850], [r, 900], [r - 18, 906]];
    return mv(lathe(p, { axis: 'z', seg: 44, from: a0, to: a1, crease: 20 }), cx, cy, 0);
  };
  wings.add('innerskarm_fram', 'Innerskärm fram', { plastic: liner(15, 318, 372, 2, 178) }, { ex: [0, 0, -260], info: 'Skyddar hjulhus och motorrum mot vatten, sten och salt.' });

  // ================================================================ body sides
  const flap = kit.roundRect(2905, 846, 172, 156, 34);
  const rearWing = (x, y) => Math.max(2150 - x, -L.rearDoor(x, y) + G, -L.arches(x, y), L.tail(x, y) < 0 ? 5 : -L.tail(x, y) + G, x < 2420 ? 257 + G - y : -1e3);
  const pillars = (x, y, z) => Math.max(-L.windscreen(x, y) + G, -L.doors(x, y) + G, -L.sideWindow(x, y) + 1, -L.tail(x, y) + G, x > 3500 ? 100 : -100, z < 60 ? 100 : -100);
  const upper = house.cut(pillars, EDGE);
  const sides = model.sides('kaross', apart.bodySides);
  const sideInfo = { info: 'Ett stort pressat stycke: bakskärm, stolpar och takkant. Svetsas mot karosstommen.' };
  sides.L.add('sidostycke_v', 'Sidostycke med bakskärm, vänster', { paint: [lower.cut(rearWing, EDGE), upper] }, { ex: [0, 0, 240], ...sideInfo });
  sides.R.add('sidostycke_h', 'Sidostycke med bakskärm, höger', { paint: mirror(merge(lower.cut((x, y) => Math.max(rearWing(x, y), -flap(x, y)), EDGE), upper.clone())) }, { ex: [0, 0, -240], ...sideInfo });
  const quarter = (x, y, inset) => house.facing(x, y, inset);
  sides.add('sidoruta_bak', 'Bakre sidoruta', { glass: houseC.cut((x, y) => L.sideWindow(x, y) - 7, { inset: 5, edge: 4 }), gloss: frameOn(quarter, L.sideWindow.points, { width: 12, grow: 0, lift: -1, depth: 9, step: 12 }) }, { ex: [0, 0, 820], system: 'glas', info: 'Fast ruta som är limmad mot karossen.' });
  const lidAt = lower.at(2905, 846);
  sides.R.add('tanklucka', 'Tanklucka', { paint: mirror(lower.cut((x, y) => flap(x, y) + 2, { edge: 8 })), plastic: mirror(mv(box(40, 12, 22, 3), lidAt.p[0] - 74, 846, lidAt.p[2] - 24)) }, { ex: [0, 0, -950], page: 302, info: 'Öppnas med knappen på belysningspanelen. Det går också att öppna den för hand från lastutrymmet.' });
  sides.R.add('tankror_kapsling', 'Kapsling bakom tankluckan', { plastic: mirror(mv(lathe([[24, -46], [66, -46], [78, 0], [84, 2], [80, 4], [62, -40], [24, -40]], { axis: 'z', seg: 36 }), lidAt.p[0], 846, lidAt.p[2] - 10)) }, { ex: [0, 0, -720] });
  sides.add('troskel_plat', 'Tröskel, ytterplåt', { paint: lower.cut((x, y) => Math.max(L.sill(x, y), y - 257 + G, 205 - y, -L.arches(x, y)), EDGE) }, { ex: [0, -260, 420] });
  sides.add('troskel_kapa', 'Tröskelkåpa', { plastic: lower.cut((x, y) => Math.max(L.sill(x, y), y - 205 + 3, -L.arches(x, y)), { edge: 26, inset: -1 }) }, { ex: [0, -460, 420], info: 'Skyddar tröskeln mot stenskott. Domkraftsfästena sitter innanför.' });
  sides.add('innerskarm_bak', 'Innerskärm bak', { plastic: liner(2780, 275, 375, 4, 178) }, { ex: [0, 0, -300] });

  // ================================================================ roof
  const roofTop = model.group('kaross', apart.roof);
  const edgeLine = [];
  for (let i = 0; i <= house.nu; i += 4) {
    const p = house.point(i, house.nv);
    if (p[0] < 3140) edgeLine.push([p[0], p[2]]);
  }
  const roofPlan = polygon([...edgeLine, ...edgeLine.slice(1).reverse().map(([x, z]) => [x, -z])]);
  ctx.roofPlan = roofPlan;
  roofTop.add('tak', 'Takplåt', { paint: roofC.cut((x, y, z) => Math.max(roofPlan(x, z) + 9, x - 3082 + G), EDGE) }, { ex: [0, 380, 0], page: 404, info: 'Högsta taklast är 75 kg, inklusive lasthållare och eventuell takbox.' });
  const ditch = [];
  for (let i = 0; i <= house.nu; i += 6) {
    const p = house.point(i, house.nv);
    if (p[2] > 440 && p[0] > 1196 && p[0] < 3078) ditch.push([p[0], p[1] - 3, p[2] - 5]);
  }
  roofTop.pair('taklist', 'Taklist', { rubber: sweep(ditch, [[-6, -8], [6, -8], [6, 2], [0, 4], [-6, 2]]) }, { ex: [0, 520, 60] });
  const bows = [1330, 1700, 2060, 2440, 2800].map((x) => {
    const w = kit.lerp(545, 500, (x - 1300) / 1500);
    const path = [];
    for (let k = -10; k <= 10; k++) path.push([x, skins.roofY(x, (w * k) / 10) - 26, (w * k) / 10]);
    return sweep(path, [[-34, 6], [-20, 6], [-14, -8], [14, -8], [20, 6], [34, 6], [34, 8], [17, 8], [11, -5], [-11, -5], [-17, 8], [-34, 8]]);
  });
  bows.forEach((g, k) => roofTop.add(`takbage_${k + 1}`, `Takbåge ${k + 1}`, { shell: g }, { ex: [0, 150 - k * 10, 0], info: 'Tvärgående balk under takplåten. Styvar upp taket och hjälper till vid sidokrock.' }));
  const fin = loft([atY0(0, 1), atY0(18, 0.86), atY0(40, 0.6), atY0(56, 0.3)].map((s) => s.map(([x, y, z]) => [x + 2810, y + skins.roofC(2810) - 6 - (x > 0 ? x * 0.05 : 0), z])), { crease: 60 });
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
    gloss: across(house, (x, y, z, s, i, j) => Math.max(screenShape(x, y, z, s, i, j), -Math.max(L.windscreen(x, y) + 34, 5.5 - j, j - 40)), { inset: 2.5, edge: 0 }),
  }, { ex: [-150, 500, 0], info: 'Laminerat glas som limmas mot karossen och bidrar till dess styvhet.' });
  const topEdge = [];
  for (let i = 0; i <= house.nu; i += 3) {
    const p = house.point(i, house.nv);
    if (p[0] < 1202) topEdge.push([p[0] + 9, p[1] - 1, p[2]]);
  }
  screen.add('vindruta_list', 'Gummilist ovanför vindrutan', { rubber: sweep([...topEdge.slice(1).reverse().map(([x, y, z]) => [x, y, -z]), ...topEdge], [[-12, -6], [12, -6], [12, 1], [-12, 1]], { up: [-0.34, 0.94, 0] }) }, { ex: [-60, 560, 0] });
  const cowlEdge = half.slice(-5).map(([x, z]) => [x, skins.hoodY(x, z) - 30, z]).reverse();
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

  // ================================================================ tailgate
  const back = model.group('kaross', apart.tailgate);
  const gate = (x, y, z, s) => Math.max(L.tailgate(s, y) + G, 3200 - x);
  const zin = (y) => 585 - ((y - 1006) / 290) * 42;
  ctx.zin = zin;
  const gateGlass = (x, y, z) => Math.max(3140 - x, z - zin(y) + G);
  back.add('baklucka', 'Baklucka, ytterplåt', { paint: across(lower, (x, y, z, s) => Math.max(gate(x, y, z, s), y - 1000), EDGE) }, { ex: [350, 0, 0], page: 172, info: 'Öppnas med handtaget ovanför skylten, med fjärrnyckeln eller med knappen på belysningspanelen.' });
  const frameGlass = across(house, (x, y, z, s, i, j) => Math.max(gateGlass(x, y, z), j - 43, -Math.max(gateGlass(x, y, z) + 62, j - 36, 3 - j)), { inset: 26, edge: 16 });
  const inner = [polygon([[5290, 905], [end + 80, 905], [end + 80, 700], [5290, 700]], 40), polygon([[5180, 900], [5250, 900], [5250, 740], [5200, 780]], 20)];
  const frameLow = across(lowerC, (x, y, z, s) => Math.max(gate(x, y, z, s) + 14, ...inner.map((p) => -p(s, y)), y - 1000), { inset: 34, edge: 14, edgeLean: -6 });
  back.add('baklucka_ram', 'Baklucka, innerram', { shell: [frameGlass, frameLow] }, { ex: [0, 0, 0] });
  back.add('baklucka_kladsel', 'Baklucka, klädsel', { trim: across(lowerC, (x, y, z, s) => Math.max(gate(x, y, z, s) + 34, y - 978, 676 - y), { inset: 62, edge: 14 }) }, { ex: [-260, 0, 0], system: 'interior' });
  back.add('bakruta', 'Bakruta', {
    glass: across(houseC, hc((x, y, z, s, i, j) => Math.max(gateGlass(x, y, z), j - 42.5)), { edge: 5 }),
    gloss: across(house, (x, y, z, s, i, j) => Math.max(gateGlass(x, y, z), j - 42.5, -Math.max(gateGlass(x, y, z) + 44, j - 38, 4 - j)), { inset: 2.5, edge: 0 }),
  }, { ex: [520, 260, 0], system: 'glas', page: 100, info: 'Eluppvärmd mot imma och is.' });
  const wires = [];
  for (let j = 7; j <= 35; j += 2) {
    const line = [];
    for (let i = house.nu; i >= 0; i -= 6) {
      const p = house.point(i, j);
      if (p[2] > zin(p[1]) - 58 || p[0] < 3140) break;
      line.push([p[0] - 5, p[1] - 3, p[2]]);
    }
    if (line.length > 2) wires.push(both(pipe(line, 1, { smooth: 0, radial: 4, caps: false })));
  }
  back.add('bakruta_varme', 'Eluppvärmning, bakruta', { copper: wires }, { ex: [400, 220, 0], system: 'el', page: 100, info: 'Värmetrådar i bakrutan. Värms samtidigt som sidospeglarna.' });
  const spoilerEdge = (z) => 3341 - (Math.abs(z) / 500) ** 3 * 74;
  const spoiler = (x, y, z) => Math.max(3084 + G - x, x - spoilerEdge(z), Math.abs(z) - lerp(543, 492, (x - 3084) / 240));
  back.add('takspoiler', 'Takspoiler', { paint: roof.cut(spoiler, { edge: 22 }), plastic: roofC.cut((x, y, z) => spoiler(x, y, z) + 10, { inset: 22, edge: 0 }) }, { ex: [120, 700, 0] });
  back.add('hogt_bromsljus', 'Högt bromsljus', { red_lens: mv(sweep(spoilerLine(230), [[-7, -7], [5, -7], [5, 7], [-7, 7]]), 0, 0, 0), plastic: sweep(spoilerLine(236).map(([x, y, z]) => [x - 14, y, z]), [[-9, -10], [7, -10], [7, 10], [-9, 10]]) }, { ex: [420, 700, 0], system: 'belysning', page: 369, info: 'LED-lampa. Byts av verkstad.' });
  function spoilerLine(w) {
    return Array.from({ length: 17 }, (_, k) => {
      const z = lerp(-w, w, k / 16);
      return [spoilerEdge(z) + 2, skins.roofY(spoilerEdge(z), z) - 12, z];
    });
  }
  // Panel between glass and plate, with handle and plate lamps.
  const trim = (x, y, z, s) => Math.max(gate(x, y, z, s) + 6, y - 906, 862 - y, 5270 - s);
  back.add('bakluckelist', 'List med handtag och skyltbelysning', {
    paint: across(lower, trim, { inset: -9, edge: 16 }),
    plastic: across(lower, (x, y, z, s) => Math.max(kit.roundRect(end, 868, 420, 26, 8)(s, y)), { inset: -7, edge: 14 }),
    led: both(mv(box(10, 5, 34, 1), lower.on(end - 150, 862).p[0] + 9, 858, 150)),
  }, { ex: [620, -40, 0], page: 370 });
  const plateRear = { p: [lower.on(end, 790).p[0] + 2, 792, 0], n: [1, 0.02, 0] };
  back.add('skylt_bak', 'Registreringsskylt bak', plate(plateRear), { ex: [820, -120, 0] });
  const letters = [];
  'VOLVO'.split('').forEach((ch, k) => letters.push(stick(lettering(ch, 34, { stroke: 7, depth: 4 }), lower.on((k < 2 ? 1 : k > 2 ? -1 : 1) * (end - [260, 130, 0, 130, 260][k]), 950), [0, 1, 0], 3)));
  back.add('emblem_volvo', 'Bokstäverna VOLVO', { chrome: letters }, { ex: [760, 160, 0] });
  back.add('emblem_modell', 'Modellbeteckning V60 och D2', { chrome: [stick(lettering('V60', 26, { stroke: 5, depth: 3 }), lower.on(end - 470, 700), [0, 1, 0], 2), stick(lettering('D2', 26, { stroke: 5, depth: 3 }), lower.on(-(end - 470), 700), [0, 1, 0], 2)] }, { ex: [760, -200, 0], info: 'D2 är den mindre dieselmotorn: 1,6 liter och 115 hk.', page: 407 });
  // Mechanics of the tailgate
  back.add('bakluckelas', 'Baklucklås', {
    plastic: [mv(box(26, 50, 92, 6), 3566, 676, 0), mv(cyl(14, 48, 'z'), 3562, 700, -10), mv(box(18, 16, 24, 3), 3566, 690, 54)],
    steel: [
      // A plate with a slot for the loop in the body, and the claw that grips it.
      mv(extrude([[-46, 30], [46, 30], [46, -34], [9, -34], [9, -4], [-9, -4], [-9, -34], [-46, -34]], 4, { axis: 'x', r: 4 }), 3550, 668, 0),
      bolts([[3548, 690, -36], [3548, 690, 36], [3548, 644, -32], [3548, 644, 32]], 7, 12, '-x'),
    ],
    black_steel: mv(extrude([[-20, 2], [-12, 16], [6, 18], [18, 8], [20, -16], [12, -18], [10, -2], [2, 5], [-6, 1], [-8, -14], [-17, -12]], 6, { axis: 'x', r: 2 }), 3544, 660, 0),
  }, { ex: [-60, -260, 0], info: 'Klon griper om en bygel i karossen när luckan stängs.' });
  const strut = [[3090, 1240, 516], [3330, 1010, 560], [3410, 936, 566]];
  back.pair('baklucka_gasfjader', 'Gasfjäder, baklucka', { black_steel: rod(strut[0], strut[1], 11), steel: [rod(strut[1], strut[2], 5), mv(ball(9), ...strut[0]), mv(ball(9), ...strut[2])] }, { ex: [-100, 0, 260] });
  back.pair('baklucka_gangjarn', 'Gångjärn, baklucka', { steel: [mv(extrude([[0, 0], [70, -6], [128, -34], [132, -22], [76, 8], [0, 14]], 34, { r: 5 }), 3036, 1326, 360), mv(cyl(8, 46, 'z'), 3048, 1326, 360)] }, { ex: [-150, 420, 60] });
  const rearPivot = [3585, 1010, 0];
  const rearBlade = [];
  for (let k = 0; k <= 10; k++) {
    const p = onRear(lerp(20, 400, k / 10), 4 + k * 0.4);
    rearBlade.push([p[0] + 10, p[1] + 4, -p[2]]);
  }
  function onRear(z, j) {
    for (let i = house.nu; i > 0; i--) {
      const p = house.point(i, Math.round(j));
      if (p[2] >= z) return p;
    }
    return house.point(house.nu, 0);
  }
  back.add('torkare_bak', 'Bakrutetorkare', {
    plastic: [mv(cyl(20, 34, 'x'), rearPivot[0] + 22, rearPivot[1], 0), sweep(rearBlade, [[-5, -6], [5, -6], [4, 6], [-4, 6]], { up: [0, 1, 0] }), sweep([[rearPivot[0] + 30, rearPivot[1], 0], [rearPivot[0] + 24, 1024, -120], [rearBlade[5][0] + 8, rearBlade[5][1] + 2, rearBlade[5][2]]], [[-5, -8], [5, -8], [4, 8], [-4, 8]], { smooth: 10 })],
  }, { ex: [900, 330, 0], page: 373 });
  back.add('torkarmotor_bak', 'Torkarmotor bak', { alu: [mv(cyl(27, 110, 'z'), 3520, 962, 70), mv(box(54, 64, 70, 8), 3522, 968, 0)], steel: mv(cyl(7, 70, 'x'), 3560, 1000, 0) }, { ex: [-240, 60, 0], system: 'el' });
  const seal = [];
  for (let k = 0; k <= 10; k++) seal.push([lerp(3080, 3476, k / 10), lerp(1292, 990, k / 10), lerp(476, 548, k / 10)]);
  const sealHalf = [[3082, 1348, 0], [3078, 1334, 300], ...seal.filter((_, k) => k % 2 === 0), [3482, 820, 578], [3486, 700, 546], [3498, 644, 420], [3504, 634, 0]];
  back.add('baklucka_tatning', 'Tätningslist, baklucka', { rubber: both(pipe(sealHalf, 8, { smooth: 70, radial: 7, caps: false })) }, { ex: [-420, 0, 0] });

  // ================================================================ rear bumper
  const rear = model.group('kaross', apart.rearBumper);
  const tailBumper = (x, y, z, s) => Math.max(L.tail(x, y) + G, -L.tailgate(s, y) + G, -L.lampBlock(s, y) + G, -L.arches(x, y), 3000 - x, s > 5190 ? y - 660 : -1e3);
  const skirt = (s) => 372 - 60 * (1 - kit.smoothstep(4900, 5250, s)) - 90 * (1 - kit.smoothstep(4700, 4950, s));
  rear.add('stotfangare_bak', 'Stötfångare bak', { paint: across(lower, (x, y, z, s) => Math.max(tailBumper(x, y, z, s), skirt(s) + G - y), EDGE) }, { ex: [650, 0, 0], info: 'Lackerat plasthölje med plats för reflexer och bogserögla.' });
  rear.add('diffusor', 'Nedre bakspoiler', { plastic: across(lower, (x, y, z, s) => Math.max(tailBumper(x, y, z, s), y - skirt(s) + 1), { edge: 30 }) }, { ex: [650, -350, 0] });
  rear.pair('reflex_bak', 'Reflex i stötfångaren', { red_lens: lower.cut((x, y, z, s) => kit.roundRect(5080, 418, 170, 26, 9)(s, y), { inset: -2, edge: 8 }) }, { ex: [900, -120, 60], system: 'belysning' });
  rear.add('bogserlock_bak', 'Täcklock, bogserögla bak', { paint: mirror(lower.cut((x, y, z, s) => kit.roundRect(5260, 470, 66, 66, 10)(s, y), { inset: -0.6, edge: 8 })), plastic: mirror(frameOn(onLower, kit.rrect(66, 66, 10, 5260, 470), { width: 2, grow: 1.4, lift: 0.8, depth: 6 })) }, { ex: [950, 40, -80], page: 316, info: 'Bogseröglan skruvas in bakom locket, på bilens högra sida.' });
  rear.add('stotabsorbent_bak', 'Stötabsorbent bak', { foam: sweep([...lower.path(5130, end, 520, { inset: 60, n: 14 }), ...lower.path(-end, -5130, 520, { inset: 60, n: 14 }).slice(1)], [[-24, -46], [20, -46], [26, -16], [10, 0], [26, 16], [20, 46], [-24, 46]]) }, { ex: [300, 0, 0] });
  rear.pair('bakstankskydd', 'Skydd bakom bakhjulet', { plastic: mv(extrude([[0, 0], [150, -14], [170, 130], [130, 270], [60, 190], [20, 90]], 4, { r: 12 }), 3165, 262, 720) }, { ex: [200, -100, 120] });

}
