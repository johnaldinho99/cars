// Exhaust system and fuel system. The rear silencer, the tailpipe and what holds them are measured in photos
// taken under the car.

export function underbody(model, ctx) {
  const { apart } = ctx;
  const { kit } = ctx;
  const { mv, box, cyl, ring, lathe, curve, extrude, rrect, disc, sweep, loft, pipe, rod, both, aim, around, torus, atX, atZ, skinFrom, smoothstep, lerp, bellows, dim } = kit;

  // ================================================================ exhaust
  const ex = model.group('avgas', apart.exhaust);
  const flange = (r, p, dir) => aim(extrude([...disc(0, 0, r * 1.5, 26)].map(([a, b]) => [a * 1.35, b * 0.92]), 9, { axis: 'y', holes: [disc(0, 0, r, 24)] }), p, dir);
  // From the foot of the particle filter, under the oil pan and the subframe. The route is assumed.
  ex.add('flexror', 'Främre avgasrör med flexrör', {
    exhaust: [pipe([[-402, 238, -72], [-399, 206, -73], [-378, 182, -74], [-330, 173, -75], [-246, 174, -76]], 25, { smooth: 30, radial: 16 }), pipe([[-104, 176, -76], [20, 174, -68], [150, 171, -46], [296, 171, -20]], 25, { smooth: 24, radial: 16 })],
    steel: [aim(bellows(33, 33, 150, 12, 'y', { depth: 0.1 }), [-250, 174, -76], [-100, 176, -76]), flange(26, [-402, 236, -72], [-400, 212, -73]), flange(26, [290, 171, -20], [380, 176, -14])],
  }, { ex: [0, 0, 0], info: 'Leder avgaserna från partikelfiltret bakåt under motorn. Den mjuka biten tar upp motorns vibrationer.' });
  ex.add('avgasror_fram', 'Avgasrör, mellersta', { exhaust: [pipe([[302, 171, -19], [350, 176, -15], [430, 216, -7], [510, 250, 0], [640, 262, 0], [1240, 262, 0]], 26, { smooth: 50, radial: 16 }), flange(26, [302, 171, -19], [380, 178, -14])] }, { ex: [0, 0, 0] });
  const oval = (w, h, n = 28) => Array.from({ length: n }, (_, i) => [(w / 2) * Math.cos((i / n) * 2 * Math.PI), (h / 2) * Math.sin((i / n) * 2 * Math.PI)]);
  ex.add('mellanljuddampare', 'Mellanljuddämpare', { exhaust: mv(loft([[1240, 0.3], [1262, 0.92], [1290, 1], [1560, 1], [1588, 0.92], [1610, 0.3]].map(([x, k]) => atX(x, oval(190 * k, 128 * k)))), 0, 262, 0) }, { ex: [0, -160, 0] });
  ex.add('avgasror_bak', 'Avgasrör över bakaxeln', { exhaust: pipe([[1608, 262, 0], [1860, 262, 0], [2150, 262, 0], [2400, 264, 6], [2500, 286, 40], [2640, 364, 140], [2770, 384, 186], [2960, 374, 190], [3070, 342, 172], [3190, 324, 150]], 26, { smooth: 90, radial: 16 }) }, { ex: [0, 0, 0] });
  // An oval can across the car, which leans a little. Its ends are folded round the plates that close it.
  const LEAN = (7.8 * Math.PI) / 180;
  const can = (z, out = 0) => atZ(z, Array.from({ length: 48 }, (_, i) => {
    const w = (i / 24) * Math.PI;
    const [p, q] = [(139 + out) * Math.cos(w), (77 + out) * Math.sin(w)];
    return [3313 + p * Math.cos(LEAN) - q * Math.sin(LEAN), 330 + p * Math.sin(LEAN) + q * Math.cos(LEAN)];
  }));
  const FOLD = [[2, -2.6], [0.4, -1], [0, 1.4], [2.5, 3], [7, 3], [11, 1.6], [14, 0]]; // [in from the end, out from the can]
  const ends = [[-340, 1], [262, -1]];
  ex.add('bakljuddampare', 'Bakre ljuddämpare', {
    aluminised: loft([...FOLD.map(([a, b]) => can(-340 + a, b)), ...[...FOLD].reverse().map(([a, b]) => can(262 - a, b))], { caps: false }),
    rust: ends.map(([z, d]) => dim(loft([[2, -2.6], [5, -3.4], [29, -3.6], [32, -14], [25, -26], [22, -52]].map(([a, b]) => can(z + d * a, b))), 0.6)),
  }, { ex: [140, -60, 0], info: 'Ligger tvärs under bagagegolvet. Rostar ofta först, särskilt på bilar som går korta sträckor.' });
  ex.add('andror', 'Ändrör', {
    exhaust: [
      pipe([[3340, 322, 232], [3340, 322, 300], [3345, 318, 400], [3357, 314, 436], [3385, 311, 468], [3424, 312, 494], [3470, 313, 510], [3520, 313, 516], [3560, 313, 517]], 26.5, { smooth: 60, radial: 20 }),
      dim(mv(ring(33.4, 32.6, 120, 'x', { seg: 40 }), 3553, 312, 516.5), (x) => lerp(0.03, 0.2, smoothstep(3540, 3613, x))), // the wall inside the tip
    ],
    // In the shade under the bumper, but for the mouth.
    hot_steel: dim(mv(lathe([[33, -12], [33.2, -5], [34.4, -1.6], [36.8, 0], [39.2, -1.4], [40.4, -4.5], [40.5, -12], [40.5, -184], [39.9, -188], [37.6, -190], [34.6, -188.6], [33, -184], [33, -12]], { axis: 'x', seg: 56 }), 3625, 312, 516.5), (x) => lerp(0.24, 0.9, smoothstep(3596, 3624, x))),
    dark: [mv(cyl(24.6, 2, 'x', { seg: 32 }), 3560.4, 313, 517), mv(ring(33, 26, 2, 'x', { seg: 40 }), 3530, 312, 516.5)],
  }, { ex: [330, -60, 60], info: 'Rakt rör av rostfritt stål, till vänster under stötfångaren. Mynningen är 8 cm bred.' });
  // A stay between the tailpipe and the can, and a small shield under the pipe where it comes out.
  ex.add('andror_stag', 'Stag och skärm vid ändröret', {
    rust: [
      sweep([[3376, 275, 261], [3380, 284, 272], [3383, 298, 289], [3383, 316, 311], [3383, 338, 337]], [[-7, 0], [-6, 3.5], [0, 5.5], [6, 3.5], [7, 0], [0, 2.5]], { up: [1, 0, 0], smooth: 20 }),
      mv(extrude([[345, 338], [346, 366], [284, 366], [284, 338, 6], [294, 327, 8], [308, 323, 8], [322, 326]], 2.5, { axis: 'x' }), 3383, 0, 0),
      mv(extrude([[382, 295], [340, 298], [281, 300], [262, 274], [301, 271], [333, 273], [366, 281]], 2.5, { axis: 'x', r: 8 }), 3290, 0, 0),
    ],
  }, { ex: [200, -140, 60], info: 'Håller ändröret på plats mot ljuddämparen.' });
  const hanger = (x, y, z) => [mv(extrude(rrect(34, 52, 14), 16, { axis: 'x', holes: [disc(0, 14, 6, 12), disc(0, -14, 6, 12)] }), x, y, z)];
  /** The bigger blocks at the rear silencer, turned across the car: [middle, up, across]. */
  const block = (z) => mv(extrude([[3382, 372, 20], [3384, 334, 22], [3404, 328, 16], [3440, 334, 24], [3450, 372, 16], [3444, 424, 10], [3386, 424, 10]], 34, { bevel: 3, holes: [disc(3404, 363, 7, 16), disc(3416, 402, 8, 16)] }), 0, 0, z);
  ex.add('avgasupphangning', 'Gummifästen, avgassystem', {
    rubber: [hanger(1210, 340, 60), hanger(1640, 340, -60), hanger(2760, 434, 262)],
    grey: [block(-400), block(371)],
    steel: [
      rod([1210, 326, 60], [1212, 290, 20], 5), rod([1640, 326, -60], [1640, 288, -24], 5), rod([2760, 420, 262], [2764, 388, 204], 5),
      pipe([[3440, 372, -306], [3440, 372, -344], [3422, 366, -366], [3404, 363, -382], [3404, 363, -424]], 6, { smooth: 24 }), pipe([[3352, 344, 330], [3368, 356, 336], [3396, 363, 344], [3404, 363, 356], [3404, 363, 395]], 6, { smooth: 24 }),
      ...[-400, 371].map((z) => [rod([3416, 402, z - 24], [3416, 402, z + 24], 7), mv(box(34, 4, 60, 1), 3416, 428, z)]),
    ],
  }, { ex: [0, 260, 0], info: 'Bär upp ljuddämparen utan att föra över vibrationer till karossen.' });
  const shield = skinFrom((u, v) => {
    const x = lerp(520, 1980, v);
    const z = lerp(-190, 190, u);
    return [x, 226 + 150 * (1 - smoothstep(80, 170, Math.abs(z))) + 3 * Math.sin(x / 16), z];
  }, 26, 110);
  ex.add('varmeskold_tunnel', 'Värmesköld i tunneln', { shield: shield.cut(() => -1, { edge: 0 }) }, { ex: [0, 420, 0], info: 'Aluminiumplåt som skyddar golvet från avgasrörets värme.' });
  // Thin sheet with a pattern of small bumps, up in front of the can and back over it. One more piece sits inside the bumper.
  /** Turns every other point of a sheet one way and the next the other way, so that the light falls as on small bumps. */
  const embossed = (skin) => {
    for (let k = 0; k < skin.nor.length; k += 3) {
      const [i, j] = [(k / 3) % (skin.nu + 1), Math.floor(k / 3 / (skin.nu + 1))];
      skin.nor[k] += i % 2 ? 0.4 : -0.4;
      skin.nor[k + 1] += j % 2 ? 0.25 : -0.25;
      skin.nor[k + 2] += j % 2 ? 0.4 : -0.4;
    }
    return skin.cut(() => -1, { edge: 0 });
  };
  const [NU, NV] = [84, 60];
  const profile = curve([[3165, 318], [3128, 340], [3080, 372], [3046, 398], [3046, 411], [3066, 417], [3140, 417], [3300, 418], [3440, 418]], NV);
  const over = skinFrom((u, v) => [...profile[Math.round(v * NV)], lerp(-360, 300, u)], NU, NV);
  const inside = skinFrom((u, v) => [3578 - 40 * v * v, lerp(290, 372, v), lerp(-34, 140, u)], 26, 12);
  ex.add('varmeskold_bak', 'Värmesköldar vid bakre ljuddämparen', { shield: [dim(embossed(over), (x, y) => 0.32 - 0.22 * smoothstep(380, 412, y)), dim(embossed(inside), (x, y) => 0.3 - 0.25 * smoothstep(296, 320, y))] }, { ex: [140, 300, 0], info: 'Präglad aluminiumplåt som skyddar golvet och stötfångaren från värmen.' });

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
  const FZ = -116; // against the bulkhead, clear of the brake servo
  fu.add('branslefilter', 'Bränslefilter', { plastic: [mv(cyl(46, 118, 'y', { seg: 32 }), 250, 742, FZ), mv(cyl(50, 22, 'y', { seg: 32 }), 250, 812, FZ)], steel: [rod([232, 826, FZ], [232, 848, FZ], 6), rod([268, 826, FZ], [268, 848, FZ], 6)], blue: mv(cyl(10, 24, 'y'), 250, 676, FZ) }, { ex: [-120, 2350, 320], page: 305, info: 'Renar dieseln och skiljer av kondensvatten.' });
  fu.add('bransleror', 'Bränsleledningar', { black_steel: [pipe([[2210, 354, -330], [2140, 372, -300], [2000, 300, -286], [1910, 210, -281], [1830, 192, -281], [1500, 188, -286], [1100, 188, -292], [700, 190, -298], [560, 200, -298], [500, 230, -286], [400, 330, -250], [330, 620, -196], [250, 846, -150], [232, 850, FZ]], 4, { smooth: 80 }), pipe([[2230, 354, -318], [2150, 376, -286], [2000, 310, -270], [1910, 218, -265], [1830, 200, -265], [1500, 196, -270], [1100, 196, -276], [700, 198, -282], [570, 208, -282], [510, 238, -270], [416, 340, -236], [350, 630, -182], [284, 850, -146], [268, 850, FZ]], 4, { smooth: 80 })] }, { ex: [-60, 210, -120], info: 'Matar fram diesel till motorn och tar tillbaka överskottet.' });
}
