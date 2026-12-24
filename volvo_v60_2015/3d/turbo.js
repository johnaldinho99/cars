// The way of the air through the engine: filter box, turbo, charge air pipes, throttle,
// inlet manifold, exhaust recirculation and particle filter.
// What can be seen with the bonnet open is placed after measurements in photos of the car:
// the turbo and the particle filter sit in front of the engine, the hot charge pipe runs
// from right to left in front of them. What the covers hide is simplified.
import { OIL_CAP, DIPSTICK } from './cover.js';

export function turbo(model, ctx) {
  const { apart, kit } = ctx;
  const { mv, rot, box, cyl, ring, torus, lathe, extrude, disc, rrect, fillet, loft, sweep, pipe, rod, bolts, hoseClamp, aim, around, atX, atZ, lerp, smoothstep, evenly, skinFrom } = kit;
  const { X, CYL, cz, cy, cx, tz } = ctx.engine;
  const engine = model.group('motor', apart.engine);

  // ================================================================ hot side, in front of the engine
  const hot = engine.group([-620, -60, 0]);
  const TX = -385;
  const TY = 700;
  const INLET = -66; // where the exhaust ports meet
  const runners = CYL.map((z) => {
    const at = (k) => lerp(z + 16, INLET, k);
    return pipe([[X - 92, 672, z + 16], [X - 110, 672, at(0.04)], [X - 122, 675, at(0.35)], [X - 128, 681, at(0.8)], [X - 131, 685, INLET]], 16, { smooth: 14, radial: 12 });
  });
  hot.add('grenror', 'Avgasgrenrör', { iron: [runners, CYL.map((z) => mv(box(10, 56, 62, 5), X - 95, 672, z + 16)), mv(box(28, 54, 60, 8), X - 134, 685, INLET)], steel: bolts(CYL.flatMap((z) => [[X - 100, 694, z + 38], [X - 100, 650, z - 6]]), 8, 18, '-x') }, {
    ex: [330, 30, 0], info: 'Samlar avgaserna från alla cylindrar och leder dem till turbon. Sitter på motorns framsida.',
  });
  // Scroll housings: a tube whose radius grows around the wheel.
  const scroll = (R, r0, r1, z) => pipe(Array.from({ length: 30 }, (_, i) => {
    const w = (i / 29) * 2 * Math.PI * 0.94;
    const d = R + lerp(r0, r1, i / 29) * 0.4;
    return [TX + d * Math.cos(w), TY + d * Math.sin(w), z];
  }), (k) => lerp(r0, r1, k), { smooth: 0, radial: 14 });
  // The gases enter through a square flange with a screw in each corner.
  const corners = [[-21, -21], [21, -21], [21, 21], [-21, 21]];
  const inlet = [
    mv(extrude(rrect(58, 58, 11), 9, { axis: 'x', holes: [rrect(30, 30, 9), ...corners.map(([a, b]) => disc(a, b, 4.6, 20))] }), TX + 66, 688, -72),
    loft([[TX + 63, 42, 42, 12], [TX + 48, 36, 40, 14], [TX + 18, 28, 44, 13]].map(([x, w, h, r]) => atX(x, rrect(w, h, r, -72, x > TX + 60 ? 688 : 692)))),
  ];
  hot.add('turbo_turbinhus', 'Turbo, turbinhus', {
    iron: [scroll(34, 9, 21, -70), tz(40, 22, TX, TY, -86, -46), tz(34, 27, TX, TY, -48, -18), tz(39, 27, TX, TY, -19, -11), inlet],
    steel: bolts(corners.map(([a, b]) => [TX + 71, 688 + b, -72 + a]), 7, 18, '+x'),
  }, { ex: [0, 0, 190], info: 'Avgaserna driver turbinhjulet.' });
  hot.add('turbo_lagerhus', 'Turbo, lagerhus', { iron: [cz(30, TX, TY, -136, -88), tz(44, 24, TX, TY, -92, -86), tz(44, 24, TX, TY, -138, -132), cy(9, TX, -112, 726, 754), cy(9, TX, -112, 646, 674)] }, { ex: [0, 0, 0], info: 'Axeln smörjs av motoroljan. Låt motorn gå på tomgång en kort stund efter hård körning.' });
  const elbow = [[-341, 736, -156], [-341, 762, -163], [-347, 782, -192], [-376, 790, -232], [-404, 786, -248], [-421, 770, -250]];
  hot.add('turbo_kompressorhus', 'Turbo, kompressorhus', {
    alu: [scroll(36, 9, 20, -156), tz(44, 24, TX, TY, -168, -136), tz(30, 25, TX, TY, -204, -166), cy(19, TX + 44, -156, 700, 748), pipe(elbow, 19.5, { smooth: 30, radial: 16 }), aim(ring(23, 19, 7, 'y'), elbow[0], elbow[1])],
    steel: bolts(Array.from({ length: 6 }, (_, i) => [TX + 49 * Math.cos((i * Math.PI) / 3 + 0.4), TY + 49 * Math.sin((i * Math.PI) / 3 + 0.4), -136]), 6, 12, '+z'),
  }, { ex: [0, 0, -190], info: 'Trycker in mer luft i motorn, så att den kan förbränna mer bränsle.' });
  const wheel = (z, dir, r0, r1) => [
    aim(lathe([[0, 0], [r0, 0], [r0 * 0.5, 9], [r1 * 0.45, 24], [0, 26]], { axis: 'y', seg: 28 }), [TX, TY, z], [TX, TY, z + dir * 10]),
    around(mv(rot(box(r0 * 0.62, 1.6, 20, 0.3), 0, 24, 0), r0 * 0.56, 0, z + dir * 11), 11).translate(TX, TY, 0),
  ];
  hot.add('turbo_hjul', 'Turbo, turbin- och kompressorhjul', { steel: [wheel(-82, 1, 24, 24), cz(4.5, TX, TY, -192, -46)], alu: wheel(-142, -1, 25, 25) }, { ex: [0, -170, 0], info: 'Hjulen sitter på samma axel och snurrar med mycket högt varvtal.' });
  hot.add('turbo_stalldon', 'Turbo, ställdon', { black_steel: [mv(cyl(26, 32, 'y', { seg: 28 }), TX + 40, 622, -150), rod([TX + 40, 638, -150], [TX + 20, 664, -100], 3.5), mv(box(50, 6, 34, 2), TX + 34, 642, -146)] }, { ex: [60, -90, -150], info: 'Reglerar turbotrycket.' });
  hot.add('turbo_oljeror', 'Oljerör till turbon', { steel: [pipe([[TX, 756, -112], [TX + 14, 772, -118], [X - 118, 742, -204], [X - 84, 700, -206]], 4), pipe([[TX, 644, -112], [TX + 4, 600, -140], [X - 150, 520, -150], [X - 118, 462, -150]], 8)] }, { ex: [90, 130, 40] });

  // Pressed aluminium sheet over the turbine and the top of the filter, with an opening for the sensor.
  const front = [[-364, 794], [-392, 802], [-420, 801], [-446, 793], [-466, 778], [-478, 760], [-483, 740], [-482, 716], [-475, 688], [-464, 658], [-451, 628], [-439, 600], [-431, 576], [-427, 556]];
  const profile = evenly(front, 7);
  const swell = [[-176, 0.76], [-172, 0.88], [-160, 0.965], [-138, 1], [-60, 1.004], [30, 1], [62, 0.97], [76, 0.88], [80, 0.76]];
  const at = (u, v) => {
    const s = v * (swell.length - 1);
    const i = Math.min(Math.floor(s), swell.length - 2);
    const [z, k] = [0, 1].map((c) => lerp(swell[i][c], swell[i + 1][c], s - i));
    const j = Math.min(Math.floor(u * (profile.length - 1)), profile.length - 2);
    const p = [0, 1].map((c) => lerp(profile[j][c], profile[j + 1][c], u * (profile.length - 1) - j));
    const rib = 2.4 * Math.max(0, Math.cos(((z + 48) / 42) * Math.PI)) ** 3 * smoothstep(690, 660, p[1]);
    return [-372 + (p[0] + 372) * k - rib, 672 + (p[1] - 672) * k, z];
  };
  const shield = skinFrom(at, profile.length - 1, 48, { flip: true });
  hot.add('turbo_varmeskold', 'Värmesköld över turbon', {
    shield: shield.cut((x, y, z) => 21 - Math.hypot((z + 152) * 0.8, y - 594), { edge: 6 }),
    zinc: [[-421, 588, -108], [-478, 742, -120], [-470, 706, 48]].map(([x, y, z]) => mv(rot(mv(lathe([[0, 0], [15, 0], [13, 4], [8, 5], [8, 8], [0, 9]], { seg: 24 }), 0, 0, 0), 0, 0, 90 + (y > 700 ? 0 : -20)), x, y, z)),
  }, { ex: [-260, 120, 0], info: 'Aluminiumplåt som skyddar slangar och kablar framför motorn från turbons värme.' });

  // Catalyst and filter in one can, standing in front of the engine block.
  const top = [-366, 614, -58];
  const foot = [-402, 236, -72];
  const can = lathe([[27, 0], [31, 0], [36, 14], [67, 44], [67, 152], [63, 156], [63, 170], [67, 174], [67, 322], [38, 360], [30, 372], [27, 372]], { axis: 'y', seg: 40 });
  hot.add('partikelfilter', 'Katalysator och partikelfilter', {
    exhaust: [aim(can, top, foot), pipe([[TX, TY, -11], [TX, TY - 2, 14], [TX + 4, 678, 34], [TX + 12, 646, 18], [TX + 18, 626, -28], [TX + 19, 616, -52]], (k) => lerp(28, 31, k), { smooth: 24, radial: 16 })],
    steel: [aim(mv(ring(71, 65, 14, 'y', { seg: 40 }), 0, 163, 0), top, foot), aim(ring(38, 28, 9, 'y'), [TX, TY, -10], [TX, TY, 0]), rod([-441, 540, -96], [-462, 546, -104], 8), rod([-452, 372, -40], [-476, 376, -32], 8), [-22, 22].map((z) => mv(box(54, 5, 26, 1.5), -322, 470, -62 + z * 1.6))],
  }, { ex: [0, -330, 0], system: 'avgas', page: 307, info: 'Samlar upp sot som bränns bort automatiskt på 10–20 minuter när motorn är varm. Många korta körningar i kyla kan göra att det inte hinner bli klart.' });
  hot.add('lambdasond', 'Lambdasond', {
    steel: [aim(cyl(11, 13, 'y', { seg: 6 }), [-436, 593, -152], [-460, 604, -156]), aim(mv(cyl(8, 34, 'y'), 0, 22, 0), [-436, 593, -152], [-460, 604, -156])],
    plastic: aim(mv(cyl(6, 16, 'y'), 0, 44, 0), [-436, 593, -152], [-460, 604, -156]),
    blue: pipe([[-474, 612, -160], [-498, 632, -164], [-513, 676, -166], [-506, 716, -176], [-470, 700, -262], [-440, 640, -262]], 3.4, { smooth: 30 }),
  }, { ex: [-420, -40, -160], system: 'el', info: 'Mäter syret i avgaserna. Sitter i en öppning i värmeskölden.' });
  // Pressure sensor on the filter box, with one hose from each side of the filter.
  hot.add('avgastempgivare', 'Avgas- och trycksensorer', {
    plastic: [mv(box(22, 30, 62, 4), -468, 748, 342), mv(box(30, 26, 26, 4), -478, 736, 380), mv(cyl(5, 26, 'y'), -470, 722, 326), mv(cyl(5, 26, 'y'), -470, 722, 352)],
    rubber: [pipe([[-470, 722, 326], [-492, 690, 300], [-524, 678, 240], [-534, 672, 160], [-528, 660, 80], [-505, 620, -10], [-472, 556, -92], [-458, 545, -103]], 7.5, { smooth: 60, radial: 12 }), pipe([[-470, 722, 352], [-496, 682, 330], [-540, 664, 262], [-550, 656, 160], [-542, 640, 60], [-520, 520, -16], [-486, 392, -30], [-470, 375, -34]], 7.5, { smooth: 60, radial: 12 })],
    steel: [rod([-441, 540, -96], [-470, 551, -106], 5), rod([-452, 372, -40], [-482, 377, -31], 5), rod([-428, 470, -120], [-446, 474, -146], 5)],
    orange: pipe([[-446, 474, -146], [-470, 520, -190], [-505, 640, -120], [-508, 690, -90]], 3.4, { smooth: 24 }),
  }, { ex: [-560, 60, 60], system: 'el', info: 'Mäter temperatur och tryckskillnad över partikelfiltret, så att motorn vet när det behöver renas.' });

  // ================================================================ filter box, in the left front corner of the engine bay
  const a = model.group('motor', apart.intake);
  const plan = [[-200, 350, 26], [-214, 648, 30], [-318, 656, 30], [-428, 560, 26], [-428, 313, 16], [-366, 310, 16], [-318, 326, 20]];
  const mid = [-318, 480];
  /** The outline of the box, drawn in by some mm. y is a height or a function of place. */
  const outline = (inset, y) => fillet(plan.map(([x, z, r]) => {
    const d = Math.hypot(x - mid[0], z - mid[1]);
    return [x + ((mid[0] - x) / d) * inset, z + ((mid[1] - z) / d) * inset, r];
  }), 0).map(([x, z]) => [x, typeof y === 'function' ? y(x, z) : y, z]);
  const lidTop = (x, z) => 845 + 0.185 * (x + 211) - 0.08 * (z - 356);
  const boxRibs = [[-429, [340, 372, 404, 436, 500, 532]]].flatMap(([x, list]) => list.map((z) => sweep([[x + 6, 742, z], [x + 26, 664, z]], [[-4, -1.6], [4, -1.6], [4, 1.6], [-4, 1.6]], { up: [0, 0, 1] })));
  const clips = [[-436, 745, 466], [-436, 745, 340], [-376, 744, 616], [-204, 746, 500]];
  a.add('luftfilterhus_nedre', 'Luftfilterhus, nedre', {
    plastic: [loft([outline(40, 656), outline(32, 664), outline(12, 736), outline(2, 742), outline(0, 745), outline(0, 752)]), boxRibs, clips.map(([x, y, z]) => mv(cyl(8, 16, 'y'), x, y - 6, z))],
  }, { ex: [-160, -60, 160], page: 356 });
  // The filter follows the box, with the corner towards the headlamp cut off.
  const element = (inset) => outline(inset, 0).map(([x, , z]) => [x, z]);
  const within = kit.polygon(element(24));
  const pleats = Array.from({ length: 23 }, (_, i) => {
    const x = -408 + i * 8.6;
    const zs = Array.from({ length: 90 }, (_, k) => 300 + k * 4).filter((z) => within(x, z) < 0);
    return mv(rot(box(3, 30, zs.at(-1) - zs[0], 0.5), 0, 0, i % 2 ? 9 : -9), x, 756, (zs[0] + zs.at(-1)) / 2);
  });
  a.add('luftfilter', 'Luftfilter', { orange: mv(extrude(element(12), 9, { axis: 'y', holes: [element(22)] }), 0, 755, 0), white: pleats }, { ex: [-160, 90, 160], info: 'Stoppar damm innan luften når turbon. Byts enligt serviceprogrammet.' });
  // The outlet: round at the clamp, wide where it meets the lid.
  const oval = (c, u, v, n = 32) => Array.from({ length: n }, (_, i) => {
    const w = (i / n) * 2 * Math.PI;
    return c.map((p, k) => p + u[k] * Math.cos(w) + v[k] * Math.sin(w));
  });
  const neck = [-350, 764, 292];
  const outlet = loft([oval([-350, 764, 276], [44, 0, 0], [0, 44, 0]), oval(neck, [44, 0, 0], [0, 44, 0]), oval([-338, 767, 318], [57, 0, -7], [0, 45, 0]), oval([-318, 770, 352], [82, 0, -20], [0, 46, 0]), oval([-306, 772, 392], [96, 0, -30], [0, 42, 0])], { crease: 30 });
  a.add('luftfilterhus_ovre', 'Luftfilterhus, övre', {
    plastic: [
      loft([outline(0, 753), outline(0, 759), outline(5, 762), outline(9, (x, z) => lidTop(x, z) - 24), outline(15, (x, z) => lidTop(x, z) - 9), outline(30, lidTop)], { crease: 24 }), outlet,
      mv(cyl(5, 20, 'y'), -382, 800, 349), mv(ring(13, 9, 10, 'y'), -382, 795, 349),
    ],
    steel: bolts(clips.map(([x, y, z]) => [x, y + 8, z]), 7, 16),
  }, { ex: [-160, 240, 160], info: 'Locket till luftfiltret. Utloppet till höger går till turbon.' });
  a.add('luftmassamatare', 'Luftmassemätare', { plastic: [mv(box(52, 12, 30, 3), -316, 812, 290), mv(box(34, 26, 24, 3), -312, 826, 290), mv(box(26, 18, 22, 3), -288, 830, 290), mv(rot(box(26, 40, 5, 1), 0, 0, 0), -318, 792, 290)], steel: bolts([[-338, 818, 290], [-294, 818, 282]], 5, 10) }, { ex: [60, 330, 120], system: 'el', info: 'Mäter hur mycket luft motorn suger in, så att rätt mängd diesel sprutas in.' });

  // Bellows at the filter box, then a smooth duct under the cover, over the manifold and down to the turbo.
  const folds = [[-352, 763, 274], [-360, 760, 244], [-374, 757, 214], [-396, 756, 182], [-424, 757, 152]];
  const wave = (k) => {
    const n = 7;
    const t = Math.max(0, (k - 0.16) / 0.84);
    return lerp(43, 37, k) + (k < 0.16 ? 0 : 6 * Math.sin(t * n * 2 * Math.PI - Math.PI / 2) + 3);
  };
  const duct = [[-424, 757, 152], [-420, 764, 128], [-390, 780, 100], [-348, 796, 60], [-318, 804, 0], [-306, 806, -90], [-306, 806, -190], [-314, 792, -240], [-340, 756, -258], [-368, 722, -246], [TX, 702, -226], [TX, TY, -204]];
  a.add('insugsslang', 'Insugsslang till turbon', {
    rubber: [pipe(folds, wave, { smooth: 98, radial: 20 }), pipe(duct, (k) => lerp(35, 28, Math.min(1, k * 3)), { smooth: 70, radial: 20 })],
    zinc: [hoseClamp([-351, 764, 279], [-350, 764, 292], 44.5, 60), hoseClamp([-421, 763, 132], [-418, 766, 122], 35.5, 20), hoseClamp([TX, 701, -212], [TX, TY, -200], 29, 90)],
  }, { ex: [120, 420, 60], info: 'Leder den filtrerade luften in under motorkåpan till turbons kompressor.' });
  a.add('vevhusventilation', 'Vakuumslang till luftfilterhuset', { rubber: pipe([[-214, 812, 40], [-216, 790, 130], [-248, 776, 200], [-258, 777, 220], [-269, 782, 240], [-280, 792, 260], [-280, 806, 290], [-290, 832, 316], [-330, 846, 338], [-366, 832, 348], [-382, 812, 349]], 6.5, { smooth: 90, radial: 12 }) }, { ex: [160, 620, 100], info: 'Går från motorns ovansida till en nippel på luftfilterhusets lock.' });
  a.add('luftintagsror', 'Luftintag vid fronten', { plastic: sweep([[-716, 690, 300], [-660, 692, 330], [-590, 690, 366], [-510, 692, 410], [-430, 698, 440]], rrect(104, 46, 18), { smooth: 18 }) }, { ex: [-420, 160, 130] });

  // ================================================================ charge air: from the turbo to the cooler and back to the engine
  const warm = [[-421, 770, -250], [-442, 740, -246], [-470, 725, -226], [-489, 719, -200], [-504, 722, -160], [-511, 725, -100], [-509, 726, -40], [-502, 722, 20], [-491, 715, 80], [-483, 711, 118]];
  const bend = [[-485, 712, 108], [-480, 708, 138], [-472, 700, 170], [-463, 678, 206], [-463, 646, 234], [-478, 590, 272], [-524, 490, 316], [-604, 384, 358], [-700, 330, 366]];
  a.add('laddluftror_varm', 'Laddluftrör från turbon', {
    plastic: pipe(warm, 24, { smooth: 60, radial: 20 }),
    rubber: pipe(bend, 25.5, { smooth: 60, radial: 18 }),
    zinc: [hoseClamp(warm[0], warm[1], 25, 200), hoseClamp([-483, 711, 119], [-481, 709, 130], 27, 60), hoseClamp([-692, 332, 366], [-700, 330, 366], 27)],
  }, { ex: [-500, -330, 160], info: 'Leder den varma luften från turbon, framför motorn, till laddluftkylarens vänstra sida.' });
  const cold = [[-409, 762, -326], [-411, 740, -328], [-412, 700, -331], [-418, 650, -336], [-440, 602, -343], [-500, 556, -354], [-600, 526, -364], [-700, 520, -366]];
  a.add('laddluftror_kall', 'Laddluftrör till motorn', {
    rubber: [pipe(cold, 24.5, { smooth: 60, radial: 18 }), aim(ring(27, 23, 12, 'y'), [-412, 706, -330], [-412, 690, -332])],
    zinc: [hoseClamp([-410, 750, -327], [-411, 740, -328], 25.5, 210), hoseClamp([-692, 520, -366], [-700, 520, -366], 27)],
  }, { ex: [-420, -330, -420], info: 'Leder den kylda luften från laddluftkylarens högra sida upp till spjällhuset.' });

  // Throttle at the right front corner of the cover, and the duct across the engine to the manifold.
  const cool = engine.group([60, 560, -330]);
  const HX = -408;
  cool.add('spjallhus', 'Spjällhus', {
    alu: [cz(31, HX, 768, -384, -314, { seg: 32 }), mv(ring(27, 21, 26, 'y'), -409, 748, -326), mv(box(66, 9, 58, 3), -409, 762, -326), mv(box(40, 34, 40, 5), HX + 26, 780, -352), mv(ring(24, 17, 14, 'x'), HX + 48, 788, -372), around(mv(box(8, 8, 60, 2), 30, 0, 0), 5).translate(HX, 768, -350)],
    grey: cz(34, HX, 768, -394, -384, { seg: 32 }),
    steel: [bolts([0, 1, 2, 3, 4].map((i) => [HX + 27 * Math.cos(i * 1.2566 + 0.5), 768 + 27 * Math.sin(i * 1.2566 + 0.5), -394]), 5, 12, '-z'), bolts([[-436, 767, -302], [-382, 767, -302], [-436, 767, -350]], 6, 14)],
    plastic: mv(box(30, 24, 26, 4), HX - 10, 796, -330),
  }, { ex: [-520, -40, 0], info: 'Används på dieseln för att styra avgasåterföringen och stänga av motorn mjukt.' });
  cool.add('insugskanal', 'Insugskanal över motorn', {
    plastic: sweep([[HX + 48, 790, -374], [-332, 808, -381], [-290, 828, -384], [-240, 835, -384], [-140, 833, -382], [-92, 820, -374], [-52, 792, -356], [-34, 772, -340]], rrect(40, 42, 16), { smooth: 40 }),
    rubber: aim(ring(27, 21, 20, 'y'), [HX + 50, 790, -374], [-332, 808, -381]),
  }, { ex: [0, 180, 0], info: 'Leder luften från spjällhuset till insugsröret på motorns baksida. Ligger under motorkåpan och är förenklad.' });

  // ================================================================ inlet manifold, towards the bulkhead
  const air = engine.group([440, 420, 0]);
  const MX = X + 150;
  air.add('insugsror', 'Insugsrör', { plastic: [loft([-372, -350, -80, -52].map((z, k) => atZ(z, rrect([56, 72, 72, 56][k], [54, 70, 70, 54][k], 22, MX, 762)))), CYL.map((z) => sweep([[MX - 24, 752, z - 16], [X + 112, 722, z - 16], [X + 91, 686, z - 16], [X + 82, 677, z - 16]], rrect(34, 38, 12), { smooth: 10 })), CYL.map((z) => mv(box(9, 60, 62, 4), X + 84, 678, z - 16))] }, { ex: [0, 0, 0], info: 'Fördelar luften jämnt till alla cylindrar.' });
  air.add('laddtryckgivare', 'Givare för laddtryck och lufttemperatur', { plastic: [mv(box(24, 24, 46, 4), MX, 810, -150), cy(6, MX, -150, 780, 800)] }, { ex: [0, 170, 0], system: 'el' });
  const egr = engine.group([40, 420, 420]);
  egr.add('egr_ventil', 'EGR-ventil', { alu: [cy(24, -438, 92, 706, 760), mv(box(50, 40, 44, 7), -424, 700, 84), mv(ring(30, 22, 8, 'y'), -438, 764, 92)], plastic: [cy(22, -438, 92, 768, 786, { seg: 28 }), mv(box(26, 14, 30, 4), -416, 778, 92)], steel: bolts([[-458, 768, 104], [-420, 768, 74]], 6, 12) }, { ex: [-560, 60, 0], info: 'Leder tillbaka en del av avgaserna till insuget för att minska kväveoxiderna. Kan sota igen vid mycket småkörning.' });
  egr.add('egr_kylare', 'EGR-kylare', { steel: [cx(27, 690, 50, X - 200, X - 24, { seg: 28 }), mv(ring(32, 27, 8, 'x'), X - 196, 690, 50), mv(ring(32, 27, 8, 'x'), X - 28, 690, 50), cy(8, X - 60, 50, 714, 738), cy(8, X - 160, 50, 640, 666)] }, { ex: [-130, 0, 40], info: 'Kyler avgaserna innan de blandas med insugsluften.' });
  egr.add('egr_ror', 'EGR-rör', { steel: [pipe([[X - 134, 706, -40], [X - 150, 720, 0], [X - 200, 716, 40], [-410, 704, 74]], 12, { smooth: 20, radial: 12 }), pipe([[-424, 690, 62], [-400, 688, 52], [X - 200, 690, 50]], 14, { smooth: 10, radial: 12 }), pipe([[X - 24, 690, 50], [X + 20, 700, 48], [X + 96, 744, 30], [MX - 14, 758, 0], [MX, 762, -52]], 14, { smooth: 24, radial: 12 })] }, { ex: [60, -120, 0] });
  egr.add('vakuumpump', 'Vakuumpump', { alu: [cz(38, X - 16, 778, -30, 12, { seg: 32 }), mv(box(46, 60, 26, 6), X - 34, 768, -4)], plastic: cx(8, 800, 0, X + 14, X + 62), rubber: pipe([[X + 58, 800, 0], [X + 76, 802, 40], [-174, 806, 150], [-161, 821, 239], [-120, 850, 258], [-50, 872, 248], [6, 867, 225], [120, 846, 178], [200, 828, 180], [236, 824, 190]], 9, { smooth: 70, radial: 12 }) }, { ex: [150, 60, 40], info: 'Drivs av kamaxeln och ger undertryck till bromsservon.' });
  egr.add('termostathus', 'Termostathus', { plastic: [mv(box(76, 70, 46, 10), X + 4, 650, -8), pipe([[X - 10, 676, 12], [X - 14, 690, 40], [X - 12, 700, 86]], 17, { smooth: 10, radial: 14 }), cx(12, 660, -8, X + 40, X + 104)], brass: cz(20, X + 4, 654, 16, 28) }, { ex: [40, -90, 170], system: 'kylning', info: 'Termostaten öppnar mot kylaren först när motorn är varm.' });

  // ================================================================ the two things you reach through the holes in the cover
  const [ox, oz] = OIL_CAP;
  engine.add('oljepafyllning', 'Oljepåfyllningslock', {
    black_steel: [cy(28, ox + 5, oz - 2, 800, 832, { seg: 28 }), lathe([[0, 0], [31, 0], [32, 3], [32, 12], [29, 16], [0, 17]], { seg: 32 }).translate(ox + 5, 834, oz - 2), around(mv(box(4, 11, 5, 1), 32, 0, 0), 14, 'y').translate(ox + 5, 842, oz - 2), mv(box(12, 11, 50, 3), ox + 5, 855, oz - 2)],
    yellow: [mv(box(3, 1.4, 34, 0.4), ox - 14, 851.4, oz - 2), mv(box(5, 1.4, 12, 0.4), ox + 20, 851.4, oz - 2)],
  }, { ex: [0, 1050, 0], page: 358, info: 'Här fylls motorolja på.' });
  const [dx, dz] = [DIPSTICK[0] + 2, DIPSTICK[1] - 3];
  engine.add('oljesticka', 'Oljesticka med rör', {
    black_steel: pipe([[-292, 444, -248], [-306, 500, -258], [-352, 574, -264], [-404, 640, -254], [-424, 698, -228], [-420, 738, -214], [-398, 776, -202], [-388, 790, -198]], 4.6, { smooth: 50 }),
    yellow: [mv(torus(10.5, 4, 'x', { seg: 28, radial: 10 }), dx, 809, dz), rod([-388, 788, -198], [dx, 800, dz], 6)],
  }, { ex: [-300, 1090, 0], page: 358, info: 'Kontrollera nivån på plant underlag med avstängd motor. Den ska ligga mellan MIN och MAX.' });
}
