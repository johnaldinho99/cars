// Cabin: seats, dashboard, controls, trim, carpets and the cargo area.

export function interior(model, ctx) {
  seats(model, ctx);
  dashboard(model, ctx);
  controls(model, ctx);
  trim(model, ctx);
  cargo(model, ctx);
}

const DRIVER = 368; // middle of the driver's seat and the steering wheel

// ================================================================ seats
function seats(model, ctx) {
  const { apart } = ctx;
  const { mv, rot, box, cyl, extrude, loft, pipe, rod, merge, atX, coil, cushion, bolts, torus } = ctx.kit;
  const C = DRIVER;

  // Modelled lying down: x along the cushion or up the backrest, y out towards the person.
  const LEAN = 22;
  const onCushion = (...g) => mv(rot(merge(g), 0, 0, -8), 1290, 462, C);
  const onBack = (...g) => mv(rot(merge(g), 0, 0, 90 - LEAN), 1540, 452, C);
  const s = model.sides('interior', apart.frontSeats);

  const rail = (z) => loft([[1000, 1], [1500, 1]].map(([x]) => atX(x, [[z - 20, 268], [z + 20, 268], [z + 20, 296], [z + 8, 296], [z + 8, 288], [z - 8, 288], [z - 8, 296], [z - 20, 296]])));
  s.add('stolsskenor', 'Stolsskenor', { steel: [rail(C - 200), rail(C + 200)], zinc: [-200, 200].map((d) => mv(box(420, 16, 14, 3), 1260, 300, C + d)), black_steel: [bolts([[1012, 292, C - 200], [1486, 292, C - 200], [1012, 292, C + 200], [1486, 292, C + 200]], 10, 24), pipe([[1200, 312, C - 196], [1030, 322, C - 190], [1006, 330, C - 120], [1006, 330, C + 120], [1030, 322, C + 190], [1200, 312, C + 196]], 8, { smooth: 26 })] }, { ex: [0, -330, 0], page: 78, info: 'Stolen låses i skenorna. Lyft bygeln i framkanten för att flytta den framåt eller bakåt.' });
  const member = (z) => extrude([[1060, 346], [1140, 330], [1480, 340], [1580, 420], [1570, 480], [1500, 470], [1440, 400], [1160, 396], [1070, 410]], 5, { r: 16 }).translate(0, 0, z);
  s.add('stolsram', 'Stolsram med höjdjustering', {
    black_steel: [member(C - 214), member(C + 214), rod([1090, 380, C - 214], [1090, 380, C + 214], 11), rod([1500, 410, C - 214], [1500, 410, C + 214], 13), ...[-1, 1].flatMap((k) => [rod([1120, 302, C + k * 196], [1190, 366, C + k * 206], 9), rod([1400, 302, C + k * 196], [1480, 372, C + k * 206], 9)])],
    zinc: Array.from({ length: 6 }, (_, i) => pipe(Array.from({ length: 13 }, (_, k) => [1150 + i * 62, 398 + 4 * Math.sin(k * 1.6), C - 206 + k * 34.3]), 2.4, { smooth: 40, radial: 5 })),
  }, { ex: [0, -150, 0], info: 'Fjädrarna bär upp sittdynan. Länkarna lyfter hela stolen när du pumpar med spaken.' });
  s.add('sittdyna', 'Sittdyna', { seat: [onCushion(mv(cushion(500, 118, 300, { r: 42, bulge: 0.08 }), 0, 6, 0)), onCushion(mv(cushion(130, 104, 470, { r: 46 }), -210, 2, 0))], seat_side: [-1, 1].map((k) => onCushion(mv(rot(cushion(460, 128, 104, { r: 44, bulge: 0.14 }), k * -10, 0, 0), 24, 22, k * 200))) }, { ex: [0, 120, 0], page: 78 });
  const zig = Array.from({ length: 15 }, (_, i) => [-190 + i * 27, 0, i % 2 ? 118 : -118]);
  s.add('sittvarme', 'Värmeslinga i sitsen', { copper: onCushion(mv(pipe(zig, 2.2, { smooth: 90, radial: 5 }), 0, 50, 0)), foam: onCushion(mv(box(440, 4, 270, 1), 0, 46, 0)) }, { ex: [0, 0, 0], page: 126, system: 'el', info: 'Tillval. Ligger mellan skumdynan och klädseln.' });

  // Backrest
  const frame = [[20, -196], [330, -204], [560, -188], [636, -130], [646, 0], [636, 130], [560, 188], [330, 204], [20, 196]].map(([a, z]) => [a, -34, z]);
  s.add('ryggram', 'Ryggstödsram med WHIPS', {
    black_steel: [onBack(pipe(frame, 13, { smooth: 60 })), onBack(rod([40, -34, -196], [40, -34, 196], 11)), onBack(mv(cyl(46, 16, 'z', { seg: 32 }), 0, -12, -222), mv(cyl(46, 16, 'z', { seg: 32 }), 0, -12, 222))],
    steel: [onBack(rod([0, -12, -222], [0, -12, 222], 9)), onBack(mv(box(120, 8, 30, 3), 60, -24, -214), mv(box(120, 8, 30, 3), 60, -24, 214))],
    zinc: [...[210, 300, 390, 480].map((a) => onBack(pipe(Array.from({ length: 11 }, (_, k) => [a + (k % 2 ? 9 : -9), -30, -190 + k * 38]), 2.4, { smooth: 40, radial: 5 }))), ...[-226, 226].map((z) => onBack(mv(rot(coil(12, 3, 52, 5, { perTurn: 14 }), 0, 0, -90), 40, -44, z)))],
  }, { ex: [130, -60, 0], page: 36, system: 'sakerhet', info: 'WHIPS (Whiplash Protection System). Vid en påkörning bakifrån fälls ryggstödet bakåt och tar upp energi, vilket minskar risken för pisksnärtsskador.' });
  s.add('ryggdyna', 'Ryggdyna', { seat: [onBack(mv(cushion(500, 96, 290, { r: 40, bulge: 0.1 }), 300, 26, 0)), onBack(mv(cushion(150, 92, 440, { r: 42, bulge: 0.06 }), 592, 22, 0))], seat_side: [-1, 1].map((k) => onBack(mv(rot(cushion(490, 124, 104, { r: 44, bulge: 0.12 }), k * -14, 0, 0), 290, 40, k * 194))) }, { ex: [60, 150, 0] });
  s.add('nackskydd_fram', 'Nackskydd fram', { seat: onBack(mv(cushion(176, 92, 268, { r: 44, bulge: 0.08 }), 770, 40, 0)), satin: [-62, 62].map((z) => onBack(rod([610, -22, z], [720, 24, z], 7))) }, { ex: [150, 420, 0], page: 36, info: 'Ingår i WHIPS och är fast. Sitt så nära nackskyddet som möjligt.' });
  s.add('ryggpanel', 'Ryggpanel med ficka', { trim: [onBack(mv(cushion(560, 26, 430, { r: 12, bulge: 0.3 }), 330, -72, 0)), onBack(mv(cushion(250, 22, 350, { r: 9, bulge: 0.4 }), 170, -90, 0))] }, { ex: [430, -40, 0] });
  const cover = extrude([[1040, 356], [1130, 330], [1500, 340], [1606, 430], [1600, 500], [1540, 508], [1470, 440], [1200, 432], [1060, 440]], 16, { r: 30 });
  s.add('stolssida', 'Sidokåpor med reglage', {
    plastic: [mv(cover.clone(), 0, 0, C + 250), mv(cover, 0, 0, C - 246), mv(rot(box(190, 24, 14, 6), 0, 0, 4), 1290, 396, C + 264)],
    grey: [mv(cyl(38, 22, 'z', { seg: 28 }), 1545, 455, C + 268), mv(rot(box(90, 18, 12, 5), 0, 0, 4), 1150, 390, C + 264)],
  }, { ex: [0, 0, 330], page: 78, info: 'Spaken höjer och sänker sitsen, ratten ändrar ryggstödets lutning.' });
  s.add('sidokrockkudde', 'Sidokrockkudde (SIPS)', { airbag: onBack(mv(cushion(290, 42, 58, { r: 16 }), 330, -6, 238)), steel: onBack(mv(cyl(13, 190, 'x', { seg: 18 }), 330, -30, 226)) }, { ex: [130, 60, 300], page: 34, system: 'sakerhet', info: 'Sitter i stolens ryggram och blåses upp mellan dig och dörren. Använd inte överdrag som Volvo inte har godkänt.' });
  s.add('balteslas_fram', 'Bälteslås fram', { black_steel: rod([1500, 350, C - 232], [1486, 470, C - 246], 6), plastic: mv(rot(box(48, 78, 26, 6), 0, 0, 8), 1482, 506, C - 248), red: mv(rot(box(30, 8, 18, 2), 0, 0, 8), 1477, 546, C - 248) }, { ex: [-60, 160, -300], page: 26, system: 'sakerhet' });

  // Rear bench, 40/20/40
  const r = model.group('interior', apart.rearSeat);
  const flat = (...g) => mv(rot(merge(g), 0, 0, -6), 2215, 452, 0);
  const up = (...g) => mv(rot(merge(g), 0, 0, 65), 2446, 440, 0);
  r.add('baksate_dyna', 'Baksäte, sittdyna', { seat: [-345, 345].map((z) => flat(mv(cushion(480, 124, 440, { r: 48, bulge: 0.1 }), 0, 0, z))), seat_side: [flat(mv(cushion(470, 116, 250, { r: 42, bulge: 0.06 }), 4, 4, 0)), ...[-590, 590].map((z) => flat(mv(cushion(372, 120, 84, { r: 38 }), -26, 8, z)))] }, { ex: [-120, 0, 0], page: 80 });
  r.add('baksate_ram', 'Baksäte, sittram', { black_steel: [pipe([[2010, 396, -540], [2010, 396, 540], [2410, 372, 540], [2410, 372, -540]], 8, { smooth: 0, closed: true }), ...[-300, 0, 300].map((z) => rod([2010, 396, z], [2410, 372, z], 5))], foam: mv(box(360, 26, 1076, 6), 2210, 398, 0) }, { ex: [-120, -200, 0] });
  const section = (id, name, z, w, ex, info) => {
    // The outer sections make room for the wheel houses at the bottom.
    const out = Math.sign(z);
    const narrow = Math.max(0, Math.abs(z) + w / 2 - 548);
    const seams = w > 300 ? [-1, 1].map((k) => (k === out ? [340, 380] : [500, 300]).map((v) => [v, k])).map(([[l, k], [at]]) => up(mv(rot(cushion(l, 112, 84, { r: 38, bulge: 0.1 }), k * -8, 0, 0), at, 24, z + k * (w / 2 - 44)))) : [];
    /** Outline of the back, [along it, z], a distance inside its edge. */
    const back = (inset, a, b) => [[a, z - (out || 1) * (w / 2 - inset)], [b, z - (out || 1) * (w / 2 - inset)], [b, z + (out || 1) * (w / 2 - inset)], ...(narrow ? [[230, z + out * (w / 2 - inset)], [200, z + out * (w / 2 - inset - narrow)]] : []), [a, z + (out || 1) * (w / 2 - inset - narrow)]];
    r.add(`${id}_dyna`, `${name}, dyna`, { seat: up(mv(cushion(590, 104, w > 300 ? w - 160 : w - 8, { r: 42, bulge: 0.08 }), 310, 14, z)), ...(seams.length ? { seat_side: seams } : {}) }, { ex, page: 80, info });
    r.add(`${id}_ram`, `${name}, stomme`, { black_steel: [up(mv(extrude(back(6, 10, 590), 5, { axis: 'y' }), 0, -44, 0)), up(pipe(back(16, 20, 580).map(([a, c]) => [a, -38, c]), 10, { smooth: 0, closed: true }))], carpet: up(mv(extrude(back(3, 9, 595), 7, { axis: 'y' }), 0, -51, 0)), red: up(mv(box(20, 12, 34, 3), 596, -30, z + w * 0.3)) }, { ex: [ex[0] + 260, ex[1] - 40, ex[2]] });
  };
  section('baksate_v', 'Baksäte, ryggstöd vänster', 376, 456, [60, 120, 160], 'Kan fällas separat.');
  section('baksate_m', 'Baksäte, ryggstöd mitten', 0, 272, [60, 120, 0], 'Kan fällas separat, till exempel för skidor.');
  section('baksate_h', 'Baksäte, ryggstöd höger', -376, 456, [60, 120, -160], 'Den högra delen kan bara fällas tillsammans med den mittre.');
  const rest = (z, w) => ({ seat: up(mv(cushion(150, 84, w, { r: 38, bulge: 0.08 }), 700, 10, z)), satin: [-46, 46].map((d) => up(rod([590, -20, z + d], [660, 2, z + d], 6))) });
  r.add('nackskydd_bak_v', 'Nackskydd bak, vänster', rest(376, 250), { ex: [130, 330, 160], page: 80, info: 'Kan fällas framåt för bättre sikt bakåt.' });
  r.add('nackskydd_bak_m', 'Nackskydd bak, mitten', rest(0, 220), { ex: [130, 330, 0], page: 80, info: 'Kan justeras i höjdled.' });
  r.add('nackskydd_bak_h', 'Nackskydd bak, höger', rest(-376, 250), { ex: [130, 330, -160], page: 80 });
  r.add('isofix', 'ISOFIX-fästen', { steel: [-516, -236, 236, 516].map((z) => mv(torus(17, 4, 'y', { seg: 16, radial: 6, arc: 360 }), 2442, 470, z)), white: [-516, -236, 236, 516].map((z) => up(mv(box(26, 3, 34, 1), 90, 70, z))) }, { ex: [-60, 60, 0], page: 50, system: 'sakerhet', info: 'Dolda bakom ryggstödets nederkant på de yttre platserna.' });
}

// ================================================================ dashboard
function dashboard(model, ctx) {
  const { apart } = ctx;
  const { mv, rot, box, cyl, ring, lathe, extrude, disc, rrect, sweep, loft, pipe, rod, atX, atZ, both, bolts, fillet, stick, lettering, smoothstep } = ctx.kit;
  const d = model.group('interior', apart.dashboard);
  const hump = (z) => 1 - smoothstep(150, 250, Math.abs(z - DRIVER));
  const steps = Array.from({ length: 41 }, (_, i) => -728 + i * 36.4);
  const shape = (z, grow = 0) => {
    const k = (Math.abs(z) / 728) ** 2;
    const h = hump(z);
    const low = 1 - h; // the driver's side is open below the wheel
    return atZ(z, fillet([
      [424 + 96 * k, 946 - 22 * k, 6], [500 + 60 * k, 968 - 20 * k, 40], [700, 972 - 18 * k + 26 * h, 30], [800 + grow, 962 - 22 * k + 34 * h, 26],
      [806 + grow, 920 + 14 * h, 14], [780, 908, 20], [774, 806, 24], [806 + grow, 784, 30], [798, 700 + 40 * h, 60], [740, 664 + 60 * h, 40], [600, 660 + 40 * h, 40], [470 + 60 * k, 720, 30],
    ], 0, 3)).map((p, i, all) => (void low, void all, p));
  };
  d.add('instrumentpanel', 'Instrumentpanel', { trim: loft(steps.map((z) => shape(z))) }, { ex: [0, 0, 0], page: 56 });
  d.add('tvarror', 'Tvärrör bakom instrumentpanelen', {
    steel: [pipe([[640, 830, -748], [640, 830, 748]], 27, { smooth: 0, radial: 18 }), both(mv(box(90, 110, 8, 3), 640, 830, 750)), [-120, 120].map((z) => sweep([[640, 830, z], [700, 640, z * 0.95], [730, 420, z * 0.9]], [[-3, -18], [3, -18], [3, 18], [-3, 18]], { up: [1, 0, 0] })), mv(box(150, 90, 70, 4), 640, 790, DRIVER), rod([640, 830, 200], [430, 860, 200], 10), rod([640, 830, -420], [430, 870, -420], 10)],
    black_steel: bolts([[650, 868, 750], [650, 792, 750], [650, 868, -750], [650, 792, -750]], 9, 16, '+x'),
  }, { ex: [-60, -330, 0], system: 'stomme', info: 'Går från dörrstolpe till dörrstolpe. Bär rattstång, instrumentpanel och passagerarkrockkudde.' });

  // Vents: slats in a frame, facing backwards
  const vent = (face, w, h) => ({
    satin: stick(extrude(rrect(w, h, 14), 10, { holes: [rrect(w - 14, h - 14, 9)] }), face, [0, 1, 0], 2),
    plastic: [...Array.from({ length: 5 }, (_, i) => stick(mv(rot(box(w - 16, 2.4, 20, 0.5), 14, 0, 0), 0, -h / 2 + 16 + (i * (h - 32)) / 4, -8), face)), ...Array.from({ length: 6 }, (_, i) => stick(mv(box(2, h - 18, 14, 0.4), -w / 2 + 16 + (i * (w - 32)) / 5, 0, -26), face)), stick(mv(box(12, 16, 14, 3), 0, 0, 2), face)],
  });
  const dashVent = (y, z, w, h, turn = 0) => vent({ p: [808, y, z], n: [1, 0.12, turn] }, w, h);
  const join = (...bodies) => bodies.reduce((all, b) => (Object.entries(b).forEach(([m, g]) => (all[m] = [...(all[m] ?? []), g])), all), {});
  d.add('luftmunstycken', 'Ventilationsmunstycken', join(dashVent(872, 664, 104, 78, 0.22), dashVent(872, -664, 104, 78, -0.22), dashVent(878, -150, 74, 100)), { ex: [330, 0, 0], page: 123, system: 'klimat', info: 'Rikta de yttersta munstyckena mot sidorutorna för att få bort imma.' });
  d.add('defroster', 'Defrostermunstycke', { plastic: [extrude(rrect(46, 760, 12), 10, { axis: 'y', holes: Array.from({ length: 24 }, (_, i) => rrect(32, 22, 3, 0, -350 + i * 30.4, 1)) }).translate(468, 966, 0), both(mv(box(60, 8, 70, 3), 650, 958, 660))] }, { ex: [0, 260, 0], page: 123, system: 'klimat' });
  d.add('solsensor', 'Solsensor', { gloss: mv(lathe([[0, 0], [15, 0], [15, 3], [10, 9], [0, 11]], { seg: 20 }), 520, 970, 0) }, { ex: [-90, 330, 0], page: 120, system: 'klimat', info: 'Känner av hur starkt solen lyser så att klimatanläggningen kan kompensera.' });

  // Instruments and centre display
  const clock = { p: [790, 912, DRIVER], n: [0.95, 0.31, 0] };
  const dial = (x, r) => [stick(mv(ring(r, r - 5, 8, 'z', { seg: 40 }), x, 0, 0), clock, [0, 1, 0], 6)];
  const ticks = (x, r) => Array.from({ length: 19 }, (_, i) => stick(rot(mv(box(1.6, 8, 1, 0), 0, r - 14, 0), 0, 0, 135 - i * 15).translate(x, 0, 0), clock, [0, 1, 0], 6));
  d.add('kombiinstrument', 'Kombiinstrument', { plastic: stick(extrude(rrect(330, 128, 44), 52), clock, [0, 1, 0], -28), chrome: [dial(-88, 58), dial(88, 58)], screen: [stick(extrude(disc(-88, 0, 52, 36), 2), clock, [0, 1, 0], 3), stick(extrude(disc(88, 0, 52, 36), 2), clock, [0, 1, 0], 3), stick(extrude(rrect(56, 74, 5), 2), clock, [0, 1, 0], 3)], white: [ticks(-88, 58), ticks(88, 58)], red: [stick(rot(mv(box(3, 40, 1.5, 0.5), 0, 20, 0), 0, 0, 110).translate(-88, 0, 0), clock, [0, 1, 0], 8), stick(rot(mv(box(3, 40, 1.5, 0.5), 0, 20, 0), 0, 0, 125).translate(88, 0, 0), clock, [0, 1, 0], 8)] }, { ex: [330, 130, 0], page: 62, system: 'el', info: 'Visar hastighet, varvtal, bränslenivå, varningssymboler och färddator.' });
  d.add('instrumenthuv', 'Skärm över instrumenten', { trim: sweep([[800, 852, DRIVER + 196], [806, 950, DRIVER + 176], [800, 1002, DRIVER + 90], [796, 1008, DRIVER], [800, 1002, DRIVER - 90], [806, 950, DRIVER - 176], [800, 852, DRIVER - 196]], [[-4, -30], [4, -30], [5, 26], [-3, 30]], { up: [1, 0, 0], smooth: 40 }) }, { ex: [230, 330, 0] });
  const mid = { p: [800, 892, 0], n: [0.97, 0.22, 0] };
  d.add('bildskarm', 'Bildskärm', { gloss: stick(extrude(rrect(196, 116, 12), 14), mid, [0, 1, 0], -4), screen: stick(extrude(rrect(156, 88, 4), 2), mid, [0, 1, 0], 4), plastic: stick(box(180, 100, 60, 6), mid, [0, 1, 0], -40) }, { ex: [430, 60, 0], page: 107, system: 'el', info: 'Visar infotainment, bilens inställningar (MY CAR) och backkamera om bilen har en.' });

  // Lower panels, glovebox
  d.add('handskfack_lucka', 'Handskfack, lucka', { trim: loft([-600, -560, -400, -250, -214].map((z, i) => atZ(z, fillet([[806, 776], [816, 770], [812, 700], [772, 660], [762, 664], [796, 704]], 6, 2).map(([x, y]) => [x - (i === 0 || i === 4 ? 4 : 0), y])))), satin: mv(box(10, 14, 90, 4), 818, 752, -300) }, { ex: [330, -130, 0], page: 144, info: 'Här kan ägarmanualen förvaras. Facket kan låsas med nyckelbladet.' });
  d.add('handskfack_lada', 'Handskfack, fack', { grey: loft([[560, 0.92], [780, 1]].map(([x, k]) => atX(x, rrect(370 * k, 96, 14, -408, 712)))), white: mv(rot(box(150, 12, 210, 2), 0, 6, 0), 680, 772, -400) }, { ex: [90, -160, 0], page: 144 });
  d.add('knaskydd', 'Nedre klädsel, förarsidan', { trim: loft([190, 230, 370, 520, 560].map((z) => atZ(z, fillet([[792, 776], [802, 770], [786, 700], [690, 668], [684, 676], [772, 706]], 6, 2)))) }, { ex: [300, -200, 0] });
  d.add('ljusreglage', 'Ljusreglage', { gloss: stick(extrude(rrect(76, 96, 10), 10), { p: [806, 772, 590], n: [1, 0.1, 0.1] }), satin: stick(mv(ring(24, 20, 14, 'z'), 0, 14, 8), { p: [806, 772, 590], n: [1, 0.1, 0.1] }), plastic: [stick(mv(cyl(19, 22, 'z', { seg: 28 }), 0, 14, 8), { p: [806, 772, 590], n: [1, 0.1, 0.1] }), stick(mv(box(24, 16, 8, 2), -18, -26, 6), { p: [806, 772, 590], n: [1, 0.1, 0.1] }), stick(mv(box(24, 16, 8, 2), 18, -26, 6), { p: [806, 772, 590], n: [1, 0.1, 0.1] })] }, { ex: [330, 0, 160], page: 83, system: 'el', info: 'Här finns också knapparna som öppnar tankluckan och bakluckan.' });
  d.add('pbroms_reglage', 'Reglage, parkeringsbroms', { gloss: stick(extrude(rrect(34, 60, 6), 10), { p: [790, 700, 560], n: [1, -0.4, 0.05] }), plastic: stick(mv(rot(box(22, 34, 14, 4), 12, 0, 0), 0, 0, 8), { p: [790, 700, 560], n: [1, -0.4, 0.05] }) }, { ex: [330, -130, 160], page: 296, system: 'el', info: 'Parkeringsbromsen är elektrisk och verkar på bakhjulen när bilen står still.' });
  const keyFace = { p: [808, 884, 142], n: [1, 0.12, 0] };
  const label = (text, height, x, y, lift, face) => stick(mv(lettering(text, height, { stroke: height * 0.17, depth: 0.5 }), x, y, lift), face);
  d.add('startlas', 'Startlås med fjärrnyckel', { satin: stick(extrude(rrect(50, 78, 13), 9), keyFace), gloss: stick(mv(extrude(rrect(42, 20, 5), 3), 0, -19, 9), keyFace), plastic: stick(mv(box(36, 14, 30, 4), 0, -19, 17), keyFace), chrome: stick(mv(box(36.6, 1.4, 26, 0.5), 0, -19, 17), keyFace) }, { ex: [360, 30, 130], page: 76, system: 'el', info: 'Fjärrnyckeln trycks in här. Ta ut den när du lämnar bilen.' });
  d.add('startknapp', 'Startknapp, START/STOP ENGINE', { chrome: stick(mv(extrude(rrect(40, 29, 9), 4, { holes: [rrect(33, 22, 6)] }), 0, 17, 9), keyFace), plastic: stick(mv(extrude(rrect(32, 21, 6), 5, { bevel: 1.5 }), 0, 17, 8), keyFace), white: [label('START', 4, 0, 23.4, 14.2, keyFace), label('STOP', 4, 0, 17.2, 14.2, keyFace), label('ENGINE', 4, 0, 11, 14.2, keyFace)] }, { ex: [440, 90, 130], page: 267, system: 'el', info: 'Trampa ner kopplingen och tryck på knappen för att starta. Ett nytt tryck stänger av motorn.' });

  // ---- floating centre stack, laid out like the picture on page 57
  const c = model.group('interior', apart.centreStack);
  const slope = [[806, 838], [842, 740], [900, 600], [972, 476], [1010, 440]];
  const runs = slope.slice(1).map(([x, y], i) => Math.hypot(x - slope[i][0], y - slope[i][1]));
  const total = runs.reduce((sum, l) => sum + l, 0);
  const bends = runs.reduce((all, l) => [...all, all.at(-1) + l / total], [0]);
  const onSlope = (f) => {
    const i = Math.min(Math.max(bends.findLastIndex((v) => v <= f), 0), 3);
    const k = (f - bends[i]) / (bends[i + 1] - bends[i]);
    const [[ax, ay], [bx, by]] = [slope[i], slope[i + 1]];
    return { p: [ax + (bx - ax) * k, ay + (by - ay) * k], n: [(ay - by) / runs[i], (bx - ax) / runs[i]] };
  };
  // f runs from the top (0) to the bottom (1) of the stack.
  const at = (f, z, lift = 0) => {
    const { p } = onSlope(f);
    const [n1, n2] = [onSlope(f - 0.03).n, onSlope(f + 0.03).n];
    const l = Math.hypot(n1[0] + n2[0], n1[1] + n2[1]);
    const n = [(n1[0] + n2[0]) / l, (n1[1] + n2[1]) / l, 0];
    return { p: [p[0] + n[0] * lift, p[1] + n[1] * lift, z], n };
  };
  const strip = (f0, f1, half, o0, o1) => loft([f0, ...bends.filter((f) => f > f0 + 0.01 && f < f1 - 0.01), f1].map((f) => {
    const row = (o) => [-1, -0.96, 0.96, 1].map((k) => at(f, k * (half - 6 * f), Math.abs(k) === 1 ? o - 4 : o)).map(({ p }) => p);
    return [...row(o0), ...row(o1).reverse()];
  }));
  c.add('mittkonsol', 'Mittkonsol', { satin: strip(0, 1, 108, -14, 0), plastic: [strip(0, 1, 104, -30, -14), strip(0.02, 0.96, 93, 0, 3)] }, { ex: [0, 0, 0], page: 57, info: 'Den smala, fristående mittkonsolen har ett förvaringsfack bakom.' });
  const key = (f, z, w = 15, h = 10.5) => stick(box(w, h, 5, 1.4), at(f, z, 8.5));
  const text = (word, height, f, z) => label(word, height, 0, 0, 11, at(f, z));
  const knob = (f, z, r = 17) => ({ satin: stick(ring(r, r - 3, 18, 'z', { seg: 28 }), at(f, z, 12)), plastic: stick(cyl(r - 3, 20, 'z', { seg: 28 }), at(f, z, 12)), white: stick(mv(box(1.6, 7, 0.6, 0), 0, r - 8, 22.2), at(f, z)) });
  const columns = [34, 17, 0, -17, -34];
  const digits = [['1', '2', '3'], ['4', '5', '6'], ['7', '8', '9'], ['', '0', '']];
  c.add('mittkonsol_munstycke', 'Ventilationsmunstycke, mittkonsol', vent(at(0.105, 10, 8), 122, 52), { ex: [330, 160, 0], page: 123, system: 'klimat' });
  c.add('varningsblinkers', 'Knapp, varningsblinkers', { gloss: stick(extrude(rrect(24, 32, 5), 7), at(0.105, -72, 4)), red: stick(pipe([[0, 8.5, 0], [8, -5.5, 0], [-8, -5.5, 0]], 1.3, { smooth: 0, closed: true, radial: 6 }), at(0.105, -72, 11.5)) }, { ex: [380, 160, -110], page: 92, system: 'el', info: 'Får alla blinkers att blinka samtidigt. Tänds också av sig själv vid en mycket kraftig inbromsning.' });
  c.add('infotainment_panel', 'Kontrollpanel, infotainment', join({
    satin: strip(0.285, 0.5, 47, 3, 5),
    gloss: [strip(0.292, 0.497, 44, 5, 6.5), stick(box(136, 5, 3, 1), at(0.215, 0, 4))],
    plastic: [...[0, 1, 2, 3, 4].map((row) => columns.map((z) => key(0.313 + row * 0.041, z)))].flat(),
    white: [...digits.flatMap((row, i) => row.map((n, j) => n && text(n, 5, 0.354 + i * 0.041, columns[j + 1])).filter(Boolean)), ...[['RADIO', 34], ['MEDIA', 17], ['TEL', -17], ['MY CAR', -34]].map(([word, z]) => text(word, 2.1, 0.313, z)), ...[['NAV', 34], ['CAM', -34]].map(([word, z]) => text(word, 2.4, 0.354, z))],
  }, knob(0.36, 71), knob(0.36, -71)), { ex: [230, 100, 0], page: 107, system: 'el', info: 'Radio, media, telefon och bilens menyer. Se också supplementet för Sensus Infotainment.' });
  c.add('klimatpanel', 'Kontrollpanel, klimat', join({
    satin: strip(0.505, 0.745, 47, 3, 5),
    gloss: strip(0.508, 0.738, 44, 5, 6.5),
    plastic: [...[-34, 34].flatMap((z) => [0.533, 0.575, 0.617, 0.659, 0.701].map((f) => key(f, z))), stick(cyl(8, 9, 'z', { seg: 24 }), at(0.545, 16, 8)), stick(cyl(7, 7, 'z', { seg: 24 }), at(0.553, -8, 8)), stick(extrude([[-9, 20], [9, 20], [12, 3], [9, -24], [-9, -24], [-12, 3]], 6, { r: 4 }), at(0.64, -4, 7))],
    white: [text('AUTO', 2.1, 0.533, 34), text('AC', 2.4, 0.701, 34), text('ECC', 2.1, 0.533, -34)],
    orange: stick(box(5, 1.4, 0.8, 0.2), at(0.548, 34, 11)),
  }, knob(0.565, 71), knob(0.565, -71)), { ex: [230, 60, 0], page: 125, system: 'klimat', info: 'Knapparna formade som en figur styr om luften ska gå mot rutan, kroppen eller golvet.' });
  c.add('infotainmentenhet', 'Infotainmentstyrenhet', { black_steel: mv(rot(box(150, 52, 170, 4), 0, 0, -72), 770, 778, 0), alu: mv(rot(box(8, 48, 160, 2), 0, 0, -72), 744, 850, 0), green: mv(rot(box(120, 3, 140, 0.5), 0, 0, -72), 800, 776, 0) }, { ex: [-230, 60, 0], page: 387, system: 'el' });
}

// ================================================================ steering wheel, pedals, gear lever, console
function controls(model, ctx) {
  const { apart } = ctx;
  const { mv, rot, box, cyl, ring, lathe, extrude, disc, rrect, sweep, loft, pipe, rod, ball, torus, stick, atX, both, coil, cushion, lettering, bellows, fillet } = ctx.kit;
  const Z = DRIVER;

  // The wheel faces the driver. Modelled facing +z, then set on the end of the column.
  const w = model.group('interior', apart.steeringWheel);
  const hub = { p: [866, 903, Z], n: [0.842, 0.539, 0] };
  const on = (g, lift = 0) => stick(g, hub, [0, 1, 0], lift);
  const plate = (pts, depth, lift, opts = {}) => on(extrude(pts, depth, { r: 9, bevel: 4, ...opts }), lift);
  const both2 = (pts) => [pts, pts.map(([x, y]) => [-x, y]).reverse()];
  w.add('ratt', 'Ratt', {
    trim: [on(torus(181, 16.5, 'z', { seg: 64, radial: 14 }), 28), ...both2([[176, 24], [94, 40], [80, -30], [172, -36]]).map((pts) => plate(pts, 18, 14)), plate([[-30, -108], [30, -108], [24, -170], [-24, -170]], 12, 16)],
    satin: [...both2([[104, 34], [95, 42], [84, -12], [62, -88], [42, -102], [28, -112], [20, -176], [44, -170], [74, -92], [92, -16]]).map((pts) => plate(pts, 14, 22, { r: 5, bevel: 3 })), plate([[-24, -152], [24, -152], [30, -178], [-30, -178]], 13, 21, { r: 4, bevel: 3 })],
    black_steel: [on(cyl(38, 30, 'z', { seg: 28 }), -2), on(torus(181, 6, 'z', { seg: 48, radial: 6 }), 28)],
  }, { ex: [230, 150, 0], page: 82, info: 'Ställbar i höjd och djup. Lossa spaken under ratten, ställ in och lås igen innan du kör.' });
  const cover = [[-92, 41], [-50, 50], [0, 52], [50, 50], [92, 41], [82, -12], [60, -86], [40, -99], [-40, -99], [-60, -86], [-82, -12]];
  w.add('krockkudde_forare', 'Krockkudde, förarsidan', {
    trim: plate(cover, 34, 12, { r: 14, bevel: 9 }), airbag: on(mv(rot(cushion(120, 26, 96, { r: 12 }), 90, 0, 0), 0, -20, 0), 6), steel: on(cyl(34, 24, 'z', { seg: 28 }), -8),
    chrome: [on(ring(25, 19, 4, 'z', { seg: 36 }), 47), on(mv(rot(box(14, 3.4, 3, 0.8), 0, 0, 45), 23, 23, 0), 47), on(mv(rot(box(9, 3.4, 3, 0.8), 0, 0, 0), 24, 28, 0), 47), on(mv(rot(box(9, 3.4, 3, 0.8), 0, 0, 90), 28, 24, 0), 47)],
    blue: on(box(46, 10, 4, 1), 47), white: on(mv(lettering('VOLVO', 6, { stroke: 1.2, depth: 0.8 }), 0, 0, 0), 49), mark: on(mv(lettering('AIRBAG', 5, { stroke: 0.9, depth: 0.6 }), 0, -82, 0), 46),
  }, { ex: [420, 260, 0], page: 31, system: 'sakerhet', info: 'Ligger hopvikt i rattens mitt och löser ut vid en kraftig frontalkrock.' });
  const pads = (k) => [on(mv(extrude([[-27, 28], [26, 36], [17, -34], [-24, -32]].map(([x, y]) => [k * x * -1, y]), 8, { r: 8 }), k * 122, 4, 0), 32), ...[-17, 1, 19].flatMap((y) => [-12, 12].map((x) => on(mv(box(20, 13, 4, 2), k * 122 + x, y + 4, 0), 41)))];
  const sign = (x, y, vertical) => [on(mv(box(6, 1.3, 0.6, 0), x, y, 0), 43.4), ...(vertical ? [on(mv(box(1.3, 6, 0.6, 0), x, y, 0), 43.4)] : [])];
  w.add('rattknappar', 'Knappsatser i ratten', { gloss: [pads(-1), pads(1)], white: [...sign(-134, 5, true), ...sign(-134, -13, false), on(mv(lettering('0', 5, { stroke: 1, depth: 0.5 }), -110, -13, 0), 43.2), ...sign(134, 5, true), ...sign(134, -13, false), on(mv(lettering('EXIT', 3, { stroke: 0.6, depth: 0.5 }), 110, -13, 0), 43.2)] }, { ex: [330, 220, 0], page: 82, system: 'el', info: 'Vänster sida styr farthållaren, höger sida ljud, telefon och menyer.' });
  const stalk = (k) => [sweep([[0, 0, 0], [k * 70, 8, 6], [k * 170, 18, 26]], rrect(20, 13, 5), { up: [0, 0, 1], smooth: 10 }), mv(rot(cyl(11, 40, 'x', { seg: 20 }), 0, 0, k * 6), k * 172, 19, 28)];
  w.add('blinkersspak', 'Spak för blinkers och helljus', { plastic: on(stalk(-1).reduce((a, g) => [...a, g], []).map((g) => g.translate(-44, 14, 0))[0], -36), grey: on(stalk(-1)[1].translate(-44, 14, 0), -36) }, { ex: [130, 60, 330], page: 92, system: 'el' });
  w.add('torkarspak', 'Spak för torkare och spolning', { plastic: on(stalk(1)[0].translate(44, 14, 0), -36), grey: on(stalk(1)[1].translate(44, 14, 0), -36) }, { ex: [130, 60, -330], page: 95, system: 'el' });
  w.add('rattkapa', 'Rattstångskåpa', { plastic: on(loft([[-30, 1], [-90, 0.96], [-160, 0.86]].map(([z, s]) => rrect(130 * s, 118 * s, 34).map(([x, y]) => [x, y - 8, z])))), black_steel: on(mv(box(64, 14, 60, 4), 0, -76, -80)) }, { ex: [0, -60, 0], page: 82, info: 'Spaken på undersidan lossar ratten för justering.' });
  w.add('spolkontakt', 'Rattmodul med spolkontakt', { white: on(ring(48, 20, 16, 'z', { seg: 36 }), -22), orange: on(mv(box(26, 12, 12, 2), 30, 34, 0), -26) }, { ex: [90, 60, 0], page: 388, system: 'el', info: 'Leder ström till krockkudde och rattknappar trots att ratten snurrar.' });
  w.add('rattlas', 'Rattlås', { alu: mv(box(80, 54, 60, 6), 700, 760, Z + 46), black_steel: mv(cyl(10, 30, 'z'), 700, 790, Z + 20) }, { ex: [-100, -160, 160], page: 268, system: 'el', info: 'Låser rattstången när bilen är avstängd och låst.' });

  // ---- pedals
  const p = model.group('interior', apart.pedals);
  const pedal = (z, top, foot) => ({ black_steel: [sweep([[470, top, z], [520, top - 110, z], [552, 470, z], [582, 418, z]], [[-4, -13], [4, -13], [4, 13], [-4, 13]], { up: [1, 0, 0], smooth: 16 }), mv(cyl(13, 44, 'z'), 470, top, z)], rubber: mv(rot(box(14, 58, foot, 4), 0, 0, 24), 592, 404, z), steel: mv(rot(box(5, 50, foot - 8, 2), 0, 0, 24), 584, 401, z) });
  p.add('kopplingspedal', 'Kopplingspedal', pedal(Z + 86, 690, 58), { ex: [160, 0, 160], page: 275, system: 'drivlina', info: 'Trampas ner helt vid varje växling. Påverkar en hydraulcylinder.' });
  p.add('bromspedal', 'Bromspedal', pedal(Z - 6, 700, 72), { ex: [160, 0, 0], page: 293, system: 'bromsar' });
  p.add('gaspedal', 'Gaspedal', { plastic: [mv(rot(box(12, 150, 44, 5), 0, 0, 30), 596, 366, Z - 116), mv(box(60, 90, 50, 6), 520, 560, Z - 116), sweep([[530, 540, Z - 116], [552, 470, Z - 116], [574, 404, Z - 116]], [[-6, -8], [6, -8], [6, 8], [-6, 8]], { up: [1, 0, 0], smooth: 10 })], rubber: Array.from({ length: 6 }, (_, i) => mv(rot(box(6, 6, 38, 2), 0, 0, 30), 604 - i * 9.5 + 16, 322 + i * 17, Z - 116)) }, { ex: [160, 0, -160], system: 'motor', info: 'Elektronisk: en givare skickar pedalens läge till motorstyrningen.' });
  p.add('pedalstall', 'Pedalställ', { black_steel: [both(mv(box(130, 110, 5, 2), 440, 700, 0)).translate(0, 0, Z + 118), mv(box(130, 110, 5, 2), 440, 700, Z - 34), mv(box(8, 150, 330, 3), 396, 690, Z - 38), rod([470, 690, Z - 170], [470, 690, Z + 118], 7), mv(box(110, 90, 5, 2), 446, 700, Z - 166)], steel: mv(coil(9, 2, 60, 6), 500, 640, Z + 86) }, { ex: [-60, 60, 0] });
  p.add('kopplingscylinder', 'Huvudcylinder, koppling', { plastic: [mv(rot(cyl(16, 110, 'x', { seg: 22 }), 0, 0, 12), 350, 660, Z + 86), mv(cyl(7, 40, 'y'), 330, 690, Z + 86)], steel: rod([400, 668, Z + 86], [470, 650, Z + 86], 5) }, { ex: [-230, 0, 160], page: 362, system: 'drivlina', info: 'Trycker vätska till urtrampningslagret i kopplingskåpan. Samma behållare som bromsarna.' });
  p.add('fotstod', 'Fotstöd', { plastic: mv(rot(box(16, 210, 84, 8), 0, 0, 36), 560, 350, 610), rubber: Array.from({ length: 5 }, (_, i) => mv(rot(box(6, 10, 66, 2), 0, 0, 36), 548 + 18 - (i - 2) * 21, 356 + (i - 2) * 29, 610)) }, { ex: [100, -60, 260] });
  p.add('huvoppnare', 'Öppningshandtag, motorhuv', { plastic: [mv(box(60, 40, 18, 5), 640, 560, 716), mv(rot(box(70, 14, 22, 5), 0, 0, -20), 660, 536, 708)], black_steel: pipe([[620, 570, 716], [560, 600, 704], [490, 640, 650], [426, 668, 604]], 3.2, { smooth: 20, radial: 8 }) }, { ex: [0, 160, 330], page: 355, info: 'Drar i en vajer till de två huvlåsen längst fram.' });

  // ---- gear lever and tunnel console
  const t = model.group('interior', apart.console);
  t.add('vaxelspak', 'Växelspak', { trim: mv(lathe([[0, 0], [13, 0], [16, 12], [25, 40], [27, 62], [22, 80], [10, 88], [0, 89]], { seg: 28 }), 1040, 606, 0), satin: [mv(cyl(15, 5, 'y', { seg: 28 }), 1042, 694, 0), rod([1032, 440, 0], [1040, 610, 0], 6)], mark: [-9, 0, 9].map((z) => mv(box(13, 1, 1.4, 0), 1042, 698, z)) }, { ex: [0, 420, 0], page: 275, system: 'drivlina', info: 'Sexväxlad manuell låda. Växelmönstret är präglat på knoppen.' });
  t.add('vaxelspaksdamask', 'Växelspaksdamask', { seat_side: mv(bellows(66, 18, 120, 5, 'y', { depth: 0.12, seg: 28 }), 1036, 496, 0), satin: mv(rot(extrude(rrect(170, 150, 40), 8, { axis: 'y', holes: [disc(0, 0, 66, 28)] }), 0, 0, 0), 1036, 494, 0) }, { ex: [0, 260, 0] });
  t.add('vaxelstall', 'Växelspaksställ', { plastic: mv(box(180, 70, 120, 8), 1036, 436, 0), steel: [mv(ball(15), 1033, 462, 0), rod([970, 440, 34], [950, 440, 34], 6), rod([970, 440, -34], [950, 440, -34], 6)] }, { ex: [0, 60, 0], system: 'drivlina' });
  t.add('vaxelvajrar', 'Växelvajrar', { rubber: [pipe([[950, 440, 34], [800, 432, 40], [600, 470, 60], [380, 545, 90], [200, 640, 200], [60, 640, 290], [-20, 616, 316]], 7, { smooth: 50 }), pipe([[950, 440, -34], [800, 430, 10], [600, 462, 40], [380, 535, 76], [200, 660, 160], [90, 640, 230], [36, 608, 250]], 7, { smooth: 50 })] }, { ex: [-330, -160, 0], system: 'drivlina', info: 'En vajer väljer spår och en lägger i växeln.' });
  const body = (x, w2, h, y0 = 402) => atX(x, fillet([[-w2, y0], [w2, y0], [w2 - 4, y0 + h], [-w2 + 4, y0 + h]], 14, 3));
  t.add('tunnelkonsol', 'Tunnelkonsol', { trim: [loft([body(940, 92, 60), body(980, 98, 88), body(1130, 100, 96), body(1300, 100, 120), body(1330, 100, 150), body(1620, 96, 160), body(1650, 90, 150)])], satin: both(sweep([[985, 494, 99], [1130, 502, 101], [1300, 526, 101]], rrect(5, 10, 2), { smooth: 10 })) }, { ex: [0, 0, 0], page: 144 });
  const cup = (z) => [mv(ring(42, 38, 60, 'y', { seg: 32 }), 1190, 492, z)];
  t.add('mugghallare', 'Mugghållare och 12 V-uttag', { gloss: mv(extrude(rrect(190, 176, 18), 8, { axis: 'y', holes: [disc(-14, -44, 38, 28), disc(-14, 44, 38, 28), disc(72, 0, 13, 16)] }), 1204, 524, 0), plastic: [cup(-44), cup(44), mv(ring(16, 12, 36, 'y'), 1276, 508, 0)], copper: mv(ring(12, 11, 30, 'y'), 1276, 506, 0) }, { ex: [0, 230, 0], page: 145, system: 'el', info: 'Uttaget har en säkring på 15 A. Det finns ett till bak på tunnelkonsolen.' });
  t.add('armstod', 'Armstöd med förvaringsfack', { seat: mv(cushion(290, 44, 186, { r: 20, bulge: 0.12 }), 1480, 584, 0), grey: mv(loft([[-60, 0.9], [0, 1]].map(([y, k]) => rrect(230 * k, 150 * k, 16).map(([x, z]) => [x, y, z]))), 1480, 560, 0), black_steel: mv(cyl(6, 150, 'z'), 1626, 570, 0) }, { ex: [90, 330, 0], page: 144, info: 'I facket finns AUX-ingång och, beroende på utrustning, USB.' });
}

// ================================================================ carpets, pillars, roof lining
function trim(model, ctx) {
  const { apart } = ctx;
  const { mv, rot, box, cyl, extrude, rrect, sweep, pipe, both, skinFrom, lerp, smoothstep, stick, loft } = ctx.kit;
  const { skins, inner } = ctx;

  const f = model.group('interior', apart.carpets);
  const under = (x, z) => Math.max(Math.abs(z) - 726, 470 - x, x - 1900);
  f.add('matta_fram', 'Golvmatta fram, heltäckande', { carpet: inner.frontFloor.coarse(2).cut((x, y, z) => under(x, z), { inset: -20, edge: 14 }) }, { ex: [0, 0, 0], page: 122, info: 'Formpressad matta med ljudisolering under.' });
  f.add('matta_bak', 'Golvmatta under baksätet', { carpet: inner.rearFloor.coarse(2).cut((x, y, z) => Math.max(Math.abs(z) - 600, x - 2500, Math.min(Math.abs(z) - 540, 440 - Math.hypot(x - 2782, y - 317))), { inset: -16, edge: 12 }) }, { ex: [120, 0, 0] });
  const mat = (pts, x0, x1) => {
    // Loose mat that follows the slope up towards the pedals.
    const top = (x) => 238 + 150 * (1 - smoothstep(440, 650, x)) ** 1.5;
    const n = 10;
    return loft(Array.from({ length: n + 1 }, (_, i) => {
      const x = lerp(x0, x1, i / n);
      return [[x, top(x), pts[0]], [x, top(x), pts[1]], [x, top(x) + 7, pts[1]], [x, top(x) + 7, pts[0]]];
    }));
  };
  f.pair('ilaggsmatta_fram', 'Iläggsmatta fram', { rubber: mat([196, 640], 520, 980), red: mv(extrude(rrect(70, 26, 4), 2, { axis: 'y' }), 900, 247, 590) }, { ex: [0, 230, 0], page: 145, info: 'Använd bara en matta per plats, fäst i piggarna så att den inte hamnar under pedalerna.' });
  f.pair('ilaggsmatta_bak', 'Iläggsmatta bak', { rubber: mat([196, 640], 1500, 1900) }, { ex: [0, 230, 0], page: 145 });

  const side = model.sides('interior', apart.pillarTrim);
  const piece = (zone, opts) => inner.side.coarse(2).cut((x, y) => Math.max(inner.ring(x, y) + 4, zone(x, y)), { inset: 58, edge: 16, ...opts });
  side.add('stolpkladsel_a', 'Klädsel, A-stolpe', { trim_light: piece((x, y) => Math.max(940 - y, x - 1420)) }, { ex: [-160, 260, -160] });
  side.add('stolpkladsel_b_ovre', 'Klädsel, B-stolpe övre', { trim_light: piece((x, y) => Math.max(1444 - x, x - 1900, 820 - y)) }, { ex: [0, 160, -230] });
  side.add('stolpkladsel_b_nedre', 'Klädsel, B-stolpe nedre', { trim: piece((x, y) => Math.max(1444 - x, x - 1900, y - 816, 300 - y)), plastic: stick(extrude(rrect(56, 92, 8), 14, { holes: [0, 1, 2, 3, 4].map((i) => rrect(44, 9, 2, 0, -32 + i * 16, 1)) }), { p: [1622, 900, 788], n: [0, 0, -1] }) }, { ex: [0, -60, -230], page: 123, info: 'Ventilationsmunstycket i stolpen ger luft till baksätet.' });
  side.add('stolpkladsel_c', 'Klädsel, C-stolpe', { trim_light: piece((x, y) => Math.max(2230 - x, 900 - y)) }, { ex: [130, 160, -230] });
  side.add('insteglist', 'Instegslist', { plastic: sweep([[600, 292, 812], [1500, 292, 816], [2230, 296, 812]], [[-46, -6], [30, -10], [34, 0], [22, 10], [-40, 6]]), satin: sweep([[760, 303, 812], [1400, 303, 815]], rrect(24, 3, 1)) }, { ex: [0, 130, -160] });

  // Roof lining
  const r = model.group('interior', apart.headliner);
  const lining = skinFrom((u, v) => {
    const x = lerp(1236, 3026, v);
    const half = lerp(508, 452, v);
    const z = lerp(-half, half, u);
    return [x, skins.roofY(x, z) - 40 - 16 * smoothstep(half - 60, half, Math.abs(z)), z];
  }, 40, 44);
  r.add('innertak', 'Innertak', { trim_light: lining.cut(() => -1, { edge: 10 }) }, { ex: [0, 0, 0], page: 36, info: 'Bakom kanterna ligger krockgardinerna.' });
  r.add('takkonsol', 'Takkonsol med läslampor', { trim_light: mv(rot(extrude(rrect(190, 200, 30), 26, { axis: 'y' }), 0, 0, 6), 1300, 1382, 0), lens: both(mv(rot(box(60, 6, 44, 3), 0, 0, 6), 1290, 1366, 62)), gloss: mv(rot(box(40, 6, 110, 3), 0, 0, 6), 1346, 1372, 0), bulb: both(mv(cyl(7, 26, 'x'), 1290, 1374, 62)) }, { ex: [0, -160, 0], page: 93, system: 'el', info: 'Läslampor, kupébelysning och lampor för bältespåminnare och passagerarkrockkudde.' });
  r.add('taklampa_bak', 'Takbelysning bak', { trim_light: mv(extrude(rrect(90, 210, 24), 18, { axis: 'y' }), 2140, 1420, 0), lens: both(mv(box(50, 6, 70, 3), 2140, 1410, 54)), bulb: both(mv(cyl(6, 24, 'x'), 2140, 1415, 54)) }, { ex: [0, -160, 0], page: 93, system: 'el' });
  const visor = loft([[-1, 0.5], [-0.94, 1], [0.94, 1], [1, 0.5]].map(([k, t]) => [[0, -7 * t], [150, -6 * t], [160, 0], [150, 6 * t], [0, 7 * t], [-8, 0]].map(([x, y]) => [x, y, k * 190])));
  r.pair('solskydd', 'Solskydd', { trim_light: mv(rot(visor, 0, 0, 7), 1222, 1362, 338), mirror: mv(rot(box(76, 2, 130, 1), 0, 0, 7), 1296, 1381, 338), satin: sweep([[1216, 1364, 140], [1216, 1364, 530]], rrect(9, 9, 4)) }, { ex: [-160, -130, 60], page: 145, info: 'Spegeln på baksidan har egen belysning som tänds när locket öppnas.' });
  const grip = (x) => pipe([[x - 90, 1366, 506], [x - 80, 1344, 496], [x, 1336, 490], [x + 80, 1344, 494], [x + 90, 1366, 504]], 9, { smooth: 22 });
  r.add('kurvhandtag', 'Kurvhandtag', { trim_light: [grip(2140), both(grip(2140)), grip(1560).scale(1, 1, -1)].slice(1, 2), plastic: both(mv(box(30, 14, 22, 4), 2140, 1352, 498)) }, { ex: [0, -230, 0], page: 36, info: 'Kroken är bara till för lätta ytterplagg.' });
  r.add('innerspegel', 'Inre backspegel', { plastic: [mv(rot(loft([[-1, 0.7], [-0.9, 1], [0.9, 1], [1, 0.7]].map(([k, s]) => rrect(36 * s, 62 * s, 14).map(([x, y]) => [x, y, k * 126]))), 0, 0, -12), 1118, 1292, 0), mv(rot(box(58, 30, 50, 8), 0, 0, 22), 1094, 1336, 0), cyl(8, 60, 'y').translate(1096, 1322, 0)], mirror: mv(rot(extrude(rrect(236, 50, 20), 2, { axis: 'x' }), 0, 0, -12), 1138, 1288, 0), rubber: mv(box(16, 6, 26, 2), 1120, 1256, 0) }, { ex: [-230, -230, 0], page: 101, info: 'Bländas av med reglaget i underkanten, eller automatiskt på vissa bilar.' });
}

// ================================================================ cargo area
function cargo(model, ctx) {
  const { apart } = ctx;
  const { mv, rot, box, cyl, extrude, rrect, sweep, pipe, both, lerp, smoothstep, skinFrom, polygon, torus } = ctx.kit;
  const c = model.group('interior', apart.cargo);
  const floor = [[2610, -470], [2660, -520], [3040, -520], [3120, -560], [3480, -560], [3530, -500], [3530, 500], [3480, 560], [3120, 560], [3040, 520], [2660, 520], [2610, 470]];
  c.add('lastgolv', 'Lastgolv', { carpet: [extrude(floor.map(([x, z]) => [Math.min(x, 3060), z]).filter(([x], i, a) => i === 0 || x !== a[i - 1][0] || true), 16, { axis: 'y', bevel: 2 }).translate(0, 612, 0)], plastic: mv(box(12, 18, 1030, 3), 3066, 612, 0) }, { ex: [0, 160, 0], page: 146, info: 'Lastutrymmet rymmer 430 liter upp till insynsskyddet.' });
  c.add('lastgolv_lucka', 'Golvlucka med bärkassehållare', { carpet: extrude([[3076, -556], [3480, -556], [3530, -500], [3530, 500], [3480, 556], [3076, 556]], 16, { axis: 'y', bevel: 2 }).translate(0, 612, 0), satin: mv(box(22, 5, 120, 2), 3490, 622, 0) }, { ex: [130, 330, 0], page: 148, info: 'Lyft luckan för att komma åt verktyg och däcktätningssats.' });
  c.add('forvaringslada', 'Förvaringslåda under golvet', { foam: extrude([[2700, -440], [3480, -470], [3500, -420], [3500, 420], [3480, 470], [2700, 440]], 88, { axis: 'y', r: 30, holes: [rrect(250, 300, 20, 3230, -230), rrect(300, 160, 20, 3230, 120), rrect(200, 620, 24, 2860, 0), rrect(120, 110, 14, 3420, 330)] }).translate(0, 548, 0) }, { ex: [0, -60, 0], page: 322 });
  c.add('dacktatningssats', 'Däcktätningssats (TMK)', { black_steel: mv(box(210, 74, 170, 12), 3230, 548, -274), orange: mv(cyl(38, 60, 'y', { seg: 28 }), 3190, 604, -142), rubber: pipe([[3150, 586, -330], [3110, 594, -240], [3150, 594, -150], [3260, 590, -110]], 6, { smooth: 30 }), white: mv(box(60, 2, 60, 0.5), 3260, 586, -290) }, { ex: [160, 130, -260], info: 'Kompressor och tätningsvätska för en provisorisk lagning. Fungerar bara vid punktering i slitbanan.', page: 339 });
  c.add('verktyg', 'Bogserögla och hjulskruvsnyckel', { steel: [mv(torus(24, 7, 'y', { seg: 28 }), 3350, 566, 120), mv(cyl(9, 110, 'x'), 3270, 566, 120), sweep([[3120, 566, 80], [3300, 566, 80], [3330, 566, 100]], rrect(12, 12, 5), { smooth: 10 }), mv(cyl(14, 34, 'z'), 3334, 566, 110)], red: mv(box(400, 18, 44, 5), 3270, 540, 190) }, { ex: [160, 130, 60], page: 322, info: 'Ligger under lastgolvet tillsammans med varningstriangeln. Hjulskruvarna dras med 140 Nm.' });

  const wall = skinFrom((u, v) => {
    const x = lerp(2620, 3500, u);
    const y = lerp(604, 1000, v);
    const arch = 1 - smoothstep(170, 330, Math.hypot(x - 2780, (y - 520) * 0.9));
    return [x, y, 560 + 74 * smoothstep(620, 900, y) * (1 - 0.35 * arch) - 60 * smoothstep(3250, 3500, x) - 14 * arch];
  }, 40, 20, { flip: true });
  const outline = polygon([[2640, 612], [3490, 612], [3470, 800], [3330, 975], [2700, 985], [2650, 860]], 40);
  const s = model.sides('interior', apart.cargo);
  s.add('bagagesida', 'Sidoklädsel, bagagerum', { trim: wall.cut((x, y) => outline(x, y), { edge: 16 }) }, { ex: [0, 0, 330], info: 'Bakom panelen sitter ljuddämpning och kablar.' });
  s.add('lastoglor', 'Lastsäkringsöglor', { satin: [2700, 3430].map((x) => mv(rot(torus(17, 3.6, 'x', { seg: 22, radial: 7 }), 0, 0, 0), x, 636, 512)), plastic: [2700, 3430].map((x) => mv(box(44, 8, 34, 3), x, 623, 512)) }, { ex: [0, 230, 160], page: 148, info: 'Fäst spännband här. Lasta tungt längst fram och så lågt som möjligt.' });
  s.add('stolpkladsel_d', 'Klädsel, D-stolpe och bakre sidoruta', { trim_light: ctx.skins.house.coarse(2).cut((x, y) => Math.max(polygon([[2610, 1320], [2716, 1080], [3396, 1080], [3366, 1108], [3262, 1212], [3140, 1314]], 24)(x, y), 14 - ctx.lines.windows(x, y)), { inset: 60, edge: 14 }) }, { ex: [130, 330, 230] });
  c.add('insynsskydd', 'Insynsskydd', { plastic: [mv(cyl(32, 1060, 'z', { seg: 28 }), 2690, 962, 0), both(mv(box(74, 54, 44, 10), 2690, 958, 552))], trim: [mv(box(640, 4, 1040, 1), 3030, 966, 0), mv(box(90, 12, 1060, 4), 3370, 966, 0)], satin: mv(box(16, 8, 120, 3), 3408, 976, 0) }, { ex: [0, 520, 0], page: 152, info: 'Dras ut över lasten och hakas fast i de bakre stolparna. Kassetten går att ta ur.' });
  c.add('trosklist_bagage', 'Lasttröskel', { plastic: sweep([[3482, 628, -520], [3512, 632, -300], [3522, 634, 0], [3512, 632, 300], [3482, 628, 520]], [[-34, -30], [20, -34], [30, -6], [20, 8], [-30, 6]], { smooth: 24 }), satin: mv(box(26, 3, 520, 1), 3521, 642, 0) }, { ex: [330, 60, 0] });
  c.add('lastrumsbelysning', 'Belysning i lastutrymmet', { lens: both(mv(box(56, 32, 6, 3), 3210, 900, 606)), bulb: both(mv(cyl(5, 28, 'x'), 3210, 900, 612)) }, { ex: [0, 100, 0], page: 370, system: 'el' });
}
