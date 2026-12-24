// Radiators, hoses, air intake, heating and air conditioning.

export function cooling(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { mv, rot, box, cyl, ring, extrude, disc, rrect, sweep, loft, pipe, rod, core, around, aim, atY, both, bellows } = kit;
  const { X } = ctx.engine;

  // ================================================================ cooler package, from the front
  const k = model.group('kylning', apart.coolers);
  const tankAt = (x, z, w, h, d, y) => mv(loft([[-h / 2, 0.8], [-h / 2 + 14, 1], [h / 2 - 14, 1], [h / 2, 0.8]].map(([v, s]) => atY(v, rrect(d * s, w * s, Math.min(d, w) * 0.3)))), x, y, z);
  k.add('laddluftkylare', 'Laddluftkylare', { black_steel: mv(core(560, 300, 44, { rows: 16, tube: 5 }), -742, 420, 0), alu: [tankAt(-742, 304, 52, 316, 56, 420), tankAt(-742, -304, 52, 316, 56, 420), rod([-742, 330, 320], [-700, 330, 366], 24, { radial: 16 }), rod([-742, 520, -320], [-700, 520, -366], 24, { radial: 16 })] }, { ex: [-240, 0, 0], info: 'Kyler luften från turbon. Kallare luft är tätare och ger bättre förbränning.' });
  k.add('kondensor', 'Kondensor', { iron: mv(core(600, 400, 16, { rows: 34, tube: 2.4 }), -704, 505, 0), alu: [mv(cyl(13, 420, 'y'), -704, 505, 308), mv(cyl(13, 420, 'y'), -704, 505, -308)], black_steel: mv(cyl(18, 260, 'y'), -704, 470, -338) }, { ex: [-90, 0, 0], system: 'klimat', info: 'Kyler köldmediet i luftkonditioneringen. Sitter utsatt för stenskott.' });
  k.add('kylare', 'Kylare', { alu: mv(core(600, 420, 28, { rows: 30, tube: 3 }), -664, 505, 0), plastic: [tankAt(-664, 324, 48, 440, 50, 505), tankAt(-664, -324, 48, 440, 50, 505), rod([-650, 690, 326], [-600, 694, 330], 19, { radial: 16 }), rod([-650, 330, -326], [-600, 326, -330], 19, { radial: 16 })] }, { ex: [60, 0, 0], page: 361, info: 'Hela systemet rymmer cirka 10,5 liter kylvätska.' });
  const shroud = [mv(extrude(rrect(640, 430, 30), 10, { axis: 'x', holes: [disc(0, 0, 192, 48)] }), -632, 505, 0), mv(ring(200, 192, 46, 'x', { seg: 56 }), -612, 505, 0), [20, 92, 164, 236, 308].map((a) => mv(rot(mv(box(8, 150, 14, 2), 0, 118, 0), a, 0, 0), -596, 505, 0)), mv(ring(52, 44, 26, 'x'), -596, 505, 0)];
  k.add('flaktkapa', 'Fläktkåpa', { plastic: shroud }, { ex: [230, 0, 0], info: 'Ser till att fläkten drar luft genom hela kylaren.' });
  const blade = loft([[52, 26, 34], [110, 30, 24], [182, 34, 14]].map(([r, w, t]) => rrect(w, 5, 2).map(([a, b]) => {
    const c = Math.cos((t * Math.PI) / 180);
    const s = Math.sin((t * Math.PI) / 180);
    return [a * s + b * c, r, a * c - b * s];
  })));
  k.add('kylflakt', 'Kylfläkt', { plastic: [mv(around(blade, 7, 'x'), -612, 505, 0), mv(cyl(54, 30, 'x', { seg: 36 }), -612, 505, 0), mv(ring(188, 183, 16, 'x', { seg: 56 }), -612, 505, 0)] }, { ex: [340, 0, 0], page: 356, info: 'Elektrisk fläkt som kan starta av sig själv och gå en stund efter att motorn stängts av. Håll undan händerna.' });
  k.add('flaktmotor', 'Fläktmotor', { black_steel: mv(cyl(42, 50, 'x', { seg: 32 }), -578, 505, 0), steel: mv(cyl(5, 30, 'x'), -606, 505, 0) }, { ex: [430, 0, 0], system: 'el' });
  k.add('kylpaket_ram', 'Ram för kylpaketet', { plastic: [both(mv(box(90, 470, 14, 3), -700, 500, 366)), mv(box(90, 14, 740, 3), -700, 262, 0)] }, { ex: [0, -160, 0] });
  k.add('luftstyrning', 'Luftstyrning framför kylaren', { plastic: both(sweep([[-770, 300, 352], [-770, 660, 352]], [[-46, -3], [46, 3], [46, 6], [-46, 0]], { up: [0, 0, 1] })) }, { ex: [-400, 0, 0] });

  // ---- hoses and tank
  const h = model.group('kylning', apart.hoses);
  h.add('kylarslang_ovre', 'Kylarslang, övre', { rubber: pipe([[-600, 694, 330], [-540, 712, 326], [-440, 700, 240], [-330, 660, 150], [-200, 690, 104], [X + 12, 704, 84]], 20, { smooth: 40, radial: 14 }), zinc: aim(ring(23, 20, 9, 'y'), [-592, 696, 330], [-540, 712, 326]) }, { ex: [-420, 260, 330], info: 'Leder varm kylvätska från motorn till kylaren.' });
  h.add('kylarslang_undre', 'Kylarslang, undre', { rubber: pipe([[-600, 326, -330], [-540, 318, -350], [-440, 330, -430], [-360, 420, -470], [-300, 500, -400], [X - 92, 528, -372]], 20, { smooth: 40, radial: 14 }) }, { ex: [-420, -300, -260], info: 'Leder tillbaka kyld vätska till vattenpumpen.' });
  h.add('expansionskarl', 'Expansionskärl', { tank: mv(loft([[0, 0.8], [16, 1], [60, 1], [96, 0.96], [112, 0.76]].map(([y, s]) => atY(y, rrect(126 * s, 150 * s, 28)))), 222, 782, -520), black_steel: mv(cyl(30, 24, 'y', { seg: 28 }), 222, 906, -540), blue: mv(ring(31, 29, 5, 'y'), 222, 912, -540) }, { ex: [560, 260, -420], page: 361, info: 'Kontrollera nivån när motorn är kall. Öppna aldrig locket på en varm motor.' });
  h.add('expansionsslangar', 'Slangar till expansionskärlet', { rubber: [pipe([[222, 790, -470], [160, 720, -430], [40, 640, -420], [-120, 560, -420], [X - 60, 528, -400]], 9, { smooth: 40 }), pipe([[190, 866, -470], [80, 830, -450], [-300, 780, -440], [-560, 730, -360], [-650, 716, -326]], 5, { smooth: 40 })] }, { ex: [300, 190, -330] });
  h.add('varmeslangar', 'Slangar till kupévärmaren', { rubber: [pipe([[X + 104, 660, -8], [40, 690, 30], [180, 730, 60], [330, 700, -30], [390, 700, -36]], 10, { smooth: 40 }), pipe([[X + 60, 640, -30], [30, 640, 60], [190, 690, 90], [330, 676, -52], [390, 680, -56]], 10, { smooth: 40 })] }, { ex: [420, 160, 130], system: 'klimat' });

  // ================================================================ intake air
  const a = model.group('motor', apart.intake);
  const filterBox = (y, s) => atY(y, [[-560, 262], [-300, 250], [-286, 300], [-286, 470], [-330, 500], [-560, 500], [-586, 440], [-586, 310]].map(([x, z]) => [-430 + (x + 430) * s, 380 + (z - 380) * s]));
  a.add('luftfilterhus_nedre', 'Luftfilterhus, nedre', { plastic: loft([filterBox(650, 0.8), filterBox(664, 0.88), filterBox(740, 1), filterBox(752, 1.03), filterBox(758, 1.03)]) }, { ex: [-160, -60, 160], page: 356 });
  const pleats = Array.from({ length: 26 }, (_, i) => mv(rot(box(3, 34, 210, 0.5), 0, 0, i % 2 ? 9 : -9), -548 + i * 9.6, 770, 380));
  a.add('luftfilter', 'Luftfilter', { orange: mv(extrude(rrect(270, 234, 16), 10, { axis: 'y', holes: [rrect(246, 206, 10)] }), -430, 762, 380), white: pleats }, { ex: [-160, 90, 160], info: 'Stoppar damm innan luften når turbon. Byts enligt serviceprogrammet.' });
  a.add('luftfilterhus_ovre', 'Luftfilterhus, övre', { plastic: [loft([filterBox(790, 1.03), filterBox(797, 1.03), filterBox(800, 0.99), filterBox(838, 0.9), filterBox(848, 0.8)]), pipe([[-430, 808, 268], [-404, 816, 238], [-372, 819, 218]], 36, { smooth: 10, radial: 18 })] }, { ex: [-160, 240, 160] });
  a.add('luftmassamatare', 'Luftmassemätare', { plastic: [aim(cyl(40, 70, 'y', { seg: 28 }), [-346, 820, 206], [-300, 822, 190]), mv(box(34, 30, 28, 4), -350, 866, 208)] }, { ex: [60, 260, 120], system: 'el', info: 'Mäter hur mycket luft motorn suger in, så att rätt mängd diesel sprutas in.' });
  a.add('insugsslang', 'Insugsslang till turbon', { rubber: [pipe([[-316, 822, 196], [-220, 828, 166], [-110, 826, 136], [-14, 810, 84], [40, 760, 10], [44, 700, -70], [26, 654, -112], [21, 650, -130]], 33, { smooth: 60, radial: 18 }), aim(bellows(41, 41, 70, 5), [-240, 827, 172], [-176, 828, 154])] }, { ex: [240, 240, 60] });
  a.add('luftintagsror', 'Luftintag vid fronten', { plastic: sweep([[-740, 730, 260], [-690, 744, 290], [-600, 746, 340], [-560, 722, 380]], rrect(120, 34, 14), { smooth: 18 }) }, { ex: [-420, 160, 130] });
  a.add('laddluftror_varm', 'Laddluftrör från turbon', { black_steel: pipe([[65, 730, -176], [70, 768, -200], [40, 780, -300], [-60, 700, -430], [-260, 560, -520], [-480, 520, -470], [-620, 520, -390], [-700, 520, -366]], 24, { smooth: 80, radial: 16 }), rubber: aim(cyl(28, 60, 'y', { seg: 24 }), [68, 748, -188], [70, 772, -206]) }, { ex: [-60, -420, -760], info: 'Leder den varma luften från turbon till laddluftkylaren.' });
  a.add('laddluftror_kall', 'Laddluftrör till motorn', { rubber: pipe([[-700, 330, 366], [-640, 330, 390], [-560, 400, 380], [-500, 560, 250], [-440, 700, 120], [-360, 752, 40], [-327, 752, -4]], 25, { smooth: 70, radial: 16 }) }, { ex: [-420, -330, 60], info: 'Leder den kylda luften in i motorn.' });

  // ================================================================ heater and air conditioning unit
  const c = model.group('klimat', apart.climate);
  const boxAt = (y, x0, x1, w, r = 24) => atY(y, rrect(x1 - x0, w, r, (x0 + x1) / 2, 0));
  c.add('klimataggregat', 'Klimataggregat, hus', { plastic: [loft([boxAt(452, 520, 660, 240), boxAt(500, 470, 700, 290), boxAt(640, 456, 716, 300), boxAt(770, 470, 700, 290), boxAt(800, 490, 670, 250)]), mv(box(120, 30, 170, 8), 580, 812, 0), both(mv(box(90, 60, 60, 8), 640, 520, 158))] }, { ex: [0, 0, 0], page: 125, info: 'Blandar varm och kall luft och fördelar den i kupén.' });
  c.add('kupeflakt', 'Kupéfläkt', { plastic: [mv(cyl(82, 88, 'y', { seg: 40 }), 566, 640, -300), mv(box(150, 100, 110, 16), 566, 648, -214)], black_steel: mv(cyl(36, 60, 'y', { seg: 28 }), 566, 570, -300) }, { ex: [0, 0, -330], page: 125 });
  c.add('flakthjul', 'Fläkthjul', { grey: [around(mv(rot(box(3, 60, 12, 0.5), 0, 35, 0), 66, 0, 0), 34, 'y').translate(566, 640, -300), mv(ring(72, 60, 4, 'y', { seg: 40 }), 566, 670, -300), mv(cyl(70, 4, 'y', { seg: 40 }), 566, 611, -300)] }, { ex: [0, 200, -330] });
  c.add('kupefilter', 'Kupéfilter', { white: Array.from({ length: 22 }, (_, i) => mv(rot(box(3, 30, 190, 0.5), 0, 0, i % 2 ? 9 : -9), 478 + i * 9, 842, -190)), grey: mv(extrude(rrect(216, 206, 6), 32, { axis: 'y', holes: [rrect(204, 194, 4)], bevel: 0 }), 572, 842, -190) }, { ex: [0, 330, -160], page: 120, info: 'Renar luften från pollen och damm. Byts vid service.' });
  c.add('forangare', 'Förångare', { alu: [mv(core(240, 230, 44, { rows: 18, tube: 3 }), 528, 640, 0), mv(box(48, 12, 250, 3), 528, 760, 0), mv(box(48, 12, 250, 3), 528, 520, 0)] }, { ex: [-230, 0, 0], page: 119, info: 'Här förångas köldmediet och kyler luften. Vattnet som bildas droppar ut under bilen, vilket är normalt.' });
  c.add('varmepaket', 'Värmepaket', { alu: mv(core(220, 160, 32, { rows: 14, tube: 3 }), 628, 610, 0), plastic: [mv(box(36, 170, 22, 5), 628, 610, 120), mv(box(36, 170, 22, 5), 628, 610, -120)], steel: [pipe([[620, 680, -128], [540, 700, -120], [450, 700, -60], [390, 700, -36]], 8), pipe([[640, 560, -128], [560, 610, -130], [460, 680, -80], [390, 680, -56]], 8)] }, { ex: [230, 0, 0], info: 'En liten kylare åt andra hållet: motorns varma kylvätska värmer kupén.' });
  c.add('expansionsventil', 'Expansionsventil', { alu: mv(box(34, 60, 40, 3), 424, 770, 60), steel: mv(cyl(16, 10, 'y'), 424, 804, 60) }, { ex: [-420, 80, 60], info: 'Sänker trycket i köldmediet så att det blir kallt.' });
  c.add('ac_ledningar', 'Ledningar för luftkonditionering', { alu: [pipe([[-357, 520, -330], [-420, 560, -380], [-560, 700, -390], [-700, 700, -340]], 9, { smooth: 40 }), pipe([[-343, 520, -300], [-300, 600, -470], [-60, 800, -500], [200, 800, -400], [330, 780, -100], [424, 784, 52]], 11, { smooth: 60 }), pipe([[-704, 330, -350], [-600, 300, -420], [-420, 640, -540], [-160, 780, -520], [180, 780, -420], [320, 750, -110], [424, 756, 68]], 5, { smooth: 60 })], rubber: aim(cyl(13, 80, 'y'), [-340, 560, -400], [-300, 610, -470]) }, { ex: [-420, -330, -200], page: 364, info: 'Ett slutet system med köldmediet R134a under tryck. Får bara öppnas av en auktoriserad verkstad.' });
  const duct = (path, w, hh) => sweep(path, rrect(w, hh, 14), { smooth: 20 });
  c.add('luftkanaler', 'Luftkanaler', { plastic: [duct([[600, 808, 40], [640, 850, 200], [690, 850, 420], [740, 838, 620]], 84, 44), duct([[600, 808, -40], [640, 850, -200], [690, 850, -420], [740, 838, -620]], 84, 44), duct([[640, 800, 0], [720, 820, 0], [780, 812, 0]], 44, 190), duct([[560, 826, 0], [510, 880, 0], [480, 912, 0]], 40, 320)] }, { ex: [0, 190, 0], info: 'Fördelar luften till sidorutor, vindruta, golv och ventilationsmunstycken.' });
}
