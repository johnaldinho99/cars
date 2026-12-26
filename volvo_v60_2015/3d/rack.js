// Roof rack: two aluminium bars on feet that grip the rails. Not from Volvo and not always
// on the car, so the page shows it on request. Measured in photos of the car.

/** Where the bars are and how high they reach. The roof box stands on them. */
export const BARS = { front: 1648, rear: 2472, middle: 1549, top: 1563 };

export function rack(model, ctx) {
  const { kit, apart } = ctx;
  const { mv, box, cyl, extrude, loft, atY, rrect, disc, monotone } = kit;
  const r = model.group('takracke', apart.rack);
  const HALF = 625;
  const Y = BARS.middle;
  const oval = (w, h, n = 40) => Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 2 * Math.PI;
    const round = (v, size) => (Math.sign(v) * Math.abs(v) ** 0.8 * size) / 2;
    return [round(Math.cos(a), w), round(Math.sin(a), h)];
  });

  for (const [id, name, x, pull] of [['fram', 'främre', BARS.front, -1], ['bak', 'bakre', BARS.rear, 1]]) {
    const rail = ctx.railAt(x);
    // Hollow, with a wall across the middle.
    const chambers = [-1, 1].map((s) => rrect(32, 20, 8, s * 18.5, 0));
    r.add(`racke_ror_${id}`, `Takräcke, ${name} rör`, { satin: mv(extrude(oval(82, 28), HALF * 2, { bevel: 0.6, holes: chambers }), x, Y, 0) }, { ex: [0, 260, 0], page: 148, info: 'Aluminiumrör med vingprofil. Taket får bära högst 75 kg, och då räknas räcke och box med.' });
    r.pair(`racke_andlock_${id}`, `Ändlock, ${name} rör`, { plastic: [mv(extrude(oval(87, 33), 9, { bevel: 3 }), x, Y, HALF + 4), ...[-1, 1].map((s) => mv(box(29, 17, 24, 3), x + s * 18.5, Y, HALF - 12))] }, { ex: [0, 260, 210] });

    // The foot is widest at the rail and leans in under the bar.
    const high = Y - 14 - rail.top;
    const wide = monotone([[0, 124], [12, 127], [36, 121], [60, 110], [80, 97], [high, 80]]);
    const deep = monotone([[0, 80], [12, 86], [36, 84], [60, 77], [80, 67], [high, 54]]);
    const z = rail.z - 9;
    r.pair(`racke_fot_${id}`, `Fot, ${name} rör`, { plastic: loft(Array.from({ length: 13 }, (_, i) => 2 + ((high - 2) * i) / 12).map((y) => atY(rail.top + y, rrect(wide(y), deep(y), 15, x, z, 3)))) }, { ex: [0, 0, 60], page: 148, info: 'Står på takrelingen och kläms fast runt den. Dra åt igen efter en stund och kontrollera då och då.' });
    r.pair(`racke_gummi_${id}`, `Gummiplatta under foten, ${name} rör`, { rubber: mv(box(112, 9, 50, 3), x, rail.top + 1, rail.z) }, { ex: [0, -170, 60], info: 'Skyddar relingens yta och hindrar foten från att glida.' });

    // Two plates that hook in under the edges of the rail, and the screw that pulls them together.
    const [ry, out, inn] = [rail.y, rail.z + rail.half, rail.z - rail.half];
    const hook = [[z + 38, ry + 52], [z + 42, ry + 52], [out + 7.5, ry + 32], [out + 8.5, ry + 4], [out + 5, ry - 9], [out - 2, ry - 11], [out - 3, ry - 8], [out + 2.5, ry - 6], [out + 3.5, ry + 4], [out + 3.5, ry + 32]];
    const inner = [[z - 41, ry + 66], [z - 37, ry + 66], [inn - 9, ry + 18], [inn - 1.5, ry + 9], [inn - 3, ry + 6], [inn - 13, ry + 14]];
    r.pair(`racke_klamma_${id}`, `Klämma, ${name} rör`, { black_steel: [mv(extrude(hook, 74, { axis: 'x', bevel: 0.4 }), x), mv(extrude(inner, 60, { axis: 'x', bevel: 0.4 }), x)] }, { ex: [0, -60, 220] });
    r.pair(`racke_skruv_${id}`, `Skruv till klämman, ${name} rör`, { satin: mv(box(53, 36, 3, 1), x, rail.top + 52, z + 40.5), steel: [mv(cyl(8.5, 9, 'z', { bevel: 1.5 }), x, rail.top + 52, z + 45), mv(cyl(4, 90, 'z'), x, rail.top + 52, z)], black_steel: mv(extrude(disc(0, 0, 4.6, 6), 0.8, { bevel: 0 }), x, rail.top + 52, z + 49.4) }, { ex: [0, 0, 330], info: 'Dras åt med insexnyckel genom en lucka i foten.' });
  }
}
