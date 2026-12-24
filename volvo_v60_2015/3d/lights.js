// Headlamps, daytime running lights and rear lamps.

export function lights(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { mv, box, cyl, ring, lathe, ball, sweep, frameOn, rrect, stick, grow, roundRect, polygon, lerp } = kit;
  const { lower, house } = skins;
  const { G } = L;
  const front = (x) => x + 150;
  const lampC = lower.coarse(2);

  // ---- headlamps
  const h = model.sides('belysning', apart.headlamps);
  const lamp = (d) => (x, y, z, s) => Math.max(L.lamp(s, y) - d, front(x));
  h.add('stralkastare_glas', 'Strålkastare, glas', { lens: lower.cut(lamp(-1), { edge: 26 }), gloss: frameOn((s, y, inset) => lower.on(s, y, inset), L.lamp.points, { width: 8, grow: -3, lift: -3, depth: 14 }) }, { ex: [-520, 40, 0], page: 365, info: 'Klar plastlins. Hela strålkastaren lyfts ut framåt när en lampa ska bytas.' });
  h.add('stralkastare_hus', 'Strålkastare, hus', {
    plastic: [lampC.cut(lamp(-6), { inset: 24, edge: 120, edgeLean: 10, face: false }), lampC.cut(lamp(-10), { inset: 142, edge: 0 })],
    grey: [stick(mv(box(120, 80, 40, 8), 0, 0, -20), lower.on(820, 700, 140)), stick(cyl(38, 30, 'z'), lower.on(620, 660, 150))],
    // A seal behind the gap to the bumper and the wing, which keeps the engine bay out of sight.
    rubber: frameOn((s, y, inset) => lower.on(s, y, inset), L.lamp.points, { width: 13, grow: 6, lift: -27, depth: 32 }),
  }, { ex: [140, 0, 0], page: 365 });
  const forward = (s, y, inset) => ({ p: lower.on(s, y, inset).p, n: [-1, 0, 0.12] });
  const bowl = (r, d) => lathe([[8, -d], [r * 0.5, -d * 0.82], [r * 0.85, -d * 0.4], [r, 0], [r + 3, 0], [r + 3, -4]], { axis: 'z', seg: 36, crease: 40 });
  h.add('stralkastare_halvljus', 'Strålkastare, halvljus', {
    reflector: stick(ring(47, 38, 16, 'z', { seg: 40 }), forward(838, 706, 74)),
    lens: stick(lathe([[38, 0], [36, 12], [28, 24], [14, 31], [0, 33]], { axis: 'z', seg: 36, crease: 60 }), forward(838, 706, 76)),
    grey: stick(mv(cyl(44, 74, 'z', { r2: 46 }), 0, 0, -44), forward(838, 706, 74)),
    bulb: stick(mv(cyl(6, 40, 'z'), 0, 0, -30), forward(838, 706, 74)),
  }, { ex: [-330, 0, 0], page: 367, info: 'Projektorlins som samlar ljuset. Halogenlampa av typ H7 på bilar utan xenonljus.' });
  h.add('stralkastare_helljus', 'Strålkastare, helljus', { reflector: stick(bowl(44, 52), forward(640, 664, 58)), bulb: stick(mv(cyl(6, 34, 'z'), 0, 0, -34), forward(640, 664, 58)) }, { ex: [-240, -120, 0], page: 367 });
  h.add('stralkastare_blinkers', 'Strålkastare, blinkers', { reflector: stick(bowl(30, 38), forward(1010, 756, 60)), amber: stick(mv(ball(11), 0, 0, -20), forward(1010, 756, 60)) }, { ex: [-240, 150, 60], page: 368 });
  h.add('stralkastare_blandram', 'Strålkastare, bländram', { gloss: lower.cut((x, y, z, s) => Math.max(L.lamp(s, y) + 8, front(x), 52 - Math.hypot(s - 838, y - 706), 50 - Math.hypot((s - 640) * 0.9, y - 664), 34 - Math.hypot(s - 1010, y - 756)), { inset: 34, edge: 18 }), led: sweep(lower.path(470, 1090, (s) => lerp(634, 744, ((s - 470) / 620) ** 1.7), { inset: 26, n: 30 }), rrect(6, 5, 1.5)) }, { ex: [-420, 20, 0], page: 366, info: 'Mörk ram runt lamporna.' });

  // ---- daytime running lights at the outer end of the intakes
  const drlShape = polygon([[872, 330], [902, 336], [924, 446], [896, 462]], 8);
  const drl = (x, y, z, s) => Math.max(drlShape(s, y), front(x));
  const d = model.sides('belysning', apart.daylights);
  d.add('varselljus', 'Varselljus', { lens: lower.cut(drl, { inset: 8, edge: 8 }), led: lower.cut((x, y, z, s) => Math.max(drlShape(s, y) + 7, front(x)), { inset: 15, edge: 6 }), plastic: lampC.cut((x, y, z, s) => Math.max(drlShape(s, y) - 3, front(x)), { inset: 36, edge: 0 }) }, { page: 86, info: 'LED-ljus som är tända när motorn är igång på dagen.' });

  // ---- rear lamps
  const zin = ctx.zin;
  const strip = (d0) => (x, y, z) => Math.max(L.tail(x, y) + G + d0, zin(y) + G + d0 - z, 3000 - x);
  const block = (d0) => (x, y, z, s) => Math.max(L.lampBlock(s, y) + d0, L.tail(x, y) + G + d0);
  const r = model.sides('belysning', apart.rearLamps);
  const lowC = lower.coarse(2);
  const reverse = roundRect(5010, 852, 180, 46, 8);
  r.add('baklykta_glas', 'Baklykta, glas', { red_lens: [house.cut(strip(0), { edge: 16 }), lower.cut((x, y, z, s) => Math.max(block(0.5)(x, y, z, s), -reverse(s, y)), { edge: 16 })], lens: lower.cut((x, y, z, s) => Math.max(block(1)(x, y, z, s), reverse(s, y)), { edge: 6 }) }, { ex: [340, 0, 60], page: 369, info: 'Den höga lamplisten längs bakstolpen är typisk för Volvos kombibilar.' });
  r.add('baklykta_hus', 'Baklykta, hus', { plastic: [house.coarse(2).cut(strip(4), { inset: 58, edge: 0 }), house.coarse(2).cut(strip(4), { inset: 20, edge: 38, face: false }), lowC.cut(block(5), { inset: 92, edge: 0 }), lowC.cut(block(5), { inset: 20, edge: 72, face: false })] }, { ex: [-60, 0, 0] });
  const leds = [];
  for (let k = 0; k < 14; k++) {
    const y = 1034 + k * 18.5;
    let best = null;
    for (let i = 0; i <= house.nu; i += 1) {
      for (let j = 0; j <= 40; j++) {
        const p = house.point(i, j);
        const mid = strip(16)(p[0], p[1], p[2]);
        const e = Math.abs(p[1] - y) * 3 + mid;
        if (mid < 0 && (!best || e < best.e)) best = { e, p, i, j };
      }
    }
    if (!best) continue;
    const q = (best.j * (house.nu + 1) + best.i) * 3;
    leds.push(stick(box(26, 9, 5, 2), { p: best.p.map((v, c) => v - house.nor[q + c] * 26), n: [...house.nor.slice(q, q + 3)] }));
  }
  r.add('baklykta_led', 'Baklykta, LED-list', { led: leds, green: house.coarse(2).cut(strip(12), { inset: 34, edge: 0 }) }, { ex: [140, 60, 20], page: 369, info: 'Positionsljus med lysdioder.' });
  const cell = (s, y, r0) => stick(bowl(r0, 30), lower.on(s, y, 26));
  r.add('baklykta_bromsljus', 'Baklykta, bromsljus', { reflector: cell(5010, 936, 34), bulb: stick(mv(ball(10), 0, 0, -16), lower.on(5010, 936, 26)) }, { ex: [180, -40, 80], page: 369 });
  r.add('baklykta_blinkers', 'Baklykta, blinkers', { reflector: cell(5090, 930, 30), amber: stick(mv(ball(10), 0, 0, -16), lower.on(5090, 930, 26)) }, { ex: [220, -90, 20], page: 369 });
  r.add('baklykta_back', 'Baklykta, backljus och dimljus', { reflector: [cell(4970, 850, 22), cell(5050, 850, 22), lower.cut((x, y, z, s) => reverse(s, y) - 6, { inset: 28, edge: 0 })], bulb: [stick(mv(ball(8), 0, 0, -12), lower.on(4970, 850, 26)), stick(mv(ball(8), 0, 0, -12), lower.on(5050, 850, 26))] }, { ex: [160, -150, 60], info: 'Dimljuset bak sitter bara på vänster sida.', page: 369 });
}
