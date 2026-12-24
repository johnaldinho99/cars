// Towbar with a ball that comes off. Shapes and fixing points follow the drawings in the
// owner's manual (p. 311-313). Heights, cover and socket are measured in photos of the car.

export function towbar(model, ctx) {
  const { kit, apart } = ctx;
  const { mv, rot, box, cyl, ring, ball, lathe, loft, sweep, pipe, curve, extrude, rrect, disc, around, bolts, monotone, smoothstep } = kit;
  const t = model.group('dragkrok', apart.towbar);
  const [BX, BY] = [3774, 419]; // middle of the ball, 998 mm behind the rear axle
  const Y = 296; // the arm, where it goes in under the bumper

  // ================================================================ fixed under the car
  t.add('drag_balk', 'Dragbalk', { black_steel: sweep([[3545, 404, -419], [3545, 404, -320], [3549, 404, -260], [3561, 404, -190], [3565, 404, -120], [3565, 404, 120], [3561, 404, 190], [3549, 404, 260], [3545, 404, 320], [3545, 404, 419]], rrect(46, 44, 7, 0, 0, 2), { smooth: 60 }) }, { ex: [-60, 60, 0], page: 311, info: 'Fyrkantsrör tvärs under bagagegolvet, dolt bakom stötfångaren. Tar kraften från släpet och för den till karossens balkar.' });
  const holes = [[3383, 418], [3492, 418]]; // 109 mm apart, the rear one 282 mm in front of the ball
  t.pair('drag_sidofaste', 'Sidofäste, dragkrok', { black_steel: [
    mv(extrude([[3340, 392, 6], [3508, 388, 20], [3530, 352, 12], [3576, 346, 16], [3598, 380, 14], [3598, 434, 10], [3560, 446, 10], [3340, 446, 6]], 8, { holes: holes.map(([x, y]) => disc(x, y, 7, 16)) }), 0, 0, 423),
    mv(box(190, 5, 22, 1.5), 3437, 443, 409),
  ] }, { ex: [-160, 0, 160], page: 311, info: 'Skruvas mot insidan av karossens bakre längsgående balk.' });
  t.pair('drag_skruvar', 'Skruvar till sidofästet', { zinc: holes.map(([x, y]) => [bolts([[x, y, 416]], 12, 46, '-z'), mv(ring(14, 6.4, 3, 'z', { seg: 24 }), x, y, 417.5)]) }, { ex: [-160, 0, -60], page: 311 });

  // Two cheeks hang from the beam and hold the claws that grip the bar.
  const pins = [[3500, Y + 40], [3586, Y + 40]];
  t.add('drag_kulfaste', 'Fäste för kuldelen', {
    black_steel: [
      ...[-31, 31].map((z) => mv(extrude([[3530, 432, 6], [3594, 432, 14], [3612, 398, 22], [3600, 362, 26], [3608, 322, 12], [3604, 270, 12], [3486, 264, 14], [3478, 318, 20], [3500, 372, 26], [3530, 392, 14]], 7, { holes: pins.map(([x, y]) => disc(x, y, 6.6, 16)) }), 0, 0, z)),
      ...[3500, 3586].map((x) => mv(extrude(rrect(54, 88, 10, 0, 12), 26, { axis: 'x', bevel: 1, holes: [rrect(38, 48, 5)] }), x, Y, 0)),
    ],
    zinc: pins.map(([x, y], i) => [bolts([[x, y, i ? -36 : -41]], 12, 88, '-z'), mv(ring(13, 6.4, 3, 'z', { seg: 24 }), x, y, 36), mv(extrude(disc(0, 0, 11, 6), 10, { bevel: 1.2, crease: 10 }), x, y, 42.5)]),
  }, { ex: [0, -140, 0], page: 312, info: 'Kuldelen skjuts in här bakifrån tills den klickar fast. När den är av ska skyddskåpan sitta på.' });
  t.add('drag_ogla', 'Ögla för säkerhetsvajer', { zinc: mv(extrude([[-15, 15], [15, 15], [15, -64], [-15, -64]], 5, { r: 14, holes: [disc(0, 0, 6.6, 16), disc(0, -46, 9.5, 20)] }), ...pins[0], -37.5) }, { ex: [-60, -170, -190], page: 313, info: 'Släpets säkerhetsvajer ska alltid fästas här.' });

  // ================================================================ ball on its arm
  // Round at the ball, square where it goes into the claws.
  const line = curve([[BX, BY - 14, 0], [BX, BY - 50, 0], [BX - 2, 340, 0], [BX - 14, 315, 0], [BX - 38, 300, 0], [BX - 72, Y, 0], [3660, Y, 0], [3560, Y, 0], [3478, Y, 0]], 64);
  let gone = 0;
  const arm = line.map(([x, y], i) => {
    const [a, b] = [line[Math.max(i - 1, 0)], line[Math.min(i + 1, line.length - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = [-(b[1] - a[1]) / l, (b[0] - a[0]) / l];
    if (i) gone += Math.hypot(x - line[i - 1][0], y - line[i - 1][1]);
    const square = smoothstep(150, 200, gone);
    const e = 2 / (2 + 6 * square);
    const high = monotone([[0, 14.5], [50, 14.5], [80, 17], [120, 20.5], [160, 21.5], [230, 21]])(gone);
    const wide = monotone([[0, 14.5], [50, 14.5], [80, 17], [120, 20], [160, 18], [200, 16]])(gone);
    return Array.from({ length: 32 }, (_, k) => {
      const w = ((k + 0.5) / 32) * 2 * Math.PI;
      const [c, s] = [Math.cos(w), Math.sin(w)].map((v) => Math.sign(v) * Math.abs(v) ** e);
      return [x + n[0] * high * c, y + n[1] * high * c, wide * s];
    });
  });
  t.add('drag_kula', 'Kuldel med dragkula', {
    steel: mv(ball(25, { seg: 40 }), BX, BY, 0),
    black_steel: [
      loft(arm, { crease: 32 }),
      mv(extrude([[34, -21], [34, 21], [12, 21], [2, 30, 5], [-18, 30, 7], [-24, 12, 6], [-10, 2, 4], [-10, -21, 5]], 30, { bevel: 2 }), 3456, Y, 0), // hooks into the front claw
      mv(cyl(6, 8, 'z'), 3544, Y + 2, -19),
    ],
  }, { ex: [360, -100, 0], page: 311, info: 'Går att ta loss. Handboken säger att den ska av efter användning och förvaras under lastgolvet. Kulan ska rengöras och smörjas med fett. Får dra 1 300 kg med broms och belastas med 75 kg.' });
  const dome = (r) => Array.from({ length: 13 }, (_, k) => [r * Math.cos((k / 12) * (Math.PI / 2)), r * Math.sin((k / 12) * (Math.PI / 2))]);
  t.add('drag_kulskydd', 'Skydd över dragkulan', { plastic: mv(lathe([[26, -51], [28.6, -51], [29.4, -48], [28.8, -42], [28.2, -20], ...dome(27.8), ...dome(25.6).reverse(), [25.8, -20], [26, -51]], { seg: 44, crease: 40 }), BX, BY, 0) }, { ex: [360, 200, 0], info: 'Svart plastlock som håller smutsen borta från kulan och fettet borta från kläderna.' });

  // ---- lock on the right side of the arm
  const LX = 3650;
  t.add('drag_lasratt', 'Låshus med låsratt', {
    plastic: [
      mv(cyl(28, 36, 'z', { seg: 44, bevel: 5 }), LX, Y, -34),
      ...Array.from({ length: 7 }, (_, k) => mv(rot(mv(box(3, 2.2, 9, 0.6), 27.6, 0, 0), 0, 0, 60 + k * 9), LX, Y, -24)), // the scale
      mv(rot(extrude([[-46, -14, 12], [6, -21, 18], [32, -13, 14], [34, 8, 12], [16, 21, 16], [-14, 20, 18], [-46, 13, 12]], 26, { bevel: 4 }), 0, 0, 16), LX, Y - 2, -65),
      mv(rot(extrude(rrect(50, 24, 11, 6, 0), 5, { bevel: 1.5 }), 0, 0, 16), LX, Y - 2, -80.5), // the cover over the keyhole
      mv(rot(box(12, 6, 4, 1.5), 0, 0, 16), LX + 38, Y + 8, -80.5),
    ],
    green: mv(rot(mv(box(2.4, 11, 9, 0.6), 27.4, 0, 0), 0, 0, 38), LX, Y, -30),
  }, { ex: [360, -100, -200], page: 312, info: 'Låses med nyckel. Indikatorfönstret ska visa grönt innan du kör. Rött betyder att kuldelen inte sitter fast.' });

  // ================================================================ trailer socket
  const [SX, SY, SZ] = [3668, 288, 70];
  t.add('drag_eluttag_faste', 'Fäste för släpvagnskontakten', { black_steel: [
    mv(extrude([[-37, 38, 5], [30, 38, 26], [38, 0, 34], [26, -32, 24], [-12, -36, 24], [-37, -14, 8]], 3.5, { axis: 'x', holes: [disc(0, 0, 25, 30)], bevel: 0.6 }), SX - 25, SY, SZ),
    mv(box(66, 46, 3.5, 1), SX - 57, SY + 14, SZ - 34),
  ] }, { ex: [80, -140, 120] });
  t.add('drag_eluttag', 'Släpvagnskontakt', {
    plastic: [
      mv(lathe([[0, -34], [21, -34], [24, -30], [24, -2], [31, -2], [32, 0], [32, 4], [30.5, 6], [26, 6], [25, 5], [25, -14], [0, -14]], { axis: 'x', seg: 44 }), SX - 20, SY, SZ),
      mv(cyl(11, 22, 'x'), SX - 62, SY, SZ),
      mv(box(18, 9, 30, 3), SX - 12, SY + 31, SZ), // hinge
    ],
    brass: Array.from({ length: 13 }, (_, k) => {
      const [r, w] = k < 9 ? [17, (k / 9) * 2 * Math.PI] : [7.5, ((k - 9) / 4) * 2 * Math.PI];
      return mv(cyl(1.7, 16, 'x', { seg: 12 }), SX - 27, SY + r * Math.sin(w), SZ + r * Math.cos(w));
    }),
    zinc: Array.from({ length: 3 }, (_, k) => mv(cyl(3.2, 3, 'x', { seg: 14 }), SX - 13, SY + 28.4 * Math.sin((k * 2 * Math.PI) / 3 - 0.5), SZ + 28.4 * Math.cos((k * 2 * Math.PI) / 3 - 0.5))),
  }, { ex: [200, -140, 120], page: 308, system: 'el', info: 'Sitter till vänster om kulan. Har bilen en 13-polig kontakt och släpet en 7-polig behövs en adapter.' });
  t.add('drag_eluttag_lock', 'Lock till släpvagnskontakten', { grey: [
    mv(lathe([[0, 0], [27, 0], [28.6, 2], [28.6, 6], [26, 10], [19, 12.5], [0, 13.5]], { axis: 'x', seg: 44 }), SX - 13, SY, SZ),
    mv(around(mv(box(4, 12, 5, 1.5), 0, 19.5, 0), 8, 'x'), SX - 2, SY, SZ),
    ...[-12, 12].map((z) => mv(box(14, 12, 5, 2), SX - 8, SY + 30, SZ + z)),
  ] }, { ex: [330, -140, 120], system: 'el', info: 'Fjäder i locket håller vatten och smuts ute.' });
  t.add('drag_kablage', 'Kablage till släpvagnskontakten', {
    plastic: pipe([[SX - 72, SY, SZ], [3580, 300, 84], [3556, 336, 118], [3520, 366, 176], [3478, 398, 262], [3456, 430, 330], [3444, 466, 368], [3420, 488, 420], [3370, 494, 470], [3310, 498, 500], [3288, 500, 512]], 6.5, { smooth: 70, radial: 10 }),
    rubber: mv(lathe([[7, -9], [15, -9], [20, -4], [16, 0], [20, 4], [15, 9], [7, 9]], { seg: 24 }), 3444, 466, 368),
  }, { ex: [-60, 300, 120], system: 'el', info: 'Går upp genom golvet i en gummigenomföring. Dragningen är förenklad.' });
  t.add('drag_styrenhet', 'Styrenhet för släpvagn', { plastic: [mv(box(104, 28, 78, 4), 3228, 500, 515), mv(box(16, 20, 52, 3), 3284, 500, 515)], mark: mv(box(46, 0.8, 30, 0.2), 3220, 514.4, 515) }, { ex: [-160, 420, 160], page: 390, system: 'el', info: 'Matar släpets lampor och säger till om någon av dem är trasig. Har egna säkringar i lastutrymmet. Placeringen är ungefärlig.' });
}
