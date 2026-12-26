// The bonnet: its sheet, the pressed frame and the mat under it, the vents and washer jets
// along the rear edge, stops, hinges and struts. The underside is measured in a photo of the
// car with the bonnet open. How the hinges are folded is simplified.

/** Rear edge seen from above, from the corner at the wing to the middle: [x, z]. */
const REAR = [[400, 741], [384, 737], [362, 728], [340, 717], [317, 704], [290, 684], [261, 652], [229, 605], [209, 558], [193, 500], [176, 400], [163, 320], [158, 200], [160, 0]];
/** Half the outline of the mat, from the notch round the buffer in the middle: [x, z]. */
const MAT = [
  [-662, 0], [-668, 12], [-685, 26], [-712, 38], [-745, 52], [-757, 70], [-758, 118], [-755, 170], [-751, 222], [-745, 256], [-730, 288], [-706, 308], [-678, 318], [-642, 335], [-615, 360], [-598, 392], [-590, 432],
  [-596, 494], [-617, 532], [-637, 562], [-641, 588], [-628, 614], [-600, 628], [-522, 650], [-336, 671], [-226, 681], [-184, 677], [-150, 662], [-124, 634], [-93, 577], [-48, 489], [-26, 446], [-10, 408],
  [18, 405], [26, 402], [26, 308], [18, 305], [18, 170], [26, 167], [26, 63], [18, 60], [18, 0],
];
/** Flat clips that hold the mat, on both sides: [x, z, angle]. */
const CLIPS = [[-713, 153, 0], [-572, 571, 24], [-343, 266, 0], [-357, 629, 0]];
/** Pressed steps out to the sides, from the mat to the edge: [x, z]. */
const STEPS = [
  [[-562, 652], [-569, 696]], [[-456, 650], [-442, 690], [-410, 731]], [[-326, 663], [-290, 714], [-238, 767]], [[-226, 686], [-194, 730], [-149, 783]], [[-85, 706], [-69, 746], [-28, 790]],
];

export function bonnet(model, ctx) {
  const { apart, kit, skins, lines: L } = ctx;
  const { both, polygon, monotone, stripOn, mv, rot, box, cyl, ball, lathe, extrude, rrect, sweep, pipe, rod, skinFrom, lerp, smoothstep } = kit;
  const { lower, hood, hoodY } = skins;
  const { G } = L;
  const lid = model.group('kaross', apart.bonnet);

  // Its outline from above: the gap to the bumper, the lamp and the wing, and then the rear edge.
  const side = L.bonnetGap.map(([s, y]) => lower.on(s, y).p);
  const half = [...side.map(([x, , z], i) => [x, i ? z : 0]), ...REAR];
  const plan = polygon([...half, ...half.slice(1, -1).reverse().map(([x, z]) => [x, -z])]);
  /** The direction out from the sheet, and a place `inset` under it. */
  const out = (x, z) => {
    const [dx, dz] = [hoodY(x + 2, z) - hoodY(x - 2, z), hoodY(x, z + 2) - hoodY(x, z - 2)].map((d) => d / 4);
    const l = Math.hypot(dx, 1, dz);
    return [-dx / l, 1 / l, -dz / l];
  };
  const under = (x, z, inset) => {
    const n = out(x, z);
    return [x, hoodY(x, z), z].map((v, c) => v - n[c] * inset);
  };

  // ================================================================ sheet and frame
  // A rolled edge along the gap to the bumper and the wing.
  const edge = [...side.map(([x, , z], i) => [x, i ? z : 0]), [700, 640]];
  const front = polygon([...edge, ...edge.slice(1).reverse().map(([x, z]) => [x, -z])]);
  const onSheet = (s, y, inset) => {
    const [x, , z] = lower.on(s, y).p;
    return { p: under(x, z, inset), n: out(x, z) };
  };
  const rolled = stripOn(onSheet, L.bonnetGap, L.gapEdge(-1), { step: 11 }).map((g) => hood.shine(g, 15, (x, y, z) => out(x, z)));
  lid.add('motorhuv', 'Motorhuv', { paint: [hood.cut((x, y, z) => Math.max(plan(x, z) + G, front(x, z) + 6), { edge: 8 }), both(rolled)] }, {
    ex: [0, 620, 0], page: 355, info: 'Öppnas med handtaget vid pedalerna och en spärr under huvens framkant.',
  });
  const mat = polygon([...MAT, ...MAT.slice(1, -1).reverse().map(([x, z]) => [x, -z])]);
  // Openings in the frame: large ones behind the mat, small oval ones behind that.
  const pockets = [];
  for (const z of [-1, 1]) {
    pockets.push(polygon([[-600, z * 60], [-390, z * 60], [-390, z * 300], [-560, z * 280]], 40), polygon([[-330, z * 60], [-50, z * 60], [-70, z * 350], [-330, z * 330]], 40));
    pockets.push(polygon([[-540, z * 400], [-390, z * 370], [-390, z * 590], [-520, z * 575]], 40), polygon([[-330, z * 400], [-150, z * 400], [-165, z * 610], [-330, z * 610]], 40));
    pockets.push(polygon(rrect(20, 56, 9, 49, z * 255)));
  }
  const holes = (x, z) => Math.max(...pockets.map((p) => -p(x, z)));
  const margin = (x) => 15 + 17 * smoothstep(90, 130, x);
  const hem = [[-752, 520], [-776, 420], [-787, 300], [-795, 150], [-796, 0]];
  const hemLine = [...hem, ...hem.slice(0, -1).reverse().map(([x, z]) => [x, -z])].map(([x, z]) => under(x, z, 23));
  const outer = [[-641, 676], [-560, 707], [-432, 743], [-254, 770], [-43, 795], [89, 799], [180, 790], [262, 770]].map(([x, z]) => under(x, z, 20));
  lid.add('motorhuv_ram', 'Motorhuv, innerram', {
    paint: [
      hood.cut((x, y, z) => Math.max(plan(x, z) + margin(x), holes(x, z)), { inset: 20, edge: 10, edgeLean: -5 }),
      both(STEPS.map((line) => sweep(line.map(([x, z]) => under(x, z, 20)), [[-9, 0], [-4, -5], [3, -5], [5, 0]], { smooth: 12 }))),
      both(sweep(outer, [[-8, 0], [-5, -6], [2, -6], [9, 0]], { smooth: 40 })), sweep(hemLine, [[-9, 1], [-5, -5], [4, -5], [10, 1]], { smooth: 40 }),
    ],
  }, { ex: [0, 500, 0], info: 'Pressad ram som styvar upp huven och är formad för att ge efter vid en krock med en fotgängare.' });

  // ================================================================ mat
  const pocket = (x, z) => polygon(rrect(74, 116, 22, -318, 266))(x, Math.abs(z));
  const matFace = skinFrom((u, v) => {
    const [x, z] = [lerp(-770, 34, v), lerp(-690, 690, u)];
    // Thin along the edge, and pressed in behind two of the clips.
    return [x, hoodY(x, z) - 36 + 7 * smoothstep(-24, -3, mat(x, z)) + 5 * smoothstep(8, -8, pocket(x, z)), z];
  }, 138, 84);
  const matBack = hood.coarse(2).cut((x, y, z) => mat(x, z) + 1, { inset: 25, edge: 0 });
  lid.add('motorhuv_matta', 'Ljudisolering under huven', { foam: [matFace.cut((x, y, z) => mat(x, z), { edge: 1 }), matBack] }, { ex: [0, 200, 0], info: 'Dämpar motorljud och värme mot huven.' });
  const clip = lathe([[0, -3], [6, -3], [7, -1.5], [4, 0], [3, 12], [0, 12]], { seg: 16 });
  lid.add('motorhuv_matta_clips', 'Clips, ljudisolering', {
    plastic: CLIPS.flatMap(([x, z, a]) => [1, -1].map((side) => {
      const [, y] = under(x, z, 37);
      return mv(rot(kit.merge(mv(box(11, 2.4, 30, 1), 0, -1, 0), clip.clone()), 0, a * side, 0), x, y, z * side);
    })),
  }, { ex: [0, 60, 0], info: 'Åtta clips med platta huvuden håller mattan mot huven.' });

  // ================================================================ along the rear edge: vents, washer jets and their hose
  const rearX = monotone([...REAR].reverse().slice(0, 9).map(([x, z]) => [z, x]));
  const strip = (z, d) => [rearX(Math.abs(z)) - d, hoodY(rearX(Math.abs(z)) - d, z) - 21, z];
  const JETS = [-329, -7, 320];
  const path = (d) => Array.from({ length: 61 }, (_, k) => strip(lerp(-644, 644, k / 60), d));
  const rungs = Array.from({ length: 95 }, (_, k) => lerp(-640, 640, k / 94)).map((z) => {
    const [a, b] = [strip(z, 12), strip(z, 27)];
    return mv(box(17, 2.5, 6.4, 0.6), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z);
  });
  const jetSeat = JETS.map((z) => mv(box(16, 3, 40, 1), ...strip(z, 20)));
  lid.add('motorhuv_ventlist', 'Motorhuv, list med ventilationsspalter', { plastic: [sweep(path(9), rrect(7, 4, 1.2)), sweep(path(29), rrect(8, 6, 1.2)), rungs, jetSeat] }, { ex: [60, 330, 0], info: 'Slitsar längs huvens bakkant släpper ut varm luft framför vindrutan.' });
  JETS.forEach((z, k) => {
    const [x, y] = strip(z, 40);
    lid.add(`spolmunstycke_${k + 1}`, ['Spolarmunstycke, höger', 'Spolarmunstycke, mitten', 'Spolarmunstycke, vänster'][k], {
      plastic: [mv(box(26, 11, 22, 3), x, y - 4, z), mv(rot(cyl(4.5, 16, 'x', { bevel: 1 }), 0, 0, 18), x + 18, y - 3, z), mv(cyl(3.6, 14, 'z'), x - 6, y - 7, z + (k ? -16 : 16))],
      black_steel: [-6, 0, 6].map((d) => mv(cyl(1.3, 3, 'x'), x + 27, y, z + d)),
    }, { ex: [80, 120, 0], system: 'el', page: 95, info: 'Sitter dolt under huvens bakkant och sprutar upp på vindrutan.' });
  });
  const hose = [[88, -334], [119, -246], [85, -158], [71, -6], [104, 76], [100, 272], [91, 327], [145, 440], [175, 549], [166, 622], [182, 676], [236, 706]].map(([x, z]) => under(x, z, 31));
  lid.add('spolslang_huv', 'Spolarslang under huven', { rubber: pipe(hose, 4, { smooth: 70, radial: 10 }) }, { ex: [40, 60, 0], system: 'el', page: 95, info: 'Går från vänster gångjärn till de tre spolarmunstyckena.' });

  // ================================================================ stops, hinges and struts
  const stop = lathe([[0, -29], [9.5, -29], [10.5, -32.4], [12.5, -33], [14, -30.5], [14, -12], [12.4, -10.5], [14, -8.5], [14, -6], [12.4, -4.5], [14, -2.5], [14, 1], [0, 1]], { seg: 28 });
  lid.pair('motorhuv_stopp', 'Gummistopp, motorhuv', { rubber: mv(stop, -381, hoodY(-381, 766) - 20, 766) }, { ex: [0, 0, 60], info: 'Vilar mot skärmkanten när huven är stängd och går att skruva för att justera höjden.' });
  const plate = [[-18, 738], [60, 733], [150, 716], [240, 706]].map(([x, z]) => under(x, z, 26));
  const pin = [386, 884, 700];
  lid.pair('motorhuv_gangjarn', 'Gångjärn, motorhuv', {
    steel: [
      sweep(plate, rrect(34, 4, 1.4), { smooth: 14 }),
      mv(extrude([[-256, 73], [-140, 82], [-52, 74], [-8, 30], [14, 10], [12, -10], [-6, -12], [-26, 6], [-68, 48], [-140, 60], [-256, 60]], 5, { r: 6 }), pin[0], pin[1], pin[2]),
      mv(cyl(8, 22, 'z'), ...pin), mv(box(64, 6, 38, 1.5), pin[0] - 4, pin[1] - 22, pin[2] - 8), mv(box(30, 26, 5, 1), pin[0], pin[1] - 10, pin[2] - 8),
    ],
    zinc: kit.bolts([[54, hoodY(54, 730) - 30, 733], [216, hoodY(216, 706) - 30, 709], [132, hoodY(132, 716) - 30, 719]], 9, 6, '-y', { flange: true }),
  }, { ex: [0, 0, 150] });
  // They lie in the channel between the cowl and the wing.
  const top = under(92, 746, 52);
  const foot = [290, 902, 753];
  const at = (t) => top.map((v, c) => lerp(v, foot[c], t));
  lid.pair('motorhuv_gasfjader', 'Gasfjäder, motorhuv', {
    black_steel: [rod(at(0.13), at(0.94), 9.5, { radial: 18 }), rod(at(0.02), at(0.98), 4)],
    steel: [mv(ball(7.5), ...top), mv(ball(7.5), ...foot), rod(at(0.125), at(0.15), 10.4), rod(top, [top[0], top[1] + 34, top[2]], 4), mv(box(40, 4, 26, 1), top[0], top[1] + 36, top[2])],
  }, { ex: [0, 0, 320], info: 'Håller huven öppen.' });

  // ================================================================ labels, with lines instead of words. Both are on the right-hand side.
  const flat = (x, z, turn) => (g) => mv(rot(g, 0, turn, 0), x, hoodY(x, z) - 22, z);
  const [white, black] = [flat(-66, -606, 6), flat(78, -628, -8)];
  lid.add('dekaler_motorhuv', 'Dekaler under huven', {
    white: [white(mv(box(42, 0.8, 74, 0.2), 0, -0.6, 0)), [-22, -10, 2, 12, 20].map((x, i) => black(mv(box(2, 0.5, [84, 70, 88, 60, 34][i], 0), x, -1.6, [4, -3, 0, -12, -26][i]))), [-31, 31].map((x) => black(mv(box(0.8, 0.5, 106, 0), x, -1.6, 0)))],
    black_steel: [black(mv(box(66, 0.8, 110, 0.2), 0, -0.6, 0)), [-12, -4, 4].map((x, i) => white(mv(box(1.6, 0.5, [52, 58, 44][i], 0), x, -1.4, [-4, 0, -6][i])))],
  }, { ex: [0, -40, 0], info: 'Service- och färguppgifter sitter på höger sida.' });
}
