// The cowl between the engine bay and the windscreen: the panel with its grilles and lids,
// the wall behind the engine, the rubber seal that the bonnet closes against, and the wipers.
// Measured in photos of the car with the bonnet open. The wiper motor under it is assumed.

/** From the middle of the car and out: the top of the seal, the crease of the panel, its edge at the glass. */
const SEAL = [[0, 4, 956], [100, 2, 957], [200, -7, 958], [280, -12, 958], [350, -21, 957], [420, -50, 955], [500, -82, 946], [600, -90, 910], [700, -100, 878], [800, -110, 838]];
const CREASE = [[0, 179, 952], [200, 185, 950], [400, 207, 946], [500, 235, 939], [600, 265, 932], [740, 330, 924]];
const FOOT = [[0, 257, 975], [130, 262, 974], [280, 273, 973], [440, 304, 971], [560, 354, 966], [650, 388, 966], [740, 424, 966]];
const WIDTH = 736;
/** The outer edge of the soft flap that fills the corner between the panel, the wing and the pillar. */
const FLAP = [[232, 866, 797], [262, 889, 791], [300, 919, 783], [335, 945, 781], [365, 958, 781], [392, 967, 779], [412, 972, 768], [426, 973, 752]];

/** The middle of the round lid above the brake fluid, and the sides of the lid over the battery. */
const CAP = [96, 195];
const LID = [265, 505];

/** The ends of the wipers' shafts, which stand at right angles to the glass. */
const PIVOTS = [[269, 946, 677], [202, 976, 116]];
const SHAFT = [-0.45, 0.893, 0];
const minus = (a, b) => a.map((v, c) => v - b[c]);
const dot = (a, b) => a.reduce((sum, v, c) => sum + v * b[c], 0);
const unit = (a) => a.map((v) => v / Math.hypot(...a));

export function cowl(model, ctx) {
  const { apart, kit, skins } = ctx;
  const { both, polygon, monotone, mv, rot, box, cyl, disc, extrude, frameOn, rrect, loft, sweep, rod, skinFrom, lerp, smoothstep } = kit;
  const { house } = skins;
  const screen = model.group('glas', apart.windscreen);
  const line = (rows) => [1, 2].map((c) => monotone(rows.map((r) => [r[0], r[c]])));
  const [sealX, sealY] = line(SEAL);
  const [creaseX, creaseY] = line(CREASE);
  const [footX, footY] = line(FOOT);

  // ================================================================ the panel
  /** Height of the panel in front of the crease. */
  const top = (x, z) => {
    const a = Math.abs(z);
    const t = Math.min(1, Math.max(0, (x - sealX(a)) / (creaseX(a) - sealX(a))));
    return lerp(sealY(a) - 10, creaseY(a), 1 - (1 - t) ** 1.8);
  };
  const flat = skinFrom((u, v) => {
    const z = lerp(-WIDTH, WIDTH, u);
    const x = lerp(sealX(Math.abs(z)) - 12, creaseX(Math.abs(z)), v);
    return [x, top(x, z), z];
  }, 160, 32);
  const slope = skinFrom((u, v) => {
    const z = lerp(-WIDTH, WIDTH, u);
    const a = Math.abs(z);
    return [lerp(creaseX(a), footX(a), v), lerp(creaseY(a), footY(a), v ** 1.25), z];
  }, 120, 8);
  const grille = polygon([[177, 532], [177, 696], [7, 680], [-2, 531]], 16);
  const beside = (z) => Math.max(LID[0] - z, z - LID[1]); // negative on the lid
  screen.add('torpedkapa', 'Torpedkåpa', {
    plastic: [
      flat.cut((x, y, z) => Math.max(-grille(x, Math.abs(z)), 1.2 - beside(z), 53 - Math.hypot(x - CAP[0], z - CAP[1])), { edge: 16 }),
      slope.cut(() => -1, { edge: 12 }),
      // The flaps at the ends are hollow in the middle and turn up along the wings.
      both(loft(FLAP.map(([x, y, z]) => {
        const v = Math.min(1, (x - creaseX(WIDTH)) / (footX(WIDTH) - creaseX(WIDTH)));
        const inner = [x, v < 0 ? top(x, WIDTH) : lerp(creaseY(WIDTH), footY(WIDTH), v ** 1.25), WIDTH - 2];
        return [[0, 1.5], [0.12, 1], [0.45, -5], [0.8, -2], [0.95, 3], [1, 9]].map(([t, up]) => inner.map((p, c) => lerp(p, [x, y, z][c], t) + (c === 1 ? up : 0)));
      }), { closed: false, crease: 40 })),
      // Collars round the shafts of the wipers.
      PIVOTS.map((p) => kit.aim(cyl(17, 18, 'y', { r2: 14.5, seg: 32 }), p.map((v, c) => v - SHAFT[c] * 19), p)),
    ],
    rubber: sweep(Array.from({ length: 41 }, (_, k) => {
      const z = lerp(-WIDTH, WIDTH, k / 40);
      return [footX(Math.abs(z)), footY(Math.abs(z)) + 1, z];
    }), [[-7, -3], [5, -3], [5, 2], [-7, 3]]),
  }, { ex: [0, 0, 0], info: 'Leder bort vatten från vindrutan. Under den ligger torkarmotorn, bromsservon och en del av batterilådan.' });

  // Diagonal bars in a frame.
  const bars = [];
  for (const dir of [1, -1]) {
    for (let c = -260; c <= 260; c += 9.5) {
      const inside = [];
      for (let t = -150; t <= 150; t += 3) {
        const [x, z] = [88 + t * 0.7071 + (dir * c) / 2, 610 + dir * t * 0.7071 - c / 2];
        if (grille(x, z) < -2) inside.push([x, top(x, z) - 6, z]);
      }
      if (inside.length > 1) bars.push(sweep([inside[0], inside.at(-1)], [[-1.3, -1.6], [1.3, -1.6], [1.3, 1.6], [-1.3, 1.6]]));
    }
  }
  const onPanel = (x, z, inset = 0) => ({ p: [x, top(x, z) - inset, z] });
  screen.pair('torpedgaller', 'Luftgaller i torpedkåpan', { black_steel: bars, plastic: frameOn(onPanel, grille.points, { width: 8, lift: 3, depth: 12, step: 9 }) }, { ex: [0, 130, 60], info: 'Här sugs luften till kupéfläkten in.' });
  screen.add('batterikapa_bak', 'Täcklock över batteriet, bakre', { plastic: [flat.cut((x, y, z) => beside(z) + 1.2, { edge: 16 }), sweep([[6, top(6, 498) + 1, 498], [90, top(90, 498) + 1, 498], [200, top(200, 498) + 1, 498]], rrect(5, 5, 1.5))] }, {
    ex: [0, 260, 60], page: 376, info: 'Sitter under gummilisten och lossas genom att vridas ett kvarts varv. Tas bort när batteriet ska bytas.',
  });
  screen.add('torpedlock', 'Lock över bromsvätskebehållaren', {
    plastic: mv(extrude(disc(0, 0, 51, 48), 4, { axis: 'y', holes: [disc(0, 0, 8, 16), ...Array.from({ length: 6 }, (_, i) => disc(33 * Math.cos((i * Math.PI) / 3), 33 * Math.sin((i * Math.PI) / 3), 9, 16))] }), CAP[0], top(...CAP) + 0.5, CAP[1]),
    black_steel: mv(cyl(46, 2, 'y', { seg: 40 }), CAP[0], top(...CAP) - 4, CAP[1]),
  }, { ex: [0, 200, 0], page: 362, info: 'Lossas för att komma åt behållaren för broms- och kopplingsvätska.' });

  // ================================================================ the wall behind the engine
  const wall = skinFrom((u, v) => {
    const z = lerp(-478, 250, u);
    const lip = smoothstep(0.94, 1, v);
    return [lerp(46, 14, v) - 16 * lip - 10 * smoothstep(-380, -478, z), lerp(742, 942, v) + 4 * lip, z];
  }, 60, 34, { flip: true });
  screen.add('torpedvagg_framre', 'Skiljevägg bakom motorn', {
    plastic: [wall.cut(() => -1, { edge: 5 }), [[22, 902, -378], [22, 904, -81]].map((p) => mv(cyl(9, 10, 'x'), ...p))],
    grey: [[-3, 934, -328], [-3, 936, 144]].map((p) => mv(box(16, 13, 46, 3), ...p)),
  }, { ex: [-120, -260, 0], system: 'stomme', info: 'Håller vatten och värme borta från utrymmet under torpedkåpan. Nederkanten är förenklad.' });

  // ================================================================ rubber seal
  const path = Array.from({ length: 49 }, (_, k) => {
    const z = lerp(-748, 748, k / 48);
    return [sealX(Math.abs(z)), sealY(Math.abs(z)) - 8, z];
  });
  const profile = [[-15, -8], [-15, 1], [-12, 6], [-7, 8], [-3, 6], [-1, 2], [3, 4], [7, 5], [11, 2], [12, -3], [16, -6], [18, -11], [14, -15], [2, -12], [-9, -12]];
  const end = mv(rot(box(66, 34, 74, 11), 23), -108, 838, 766);
  screen.add('huvtatning', 'Tätningslist mot motorhuven', { rubber: [sweep(path, profile, { crease: 28 }), both(end)] }, { ex: [-60, 420, 0], info: 'Huven stänger mot listen, så att avgaser och värme från motorn inte når luftintaget till kupén.' });

  // ================================================================ wipers, parked along the lower edge of the glass
  /** A point d mm above a place on the glass, given as [distance from the middle, height]. */
  const above = ([s, y], d) => house.on(s, y, -d).p;
  const wiper = (id, name, { pivot, hinge, via = [], arm, blade }) => {
    const n = 18;
    const edge = monotone(blade);
    const at = (t, d) => {
      const s = lerp(blade[0][0], blade.at(-1)[0], t);
      return above([s, edge(s)], d);
    };
    const row = (d) => Array.from({ length: n + 1 }, (_, k) => at(k / n, d));
    // The arm lies close to the glass. Its cover narrows from the hinge to the waist.
    const line = [...via, ...arm.map((q) => above(q, 23))];
    const dir = [0, 1, 2].map((c) => hinge[c] - pivot[c]);
    const along = (k, lift) => [0, 1, 2].map((c) => pivot[c] + dir[c] * k + (c === 1 ? lift : 0));
    // The cover over the shaft is round at that end and narrows towards the hinge.
    const long = Math.hypot(...dir);
    const upWay = unit(minus(SHAFT, dir.map((v) => (v * dot(SHAFT, dir)) / long ** 2)));
    const across = [1, 2, 0].map((a, c) => (upWay[a] * dir[(c + 2) % 3] - upWay[(c + 2) % 3] * dir[a]) / long);
    const lift = kit.spline([[-0.2, 1], [0, 3], [0.35, 6], [0.75, 6], [1, 3], [1.1, 0]]);
    const onCover = (d, p, q) => along(d / long, lift(d / long)).map((v, c) => v + across[c] * p + upWay[c] * q);
    const cover = (less, outline) => loft([-19.6, -18.5, -16, -12, -6, 0, 20, 45, 70, 95, 115, long, long * 1.09].map((d) => {
      const w = (d < 0 ? Math.sqrt(20 ** 2 - d ** 2) : lerp(20, 13.5, d / long)) - Math.min(less, d < -18 ? 1 : less);
      return outline.map(([p, q]) => onCover(d + (d < 0 ? (less * -d) / 20 : 0), p * w, q));
    }), { crease: 40 });
    screen.add(id, name, {
      plastic: [
        sweep(row(14), [[-9, -2], [-4, 6], [4, 6], [9, -2], [0, -4]], { up: [-0.45, 0.89, 0], scale: (t) => 0.55 + 0.45 * smoothstep(0, 0.12, Math.min(t, 1 - t)) }),
        cover(0, [[-1, -2], [1, -2], [1, 4], [0.86, 7.5], [0.5, 8.6], [-0.5, 8.6], [-0.86, 7.5], [-1, 4]]),
        kit.aim(cyl(15.5, 3.4, 'y', { seg: 40, bevel: 1.2 }), onCover(0, 0, 9.4), onCover(0, 0, 14)),
        sweep([along(1.06, 2), ...line.slice(0, 2)], [[-13, -9], [13, -9], [12, 4], [6, 7], [-6, 7], [-12, 4]], { smooth: 14, up: [-0.45, 0.89, 0], scale: (t) => lerp(1, 0.55, t), crease: 50 }),
        aimed(box(24, 13, 70, 4), at(0.5, 17), at(0.56, 17)),
      ],
      black_steel: [sweep(line.slice(1), [[-6.5, -2.4], [6.5, -2.4], [5.5, 2.4], [-5.5, 2.4]], { smooth: 22, up: [-0.45, 0.89, 0] }), cover(2.4, [[-1, -10], [1, -10], [1, -1], [-1, -1]])],
      silver: aimed(box(17, 5, 38, 2), at(0.5, 26), at(0.56, 26)),
      rubber: sweep(row(4), [[-1.8, -4], [1.8, -4], [1.2, 9], [-1.2, 9]], { up: [-0.45, 0.89, 0] }),
    }, { ex: [-420, 240, pivot[2] > 400 ? 120 : -120], page: 371, info: 'Torkarbladen byts med torkararmen i serviceläge.' });
  };
  /** Moves a shape modelled along z to p, turned towards q. */
  function aimed(g, p, q) {
    return kit.aim(rot(g, 90), p, q);
  }
  wiper('torkare_v', 'Torkararm och blad, förarsidan', { pivot: PIVOTS[0], hinge: [262, 985, 549], arm: [[450, 961], [355, 977], [280, 987], [191, 993], [96, 997]], blade: [[-231, 982], [-152, 987], [-40, 990], [63, 992], [192, 993], [282, 991], [366, 989], [399, 986]] });
  wiper('torkare_h', 'Torkararm och blad, passagerarsidan', { pivot: PIVOTS[1], hinge: [206, 996, -13], via: [[232, 993, -110], [250, 990, -190]], arm: [[-288, 974], [-349, 988], [-412, 999], [-470, 1005]], blade: [[-672, 1026], [-640, 1023], [-562, 1013], [-485, 1006], [-415, 999], [-351, 987], [-290, 974], [-266, 969]] });
  screen.add('torkarmotor', 'Torkarmotor med länkage', {
    alu: [mv(cyl(30, 84, 'x'), 236, 876, -14), mv(box(58, 40, 74, 8), 292, 880, -14)],
    black_steel: [rod([292, 902, -14], [288, 899, 640], 7), rod([292, 902, -14], [226, 926, 84], 7), sweep([[228, 924, 104], [300, 908, 200], [306, 902, 420], [290, 896, 664]], rrect(24, 14, 5), { smooth: 14 })],
    steel: PIVOTS.map((p) => rod(p.map((v, c) => v - SHAFT[c] * 66), p.map((v, c) => v - SHAFT[c] * 3), 8)),
  }, { ex: [-420, -260, 0], system: 'el', page: 95 });
}
