// Front end: bonnet, bumper, grille, emblem, intakes and the number plates.

/** A Swedish number plate in its holder, at a place { p, n } on the car. Used front and rear. */
export function plate({ merge, mv, rrect, extrude, lettering, stick }, text, at) {
  const put = (g, lift) => stick(g, at, [0, 1, 0], lift);
  const words = lettering(`${text.slice(0, 3)} ${text.slice(3)}`, 72, { stroke: 11.5, depth: 1.6 });
  return {
    white: put(extrude(rrect(520, 110, 9), 2.4, { bevel: 0.4 }), 9),
    blue: put(mv(extrude(rrect(38, 104, 5), 1, { bevel: 0.2 }), -237, 0, 0), 10.8),
    gloss: put(mv(words.scale(0.86, 1, 1), 18, 0, 0), 11),
    mark: put(mv(lettering('S', 20, { stroke: 3.6, depth: 1 }), -237, -28, 0), 11.6),
    plastic: put(merge(extrude(rrect(530, 120, 10), 9, { bevel: 1.5 })), 3),
  };
}

export function front(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { merge, mirror, polygon, mv, rot, box, cyl, ring, extrude, frameOn, rrect, roundRect, sweep, pipe, rod, stick, lettering, ball, lerp, smoothstep } = kit;
  const { lower, hood } = skins;
  const { G } = L;
  const lowerC = lower.coarse(2);
  const hoodC = hood.coarse(2);

  /** Cuts a panel that crosses the middle of the car. */
  const across = (skin, f, opts) => {
    const g = skin.cut(f, opts);
    return merge(g, mirror(g));
  };
  ctx.across = across;
  const EDGE = { edge: 14 };
  const inFront = (x) => x + 150;
  const onLower = (s, y, inset) => lower.on(s, y, inset);

  // ================================================================ bonnet
  const lid = model.group('kaross', apart.bonnet);
  const outline = skins.hoodSide.map(([x, , z]) => [x, z]);
  const half = [...outline, [350, outline.at(-1)[1], 10], [270, 600], [215, 400], [185, 200], [178, 0]];
  const hoodPlan = polygon([...half, ...half.slice(1, -1).reverse().map(([x, z]) => [x, -z])]);
  ctx.hoodPlan = hoodPlan;
  ctx.hoodRear = half.slice(-5);
  // The bonnet is wider than its top: it folds down over the wings to a gap above the lamps.
  const lidTop = (x, y, z) => hoodPlan(x, z) + G * (1 - smoothstep(-800, -740, x));
  const lidSide = (x, y, z, s) => Math.max(L.bonnetSide(s, y) + G, s - 2200);
  lid.add('motorhuv', 'Motorhuv', { paint: [hood.cut(lidTop, EDGE), across(lower, lidSide, EDGE)] }, {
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
    steel: [mv(box(52, 60, 70, 4), -836, 716, 0), rod([-836, 746, -18], [-836, 746, 18], 5)],
    black_steel: [mv(extrude([[0, 0], [60, 0], [74, 30], [60, 34], [48, 14], [0, 14]], 6, { r: 4 }), -870, 742, 46)],
  }, { ex: [-150, 150, 0], page: 355, info: 'Lås med säkerhetsspärr, som hindrar att huven flyger upp om låset skulle släppa.' });
  lid.pair('spolmunstycke', 'Spolarmunstycke, vindruta', { plastic: [mv(box(26, 10, 30, 3), 120, skins.hoodY(120, 262) + 1, 262), mv(cyl(5, 26, 'y'), 120, skins.hoodY(120, 262) - 14, 262)] }, { ex: [60, 800, 40], system: 'el', page: 95 });
  lid.add('huvtatning', 'Tätningslist mot torpedväggen', { rubber: pipe([[215, 978, -650], [168, 1002, -400], [140, 1012, 0], [168, 1002, 400], [215, 978, 650]], 9, { smooth: 40 }) }, { ex: [250, 0, 0] });

  // ================================================================ bumper
  const nose = model.group('kaross', apart.frontEnd);
  const lipTop = (s) => 222 + 14 * smoothstep(700, 1150, s);
  const sideHole = (s, y) => Math.min(L.sideIntake(s, y), L.drl(s, y));
  const cover = (x, y, z, s) => Math.max(L.bumper(s, y) + G, inFront(x), -(L.lamp(s, y) - G), -L.bonnetSide(s, y) + G, -L.grille(s, y), -L.intake(s, y), -sideHole(s, y), -L.arches(x, y));
  nose.add('stotfangare_fram', 'Stötfångare fram', { paint: across(lower, (x, y, z, s) => Math.max(cover(x, y, z, s), lipTop(s) - y), EDGE) }, { ex: [-650, 0, 0], info: 'Lackerat plasthölje. Bakom sitter skum och en krockbalk som tar upp energin.' });
  nose.add('frontlapp', 'Frontläpp', { plastic: across(lower, (x, y, z, s) => Math.max(L.bumper(s, y) + G, inFront(x), y - lipTop(s) + 2, -L.arches(x, y)), { edge: 34 }) }, { ex: [-650, -350, 0], info: 'Styr luften under bilen och skyddar bumperns underkant.' });

  // ================================================================ grille
  const slats = [];
  const fronts = [];
  for (const [y, w] of [[643, 500], [600, 481], [557, 448], [515, 352]]) {
    slats.push(sweep(lower.path(-w, w, y, { inset: 27, n: 30 }), [[-15, -2], [13, -3], [13, 3], [-15, 2]], { crease: 30 }));
    fronts.push(sweep(lower.path(-w, w, y, { inset: 12, n: 30 }), [[-3, -3.5], [2, -3.5], [3, 0], [2, 3.5], [-3, 3.5]], { crease: 30 }));
  }
  const ribs = [-278, -139, 0, 139, 278].map((s) => {
    const foot = Math.abs(s) > 200 ? s * 0.965 : s;
    return sweep([486, 540, 600, 660, 688].map((y) => lower.on(lerp(foot, s, (y - 486) / 202), y, 32).p), [[-2.5, -8], [2.5, -8], [2.5, 8], [-2.5, 8]], { up: [0, 0, 1] });
  });
  nose.add('grill', 'Grill', { gloss: [slats, ribs], chrome: fronts }, { ex: [-900, 0, 0], info: 'Släpper in luft till kylpaketet: laddluftkylare, kondensor och kylare.' });
  const guide = (x, y, z, s) => Math.max(L.grille(s, y) - 3, 332 - s, inFront(x));
  nose.pair('luftledare', 'Luftledare bakom grillen', { plastic: lower.cut(guide, { inset: 40, edge: 70 }) }, { ex: [-760, 30, 90], info: 'Ser till att luften går genom kylarna och inte förbi dem.' });
  nose.add('grillram', 'Grillram', { chrome: frameOn(onLower, L.grille.points, { width: 9, grow: 3, lift: 4, depth: 26 }) }, { ex: [-1050, 0, 0] });
  // The bar runs from the lower right-hand corner of the car to the upper left.
  const bar = [];
  for (let k = 0; k <= 16; k++) bar.push(lower.on(lerp(-262, 270, k / 16), lerp(508, 665, k / 16), 1).p);
  nose.add('grillbalk', 'Diagonalbalk i grillen', { chrome: sweep(bar, [[-8, -7], [2, -7], [5, -4], [5, 4], [2, 7], [-8, 7]], { up: [0, 0, 1] }) }, { ex: [-1160, 0, 0], info: 'Volvos klassiska diagonal, från början fästet för märket på 1927 års kylare.' });
  const badge = { p: [lower.on(0, 582).p[0] + 2, 582, 0], n: [-1, 0.03, 0] };
  const arrow = [mv(rot(box(12, 26, 5, 1.5), 0, 0, -45), 53, 53, 0), mv(rot(extrude([[-19, 0], [19, 0], [0, 27]], 5, { bevel: 1 }), 0, 0, -45), 61, 61, 0)];
  nose.add('marke_fram', 'Emblem fram', {
    satin: stick(merge(ring(68.5, 50, 10, 'z', { seg: 56 }), arrow), badge, [0, 1, 0], 14),
    blue: stick(box(148, 38, 6, 3), badge, [0, 1, 0], 17),
    mark: stick(lettering('VOLVO', 17, { stroke: 2.8, depth: 2 }).scale(1.5, 1, 1), badge, [0, 1, 0], 21),
    plastic: stick(cyl(50, 6, 'z', { seg: 40 }), badge, [0, 1, 0], 9),
  }, { ex: [-1320, 0, 0], info: 'Järnmärket: symbolen för järn, med namnet på ett blått band.' });

  // ================================================================ lower intakes
  const net = [];
  for (const [y, w] of [[340, 398], [312, 424], [284, 464], [256, 512]]) net.push(sweep(lower.path(-w, w, y, { inset: 36, n: 26 }), [[-10, 0], [10, -3], [10, 3], [-10, 4]]));
  for (let k = -5; k <= 5; k++) net.push(sweep([246, 300, 362].map((y) => lower.on(k * 72, y, 46).p), [[-2, -7], [2, -7], [2, 7], [-2, 7]], { up: [0, 0, 1] }));
  nose.add('luftintag', 'Nedre luftintag', { plastic: [net, frameOn(onLower, L.intake.points, { width: 4, depth: 44 })] }, { ex: [-880, -180, 0] });
  const inBack = lowerC.cut((x, y, z, s) => Math.max(sideHole(s, y) - 5, inFront(x)), { inset: 40, edge: 0 });
  const inFrame = frameOn(onLower, L.sideIntake.points, { width: 6, grow: 1, depth: 40 });
  const fins = [[318, 640], [297, 740]].map(([y, s]) => sweep(lower.path(s, 1092, y, { inset: 20, n: 12 }), [[-12, -1], [12, -4], [12, 4], [-12, 3]]));
  nose.pair('sidointag', 'Sidointag i stötfångaren', { plastic: [inBack, inFrame, fins] }, { ex: [-820, -60, 200] });

  // Number plate
  nose.add('skylt_fram', 'Registreringsskylt fram', plate(kit, ctx.plate, { p: [lower.on(0, 399).p[0] - 2, 399, 0], n: [-1, 0, 0] }), { ex: [-1050, -60, 0] });
  nose.add('bogserlock_fram', 'Täcklock, bogserögla fram', { paint: mirror(lower.cut((x, y, z, s) => roundRect(575, 430, 56, 56, 9)(s, y), { inset: -0.6, edge: 8 })), plastic: mirror(frameOn(onLower, rrect(56, 56, 9, 575, 430), { width: 2, grow: 1.4, lift: 0.8, depth: 6 })) }, { ex: [-1000, 160, -200], page: 316, info: 'Bogseröglan skruvas in bakom locket, på bilens högra sida.' });

  // Behind the bumper cover
  nose.add('stotabsorbent_fram', 'Stötabsorbent fram', { foam: sweep(lower.path(-640, 640, 462, { inset: 72, n: 30 }), [[-28, -56], [18, -56], [24, -20], [10, 0], [24, 20], [18, 56], [-28, 56]]) }, { ex: [-420, 0, 0], info: 'Skumblock som tar upp smällar i låg fart, till exempel vid parkering.' });
}
