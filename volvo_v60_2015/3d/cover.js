// The sound cover on top of the engine. Outline, heights and markings are measured in
// photos of the car.

/** Height of the cover from the front edge (x -490) to the bulkhead. */
const SLOPE = [[-500, 752], [-487, 766], [-472, 792], [-457, 810], [-385, 833], [-320, 853], [-251, 873], [-190, 881], [-110, 884], [20, 883]];
const OUTLINE = [
  [-36, -330, 30], [-27, -98], [-28, 112, 34], [-74, 190, 40], [-110, 207, 14], [-142, 208, 14], [-172, 190, 10], [-264, 189], [-352, 188], [-393, 182, 16], [-455, 146, 20], [-479, 114, 16],
  [-486, 56, 12], [-466, 38, 12], [-464, -14, 12], [-485, -34, 12], [-488, -120, 60], [-468, -182, 60], [-445, -268, 60], [-406, -409, 14], [-342, -407], [-277, -398], [-208, -395], [-157, -398], [-108, -405, 14], [-78, -388, 20], [-50, -364, 20],
];
export const OIL_CAP = [-250, -201];
export const DIPSTICK = [-384, -194];
/** Four slanted gills: where the deep side of each one starts, and how far it leans on the way to the front. */
const GILLS = [-159, -85, -18, 49];
const GILL = { back: -110, front: -186, lean: 64, width: 35, depth: 9 };

export function cover(model, ctx) {
  const { polygon, monotone, smoothstep, lerp, skinFrom, frameOn, rrect, lettering, stick, sweep, loft, evenly, fillet } = ctx.kit;

  const plan = polygon(OUTLINE);
  const slope = monotone(SLOPE);
  // Raised along the bulkhead, wider on the left where the gills are, and lowered around the name.
  const band = polygon([[60, -460], [-117, -460], [-117, -387], [-106, -204, 26], [-184, -106, 16], [-175, 260], [60, 260]]);
  const field = polygon([[-363, 260], [-364, -70, 40], [-466, -158], [-520, -158], [-520, 260]]);
  const base = (x, z) => slope(x) - 6 * smoothstep(5, -5, field(x, z));
  const gill = (x, z) => {
    const t = (GILL.back - x) / (GILL.back - GILL.front);
    if (t < -0.2 || t > 1.2) return 0;
    const w = z - GILL.lean * Math.min(1, Math.max(0, t));
    const open = smoothstep(-0.1, 0.06, t) * (1 - smoothstep(1.02, 1.16, t));
    return open * Math.max(0, ...GILLS.map((q) => (w > q - 1 && w < q + GILL.width ? smoothstep(q - 1, q + 0.6, w) * (1 - (w - q) / GILL.width) : 0)));
  };
  const height = (x, z) => {
    const round = 11 * (1 - smoothstep(0, 13, -plan(x, z))) ** 2;
    const dish = [OIL_CAP, DIPSTICK].reduce((sum, [cx, cz]) => sum + 17 * (1 - smoothstep(37, 48, Math.hypot(x - cx, z - cz))), 0);
    return base(x, z) + 8 * smoothstep(5, -5, band(x, z)) - GILL.depth * gill(x, z) - round - dish;
  };

  // The grid leans with the gills and is closer where something happens, which keeps the edges crisp.
  const lines = (from, to, step, fine) => {
    const all = [from, to, ...fine];
    for (let v = from; v < to; v += step) if (!fine.some((f) => Math.abs(f - v) < step * 0.45)) all.push(v);
    return all.sort((a, b) => a - b);
  };
  const across = lines(-416, 216, 9, GILLS.flatMap((q) => [q - 1.4, q + 0.8, q + 9, q + 18, q + 27, q + GILL.width]));
  const along = lines(-496, 0, 9.5, [-370, -366, -363, -360, -356, -192, -188, -184, -180, -176, -172, -122, -118, -114, -110, -106, -102]);
  const skin = skinFrom((u, v) => {
    const q = across[Math.round(u * (across.length - 1))];
    const x = along[Math.round(v * (along.length - 1))];
    const t = Math.min(1, Math.max(0, (GILL.back - x) / (GILL.back - GILL.front)));
    const z = q + GILL.lean * t * smoothstep(-416, -175, q) * (1 - smoothstep(96, 216, q));
    return [x, height(x, z), z];
  }, across.length - 1, along.length - 1);
  const RIM = 14;
  const DISH = 49;
  const holes = (x, z) => Math.min(...[OIL_CAP, DIPSTICK].map(([cx, cz]) => Math.hypot(x - cx, z - cz)));
  const shell = skin.cut((x, y, z) => Math.max(plan(x, z) + RIM - 5, DISH - 0.5 - holes(x, z)), { edge: 0 });

  // The outer edge and the two holes have rings of their own.
  const edge = evenly(fillet(OUTLINE), 5, true);
  const border = loft(edge.map(([x, z], i) => {
    const [a, b] = [edge[(i + edge.length - 1) % edge.length], edge[(i + 1) % edge.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const at = (d) => {
      const [px, pz] = [x + ((b[1] - a[1]) / l) * -d, z + ((b[0] - a[0]) / l) * d];
      return [px, height(px, pz), pz];
    };
    return [...[RIM, 10, 7, 4.5, 2.5, 1, 0].map(at), [x, height(x, z) - 24, z]];
  }).reverse(), { closed: false, loop: true, crease: 50 });
  const bowls = [OIL_CAP, DIPSTICK].map(([cx, cz]) => {
    const ring = [DISH, 47, 45, 42.5, 40, 38];
    return loft(Array.from({ length: 60 }, (_, i) => {
      const a = (i / 60) * 2 * Math.PI;
      const at = (r, down = 0) => [cx + r * Math.cos(a), height(cx + r * Math.cos(a), cz + r * Math.sin(a)) - down, cz + r * Math.sin(a)];
      return [...ring.map((r) => at(r)), at(38, 16)];
    }).reverse(), { closed: false, loop: true, crease: 50 });
  });

  // A thin raised frame around the name.
  const on = (x, z, inset = 0) => ({ p: [x, base(x, z) - inset, z] });
  const frame = frameOn(on, rrect(80, 190, 9, -416, 26), { width: 3.4, lift: 1.8, depth: 3 });
  const tilt = (slope(-396) - slope(-436)) / 40;
  const name = stick(lettering('VOLVO', 26, { stroke: 5.4, depth: 4, serif: true }).scale(1.14, 1, 1), { p: [-414, base(-414, 21), 21], n: [-tilt, 1, 0] }, [1, tilt, 0], 1);
  // Rubber feet where the cover rests on the engine.
  const lip = [-300, -180, -60].map((x) => sweep([[x, height(x, 150) - 34, 176], [x + 40, height(x + 40, 150) - 34, 176]], rrect(10, 14, 4)));

  model.group('motor', ctx.apart.engine).add('motorkapa', 'Motorkåpa', { plastic: [shell, border, bowls, frame], grey: name, foam: lip }, {
    ex: [0, 1010, 0], page: 356, info: 'Dämpar ljud. Sitter med gummifästen och dras rakt upp. Hålen är till för oljelocket och oljestickan.',
  });
}
