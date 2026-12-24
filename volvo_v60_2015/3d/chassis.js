// Suspension, subframes, steering and brake hydraulics.

export function chassis(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { mv, rot, box, cyl, ring, lathe, extrude, disc, rrect, sweep, loft, pipe, rod, coil, bellows, bolts, ball, both, aim, atX, atY, around } = kit;
  const { FRONT, REAR } = ctx.axles;

  // ================================================================ front
  const sub = model.group('chassi', apart.subframeFront);
  const beam = (pts, w, h) => sweep(pts, rrect(w, h, 10), { smooth: 26 });
  sub.add('framram', 'Framvagnsram', {
    black_steel: [
      both(beam([[-520, 262, 398], [-300, 240, 412], [0, 226, 414], [240, 226, 420], [350, 236, 430]], 62, 54)),
      beam([[-520, 262, -430], [-530, 262, 0], [-520, 262, 430]], 56, 50),
      mv(extrude([[120, -400], [120, 400], [200, 420], [330, 420], [350, 380], [350, -380], [330, -420], [200, -420]], 52, { axis: 'y', r: 26, bevel: 8, holes: [disc(238, 240, 44), disc(238, -240, 44), rrect(90, 190, 26, 240, 0)] }), 0, 232, 0),
    ],
    rubber: both([mv(cyl(30, 56, 'y'), -520, 292, 438), mv(cyl(30, 56, 'y'), 344, 268, 438)]),
  }, { info: 'Bär motorns nedre fäste, länkarmar, styrväxel och krängningshämmare. Skruvas mot karossen.' });
  sub.add('framram_bultar', 'Bultar, framvagnsram', { steel: both(bolts([[-520, 258, 438], [344, 234, 438]], 16, 90, '-y', { flange: true })) }, { ex: [0, -420, 0] });

  const f = model.sides('chassi', apart.cornerFront);
  const armShape = [[-46, 392], [38, 392], [70, 470], [150, 470], [270, 384], [330, 392], [326, 440], [200, 560], [74, 700], [34, 752], [-20, 752], [-34, 700], [-44, 560]];
  f.add('lankarm_fram', 'Länkarm fram', { iron: mv(extrude(armShape, 26, { axis: 'y', r: 22, bevel: 7, holes: [disc(40, 560, 34), disc(150, 520, 22), disc(10, 650, 20)] }), 0, 226, 0) }, { ex: [0, -330, 60], info: 'Styr hjulets undersida. Sitter i två bussningar mot ramen och en kulled ytterst.' });
  f.add('lankarm_bussning_1', 'Länkarmsbussning, främre', { rubber: mv(cyl(27, 60, 'x'), -4, 226, 396), steel: mv(cyl(9, 78, 'x'), -4, 226, 396) }, { ex: [-120, -330, -140], info: 'Gummibussning. Vanlig slitdel om framvagnen knackar eller drar snett.' });
  f.add('lankarm_bussning_2', 'Länkarmsbussning, bakre', { rubber: mv(cyl(36, 48, 'y'), 300, 226, 404), steel: mv(cyl(10, 62, 'y'), 300, 226, 404) }, { ex: [120, -330, -140] });
  f.add('kulled_fram', 'Kulled', { steel: [mv(cyl(17, 34, 'y'), 6, 240, 728), mv(ball(15), 6, 266, 728), rod([6, 266, 728], [6, 310, 728], 9)], rubber: mv(lathe([[10, 0], [22, 4], [24, 16], [13, 28], [10, 28]], { axis: 'y', seg: 24 }), 6, 252, 728) }, { ex: [0, -170, 110] });

  // Steering knuckle
  const cy = FRONT.y;
  const knuckle = [
    mv(ring(56, 40, 58, 'z', { seg: 40 }), 0, cy, 742),
    loft([[6, 256, 728, 44, 40], [4, 290, 734, 40, 44], [0, 330, 742, 70, 40]].map(([x, y, z, a, b]) => atY(y, rrect(a, b, 10, x, z)))),
    loft([[0, 350, 742, 76, 40], [2, 396, 716, 52, 44], [6, 440, 688, 46, 50], [10, 500, 672, 58, 60]].map(([x, y, z, a, b]) => atY(y, rrect(a, b, 12, x, z)))),
    sweep([[30, 316, 740], [80, 300, 728], [150, 296, 712]], rrect(28, 26, 8), { smooth: 10 }),
    mv(cyl(18, 30, 'y'), 156, 296, 710),
    sweep([[-20, 366, 744], [-70, 386, 744], [-104, 392, 742]], rrect(26, 24, 6), { smooth: 8 }),
    sweep([[-20, 276, 744], [-70, 256, 744], [-104, 262, 742]], rrect(26, 24, 6), { smooth: 8 }),
  ];
  f.add('hjulspindel_fram', 'Hjulspindel fram', { alu: knuckle }, { ex: [0, 0, 60], info: 'Håller ihop hjullager, länkarm, fjäderben, styrstag och bromsok.' });
  f.add('hjullager_fram', 'Hjullager fram', { steel: [mv(ring(39, 30, 46, 'z', { seg: 40 }), 0, cy, 742), mv(ring(28, 20, 46, 'z', { seg: 36 }), 0, cy, 742), mv(ring(31, 27, 3, 'z', { seg: 36 }), 0, cy, 766)] }, { ex: [0, 0, 190], info: 'Dubbelradigt kullager. Muller som ökar med farten är ett vanligt tecken på slitage.' });
  const hubGeo = (x, y, z) => [mv(lathe([[13, -46], [20, -46], [20, -8], [33, -4], [68, -2], [70, 6], [68, 10], [32, 12], [30, 34], [13, 34], [13, -46]], { axis: 'z', seg: 40 }), x, y, z), bolts(Array.from({ length: 5 }, (_, i) => [x + 54 * Math.cos(((126 + 72 * i) * Math.PI) / 180), y + 54 * Math.sin(((126 + 72 * i) * Math.PI) / 180), z - 2]), 12, 8, '-z')];
  f.add('hjulnav_fram', 'Hjulnav fram', { steel: hubGeo(0, cy, 782) }, { ex: [0, 0, 320], info: 'Här skruvas bromsskivan och fälgen fast.' });

  // Strut
  const foot = [10, 440, 668];
  const head = [34, 884, 594];
  const strut = f.sides([0, 760, -60]);
  strut.add('stotdampare_fram', 'Stötdämpare fram', { black_steel: [aim(cyl(26, 210, 'y').translate(0, 105, 0), foot, head), aim(mv(lathe([[26, 0], [66, 6], [74, 20], [70, 20], [60, 12], [26, 8]], { axis: 'y', seg: 36 }), 0, 176, 0), foot, head)], steel: aim(mv(cyl(11, 250, 'y'), 0, 320, 0), foot, head) }, { ex: [0, -160, 0], info: 'Dämpar fjäderns rörelser. Bildar tillsammans med fjädern ett fjäderben (McPherson).' });
  strut.add('fjader_fram', 'Spiralfjäder fram', { black_steel: aim(mv(coil(66, 6.5, 218, 5.2, { r2: 58 }), 0, 188, 0), foot, head) }, { ex: [0, 60, 60] });
  strut.add('dammskydd_fram', 'Dammskydd och genomslagsgummi', { rubber: aim(mv(bellows(27, 25, 150, 8), 0, 220, 0), foot, head), yellow: aim(mv(bellows(20, 17, 60, 3), 0, 366, 0), foot, head) }, { ex: [0, 200, -60] });
  strut.add('fjaderbenslager', 'Fjäderbenslager', { rubber: aim(mv(lathe([[12, 0], [62, 0], [66, 8], [58, 18], [34, 30], [12, 30]], { axis: 'y', seg: 36 }), 0, 414, 0), foot, head), steel: aim(mv(ring(66, 56, 5, 'y'), 0, 410, 0), foot, head) }, { ex: [0, 380, 0], info: 'Övre fäste med lager, så att fjäderbenet kan vridas när du styr.' });

  // Anti-roll bar
  sub.add('krangningshammare_fram', 'Krängningshämmare fram', { black_steel: pipe([[92, 330, -640], [170, 316, -600], [262, 300, -500], [286, 296, -360], [286, 296, 360], [262, 300, 500], [170, 316, 600], [92, 330, 640]], 11.5, { smooth: 70, radial: 12 }), rubber: both(mv(cyl(22, 40, 'z'), 286, 296, 320)), steel: both(mv(extrude([[-34, -14], [34, -14], [34, -8], [22, -8], [18, 22], [-18, 22], [-22, -8], [-34, -8]], 30, { r: 4 }), 286, 292, 320)) }, { ex: [240, 260, 0], info: 'Fjädrande stång som minskar lutningen i kurvor.' });
  f.add('krangningsstag_fram', 'Krängningshämmarstag fram', { steel: [rod([92, 338, 644], [70, 560, 654], 6), mv(ball(12), 92, 336, 644), mv(ball(12), 70, 562, 654)] }, { ex: [140, 60, 0], info: 'Liten länk som ofta är orsaken när framvagnen skramlar.' });

  // ================================================================ steering
  const st = model.group('chassi', apart.steeringRack);
  st.add('styrvaxel', 'Styrväxel', { alu: [mv(cyl(28, 560, 'z', { seg: 28 }), 214, 312, 0), mv(cyl(34, 70, 'z'), 214, 312, 236), aim(cyl(26, 110, 'y').translate(0, 44, 0), [214, 312, 236], [262, 420, 262]), both(mv(box(64, 40, 34, 8), 214, 296, 190))], steel: [pipe([[214, 344, 214], [214, 360, 120], [214, 352, -60], [214, 340, -120]], 5), pipe([[226, 344, 214], [230, 366, 160], [228, 356, 60], [226, 342, 20]], 5)] }, { info: 'Kuggstång med hydraulisk hjälp. Gör om rattens vridning till en rörelse i sidled.' });
  st.pair('styrstag', 'Styrstag', { steel: rod([214, 312, 286], [168, 300, 640], 8), rubber: aim(bellows(30, 17, 160, 9), [214, 312, 280], [193, 306, 440]) }, { ex: [0, 0, 170] });
  st.pair('styrled', 'Styrled', { steel: [rod([172, 301, 612], [160, 298, 690], 11), mv(cyl(17, 28, 'y'), 156, 296, 708), rod([156, 300, 708], [156, 340, 708], 8)], rubber: mv(lathe([[9, 0], [18, 3], [19, 12], [11, 20], [9, 20]], { axis: 'y', seg: 20 }), 156, 308, 708) }, { ex: [0, 0, 330], info: 'Yttre styrleden kontrolleras vid besiktningen. Glapp gör att bilen vandrar på vägen.' });
  st.add('styrpump', 'Elhydraulisk servopump', { plastic: [mv(lathe([[0, 0], [52, 0], [56, 10], [56, 92], [40, 104], [0, 104]], { axis: 'y', seg: 32 }), -470, 330, -470)], alu: [mv(cyl(44, 86, 'y'), -470, 286, -470), mv(box(80, 46, 60, 6), -470, 250, -470)] }, { ex: [-260, 60, -260], info: 'Ger tryck åt styrservon.', page: 363 });
  st.add('servoror', 'Rör och slangar till styrservon', { rubber: pipe([[-430, 300, -440], [-300, 260, -430], [-40, 262, -420], [150, 290, -330], [214, 350, -100], [240, 380, 160], [236, 400, 240]], 8), steel: pipe([[-440, 276, -430], [-300, 244, -414], [-40, 246, -404], [140, 270, -300], [200, 334, -60], [226, 372, 180], [226, 392, 240]], 5) }, { ex: [0, 110, 0] });
  const column = model.group('chassi', apart.column);
  column.add('mellanaxel', 'Styraxel med knutar', { steel: [rod([262, 420, 262], [392, 556, 330], 11), mv(ball(19), 262, 420, 262), mv(ball(19), 392, 556, 330), rod([392, 556, 330], [560, 712, 368], 11)] }, { ex: [-420, -380, 0], info: 'Binder ihop rattstången med styrväxeln. Knutarna viker sig vid en krock.' });
  column.add('rattstang', 'Rattstång', { black_steel: [aim(cyl(27, 250, 'y').translate(0, 125, 0), [540, 694, 368], [830, 880, 368]), mv(rot(box(210, 60, 90, 8), 0, 0, 33), 668, 800, 368)], steel: rod([800, 861, 368], [846, 890, 368], 11) }, { ex: [0, 0, 0], page: 82, info: 'Ställbar i höjd och djup med spaken under ratten.' });

  // ================================================================ rear
  const rs = model.group('chassi', apart.subframeRear);
  rs.add('bakram', 'Bakvagnsram', {
    black_steel: [
      sweep([[2660, 330, -450], [2680, 292, -300], [2690, 284, 0], [2680, 292, 300], [2660, 330, 450]], rrect(74, 62, 12), { smooth: 24 }),
      sweep([[2900, 336, -450], [2888, 298, -300], [2880, 290, 0], [2888, 298, 300], [2900, 336, 450]], rrect(64, 58, 12), { smooth: 24 }),
      both(sweep([[2600, 372, 456], [2680, 342, 452], [2890, 342, 452], [2970, 372, 456]], rrect(58, 48, 10), { smooth: 18 })),
    ],
    rubber: both([mv(cyl(30, 50, 'y'), 2600, 392, 456), mv(cyl(30, 50, 'y'), 2970, 392, 456)]),
  }, { info: 'Ram som bär alla länkar i bakvagnen.' });
  const r = model.sides('chassi', apart.cornerRear);
  const ry = REAR.y;
  const link = (a, b, w, h, bush = 22) => [sweep([a, a.map((v, i) => (v + b[i]) / 2 + (i === 1 ? -4 : 0)), b], rrect(w, h, 7), { smooth: 10 }), mv(cyl(bush, 40, 'x'), ...a), mv(cyl(bush, 40, 'x'), ...b)];
  r.add('hjulspindel_bak', 'Hjulspindel bak', { alu: [mv(ring(54, 38, 56, 'z', { seg: 40 }), 2776, ry, 742), loft([[2776, 236, 724, 70, 50], [2776, 280, 740, 80, 46], [2776, 320, 742, 90, 42]].map(([x, y, z, a, b]) => atY(y, rrect(a, b, 12, x, z)))), loft([[2776, 330, 742, 90, 42], [2782, 400, 726, 66, 44], [2790, 470, 700, 50, 46]].map(([x, y, z, a, b]) => atY(y, rrect(a, b, 12, x, z)))), sweep([[2720, ry, 742], [2650, 316, 726], [2560, 312, 706]], rrect(34, 56, 10), { smooth: 12 }), sweep([[2830, 300, 742], [2890, 270, 730]], rrect(30, 34, 8))] }, { ex: [0, 0, 60] });
  r.add('hjullager_bak', 'Hjullager bak', { steel: [mv(ring(37, 29, 44, 'z', { seg: 40 }), 2776, ry, 742), mv(ring(27, 18, 44, 'z', { seg: 36 }), 2776, ry, 742)] }, { ex: [0, 0, 190] });
  r.add('hjulnav_bak', 'Hjulnav bak', { steel: hubGeo(2776, ry, 780) }, { ex: [0, 0, 320] });
  r.add('langsgaende_lank', 'Längsgående länkarm bak', { black_steel: loft([[2262, 356, 640, 10, 70], [2360, 340, 662, 9, 78], [2480, 320, 692, 9, 84], [2600, 314, 706, 12, 74]].map(([x, y, z, w, h]) => atX(x, rrect(w, h, 3, z, y, 2)))), rubber: mv(cyl(34, 50, 'z'), 2262, 356, 640), steel: mv(cyl(9, 70, 'z'), 2262, 356, 640) }, { ex: [-260, -80, 40], info: 'Tar upp krafter i bilens längdriktning, till exempel vid inbromsning.' });
  r.add('ovre_lank', 'Övre länkarm bak', { iron: link([2790, 452, 330], [2790, 470, 690], 34, 26) }, { ex: [0, 230, -120] });
  r.add('fjaderlank', 'Undre länkarm bak', { iron: [mv(extrude([[2800, 300], [2860, 300], [2912, 480], [2912, 610], [2870, 730], [2820, 730], [2780, 610], [2780, 480]], 16, { axis: 'y', r: 20, bevel: 5 }), 0, 236, 0), mv(ring(66, 56, 16, 'y'), 2846, 250, 546), mv(cyl(21, 42, 'x'), 2832, 240, 308), mv(cyl(20, 42, 'x'), 2846, 240, 724)] }, { ex: [40, -260, -60], info: 'Bär fjädern. Den tyngst belastade länken i bakvagnen.' });
  r.add('parallellstag', 'Styrlänk bak', { black_steel: link([2664, 268, 330], [2690, 262, 716], 22, 18, 19) }, { ex: [-110, -190, -60], info: 'Ställer in hjulvinkeln (toe) bak.' });
  r.add('fjader_bak', 'Spiralfjäder bak', { black_steel: mv(coil(56, 6.5, 214, 5, { r2: 50 }), 2846, 250, 546) }, { ex: [30, 210, 20] });
  r.add('fjadersate_bak', 'Fjädersäten bak', { rubber: [mv(ring(60, 34, 12, 'y'), 2846, 470, 546), mv(cyl(22, 60, 'y', { r2: 15 }), 2846, 432, 546)] }, { ex: [30, 420, 20] });
  r.add('stotdampare_bak', 'Stötdämpare bak', { black_steel: rod([2876, 246, 690], [2912, 470, 664], 24, { radial: 20 }), steel: [rod([2912, 470, 664], [2934, 606, 648], 10), mv(cyl(16, 36, 'x'), 2876, 240, 690)], rubber: mv(lathe([[10, 0], [36, 0], [38, 14], [24, 24], [10, 24]], { axis: 'y', seg: 28 }), 2934, 600, 648) }, { ex: [170, 90, 40] });
  rs.add('krangningshammare_bak', 'Krängningshämmare bak', { black_steel: pipe([[2790, 276, -640], [2900, 280, -600], [2988, 318, -480], [2996, 326, -300], [2996, 326, 300], [2988, 318, 480], [2900, 280, 600], [2790, 276, 640]], 9.5, { smooth: 70 }), rubber: both(mv(cyl(19, 34, 'z'), 2996, 326, 280)) }, { ex: [270, 60, 0] });
  r.add('krangningsstag_bak', 'Krängningshämmarstag bak', { steel: [rod([2790, 280, 640], [2784, 372, 660], 5), mv(ball(10), 2790, 278, 640), mv(ball(10), 2784, 374, 660)] }, { ex: [120, 30, -40] });

  // ================================================================ brake hydraulics
  const hy = model.group('bromsar', apart.brakeServo);
  const BZ = 215; // to the right of the battery box
  hy.add('bromsservo', 'Bromsservo', {
    // Two pressed halves, folded together at the rim.
    black_steel: [mv(lathe([[0, -44], [40, -44], [48, -38], [70, -36], [80, -30], [112, -22], [123, 2], [123, 14], [112, 38], [84, 44], [74, 50], [50, 52], [0, 52]], { axis: 'x', seg: 48 }), 286, 760, BZ), mv(ring(128, 118, 9, 'x', { seg: 48 }), 294, 760, BZ)],
    steel: [mv(cyl(6, 90, 'x'), 356, 760, BZ), bolts([[338, 800, BZ - 40], [338, 800, BZ + 40], [338, 720, BZ - 40], [338, 720, BZ + 40]], 8, 24, '+x')],
    plastic: [mv(cyl(9, 26, 'x'), 246, 824, BZ - 25), mv(ring(14, 8, 6, 'x'), 258, 824, BZ - 25)],
  }, { ex: [0, 0, 0], info: 'Använder undertryck från vakuumpumpen för att förstärka kraften från bromspedalen.' });
  hy.add('huvudcylinder', 'Huvudbromscylinder', { alu: [mv(cyl(19, 160, 'x'), 166, 764, BZ), mv(box(60, 26, 60, 5), 214, 764, BZ)], steel: [mv(cyl(5, 16, 'z'), 196, 764, BZ + 25), mv(cyl(5, 16, 'z'), 136, 764, BZ + 25)] }, { ex: [-210, 0, 0], info: 'Delar upp bromstrycket i två separata kretsar.' });
  hy.add('bromsvatskebehallare', 'Behållare för broms- och kopplingsvätska', { tank: mv(loft([atY(0, rrect(130, 62, 12)), atY(30, rrect(150, 78, 14)), atY(66, rrect(150, 78, 14)), atY(78, rrect(120, 60, 12))]), 128, 798, BZ - 14), black_steel: [mv(cyl(27, 18, 'y', { seg: 24 }), 96, 886, BZ - 20), around(mv(box(3, 14, 4, 1), 27, 0, 0), 18, 'y').translate(96, 886, BZ - 20)] }, { ex: [-210, 190, 0], page: 362, info: 'Nås under det runda locket i torpedplåten. Kvalitet DOT 4, cirka 0,6 liter. Nivån ska ligga mellan MIN och MAX.' });
  hy.add('abs_enhet', 'ABS- och antisladdenhet', { alu: mv(box(96, 92, 100, 4), -300, 588, 500), plastic: mv(box(44, 92, 108, 5), -372, 588, 500), black_steel: mv(cyl(26, 74, 'x'), -214, 584, 500), steel: [0, 1, 2, 3, 4, 5].map((k) => mv(cyl(5, 14, 'y'), -332 + (k % 3) * 28, 640, 480 + (k > 2 ? 34 : 0))) }, { ex: [-420, -60, 180], system: 'el', info: 'Reglerar trycket till varje hjul när ABS eller antisladd griper in.', page: 294 });
  const lines = [
    pipe([[-332, 650, 480], [-300, 652, 420], [-190, 652, 262], [30, 680, 250], [120, 740, 246], [136, 764, 246]], 2.4),
    pipe([[-304, 650, 480], [-270, 652, 420], [-180, 652, 270], [40, 676, 258], [176, 740, 250], [196, 764, 246]], 2.4),
    pipe([[-276, 650, 480], [-240, 650, 470], [-140, 560, 500], [-90, 520, 530]], 2.4),
    pipe([[-332, 650, 514], [-250, 640, 524], [-120, 600, 520], [120, 570, 470], [286, 590, 380], [306, 590, 120], [306, 590, -300], [200, 570, -440], [-20, 540, -500], [-90, 520, -530]], 2.4, { smooth: 60 }),
    pipe([[-304, 650, 514], [-240, 640, 512], [60, 560, 480], [330, 380, 410], [470, 224, 380], [560, 196, 368], [900, 188, 362], [1300, 186, 360], [1700, 188, 360], [1880, 194, 362], [1980, 214, 372], [2200, 300, 420], [2560, 416, 470], [2780, 430, 520]], 2.4, { smooth: 70 }),
    pipe([[-276, 650, 514], [-230, 630, 506], [60, 546, 474], [330, 366, 404], [470, 216, 368], [560, 188, 354], [900, 182, 348], [1300, 180, 346], [1700, 182, 346], [1880, 188, 346], [1970, 208, 338], [2160, 290, 300], [2540, 420, 200], [2560, 430, -300], [2620, 426, -460], [2780, 430, -520]], 2.4, { smooth: 80 }),
  ];
  model.group('bromsar', apart.brakePipes).add('bromsror', 'Bromsrör', { copper: lines }, { info: 'Stålrör som leder bromsvätskan till hjulen. Rost på rören är en vanlig anmärkning på äldre bilar.' });
}
