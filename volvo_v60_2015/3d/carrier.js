// The front of the engine bay: the ribbed cover over the radiators, the brackets out to the
// wings, the edge of the bumper that lies under the bonnet, and the two bonnet locks.
// Measured in photos of the car with the bonnet open. The inside of the locks is simplified.

const RIBS = [-260, -214, -165, -116, -70, -26, 22, 65, 114, 159, 207, 253];
/** Rubber buffer of the bonnet rests here. */
const BUFFER = [-744, 0];
/** The lock on the left side, where the lowest part of the loop on the bonnet ends up: [x, y, z]. The right one is its mirror image. */
const LOCK = [-728, 690, 402];
/** The loop seen from the side, from its front end up in the bonnet to its rear end: [x, y]. */
const LOOP = [[-704, 792], [-712, 783], [-757, 745], [-764, 736], [-764, 703], [-760, 692], [-750, 687], [-712, 689], [-702, 693], [-697, 702], [-686, 746], [-672, 795], [-669, 806]];
/** The painted strip behind the bumper, by distance from the middle: x of its middle, and height. */
const STRIP = [[0, -791, 776], [152, -785, 775], [264, -780, 774], [465, -740, 762], [592, -697, 751]];

export function carrier(model, ctx) {
  const { apart, kit, skins } = ctx;
  const { both, dim, polygon, roundRect, monotone, mv, rot, box, cyl, ring, lathe, extrude, frameOn, rrect, sweep, pipe, bolts, skinFrom, lerp, smoothstep } = kit;
  const { lower, hoodY } = skins;
  const { bonnetSide, G } = ctx.lines;
  const body = model.group('stomme', apart.body);

  // ================================================================ ribbed cover
  const middle = (x, z) => {
    const k = RIBS.findIndex((r) => r > z);
    if (k < 1) return 1;
    const [a, b] = [RIBS[k - 1], RIBS[k]];
    return Math.min(roundRect(-721, (a + b) / 2, 42, b - a - 11, 7)(x, z), roundRect(-658, (a + b) / 2, 50, b - a - 11, 7)(x, z));
  };
  const deck = (x, z) => 747 + 14 * smoothstep(-746, -758, x) - 3.6 * smoothstep(1.6, -1.6, middle(x, z)) - 13 * smoothstep(27, 16, Math.hypot(x - BUFFER[0], z - BUFFER[1]));
  const centre = skinFrom((u, v) => {
    const [x, z] = [lerp(-766, -628, v), lerp(-300, 300, u)];
    return [x, deck(x, z), z];
  }, 168, 36);
  const ribs = RIBS.map((z) => sweep([[-752, 756, z], [-742, 757, z], [-700, 755, z], [-640, 755, z], [-629, 751, z]], [[-1.8, -11], [1.8, -11], [1.4, 3], [-1.4, 3]]));
  // Between the long ribs near the middle there is a short one in the rear row.
  const short = RIBS.slice(2, 10).map((z, i) => mv(box(46, 7, 2.6, 0.8), -657, 746, (z + RIBS[i + 3]) / 2));
  const ledge = sweep([[-628, 746, -300], [-628, 746, 300]], [[6, -22], [6, 5], [4, 9], [-2, 9], [-3, -6], [-16, -7], [-17, 4], [-20, 5], [-24, 3], [-24, -22]]);
  const tabs = [-205, -62, 74, 212].map((z) => [mv(box(9, 16, 30, 2), -607, 748, z), mv(box(20, 3, 44, 1), -612, 741, z + 48)]);
  // Out to the sides: a flat plate with a raised triangle, an open box and a hole for the lock.
  const side = polygon([[-764, 296], [-628, 296], [-606, 302], [-566, 345], [-556, 390], [-562, 432], [-528, 490], [-480, 540], [-466, 572], [-490, 600], [-556, 596], [-640, 576], [-690, 560], [-716, 510], [-742, 450]], 10);
  const triangle = polygon([[-594, 386], [-660, 396], [-661, 326]], 14);
  const crate = polygon([[-572, 500], [-560, 557], [-601, 563], [-627, 512]], 8);
  // The lock sits in front of a straight edge, and beside it there is a raised box with a slot.
  const lockHole = roundRect(-745, 382, 74, 36, 5);
  const raised = roundRect(-705, 411, 76, 28, 6);
  const plate = (x, z) => 749 + 5 * smoothstep(2, -2, triangle(x, z)) + 9 * smoothstep(-742, -760, x) * smoothstep(-2, 2, raised(x, z)) + 9 * smoothstep(2, -2, raised(x, z));
  const flat = skinFrom((u, v) => {
    const [x, z] = [lerp(-768, -462, v), lerp(292, 604, u)];
    return [x, plate(x, z), z];
  }, 60, 60);
  const on = (x, z, inset = 0) => ({ p: [x, plate(x, z) - inset, z] });
  const rail = [[-455, 775, 547], [-486, 774, 520], [-519, 772, 494], [-543, 769, 462], [-556, 766, 433], [-554, 764, 410], [-549, 763, 391], [-551, 761, 370], [-558, 758, 350], [-582, 753, 324], [-610, 749, 302], [-628, 748, 294]];
  const front = roundRect(-760, 411, 54, 40, 4); // in front of the raised box it is open
  const arm = [
    flat.cut((x, y, z) => Math.max(side(x, z), -crate(x, z), -lockHole(x, z), -front(x, z)), { edge: 14 }),
    frameOn(on, triangle.points, { width: 5, grow: 1, lift: 1.2, depth: 6, step: 7 }),
    frameOn(on, crate.points, { width: 6, grow: 1, lift: 3, depth: 46, step: 8 }),
    sweep(rail, [[-8, -26], [8, -26], [8, -1], [6, 1.5], [-6, 1.5], [-8, -1]], { smooth: 40 }),
    sweep([[-628, 747, 300], [-684, 749, 301], [-740, 752, 304]], [[-3, -8], [3, -8], [2, 6], [-2, 6]]),
    sweep([[-664, 750, 398], [-694, 751, 470], [-690, 752, 548]], rrect(5, 8, 1.5)),
    mv(box(44, 24, 40, 4), -596, 716, 532),
  ];
  const clip = lathe([[0, 0], [12.5, 0], [13.5, 1.5], [11.5, 3.6], [6, 4], [5.5, 2.6], [0, 2.6]], { seg: 28 });
  const clips = (places, size = 1) => places.map((p) => mv(clip.clone().scale(size, 1, size), ...p));
  body.add('frontkapa', 'Kåpa över kylaren', {
    plastic: [centre.cut(() => -1, { edge: 10 }), ribs, short, ledge, tabs, both(arm)],
    black_steel: [clips([[-692, 747, -259], [-692, 747, -3], [-692, 747, 250]], 0.75), both(clips([[-698, 750, 452], [-691, 750, 351]], 0.72))],
    dark: both(mv(rot(box(12, 1, 4.6, 0), 0, 24, 0), -698, 757.8, 411)),
    steel: both(mv(cyl(6, 3, 'y', { bevel: 0.8 }), -655, 756, 340)),
  }, { ex: [-620, 470, 0], info: 'Plastkåpa med ribbor över kylpaketet. Sitter med plastclips, som ställs upp med en skruvmejsel.' });

  // ================================================================ brackets out to the wings
  const beam = (a, b, w = 7, h = 17) => sweep([a, b], [[-w / 2, -h], [w / 2, -h], [w / 2, 0], [-w / 2, 0]]);
  const outer = [[-432, 772, 778], [-665, 757, 579]];
  const inner = [[-483, 767, 657], [-637, 757, 552]];
  const along = ([a, b], t) => a.map((v, c) => lerp(v, b[c], t));
  const zigzag = [along(outer, 0.02), along(inner, 0.06), along(outer, 0.34), along(inner, 0.42), along(outer, 0.64), along(inner, 0.78), along(outer, 0.98)];
  const root = extrude([[-286, 742], [-292, 700], [-352, 690], [-428, 628], [-474, 612], [-496, 640], [-470, 706], [-424, 762], [-352, 764]], 5, { axis: 'y', r: 12, holes: [rrect(54, 26, 8, -430, 690)] });
  body.pair('frontfaste', 'Fäste mellan skärm och frontbalk', {
    plastic: [
      beam(...outer, 9, 20), beam(...inner, 9, 20), beam([-462, 767, 625], [-566, 759, 560], 8, 18), zigzag.slice(1).map((p, i) => beam(zigzag[i], p, 5, 13)),
      mv(root, 0, 764, 0), sweep([[-296, 768, 726], [-352, 772, 716], [-436, 774, 640], [-470, 771, 606], [-520, 766, 566]], [[-6, -14], [6, -14], [6, 4], [-6, 4]], { smooth: 18 }),
      // The loop holds the hose and the loom beside the headlamp.
      mv(rot(ring(15, 11, 16, 'x', { seg: 28 }), 0, 38, 0), -392, 784, 664),
    ],
    zinc: bolts([[-455, 770, 668], [-384, 770, 736], [-671, 757, 556]], 8, 14, '+y', { flange: true }),
  }, { ex: [-620, 470, 130], info: 'Håller ihop framänden: från den övre skärmbalken, över strålkastaren, till frontbalken.' });

  // ================================================================ the edge of the bumper, under the bonnet
  const rim = bonnetSide.points.filter(([s, y]) => s >= 0 && s <= 720 && y < 800).map(([s, y]) => lower.on(s, y - G, 1).p);
  const [rimX, rimY] = [0, 1].map((c) => monotone(rim.map((p) => [p[2], p[c]])));
  const [midX, midY] = [1, 2].map((c) => monotone(STRIP.map((r) => [r[0], r[c]])));
  const END = 600;
  const section = (a) => {
    const [x, y] = [midX(a), midY(a)];
    const front = Math.max(x - 30, rimX(a) + 16);
    return [
      [rimX(a), rimY(a)], [rimX(a) + 3, rimY(a) + 1.6], [rimX(a) + 8, rimY(a) + 2.4], [lerp(rimX(a) + 8, front, 0.6), lerp(rimY(a) + 3, y + 2.4, 0.7)], [front - 3, y + 2.4], [front, y + 2.8], [front + 2, y + 1.6],
      [front + 4, y - 6], [front + 9, y - 6.5], [front + 12, y - 1], [front + 14, y], [x, y], [x + 19, y], [x + 21, y - 1.5], [x + 21.6, y - 12],
    ];
  };
  const steps = section(0).length - 1;
  const flange = skinFrom((u, v) => {
    const z = lerp(-END, END, u);
    const p = section(Math.abs(z))[Math.round(v * steps)];
    return [p[0], p[1], z];
  }, 150, steps);
  // Openings for the locks. The one on the left is larger, for the safety catch.
  const openings = (x, z) => Math.min(roundRect(-742, 392, 62, 60, 10)(x, z), roundRect(-728, -392, 44, 60, 8)(x, z));
  const nose = model.group('kaross', apart.frontEnd);
  nose.add('stotfangare_fram_flans', 'Stötfångarens överkant', { paint: dim(flange.cut((x, y, z) => -openings(x, z), { edge: 3 }), (x, y, z) => lerp(0.08, 0.7, smoothstep(12, 45, x - rimX(Math.abs(z))))) }, { ex: [-650, 60, 0], info: 'Ligger under huvens framkant. Stötfångaren hänger i den här kanten.' });
  const places = [[0, 0], [152, 0], [264, 0], [465, 0], [592, 0]].map(([z]) => [midX(z), midY(z), z]);
  nose.add('stotfangare_fram_clips', 'Clips, stötfångarens överkant', { black_steel: [clips(places), clips(places.slice(1).map(([x, y, z]) => [x, y, -z]))] }, { ex: [-650, 200, 0], info: 'Nio plastclips håller stötfångaren mot frontbalken.' });
  // Two stickers: lines instead of words.
  const sticker = (z0, z1, extra) => {
    const z = (z0 + z1) / 2;
    const at = [midX(Math.abs(z)) + 3, midY(Math.abs(z)), z];
    const turn = (Math.atan2(midX(Math.abs(z1)) - midX(Math.abs(z0)), z1 - z0) * 180) / Math.PI;
    return (g) => mv(rot(g, 0, turn, 0), ...at);
  };
  const [first, second] = [sticker(-226, -164), sticker(-128, -66)];
  nose.add('dekaler_motorrum', 'Varningsdekaler vid huvens framkant', {
    black_steel: [first(mv(box(28, 0.8, 62, 0.2), 0, 0.4, 0)), second(mv(box(26, 0.8, 62, 0.2), 0, 0.4, 0))],
    white: [
      [-9, -4, 1, 6].map((x, i) => first(mv(box(1.6, 0.5, [40, 46, 38, 44][i], 0), x, 1, 2))), [-29, 29].map((z) => first(mv(box(24, 0.5, 0.8, 0), 0, 1, z))), [-12, 12].map((x) => first(mv(box(0.8, 0.5, 58, 0), x, 1, 0))),
      second(mv(ring(5.4, 4.4, 0.5, 'y', { bevel: 0 }), 0, 1, -19)), second(mv(ring(3.4, 2.4, 0.5, 'y', { bevel: 0 }), 3, 1, -13)), [0, 120, 240].map((a) => second(mv(rot(mv(ring(3, 2.1, 0.5, 'y', { bevel: 0 }), 4, 0, 0), 0, a, 0), 0, 1, 19))),
    ],
    red: [second(mv(ring(8, 6.4, 0.6, 'y', { bevel: 0 }), 0, 1, 0)), second(mv(rot(box(14, 0.6, 1.5, 0), 0, 45, 0), 0, 1, 0))],
  }, { ex: [-650, 330, 0], info: 'Varnar för kylfläkten, som kan starta av sig själv, och för varma och rörliga delar.' });

  // ================================================================ bonnet locks
  const [lx, ly, lz] = LOCK;
  // Two plates with a slot that the loop goes down into, and a claw between them that turns round it.
  const cheek = extrude([[-26, -30], [24, -30], [28, 6], [23, 33], [11, 35], [6, 12], [5.5, -4], [0, -7], [-5.5, -4], [-6, 12], [-9, 35], [-23, 32], [-30, 2]], 3, { r: 3, axis: 'x' });
  const claw = extrude([[-20, -10], [-8, -17], [9, -13], [15, 1], [12, 15], [4, 19], [-6, 18], [-9, 11], [1, 10], [7, 5], [6.5, -3], [1, -7.5], [-7, -5], [-11, 1], [-20, 0]], 8, { r: 2, axis: 'x' });
  body.pair('motorhuv_las', 'Huvlås', {
    black_steel: [mv(cheek.clone(), lx - 13, ly, lz), mv(cheek, lx + 13, ly, lz), mv(box(62, 4, 58, 1), lx + 2, ly - 31, lz), mv(box(5, 52, 58, 1.5), lx + 33, ly - 6, lz)],
    zinc: [mv(claw, lx, ly, lz), mv(kit.torus(8, 1.6, 'x', { seg: 24 }), lx + 7, ly - 6, lz - 15), dim(mv(rot(box(24, 2.5, 26, 0.8), 0, 0, 14), lx + 8, ly + 44, lz - 18), 0.3)],
    steel: [mv(cyl(4, 34, 'x'), lx, ly - 9, lz - 16), mv(cyl(4, 34, 'x'), lx, ly - 19, lz + 15), bolts([[lx + 26, ly - 29, lz - 20], [lx + 26, ly - 29, lz + 20]], 8, 14)],
  }, { ex: [-620, 760, 0], page: 355, system: 'kaross', info: 'Bilen har två huvlås, ett på varje sida. De öppnas samtidigt av handtaget vid pedalerna.' });
  // The catch: a slanting tongue that the loop pushes aside on its way down, and a hook under it.
  body.add('motorhuv_sparr', 'Säkerhetsspärr, motorhuv', {
    zinc: dim(sweep([[lx + 14, 742, lz + 4], [lx - 8, 746, lz + 12], [lx - 26, 745, lz + 19], [lx - 31, 738, lz + 20]], rrect(20, 2.6, 1), { smooth: 8, up: [0, 1, 0] }), 0.4),
    black_steel: [sweep([[lx + 12, 724, lz + 12], [lx - 4, 733, lz + 12], [lx - 22, 731, lz + 13], [lx - 34, 720, lz + 11], [lx - 34, 708, lz + 7]], rrect(12, 4, 1.4), { smooth: 6, up: [0, 0, 1] }), mv(box(16, 34, 4, 1), lx + 16, 727, lz + 15)],
    steel: mv(cyl(3.6, 16, 'z'), lx + 16, 716, lz + 18),
  }, { ex: [-760, 860, 0], page: 355, system: 'kaross', info: 'Fångar upp huven om låset släpper. Sitter till vänster, mellan strålkastaren och grillen, och förs åt vänster när huven ska öppnas.' });
  body.add('huvlasvajer', 'Vajer till huvlåsen', { black_steel: [pipe([[lx + 34, ly - 12, -lz], [-668, 700, -392], [-638, 720, -370], [-632, 733, -330], [-634, 733, -240], [-634, 733, -120], [-634, 733, 0], [-634, 733, 120], [-634, 733, 240], [-632, 733, 330], [-638, 720, 370], [-668, 700, 392], [lx + 34, ly - 12, lz]], 3.2, { smooth: 40, radial: 8 }), pipe([[lx + 34, ly - 18, lz + 8], [-662, 688, 450], [-612, 710, 494], [-560, 750, 532], [-520, 780, 560], [-440, 786, 640], [-330, 782, 712], [-250, 794, 722], [-120, 826, 712], [40, 868, 708], [200, 880, 690], [310, 852, 640], [366, 750, 612], [426, 668, 604]], 3.2, { smooth: 90, radial: 8 })], rubber: mv(rot(cyl(13, 12, 'x', { r2: 9 }), 0, 0, -14), 370, 750, 611) }, { ex: [-420, 330, 0], page: 355, system: 'kaross', info: 'Går från handtaget vid pedalerna till båda låsen. Vägen genom motorrummet är förenklad.' });
  const lid = model.group('kaross', apart.bonnet);
  lid.pair('motorhuv_lasbygel', 'Låsbygel, motorhuv', { steel: pipe(LOOP.map(([x, y]) => [x, y, lz]), 4, { smooth: 40, radial: 12 }) }, { ex: [-60, 60, 0], page: 355, info: 'Bygeln på huvens undersida som låset griper om.' });
  const [qx, qz] = BUFFER;
  const high = hoodY(qx, qz) - 22;
  lid.add('motorhuv_buffert', 'Gummibuffert, motorhuv', { rubber: mv(lathe([[0, 0], [12, 0], [16, 5], [16, 14], [11, 20], [11, high - 758], [17, high - 752], [17, high - 742], [0, high - 742]], { seg: 28 }), qx, 742, qz) }, { ex: [-120, 0, 0], info: 'Tar emot huven i mitten när den stängs. Trycker mot gropen i kåpan över kylaren.' });
}
