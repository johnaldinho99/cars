// Headlamps, daytime running lights and rear lamps.

export function lights(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { mv, rot, box, cyl, lathe, ball, sweep, frameOn, polygon, stick, lerp } = kit;
  const { lower, house } = skins;
  const { G } = L;
  const front = (x) => x + 150;
  const lowerC = lower.coarse(2);
  const houseC = house.coarse(2);
  const onLower = (s, y, inset) => lower.on(s, y, inset);
  /** A bowl-shaped reflector that opens towards +z. */
  const bowl = (r, d) => lathe([[8, -d], [r * 0.5, -d * 0.82], [r * 0.85, -d * 0.4], [r, 0], [r + 3, 0], [r + 3, -4]], { axis: 'z', seg: 36, crease: 40 });

  // ---- headlamps: halogen bulbs in open reflectors. Places are [distance, height, radius].
  const LOW = [848, 651, 60];
  const HIGH = [662, 632, 36];
  const h = model.sides('belysning', apart.headlamps);
  const lamp = (d) => (x, y, z, s) => Math.max(L.lamp(s, y) - d, front(x));
  h.add('stralkastare_glas', 'Strålkastare, glas', { lens: lower.cut(lamp(-1), { edge: 26 }), gloss: frameOn(onLower, L.lamp.points, { width: 6, grow: -2, lift: -3, depth: 14 }) }, { ex: [-520, 40, 0], page: 365, info: 'Klar plastlins. Hela strålkastaren lyfts ut framåt när en lampa ska bytas.' });
  h.add('stralkastare_hus', 'Strålkastare, hus', {
    plastic: [lowerC.cut(lamp(-6), { inset: 24, edge: 130, edgeLean: 10, face: false }), lowerC.cut(lamp(-10), { inset: 152, edge: 0 })],
    grey: [stick(mv(box(120, 80, 40, 8), 0, 0, -20), lower.on(840, 660, 150)), stick(cyl(38, 30, 'z'), lower.on(670, 632, 160))],
    // The label on top of the housing, which shows when the bonnet is open.
    white: mv(rot(box(66, 1, 44, 0.3), 0, 36, 5), -466, 762, 716),
    // A seal behind the gap to the bumper and the wing, which keeps the engine bay out of sight.
    rubber: frameOn(onLower, L.lamp.points, { width: 13, grow: 6, lift: -27, depth: 32 }),
  }, { ex: [140, 0, 0], page: 365 });
  const facing = (s, y, inset) => ({ p: lower.on(s, y, inset).p, n: [-1, 0, 0.2] });
  const low = facing(LOW[0], LOW[1], 70);
  // Upright ribs that follow the bottom of the bowl and spread the light sideways.
  const deep = (r) => -72 * (1 - Math.min(r / LOW[2], 1) ** 2);
  const flutes = [-48, -40, -32, -24, -16, 16, 24, 32, 40, 48].map((x) => {
    const w = Math.sqrt(LOW[2] ** 2 - x * x) - 2;
    return sweep(Array.from({ length: 13 }, (_, k) => lerp(-w, w, k / 12)).map((y) => [x, y, deep(Math.hypot(x, y)) + 2.5]), [[-1.6, -2], [0, 1.6], [1.6, -2]], { up: [0, 0.001, 1] });
  });
  h.add('stralkastare_halvljus', 'Strålkastare, halvljus', {
    reflector: [stick(bowl(LOW[2], 72), low), ...flutes.map((g) => stick(g, low))],
    satin: stick(mv(lathe([[0, 0], [11, 0], [14, -5], [14, -22], [12, -22], [12, -6], [0, -3]], { axis: 'z', seg: 28 }), 0, 0, -16), low),
    bulb: stick(mv(cyl(6, 44, 'z'), 0, 0, -44), low),
  }, { ex: [-330, 0, 0], page: 367, info: 'Halogenlampa i en öppen reflektor, med en kåpa framför lampan som hindrar bländning.' });
  const high = facing(HIGH[0], HIGH[1], 52);
  h.add('stralkastare_helljus', 'Strålkastare, helljus', { reflector: stick(bowl(HIGH[2], 50), high), bulb: stick(mv(cyl(6, 34, 'z'), 0, 0, -32), high) }, { ex: [-240, -120, 0], page: 367, info: 'Halogenlampa i en egen, mindre reflektor närmast grillen.' });
  const turn = polygon([[968, 626], [1026, 634, 20], [1066, 668, 20], [1056, 706], [1038, 728, 12], [976, 724], [990, 686]], 8);
  h.add('stralkastare_blinkers', 'Strålkastare, blinkers', {
    reflector: lower.cut((x, y, z, s) => Math.max(turn(s, y) - 4, front(x)), { inset: 74, edge: 0 }),
    amber: [lower.cut((x, y, z, s) => Math.max(turn(s, y), front(x)), { inset: 46, edge: 14 }), stick(mv(ball(10), 0, 0, 0), lower.on(1024, 682, 62))],
  }, { ex: [-240, 150, 60], page: 368 });
  // Openings are wider along the car than they look from the front, where the lamp bends away.
  const holes = (s, y) => Math.max(-turn(s, y) - 2, ...[[LOW, 0.74], [HIGH, 0.76]].map(([[s0, y0, r], k]) => r - Math.hypot((s - s0) * k, y - y0)));
  const outer = (s, y) => Math.min(966 - s, y - lerp(606, 642, (s - 548) / 600));
  h.add('stralkastare_blandram', 'Strålkastare, bländram', {
    gloss: lower.cut((x, y, z, s) => Math.max(L.lamp(s, y) + 6, front(x), holes(s, y)), { inset: 40, edge: 22 }),
    satin: lower.cut((x, y, z, s) => Math.max(L.lamp(s, y) + 7, front(x), -L.lamp(s, y) - 24, outer(s, y)), { inset: 26, edge: 16 }),
  }, { ex: [-420, 20, 0], page: 366, info: 'Mörk ram runt reflektorerna, med en ljus kant ytterst och nederst.' });

  // ---- daytime running lights: a strip along the top of each side intake
  const strip = (s0, s1, inset) => lower.path(s0, s1, (s) => lerp(353, 379, (s - 790) / 300), { inset, n: 14 });
  const d = model.sides('belysning', apart.daylights);
  d.add('varselljus', 'Varselljus', {
    lens: sweep(strip(792, 1088, 4), [[-8, -6.5], [2, -6], [4, 0], [2, 6], [-8, 6.5]]),
    led: sweep(strip(798, 1082, 8), [[-3, -4], [1, -4], [2, 0], [1, 4], [-3, 4]]),
    plastic: sweep(strip(788, 1092, 24), [[-12, -8], [9, -8], [9, 8], [-12, 8]]),
  }, { page: 86, info: 'LED-ljus som är tända när motorn är igång på dagen. Byts av verkstad.' });

  // ---- rear lamps
  const zin = ctx.zin;
  const pillar = (d0) => (x, y, z) => Math.max(L.tail(x, y) + G + d0, zin(y) + G + d0 - z, 3000 - x);
  const block = (d0) => (x, y, z, s) => Math.max(L.lampBlock(s, y) + d0, L.tail(x, y) + G + d0);
  const r = model.sides('belysning', apart.rearLamps);
  const red = (x, y, z, s) => Math.max(block(0.5)(x, y, z, s), -L.reverse(s, y), -L.fog(s, y));
  r.add('baklykta_glas', 'Baklykta, glas', {
    red_lens: [house.cut(pillar(0), { edge: 16 }), lower.cut(red, { edge: 16 }), lower.cut((x, y, z, s) => L.fog(s, y) + 1, { inset: 1.5, edge: 6 })],
    lens: lower.cut((x, y, z, s) => L.reverse(s, y) + 1, { edge: 6 }),
    gloss: frameOn(onLower, L.reverse.points, { width: 3, grow: 1.5, lift: 0.6, depth: 5, step: 10 }),
  }, { ex: [340, 0, 60], page: 369, info: 'Den höga lamplisten längs bakstolpen är typisk för Volvos kombibilar.' });
  r.add('baklykta_hus', 'Baklykta, hus', { plastic: [houseC.cut(pillar(4), { inset: 58, edge: 0 }), houseC.cut(pillar(4), { inset: 20, edge: 38, face: false }), lowerC.cut(block(5), { inset: 92, edge: 0 }), lowerC.cut(block(5), { inset: 20, edge: 72, face: false }), lower.cut((x, y, z, s) => L.fog(s, y) - 2, { inset: 11, edge: 0 })] }, { ex: [-60, 0, 0] });
  const leds = [];
  for (let k = 0; k < 14; k++) {
    const y = 1072 + k * 17.5;
    let best = null;
    for (let i = 0; i <= house.nu; i += 1) {
      for (let j = 0; j <= 42; j++) {
        const p = house.point(i, j);
        const mid = pillar(14)(p[0], p[1], p[2]);
        const e = Math.abs(p[1] - y) * 3 + mid;
        if (mid < 0 && (!best || e < best.e)) best = { e, p, i, j };
      }
    }
    if (!best) continue;
    const q = (best.j * (house.nu + 1) + best.i) * 3;
    leds.push(stick(box(24, 9, 5, 2), { p: best.p.map((v, c) => v - house.nor[q + c] * 26), n: [...house.nor.slice(q, q + 3)] }));
  }
  r.add('baklykta_led', 'Baklykta, LED-list', { led: leds, green: houseC.cut(pillar(12), { inset: 34, edge: 0 }) }, { ex: [140, 60, 20], page: 369, info: 'Positionsljus med lysdioder.' });
  const cell = (s, y, r0, inset = 26) => stick(bowl(r0, 30), lower.on(s, y, inset));
  const point = (s, y, r0, inset = 26) => stick(mv(ball(r0), 0, 0, -13), lower.on(s, y, inset));
  // Level ribs behind the clear glass, only where the glass is.
  const ribs = [];
  for (let y = 922; y < 1014; y += 11) {
    const inside = [];
    for (let s = 5040; s < 5290; s += 6) if (L.reverse(s, y) < -7) inside.push(s);
    if (inside.length > 4) ribs.push(sweep(lower.path(inside[0], inside.at(-1), y, { inset: 13, n: 10 }), [[-4, -5], [3, 0], [-4, 5]]));
  }
  r.add('baklykta_bromsljus', 'Baklykta, bromsljus', { reflector: cell(4962, 926, 34), led: [[4944, 912], [4980, 912], [4962, 926], [4944, 940], [4980, 940]].map(([s, y]) => stick(cyl(5, 5, 'z'), lower.on(s, y, 34))) }, { ex: [180, -40, 80], page: 369 });
  r.add('baklykta_blinkers', 'Baklykta, blinkers', { reflector: cell(5122, 976, 27), amber: point(5122, 976, 10) }, { ex: [220, -90, 20], page: 369 });
  r.add('baklykta_back', 'Baklykta, backljus och dimljus', { reflector: [cell(5108, 934, 18), cell(5110, 893, 11, 18), ribs], bulb: [point(5108, 934, 8), stick(mv(ball(5), 0, 0, -8), lower.on(5110, 893, 18))] }, { ex: [160, -150, 60], info: 'Dimljuset bak sitter bara på vänster sida.', page: 369 });
}
