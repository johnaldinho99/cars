// Doors: skin, frame, glass, winder, lock, handles, trim, speaker and mirrors.

export function doors(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { polygon, grow, rim, mv, rot, box, cyl, lathe, extrude, rrect, sweep, pipe, rod, loft, stick, merge, lerp, clamp, circle, roundRect, evenly, monotone } = kit;
  const { lower, house } = skins;
  const { G } = L;
  const lowerC = lower.coarse(2);
  const houseC = house.coarse(2);
  const EDGE = { edge: 14 };
  const skinAt = (x, y, inset = 0) => {
    const { p, n } = lower.at(x, y, (a, b, z) => z > 500);
    return p.map((v, c) => v - n[c] * inset);
  };

  const make = (id, title, shape, spec, group) => {
    const { handle, glasses, bar, holes, hinge, lockAt, speaker, winder, armrest, beam, ex } = spec;
    const bowl = circle(handle[0], handle[1], 50);
    const inGlass = (x, y) => Math.min(...glasses.map((f) => f(x, y)));
    const d = model.sides('kaross', ex, group);

    // Skin and frame
    d.add(`${id}_plat`, `${title}, ytterplåt`, { paint: lower.cut((x, y) => Math.max(shape(x, y) + G, -bowl(x, y)), EDGE) }, { ex: [0, 0, 520] });
    d.add(`${id}_stomme`, `${title}, stomme`, {
      paint: house.cut((x, y) => Math.max(shape(x, y) + G, -inGlass(x, y) + 9), { edge: 30 }),
      shell: lowerC.cut((x, y) => Math.max(shape(x, y) + 13, ...holes.map((h) => -h(x, y))), { inset: 62, edge: 40, edgeLean: -8 }),
    }, { info: 'Pressad innerplåt med fönsterram. Bär gångjärn, lås och fönsterhiss.' });
    d.add(`${id}_lister`, `${title}, glaslister`, {
      gloss: house.cut((x, y) => Math.max(shape(x, y) + G + 1, -inGlass(x, y) - 1, rim(grow(inGlass, 11), 13)(x, y)), { inset: -1.5, edge: 6 }),
      rubber: sweep(belt(shape), [[-3, -9], [5, -9], [5, 6], [-3, 8]]),
    }, { ex: [0, 0, 640] });
    function belt(f) {
      const out = [];
      for (let i = 0; i <= house.nu; i += 3) {
        const p = house.point(i, 0);
        if (p[2] > 700 && p[0] > 640 && f(p[0], p[1] - 4) < -14) out.push([p[0], p[1] + 2, p[2] + 2]);
      }
      return out;
    }
    if (bar) d.add(`${id}_stolpkapa`, `${title}, stolpklädsel`, { gloss: house.cut((x, y) => Math.max(shape(x, y) + G + 1, ...bar.map((f) => f(x, y)), -inGlass(x, y) + 2), { inset: -2.2, edge: 6 }) }, { ex: [0, 0, 760], info: 'Högblank svart klädsel på dörrstolpen.' });

    // Reinforcement
    const b0 = skinAt(...beam[0], 34);
    const b1 = skinAt(...beam[1], 34);
    d.add(`${id}_krockbalk`, `${title}, sidokrockskydd`, { steel: [rod(b0, b1, 17, { radial: 14 }), mv(box(70, 80, 5, 2), ...b0), mv(box(70, 80, 5, 2), ...b1)] }, { ex: [0, 0, 330], system: 'sakerhet', info: 'Balk av höghållfast stål. En del av SIPS, Volvos sidokrockskydd.', page: 34 });

    // Windows
    glasses.forEach((f, k) => {
      const fixed = k > 0;
      d.add(`${id}_ruta${fixed ? '_fast' : ''}`, `${title}, ${fixed ? 'fast ruta' : 'ruta'}`, { glass: houseC.cut((x, y) => f(x, y) - 8, { inset: 9, edge: 4 }) }, { ex: [0, 0, 210], system: 'glas', page: fixed ? null : 98, info: fixed ? '' : 'Elmanövrerad ruta med klämskydd.' });
    });
    const [wx, wy, ww] = winder;
    const railZ = skinAt(wx, wy, 88)[2];
    const rail = (x) => sweep([[x, wy - 190, railZ - 6], [x + 6, wy, railZ + 4], [x + 14, wy + 190, railZ - 22]], [[-14, -4], [14, -4], [14, 4], [9, 4], [9, 0], [-9, 0], [-9, 4], [-14, 4]], { up: [0, 0, 1], smooth: 10 });
    d.add(`${id}_hiss`, `${title}, fönsterhiss`, {
      zinc: [rail(wx - ww * 0.55), rail(wx + ww * 0.55)],
      black_steel: [pipe([[wx - ww * 0.55, wy - 176, railZ], [wx + ww * 0.55, wy + 176, railZ - 10]], 2.2, { smooth: 0 }), pipe([[wx - ww * 0.55, wy + 176, railZ - 10], [wx + ww * 0.55, wy - 176, railZ]], 2.2, { smooth: 0 })],
      plastic: [mv(box(44, 34, 16, 4), wx - ww * 0.55 + 6, wy + 30, railZ + 8), mv(box(44, 34, 16, 4), wx + ww * 0.55 + 6, wy + 30, railZ + 8), mv(cyl(34, 26, 'z'), wx, wy - 20, railZ - 6)],
      alu: [mv(cyl(21, 88, 'x'), wx + 62, wy - 20, railZ - 12), mv(box(40, 48, 34, 6), wx + 16, wy - 20, railZ - 12)],
    }, { ex: [0, 0, 110], system: 'el', info: 'Motor, vajrar och skenor som för rutan upp och ner.', page: 97 });

    // Lock and handles
    const lk = skinAt(...lockAt, 70);
    d.add(`${id}_las`, `${title}, lås`, {
      black_steel: [mv(box(58, 116, 34, 5), lk[0] - 32, lk[1], lk[2]), mv(box(22, 96, 60, 3), lk[0] - 8, lk[1], lk[2] - 12)],
      steel: [mv(extrude([[-16, -18], [16, -18], [16, 16], [6, 16], [6, -4], [-6, -4], [-6, 16], [-16, 16]], 9, { axis: 'x' }), lk[0] + 4, lk[1], lk[2] - 18), rod([lk[0] - 40, lk[1] + 50, lk[2]], [handle[0] + 90, handle[1] - 6, lk[2] + 10], 3)],
    }, { ex: [120, 0, 60], page: 170, info: 'Centrallås. Styrs med fjärrnyckeln eller knappen i förardörren.' });
    const at = lower.at(handle[0], handle[1], (a, b, z) => z > 500);
    const grip = sweep([[-126, 0, 2], [-112, 0, 15], [-70, 0, 27], [0, 0, 32], [70, 0, 29], [112, 0, 18], [126, 0, 2]], rrect(15, 33, 7), { smooth: 24, scale: (t) => 0.72 + 0.28 * Math.sin(Math.PI * clamp(t)) ** 0.5 });
    const cup = lathe([[0, -26], [22, -23], [40, -14], [52, -2], [60, 0]], { axis: 'z', seg: 40 });
    cup.scale(0.86, 0.86, 1);
    d.add(`${id}_handtag`, `${title}, ytterhandtag`, { paint: [stick(grip, at), stick(cup, at, [0, 1, 0], -1)] }, { ex: [0, 0, 700], info: 'Fjädrande handtag med lackerad kåpa.' });

    // Trim
    const inside = (x, y) => Math.max(shape(x, y) + 34, y - skins.waist(x) + 18);
    const speakerHole = circle(speaker[0], speaker[1], speaker[2]);
    const pad = roundRect(armrest[0], armrest[1] + 118, armrest[2] * 1.55, 150, 40);
    d.add(`${id}_kladsel`, `${title}, klädsel`, {
      trim: lowerC.cut((x, y) => Math.max(inside(x, y), -speakerHole(x, y), pad(x, y) < 0 ? 2 : -2), { inset: 112, edge: 26, edgeLean: 0 }),
      seat: lowerC.cut((x, y) => Math.max(inside(x, y) + 2, pad(x, y)), { inset: 122, edge: 10 }),
      plastic: [
        sweep([[-1, 0], [-0.55, 6], [0.1, 12], [0.7, 22], [1, 30]].map(([u, h]) => [armrest[0] + u * armrest[2], armrest[1] + h, skinAt(armrest[0] + u * armrest[2], armrest[1], 140)[2] - 6]), rrect(64, 40, 12), { smooth: 16, up: [0, 1, 0] }),
        sweep([[speaker[0] + speaker[2] + 40, 330], [lerp(speaker[0], lockAt[0], 0.6), 318], [lockAt[0] - 150, 330]].map(([x, y]) => [x, y, skinAt(x, y, 150)[2]]), rrect(56, 118, 12), { smooth: 12 }),
      ],
      satin: sweep([[0.9, 118], [0.3, 122], [-0.5, 116]].map(([u, h]) => [armrest[0] + u * armrest[2], armrest[1] + h + 96, skinAt(armrest[0] + u * armrest[2], armrest[1] + h, 128)[2]]), rrect(6, 18, 3), { smooth: 14 }),
    }, { ex: [0, 0, -420], system: 'interior', info: 'Klädsel med armstöd, förvaringsfack och högtalargaller.' });
    const sp = skinAt(speaker[0], speaker[1], 116);
    d.add(`${id}_hogtalare`, `${title}, högtalare`, {
      black_steel: mv(lathe([[30, -46], [46, -46], [52, -22], [speaker[2] - 12, -6], [speaker[2], -4], [speaker[2], 0], [speaker[2] - 8, 0], [30, -30], [30, -46]], { axis: 'z', seg: 36 }), ...sp),
      foam: mv(rot(lathe([[0, 14], [26, 14], [speaker[2] - 14, 0], [speaker[2] - 5, 4], [speaker[2] - 3, 0]], { axis: 'z', seg: 36 }), 0, 0, 0), sp[0], sp[1], sp[2] - 18),
    }, { ex: [0, 0, -210], system: 'el' });
    const ih = skinAt(armrest[0] - armrest[2] * 0.62, armrest[1] + 160, 128);
    d.add(`${id}_innerhandtag`, `${title}, innerhandtag`, { satin: mv(sweep([[-52, 0, 0], [0, 6, -14], [52, 0, -4]], rrect(9, 24, 4), { smooth: 10 }), ...ih), plastic: mv(box(130, 46, 10, 5), ih[0], ih[1], ih[2] + 6) }, { ex: [0, 0, -560], system: 'interior' });
    d.add(`${id}_fuktskydd`, `${title}, fuktskydd`, { tank: lowerC.cut((x, y) => Math.max(shape(x, y) + 46, y - skins.waist(x) + 45, -circle(speaker[0], speaker[1], speaker[2] - 6)(x, y)), { inset: 100, edge: 0 }) }, { ex: [0, 0, -110], info: 'Tät folie som håller vatten borta från klädsel och elektronik.' });

    // Hinges, stay, seal
    const hg = hinge.map(([x, y]) => skinAt(x, y, 66));
    d.add(`${id}_gangjarn`, `${title}, gångjärn`, { steel: hg.map(([x, y, z]) => merge(mv(box(62, 46, 9, 2), x + 26, y, z), mv(box(9, 46, 46, 2), x - 8, y, z - 22), mv(cyl(9, 62, 'y'), x - 8, y, z))) }, { ex: [-170, 0, 40] });
    const st = skinAt(hinge[0][0], (hinge[0][1] + hinge[1][1]) / 2, 74);
    d.add(`${id}_dorrstopp`, `${title}, dörrstopp`, { black_steel: [mv(extrude([[0, -9], [150, -13], [156, 13], [0, 9]], 7, { r: 5, axis: 'z' }), st[0] - 20, st[1], st[2]), mv(box(36, 46, 38, 4), st[0] + 32, st[1], st[2])] }, { ex: [-120, -20, 60] });
    const onBody = ([x, y], inset) => {
      const g = y > skins.waist(x) - 4 ? house.at(x, y, (u, v, z) => z > 400) : lower.at(x, y, (u, v, z) => z > 500);
      return g.p.map((v, c) => v - g.n[c] * inset);
    };
    const cx = shape.points.reduce((sum, p) => sum + p[0], 0) / shape.points.length;
    const sealLine = evenly(shape.points, 34, true).map((p) => onBody(p, 64)).map(([x, y, z]) => [cx + (x - cx) * 0.975, y > 600 ? y - 12 : y + 14, z]);
    d.add(`${id}_tatning`, `${title}, tätningslist`, { rubber: pipe(sealLine, 8, { closed: true, smooth: 0, radial: 7 }) }, { ex: [0, 0, -300], info: 'Håller vatten, damm och vindbrus ute.' });
    return d;
  };

  const front = make('framdorr', 'Framdörr', L.frontDoor, {
    ex: apart.frontDoors,
    handle: [1372, 808],
    glasses: [L.frontGlass],
    bar: [(x, y) => 1585 + (y - 1100) * 0.228 - x],
    holes: [polygon([[640, 400], [1010, 340], [1040, 880], [640, 860]], 60), polygon([[1100, 340], [1430, 340], [1420, 640], [1110, 640]], 60), polygon([[1110, 700], [1440, 700], [1450, 880], [1110, 880]], 40)],
    hinge: [[560, 760], [560, 440]],
    lockAt: [1545, 770],
    speaker: [700, 470, 84],
    winder: [1090, 690, 190],
    armrest: [1120, 640, 230],
    beam: [[600, 690], [1500, 430]],
  });
  make('bakdorr', 'Bakdörr', L.rearDoor, {
    ex: apart.rearDoors,
    handle: [2349, 883],
    glasses: [L.rearGlass, L.fixedGlass],
    bar: [(x, y) => x - 1752 - (y - 1300) * 0.2545],
    holes: [polygon([[1690, 340], [2020, 340], [2030, 880], [1720, 880]], 60), polygon([[2090, 420], [2230, 440], [2330, 620], [2090, 640]], 50), polygon([[2090, 700], [2400, 700], [2470, 860], [2100, 880]], 40)],
    hinge: [[1612, 760], [1598, 440]],
    lockAt: [2516, 866],
    speaker: [1780, 470, 72],
    winder: [2010, 730, 170],
    armrest: [2110, 680, 200],
    beam: [[1650, 690], [2232, 480]],
  });

  // Fixed divider between the two rear panes, switches, mirrors.
  const barShape = polygon([[2334, 1308], [2384, 1307], [2326, 1000], [2278, 1000]]);
  const rd = model.sides('kaross', apart.rearDoors);
  rd.add('bakdorr_delare', 'Bakdörr, glasdelare', { gloss: house.cut((x, y) => Math.max(barShape(x, y), L.rearDoor(x, y) + 26), { inset: -1, edge: 18 }) }, { ex: [0, 0, 700] });

  const sw = skinAt(980, 760, 142);
  front.L.add('fonsterknappar_v', 'Knappar för fönster och speglar, förardörren', {
    plastic: mv(box(170, 12, 62, 5), sw[0], sw[1] - 72, sw[2] - 18),
    gloss: [0, 1].flatMap((a) => [0, 1].map((b) => mv(rot(box(34, 8, 20, 3), 0, 0, 7), sw[0] - 20 + a * 44, sw[1] - 64, sw[2] - 32 + b * 28))).concat(mv(cyl(11, 9, 'y'), sw[0] - 62, sw[1] - 63, sw[2] - 18)),
  }, { ex: [0, 90, -640], system: 'el', info: 'Fyra knappar för fönsterhissarna och en för sidospeglarna.', page: 97 });
  front.R.add('fonsterknappar_h', 'Knapp för fönster, passagerardörren', { plastic: mv(box(90, 12, 50, 5), sw[0], sw[1] - 72, -(sw[2] - 18)), gloss: mv(rot(box(34, 8, 20, 3), 0, 0, 7), sw[0], sw[1] - 64, -(sw[2] - 18)) }, { ex: [0, 90, 640], system: 'el', page: 97 });

  // Door mirrors
  const m = front.sides([-60, 120, 420]);
  const POINTS = 44;
  const section = (z, xc, yc, a1, a2, h, grow = 0) =>
    Array.from({ length: POINTS }, (_, i) => {
      const t = (i / POINTS) * 2 * Math.PI;
      const c = Math.cos(t);
      const e = 0.78;
      const s = Math.sin(t);
      return [xc + ((c < 0 ? a1 : a2) + grow) * Math.sign(c) * Math.abs(c) ** e, yc + (h + grow) * Math.sign(s) * Math.abs(s) ** e, z];
    });
  // [z, x, y, forward, back, half height]
  const shell = [
    [846, 718, 1034, 40, 30, 33], [858, 718, 1036, 66, 40, 50], [884, 718, 1042, 88, 46, 65], [930, 720, 1045, 98, 46, 73], [980, 726, 1044, 94, 42, 71], [1016, 734, 1040, 78, 36, 61], [1038, 744, 1036, 52, 28, 43], [1048, 752, 1034, 24, 16, 22],
  ];
  const along = shell[0].slice(1).map((_, c) => monotone(shell.map((r) => [r[0], r[c + 1]])));
  const stations = [846, 850, 854, 860, 868, 878, 892, 910, 930, 952, 974, 994, 1010, 1022, 1032, 1040, 1045, 1048];
  const wrap = (from, to, grow) => stations.slice(from, to).map((z) => section(z, ...along.map((f) => f(z)), grow));
  const full = wrap(0, stations.length, 0);
  m.add('spegel_hus', 'Sidospegel, hus', {
    plastic: [
      loft(full.map((s) => s.map(([x, y, z]) => [x > 720 ? x : lerp(720, x, 0.93), lerp(1041, y, 0.955), z]))),
      loft([[792, 660, 970, 46, 60, 15], [816, 684, 976, 46, 50, 16], [846, 712, 990, 44, 40, 19], [874, 722, 1004, 40, 34, 22]].map((s) => section(...s))),
      house.cut((x, y) => Math.max(polygon([[548, 930], [640, 930], [640, 960], [670, 1012], [652, 1030], [600, 1000]], 6)(x, y), L.frontDoor(x, y) + 12), { inset: -2, edge: 12 }),
    ],
  }, { ex: [0, 0, 0], page: 99 });
  m.add('spegel_kapa', 'Sidospegel, kåpa', { paint: loft(wrap(0, stations.length, 2.5).map((s) => s.slice(9, 27)), { closed: false, crease: 60 }) }, { ex: [-150, 60, 60], info: 'Lackerad kåpa som kan bytas separat.' });
  const pane = (k) => {
    const list = [[862, 42], [884, 55], [930, 63], [980, 61], [1012, 51], [1030, 36]];
    return [...list.map(([z, h]) => [z, 1044 + h * k]), ...list.map(([z, h]) => [z, 1042 - h * k]).reverse()];
  };
  m.add('spegel_glas', 'Sidospegel, spegelglas', { mirror: mv(rot(extrude(pane(0.98), 3, { axis: 'x', r: 10, bevel: 0.6 }), 0, 0, 0), 766, 0, 0), plastic: mv(extrude(pane(0.9), 6, { axis: 'x', r: 10 }), 761, 0, 0) }, { ex: [240, 0, 0], page: 99, info: 'Eluppvärmt glas som ställs in från förardörren.' });
  m.add('spegel_motor', 'Sidospegel, motor', { grey: [mv(cyl(36, 30, 'x'), 732, 1042, 944), mv(box(34, 56, 74, 6), 714, 1042, 944)] }, { ex: [130, -10, 0], system: 'el', page: 99 });
  m.add('spegel_blinkers', 'Sidospegel, blinkers', { amber: loft(wrap(7, 16, 3).map((s) => s.slice(26, 29)), { closed: false, crease: 60 }) }, { ex: [-190, -110, 80], system: 'belysning', page: 368 });

}
