// Tail: tailgate with glass, spoiler, handle and badges, and the rear bumper.
import { plate } from './front.js';

export function rear(model, ctx) {
  const { apart, across } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { mirror, both, polygon, mv, box, cyl, extrude, frameOn, rrect, roundRect, sweep, pipe, rod, loft, stick, lettering, ball, bolts, lerp, monotone, smoothstep } = kit;
  const { lower, flat, house } = skins;
  const { G, end } = L;
  const lowerC = lower.coarse(2);
  const houseC = house.coarse(2);
  const EDGE = { edge: 14 };
  const onLower = (s, y, inset) => lower.on(s, y, inset);

  // ================================================================ tailgate
  const back = model.group('kaross', apart.tailgate);
  const gate = (x, y, z, s) => Math.max(L.tailgate(s, y) + G, 3200 - x);
  // Half the width of the glass at each height: the lamps start here.
  const zin = monotone([[1000, 576], [1040, 583], [1090, 587], [1152, 585], [1203, 577], [1265, 567], [1330, 554]]);
  ctx.zin = zin;
  const TOP = 42.5; // the row in the skin where the glass ends under the spoiler
  const gateGlass = (x, y, z) => Math.max(3140 - x, z - zin(y) + G);
  back.add('baklucka', 'Baklucka, ytterplåt', { paint: across(lower, (x, y, z, s) => Math.max(gate(x, y, z, s), y - 1000), EDGE) }, { ex: [350, 0, 0], page: 172, info: 'Öppnas med handtaget ovanför skylten, med fjärrnyckeln eller med knappen på belysningspanelen.' });
  const frameGlass = across(house, (x, y, z, s, i, j) => Math.max(gateGlass(x, y, z), j - 43, -Math.max(gateGlass(x, y, z) + 62, j - 36, 3 - j)), { inset: 26, edge: 16 });
  const inner = [polygon([[5340, 895], [end + 80, 895], [end + 80, 690], [5340, 690]], 40), polygon([[5232, 900], [5296, 900], [5296, 730], [5262, 760]], 18)];
  const frameLow = across(lowerC, (x, y, z, s) => Math.max(gate(x, y, z, s) + 14, ...inner.map((p) => -p(s, y)), y - 1000), { inset: 34, edge: 14, edgeLean: -6 });
  back.add('baklucka_ram', 'Baklucka, innerram', { shell: [frameGlass, frameLow] }, { ex: [0, 0, 0] });
  back.add('baklucka_kladsel', 'Baklucka, klädsel', { trim: across(lowerC, (x, y, z, s) => Math.max(gate(x, y, z, s) + 34, y - 978, 676 - y), { inset: 62, edge: 14 }) }, { ex: [-260, 0, 0], system: 'interior' });

  // ---- glass
  const row = (f) => (x, y, z, s, i, j) => f(x, y, z, s, i, j * 2);
  back.add('bakruta', 'Bakruta', {
    glass: across(houseC, row((x, y, z, s, i, j) => Math.max(gateGlass(x, y, z), j - TOP)), { edge: 5 }),
    frit: across(house, (x, y, z, s, i, j) => Math.max(gateGlass(x, y, z), j - TOP, -Math.max(gateGlass(x, y, z) + 66, j - 35.5, 3.6 - j)), { inset: 2.5, edge: 0 }),
  }, { ex: [520, 260, 0], system: 'glas', page: 100, info: 'Eluppvärmd mot imma och is.' });
  const wires = [];
  for (let j = 7; j <= 35; j += 2) {
    const line = [];
    for (let i = house.nu; i >= 0; i -= 6) {
      const p = house.point(i, j);
      if (p[2] > zin(p[1]) - 58 || p[0] < 3140) break;
      line.push([p[0] - 5, p[1] - 3, p[2]]);
    }
    if (line.length > 2) wires.push(both(pipe(line, 1, { smooth: 0, radial: 4, caps: false })));
  }
  back.add('bakruta_varme', 'Eluppvärmning, bakruta', { copper: wires }, { ex: [400, 220, 0], system: 'el', page: 100, info: 'Värmetrådar i bakrutan. Värms samtidigt som sidospeglarna.' });
  /** Point on the rear glass at a distance z from the middle, in row j or at height y. */
  const inRow = (z, j) => {
    for (let i = house.nu; i > 0; i--) {
      const [a, b] = [house.point(i, j), house.point(i - 1, j)];
      if (b[2] >= z) return a.map((v, c) => lerp(v, b[c], (z - a[2]) / (b[2] - a[2] || 1)));
    }
    return house.point(0, j);
  };
  const onGlass = (z, y) => {
    let j = 1;
    while (j < house.nv && inRow(Math.abs(z), j)[1] < y) j++;
    const [a, b] = [inRow(Math.abs(z), j - 1), inRow(Math.abs(z), j)];
    const p = a.map((v, c) => lerp(v, b[c], (y - a[1]) / (b[1] - a[1] || 1)));
    return [p[0], p[1], z];
  };

  // ---- spoiler: a hollow wing with a rounded nose, thinner towards the sides
  const SIDE = 541;
  const nose = (z) => 3405 - (Math.abs(z) / 520) ** 2.2 * 100;
  const across41 = (w, n, f) => Array.from({ length: n + 1 }, (_, k) => f(lerp(-w, w, k / n)));
  const wing = across41(SIDE, 40, (z) => {
    const a = L.spoilerSeam(z) + G;
    const b = nose(z);
    const k = 1 - (Math.abs(z) / SIDE) ** 6;
    const y = skins.roofY(b - 60, z);
    const g = inRow(Math.abs(z), 43);
    const top = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => lerp(a, b - 60, t)).map((x) => [x, skins.roofY(x, z)]);
    const round = [[b - 32, y - 3 * k], [b - 14, y - 10 * k], [b - 3, y - 20 * k], [b, y - 30 * k], [b - 4, y - 39 * k], [b - 16, y - 45 * k]];
    const under = [[lerp(g[0], b, 0.45), lerp(g[1] + 6, y - 50 * k, 0.6)], [g[0] + 5, g[1] + 2], [g[0] - 26, g[1] + 8], [a + 4, skins.roofY(a, z) - lerp(10, 26, k)]];
    return [...top, ...round, ...under].map(([x, h]) => [x, h, z]);
  });
  back.add('takspoiler', 'Takspoiler', { paint: loft(wing, { crease: 34 }) }, { ex: [120, 700, 0], info: 'Förlänger taket och minskar luftmotståndet och smutsen på bakrutan.' });
  const lampAt = (z, out) => {
    const b = nose(z);
    const y = skins.roofY(b - 60, z);
    const w = 62 - 40 * (z / 212) ** 2;
    const line = [[b - w, skins.roofY(b - w, z)], [b - 32 + (w < 34 ? 6 : 0), y - 3], [b - 14, y - 10], [b - 3, y - 20], [b - 0.5, y - 27]];
    return [...line.map(([x, h], i) => [x + out * (i / 4), h + out * (1 - i / 5), z]), ...line.reverse().map(([x, h], i) => [x - 7 * (1 - i / 6), h - 5, z])];
  };
  back.add('hogt_bromsljus', 'Högt bromsljus', { red_lens: loft(across41(212, 24, (z) => lampAt(z, 1.6)), { crease: 34 }), led: both([20, 60, 100, 140, 180].map((z) => mv(box(5, 6, 18, 1), nose(z) - 13, skins.roofY(nose(z) - 60, z) - 22, z))) }, { ex: [420, 700, 0], system: 'belysning', page: 369, info: 'LED-lampa. Byts av verkstad.' });

  // ---- strip above the plate, with the name, the handle and the plate lamps
  back.add('bakluckelist', 'List med handtag och skyltbelysning', {
    paint: across(flat, (x, y, z, s) => L.nameStrip(s, y) + (y > 980 ? 1 : 0), { inset: -4, edge: 34, edgeLean: 3 }),
    plastic: mv(box(20, 12, 150, 4), flat.on(end, 906).p[0] - 26, 903, 0),
    led: both(mv(box(12, 5, 34, 1), flat.on(end - 150, 906).p[0] - 20, 903, 150)),
  }, { ex: [620, -40, 0], page: 370, info: 'Handtaget sitter under listens kant, mitt över skylten.' });
  const plateAt = lower.on(end, 847);
  back.add('skylt_bak', 'Registreringsskylt bak', plate(kit, ctx.plate, { p: plateAt.p, n: [plateAt.n[0], plateAt.n[1], 0] }), { ex: [820, -120, 0] });
  const letter = (ch, h, stroke, wide, place, lift) => stick(lettering(ch, h, { stroke, depth: 3 }).scale(wide, 1, 1), place, [0, 1, 0], lift);
  const name = [...'VOLVO'].map((ch, k) => letter(ch, 30, 4.6, 2.05, flat.on((k <= 2 ? 1 : -1) * (end - [276, 140, 0, 140, 276][k]), 967), 5.5));
  back.add('emblem_volvo', 'Bokstäverna VOLVO', { chrome: name }, { ex: [760, 160, 0] });
  back.add('emblem_modell', 'Modellbeteckning V60 och D2', {
    chrome: [...[...'V60'].map((ch, k) => letter(ch, 24, 3.8, 2.1, lower.on(end - 586 + (k - 1) * 43, 825), 1.5)), ...[...'D2'].map((ch, k) => letter(ch, 24, 3.8, 2.3, lower.on(-(end - 616 - (k - 0.5) * 50), 830), 1.5))],
  }, { ex: [760, -200, 0], info: 'D2 är den mindre dieselmotorn: 1,6 liter och 115 hk.', page: 407 });

  // ---- mechanics
  back.add('bakluckelas', 'Baklucklås', {
    plastic: [mv(box(26, 50, 92, 6), 3566, 676, 0), mv(cyl(14, 48, 'z'), 3562, 700, -10), mv(box(18, 16, 24, 3), 3566, 690, 54)],
    steel: [
      // A plate with a slot for the loop in the body, and the claw that grips it.
      mv(extrude([[-46, 30], [46, 30], [46, -34], [9, -34], [9, -4], [-9, -4], [-9, -34], [-46, -34]], 4, { axis: 'x', r: 4 }), 3550, 668, 0),
      bolts([[3548, 690, -36], [3548, 690, 36], [3548, 644, -32], [3548, 644, 32]], 7, 12, '-x'),
    ],
    black_steel: mv(extrude([[-20, 2], [-12, 16], [6, 18], [18, 8], [20, -16], [12, -18], [10, -2], [2, 5], [-6, 1], [-8, -14], [-17, -12]], 6, { axis: 'x', r: 2 }), 3544, 660, 0),
  }, { ex: [-60, -260, 0], info: 'Klon griper om en bygel i karossen när luckan stängs.' });
  const strut = [[3110, 1262, 516], [3330, 1030, 560], [3404, 950, 566]];
  back.pair('baklucka_gasfjader', 'Gasfjäder, baklucka', { black_steel: rod(strut[0], strut[1], 11), steel: [rod(strut[1], strut[2], 5), mv(ball(9), ...strut[0]), mv(ball(9), ...strut[2])] }, { ex: [-100, 0, 260] });
  back.pair('baklucka_gangjarn', 'Gångjärn, baklucka', { steel: [mv(extrude([[0, 0], [70, -6], [128, -34], [132, -22], [76, 8], [0, 14]], 34, { r: 5 }), 3036, 1358, 360), mv(cyl(8, 46, 'z'), 3048, 1358, 360)] }, { ex: [-150, 420, 60] });
  // The wiper rests along the lower edge of the glass, with the blade on the car's right side.
  const blade = (out, up = 0) => Array.from({ length: 11 }, (_, k) => onGlass(lerp(-26, -445, k / 10), lerp(1040, 1036, k / 10) + up)).map(([x, y, z]) => [x + out * 0.94, y + out * 0.34, z]);
  const hub = onGlass(0, 1030);
  back.add('torkare_bak', 'Bakrutetorkare', {
    plastic: [
      mv(cyl(21, 40, 'x', { bevel: 6 }), hub[0] + 24, hub[1] + 8, 4),
      sweep(blade(28), [[-6, -8], [5, -8], [8, 0], [4, 8], [-5, 8]], { up: [0, 1, 0], scale: (t) => 1.25 - 0.55 * t }),
    ],
    rubber: sweep(blade(9), [[-10, -2.5], [10, -2.5], [10, 2.5], [-10, 2.5]], { up: [0, 1, 0] }),
  }, { ex: [900, 330, 0], page: 373 });
  back.add('torkarmotor_bak', 'Torkarmotor bak', { alu: [mv(cyl(27, 110, 'z'), 3500, 1000, 70), mv(box(54, 64, 70, 8), 3502, 1006, 0)], steel: mv(cyl(7, 70, 'x'), 3540, 1036, 0) }, { ex: [-240, 60, 0], system: 'el' });
  const seal = [0, 0.2, 0.4, 0.6, 0.8, 1].map((t) => [lerp(3104, 3476, t), lerp(1312, 1000, t), lerp(486, 548, t)]);
  const sealHalf = [[3086, 1386, 0], [3084, 1366, 300], ...seal, [3482, 820, 578], [3486, 700, 546], [3498, 644, 420], [3504, 634, 0]];
  back.add('baklucka_tatning', 'Tätningslist, baklucka', { rubber: both(pipe(sealHalf, 8, { smooth: 70, radial: 7, caps: false })) }, { ex: [-420, 0, 0] });

  // ================================================================ rear bumper
  const bumper = model.group('kaross', apart.rearBumper);
  const cover = (x, y, z, s) => Math.max(L.tail(x, y) + G, -L.tailgate(s, y) + G, -L.lampBlock(s, y) + G, -L.arches(x, y), 3000 - x, y - 850);
  const edge = monotone([[4540, 288], [4688, 304], [4972, 367], [5064, 355], [5180, 339], [5240, 330]]);
  bumper.add('stotfangare_bak', 'Stötfångare bak', { paint: across(lower, (x, y, z, s) => Math.max(cover(x, y, z, s), edge(s) + G - y, -L.skirt(s, y) + G), EDGE) }, { ex: [650, 0, 0], info: 'Lackerat plasthölje med plats för bogserögla och dragkrok.' });
  const fold = [[5272, 306], [5288, 325], [5324, 353], [5364, 364], [5440, 365], [5600, 365], [5760, 365], [end, 365]];
  const crease = [...fold, ...fold.slice(0, -1).reverse().map(([s, y]) => [-s, y])].map(([s, y]) => lower.on(s, y).p);
  const panel = (x, y, z, s) => Math.max(cover(x, y, z, s), L.skirt(s, y));
  const outlet = roundRect(523, 230, 124, 240, 48); // room for the exhaust, on the left side only
  bumper.add('stotfangare_bak_panel', 'Nedre panel i stötfångaren bak', { paint: [lower.cut((x, y, z, s) => Math.max(panel(x, y, z, s), -outlet(z, y)), { edge: 26 }), mirror(lower.cut(panel, { edge: 26 })), sweep(crease, [[-6, -3], [1, -3], [3, 0], [1, 3], [-6, 3]], { smooth: 80 })] }, { ex: [780, -160, 0], info: 'Går att ta loss för sig. Dragkroken kommer fram under den.' });
  bumper.pair('stotfangare_bak_kant', 'Underkant, stötfångare bak', { plastic: lower.cut((x, y, z, s) => Math.max(cover(x, y, z, s), y - edge(s) + 1, -L.skirt(s, y) + 1), { edge: 30 }) }, { ex: [650, -350, 60] });
  bumper.add('bogserlock_bak', 'Täcklock, bogserögla bak', { paint: mirror(lower.cut((x, y, z, s) => roundRect(5380, 515, 62, 62, 10)(s, y), { inset: -0.6, edge: 8 })), plastic: mirror(frameOn(onLower, rrect(62, 62, 10, 5380, 515), { width: 2, grow: 1.4, lift: 0.8, depth: 6 })) }, { ex: [950, 40, -80], page: 316, info: 'Bogseröglan skruvas in bakom locket, på bilens högra sida.' });
  bumper.add('stotabsorbent_bak', 'Stötabsorbent bak', { foam: sweep([...lower.path(5190, end, 500, { inset: 60, n: 14 }), ...lower.path(-end, -5190, 500, { inset: 60, n: 14 }).slice(1)], [[-24, -46], [20, -46], [26, -16], [10, 0], [26, 16], [20, 46], [-24, 46]]) }, { ex: [300, 0, 0] });
  bumper.pair('bakstankskydd', 'Skydd bakom bakhjulet', { plastic: mv(extrude([[0, 0], [150, -14], [170, 130], [130, 270], [60, 190], [20, 90]], 4, { r: 12 }), 3185, 272, 720) }, { ex: [200, -100, 120] });
}
