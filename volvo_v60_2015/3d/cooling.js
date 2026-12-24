// Radiators, hoses, air intake, heating and air conditioning.

export function cooling(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { mv, rot, box, cyl, ring, lathe, extrude, disc, rrect, fillet, evenly, lerp, sweep, loft, pipe, hoseClamp, rod, core, around, aim, atY, both } = kit;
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
  h.add('kylarslang_ovre', 'Kylarslang, övre', { rubber: pipe([[-600, 694, 330], [-556, 690, 334], [-500, 668, 318], [-440, 666, 290], [-380, 674, 240], [-300, 690, 160], [X - 12, 700, 84]], 19, { smooth: 40, radial: 14 }), zinc: [hoseClamp([-588, 693, 331], [-556, 690, 334], 20), hoseClamp([-212, 698, 100], [-300, 690, 160], 20)] }, { ex: [-420, 260, 330], info: 'Leder varm kylvätska från motorn till kylaren.' });
  h.add('kylarslang_undre', 'Kylarslang, undre', { rubber: pipe([[-600, 326, -330], [-548, 326, -318], [-470, 350, -270], [-414, 420, -226], [-350, 508, -228], [-292, 530, -262], [X - 92, 528, -318]], 19, { smooth: 40, radial: 14 }), steel: mv(cyl(17, 56, 'z'), X - 92, 528, -344), zinc: hoseClamp([-586, 326, -328], [-548, 326, -318], 20) }, { ex: [-420, -300, -260], info: 'Leder tillbaka kyld vätska till vattenpumpen.' });
  // The tank: dark upper half with ribs, green lower half, and a seam that slopes down to the front.
  const plan = evenly(fillet([[-106, -592, 20], [-128, -568, 20], [-172, -572, 24], [-206, -598, 30], [-262, -606, 30], [-300, -626, 26], [-316, -664, 30], [-296, -704, 24], [-200, -714, 40], [-128, -708, 24], [-104, -676, 24]]), 8, true);
  const shape = (inset, y) => plan.map(([x, z]) => {
    const [ax, az] = x > -170 ? [-160, -636] : [-236, -658];
    const d = Math.hypot(x - ax, z - az);
    return [x + ((ax - x) / d) * inset, typeof y === 'function' ? y(x, z) : y, z + ((az - z) / d) * inset];
  });
  const seam = (x) => 822 + 0.33 * (x + 110);
  const upper = (x) => 846 - 0.0026 * Math.max(0, -170 - x) ** 2;
  const cage = [[[-296, -668], [-240, -664], [-180, -668], [-122, -664]], [[-250, -612], [-240, -660], [-246, -708]], [[-196, -604], [-186, -660], [-190, -710]]].map((line) => sweep(line.map(([x, z]) => [x, upper(x) + 1, z]), [[-2.4, -3], [2.4, -3], [1.4, 2.4], [-1.4, 2.4]], { smooth: 16 }));
  h.add('expansionskarl', 'Expansionskärl', {
    coolant: loft([shape(26, 652), shape(18, 660), shape(8, 720), shape(3, (x) => seam(x) - 14), shape(2, (x) => seam(x) - 3)]),
    plastic: [
      loft([shape(1, (x) => seam(x) - 3), shape(-2.5, (x) => seam(x) - 2), shape(-2.5, (x) => seam(x) + 3), shape(3, (x) => seam(x) + 4), shape(7, (x) => lerp(seam(x), upper(x), 0.6)), shape(16, (x) => upper(x) - 4), shape(30, upper)], { crease: 26 }), cage,
      mv(cyl(25, 16, 'y'), -157, 842, -605), mv(lathe([[0, 0], [28, 0], [29.5, 3], [29.5, 14], [26.5, 18], [0, 18]], { seg: 36 }), -157, 845, -605), around(mv(box(3, 13, 3.4, 0.8), 29.6, 0, 0), 24, 'y').translate(-157, 853, -605),
      aim(mv(cyl(6, 26, 'y'), 0, 10, 0), [-304, 786, -622], [-326, 794, -616]), aim(mv(cyl(6, 26, 'y'), 0, 10, 0), [-314, 786, -652], [-338, 794, -650]),
    ],
    white: mv(cyl(23.5, 1.6, 'y', { seg: 36, bevel: 0.3 }), -157, 863.4, -605), yellow: mv(ring(26, 23.5, 1.4, 'y', { seg: 36 }), -157, 863.2, -605),
  }, { ex: [-120, 260, -420], page: 361, info: 'Till höger i motorrummet. Kontrollera nivån när motorn är kall. Öppna aldrig locket på en varm motor.' });
  h.add('expansionsslangar', 'Slangar till expansionskärlet', { rubber: [
    pipe([[-160, 660, -640], [-190, 620, -600], [-240, 590, -540], [-270, 560, -470], [X - 92, 540, -380]], 11, { smooth: 40 }),
    pipe([[-320, 792, -617], [-346, 786, -618], [-364, 742, -628], [-386, 700, -622], [-440, 690, -560], [-540, 706, -420], [-640, 700, -330]], 5, { smooth: 60 }),
    pipe([[-330, 791, -651], [-354, 784, -652], [-380, 740, -648], [-410, 690, -620], [-420, 640, -540], [-330, 610, -430], [-262, 640, -300]], 5, { smooth: 60 }),
  ] }, { ex: [-60, 190, -330] });
  h.add('varmeslangar', 'Slangar till kupévärmaren', { rubber: [pipe([[X + 104, 660, -8], [40, 690, 30], [180, 730, 60], [330, 700, -30], [390, 700, -36]], 10, { smooth: 40 }), pipe([[X + 60, 640, -30], [30, 640, 60], [190, 690, 90], [330, 676, -52], [390, 680, -56]], 10, { smooth: 40 })] }, { ex: [420, 160, 130], system: 'klimat' });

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
