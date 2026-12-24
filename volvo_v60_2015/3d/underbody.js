// Exhaust system and fuel system.

export function underbody(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { mv, box, cyl, ring, lathe, extrude, rrect, disc, sweep, loft, pipe, rod, both, aim, around, torus, atX, atZ, skinFrom, smoothstep, lerp, bellows } = kit;

  // ================================================================ exhaust
  const ex = model.group('avgas', apart.exhaust);
  const flange = (r, p, dir) => aim(extrude([...disc(0, 0, r * 1.5, 26)].map(([a, b]) => [a * 1.35, b * 0.92]), 9, { axis: 'y', holes: [disc(0, 0, r, 24)] }), p, dir);
  // The particle filter is part of the engine bay side: catalyst and filter in one can.
  ex.add('partikelfilter', 'Katalysator och partikelfilter', {
    exhaust: aim(lathe([[24, 0], [30, 0], [34, 16], [74, 62], [74, 172], [70, 176], [70, 190], [74, 194], [74, 350], [36, 396], [30, 412], [24, 412]], { axis: 'y', seg: 40 }), [200, 690, -250], [226, 300, -120]),
    steel: [aim(mv(ring(78, 72, 14, 'y', { seg: 40 }), 0, 182, 0), [200, 690, -250], [226, 300, -120]), rod([262, 610, -232], [306, 630, -240], 8), rod([274, 500, -190], [318, 516, -196], 8)],
  }, { ex: [-60, 420, 0], page: 307, info: 'Samlar upp sot som bränns bort automatiskt på 10–20 minuter när motorn är varm. Många korta körningar i kyla kan göra att det inte hinner bli klart.' });
  ex.add('flexror', 'Flexrör', { steel: [aim(bellows(33, 33, 150, 12, 'y', { depth: 0.1 }), [250, 272, -86], [390, 232, -8]), flange(27, [236, 282, -96], [390, 232, -8])] }, { ex: [-60, 160, 0], info: 'Rörligt rörstycke som tar upp motorns vibrationer.' });
  ex.add('avgasror_fram', 'Avgasrör, mellersta', { exhaust: [pipe([[386, 234, -10], [480, 246, 0], [640, 262, 0], [1240, 262, 0]], 27, { smooth: 40, radial: 16 }), flange(27, [398, 234, -8], [480, 246, 0])] }, { ex: [0, 0, 0] });
  const oval = (w, h, n = 28) => Array.from({ length: n }, (_, i) => [(w / 2) * Math.cos((i / n) * 2 * Math.PI), (h / 2) * Math.sin((i / n) * 2 * Math.PI)]);
  ex.add('mellanljuddampare', 'Mellanljuddämpare', { exhaust: mv(loft([[1240, 0.3], [1262, 0.92], [1290, 1], [1560, 1], [1588, 0.92], [1610, 0.3]].map(([x, k]) => atX(x, oval(190 * k, 128 * k)))), 0, 262, 0) }, { ex: [0, -160, 0] });
  ex.add('avgasror_bak', 'Avgasrör över bakaxeln', { exhaust: pipe([[1608, 262, 0], [1860, 262, 0], [2150, 262, 0], [2400, 264, 6], [2500, 286, 40], [2640, 364, 140], [2770, 382, 186], [2960, 364, 196], [3080, 320, 206], [3160, 314, 214]], 26, { smooth: 90, radial: 16 }) }, { ex: [0, 0, 0] });
  ex.add('bakljuddampare', 'Bakre ljuddämpare', { exhaust: [mv(loft([-300, -284, -260, 220, 244, 260].map((z, k) => atZ(z, oval([110, 178, 196, 196, 178, 110][k], [90, 148, 164, 164, 148, 90][k])))), 3262, 312, 0), mv(ring(99, 97, 8, 'z', { seg: 40 }).scale(1, 0.83, 1), 3262, 312, -170), mv(ring(99, 97, 8, 'z', { seg: 40 }).scale(1, 0.83, 1), 3262, 312, 130)] }, { ex: [140, -60, 0], info: 'Rostar ofta först, särskilt på bilar som går korta sträckor.' });
  ex.add('andror', 'Ändrör', {
    exhaust: pipe([[3262, 308, 236], [3262, 307, 330], [3272, 304, 420], [3306, 299, 482], [3366, 294, 512], [3440, 291, 518], [3500, 290, 518]], 25, { smooth: 50, radial: 18 }),
    chrome: mv(lathe([[25, -120], [27, -120], [37, -98], [39, -88], [39, -3], [38, -0.8], [36.5, 0], [35, -0.8], [34.2, -3], [34.2, -100], [25, -112], [25, -120]], { axis: 'x', seg: 48 }), 3604, 290, 518),
    black_steel: mv(cyl(34, 3, 'x', { seg: 36 }), 3512, 290, 518),
  }, { ex: [330, -60, 60], info: 'Rakt rör med kromad mynning, till vänster under stötfångaren.' });
  const hanger = (x, y, z) => [mv(extrude(rrect(34, 52, 14), 16, { axis: 'x', holes: [disc(0, 14, 6, 12), disc(0, -14, 6, 12)] }), x, y, z)];
  ex.add('avgasupphangning', 'Gummifästen, avgassystem', { rubber: [hanger(1210, 340, 60), hanger(1640, 340, -60), hanger(2760, 434, 262), hanger(3190, 418, -240), hanger(3190, 418, 270)], steel: [rod([1210, 326, 60], [1212, 290, 20], 5), rod([1640, 326, -60], [1640, 288, -24], 5), rod([2760, 420, 262], [2764, 388, 204], 5), rod([3190, 404, -240], [3230, 384, -230], 5), rod([3190, 404, 270], [3230, 384, 230], 5)] }, { ex: [0, 260, 0] });
  const shield = skinFrom((u, v) => {
    const x = lerp(520, 1980, v);
    const z = lerp(-190, 190, u);
    return [x, 226 + 150 * (1 - smoothstep(80, 170, Math.abs(z))) + 3 * Math.sin(x / 16), z];
  }, 26, 110);
  ex.add('varmeskold_tunnel', 'Värmesköld i tunneln', { shield: shield.cut(() => -1, { edge: 0 }) }, { ex: [0, 420, 0], info: 'Aluminiumplåt som skyddar golvet från avgasrörets värme.' });
  ex.add('varmeskold_bak', 'Värmesköld över bakre ljuddämparen', { shield: skinFrom((u, v) => [lerp(3130, 3400, v), 408 + 10 * Math.cos((u - 0.5) * 9) * (0.5 - Math.abs(v - 0.5)), lerp(-310, 310, u)], 30, 14).cut(() => -1, { edge: 5 }) }, { ex: [140, 300, 0] });
  ex.add('avgastempgivare', 'Avgas- och trycksensorer', { steel: [rod([306, 630, -240], [330, 640, -246], 6), rod([318, 516, -196], [342, 526, -200], 6)], plastic: [mv(box(46, 40, 30, 5), 330, 744, -300), pipe([[330, 640, -246], [350, 700, -270], [336, 730, -296]], 3), pipe([[342, 526, -200], [366, 640, -260], [342, 730, -306]], 3)] }, { ex: [60, 560, -120], system: 'el', info: 'Mäter temperatur och tryck så att motorn vet när partikelfiltret behöver renas.' });

  // ================================================================ fuel
  const fu = model.group('bransle', apart.fuel);
  const tank = skinFrom((u, v) => {
    // Saddle tank: two halves joined over the exhaust tunnel.
    const a = lerp(-1, 1, u) * Math.PI;
    const x0 = lerp(2030, 2470, v);
    const end = Math.min(1, Math.min(v, 1 - v) * 9) ** 0.5;
    const w = 560 * (0.86 + 0.14 * end);
    const c = Math.cos(a);
    const s = Math.sin(a);
    const p = 0.36;
    const z = w * Math.sign(s) * Math.abs(s) ** p;
    const top = 334 - 8 * Math.cos(z / 46) * 0.4;
    const bottom = 196 + 128 * (1 - smoothstep(90, 190, Math.abs(z)));
    const k = Math.sign(c) * Math.abs(c) ** p;
    const y = lerp((top + bottom) / 2, k > 0 ? top : bottom, Math.abs(k) * (0.45 + 0.55 * end));
    return [x0, y, z];
  }, 120, 30);
  const endCap = (v) => {
    const ring_ = [];
    for (let i = 0; i < 120; i += 3) ring_.push(tank.point(i, v));
    return ring_;
  };
  fu.add('bransletank', 'Bränsletank', { plastic: [tank.cut(() => -1, { edge: 0 }), loft([endCap(0), endCap(0).map(([x, y, z]) => [x - 5, lerp(268, y, 0.94), z * 0.97])]), loft([endCap(30), endCap(30).map(([x, y, z]) => [x + 5, lerp(268, y, 0.94), z * 0.97])])] }, { page: 416, info: 'Rymmer cirka 67 liter diesel. Sadelformad, så att avgasröret kan passera under mitten.' });
  fu.add('tankband', 'Spännband, bränsletank', { zinc: both([sweep([[2030, 342, 330], [2024, 260, 330], [2060, 190, 330], [2250, 184, 330], [2440, 190, 330], [2476, 260, 330], [2470, 342, 330]], [[-18, 0], [18, 0], [18, 2], [-18, 2]], { up: [0, 0, 1] })]) }, { ex: [0, -230, 0] });
  fu.add('tankarmatur', 'Tankarmatur med nivågivare', { plastic: [mv(cyl(62, 14, 'y', { seg: 36 }), 2240, 346, -330), mv(cyl(44, 110, 'y', { seg: 28 }), 2240, 284, -330)], steel: [rod([2280, 270, -330], [2350, 236, -300], 2.2), mv(ring(68, 58, 6, 'y'), 2240, 354, -330)], foam: mv(box(44, 18, 26, 6), 2360, 232, -296) }, { ex: [0, 330, 0], info: 'Suger upp bränslet och mäter hur mycket som finns kvar.' });
  const mouth = ctx.fuelLid; // behind the fuel lid on the right side
  fu.add('pafyllningsror', 'Påfyllningsrör', { plastic: pipe([[2300, 322, -480], [2330, 470, -600], [2400, 640, -700], [2540, 800, -770], [2700, 905, -800], [mouth[0] - 14, mouth[1] - 1, -(mouth[2] - 66)]], 26, { smooth: 40, radial: 16 }), rubber: aim(ring(32, 26, 60, 'y').translate(0, 30, 0), [2301, 330, -486], [2326, 450, -584]) }, { ex: [180, 220, -420], page: 302 });
  const cap = [[mouth[0], mouth[1], -(mouth[2] - 44)], [mouth[0] + 2, mouth[1] + 1, -(mouth[2] + 10)]]; // where it sits and which way it points
  fu.add('tanklock', 'Tanklock', {
    plastic: [cyl(30, 20, 'y'), mv(ring(34, 26, 9, 'y'), 0, 8), around(mv(box(3, 9, 5, 1), 33.6, 8, 0), 26, 'y'), mv(box(54, 14, 10, 4), 0, 16, 0)].map((g) => aim(g, ...cap)),
    rubber: aim(mv(torus(27, 3, 'y'), 0, -8), ...cap),
  }, { ex: [240, 220, -760], page: 302 });
  fu.add('branslefilter', 'Bränslefilter', { plastic: [mv(cyl(46, 118, 'y', { seg: 32 }), 250, 742, 190), mv(cyl(50, 22, 'y', { seg: 32 }), 250, 812, 190)], steel: [rod([232, 826, 190], [232, 848, 190], 6), rod([268, 826, 190], [268, 848, 190], 6)], blue: mv(cyl(10, 24, 'y'), 250, 676, 190) }, { ex: [-120, 2350, 320], page: 305, info: 'Renar dieseln och skiljer av kondensvatten.' });
  fu.add('bransleror', 'Bränsleledningar', { black_steel: [pipe([[2210, 354, -330], [2140, 372, -300], [2000, 300, -286], [1910, 210, -281], [1830, 192, -281], [1500, 188, -286], [1100, 188, -292], [700, 190, -298], [560, 200, -298], [500, 230, -286], [400, 330, -250], [330, 620, -60], [262, 848, 150], [232, 850, 190]], 4, { smooth: 80 }), pipe([[2230, 354, -318], [2150, 376, -286], [2000, 310, -270], [1910, 218, -265], [1830, 200, -265], [1500, 196, -270], [1100, 196, -276], [700, 198, -282], [570, 208, -282], [510, 238, -270], [416, 340, -236], [350, 630, -46], [290, 852, 150], [268, 850, 190]], 4, { smooth: 80 })] }, { ex: [-60, 210, -120], info: 'Matar fram diesel till motorn och tar tillbaka överskottet.' });
}
