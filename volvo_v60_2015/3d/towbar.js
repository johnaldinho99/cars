// Towbar. The beam and its fixing points follow the drawing in the owner's manual (p. 311). The ball with its arm and
// cover, the eye and the socket are measured in photos of the car, which show no lock with a wheel as the one on p. 312.

export function towbar(model, ctx) {
  const { kit, apart } = ctx;
  const { mv, rot, box, cyl, ring, ball, lathe, sweep, pipe, extrude, rrect, disc, bolts, dim } = kit;
  const t = model.group('dragkrok', apart.towbar);
  const [BX, BY] = [3777, 443]; // middle of the ball, 998 mm behind the rear axle
  const Y = 306; // the arm, where it goes in under the bumper

  // ================================================================ fixed under the car
  t.add('drag_balk', 'Dragbalk', { black_steel: sweep([[3545, 404, -419], [3545, 404, -320], [3549, 404, -260], [3561, 404, -190], [3565, 404, -120], [3565, 404, 120], [3561, 404, 190], [3549, 404, 260], [3545, 404, 320], [3545, 404, 419]], rrect(46, 44, 7, 0, 0, 2), { smooth: 60 }) }, { ex: [-60, 60, 0], page: 311, info: 'Fyrkantsrör tvärs under bagagegolvet, dolt bakom stötfångaren. Tar kraften från släpet och för den till karossens balkar.' });
  const holes = [[3383, 418], [3492, 418]]; // 109 mm apart, the rear one 282 mm in front of the ball
  t.pair('drag_sidofaste', 'Sidofäste, dragkrok', { black_steel: [
    mv(extrude([[3340, 392, 6], [3508, 388, 20], [3530, 352, 12], [3576, 346, 16], [3598, 380, 14], [3598, 434, 10], [3560, 446, 10], [3340, 446, 6]], 8, { holes: holes.map(([x, y]) => disc(x, y, 7, 16)) }), 0, 0, 423),
    mv(box(190, 5, 22, 1.5), 3437, 443, 409),
  ] }, { ex: [-160, 0, 160], page: 311, info: 'Skruvas mot insidan av karossens bakre längsgående balk.' });
  t.pair('drag_skruvar', 'Skruvar till sidofästet', { zinc: holes.map(([x, y]) => [bolts([[x, y, 416]], 12, 46, '-z'), mv(ring(14, 6.4, 3, 'z', { seg: 24 }), x, y, 417.5)]) }, { ex: [-160, 0, -60], page: 311 });

  // Two cheeks hang from the beam and hold a tube, which the arm goes into. What is above the edge of the bumper is assumed.
  const pins = [[3500, Y + 40], [3586, Y + 40]];
  t.add('drag_kulfaste', 'Fäste för kuldelen', {
    black_steel: [
      ...[-31, 31].map((z) => mv(extrude([[3530, 432, 6], [3594, 432, 14], [3612, 398, 22], [3600, 362, 26], [3608, 322, 12], [3600, 279, 12], [3486, 279, 14], [3478, 318, 20], [3500, 372, 26], [3530, 392, 14]], 7, { holes: pins.map(([x, y]) => disc(x, y, 6.6, 16)) }), 0, 0, z)),
      ...[3500, 3586].map((x) => mv(extrude(rrect(54, 76, 10, 0, 14), 26, { axis: 'x', bevel: 1, holes: [disc(0, 0, 21, 30)] }), x, Y, 0)),
      mv(ring(21.5, 16.8, 226, 'x', { seg: 40 }), 3589, Y, 0),
    ],
    zinc: pins.map(([x, y], i) => [bolts([[x, y, i ? -36 : -41]], 12, 88, '-z'), mv(ring(13, 6.4, 3, 'z', { seg: 24 }), x, y, 36), mv(extrude(disc(0, 0, 11, 6), 10, { bevel: 1.2, crease: 10 }), x, y, 42.5)]),
  }, { ex: [0, -140, 0], info: 'Röret som kulans arm sitter i. Hur det är byggt ovanför stötfångarens kant är antaget.' });
  t.add('drag_ogla', 'Ögla för säkerhetsvajer', { zinc: dim(mv(rot(extrude([[58, 286], [-3, 286, 14], [-18, 292, 14], [-18, 316, 14], [-3, 322, 14], [14, 320, 8], [21, 311, 8], [58, 304]], 7, { axis: 'x', bevel: 1, holes: [disc(0, 304, 10, 28)] }), 0, -40, 0), 3688, 0, -38), 0.75) }, { ex: [-60, -170, -190], page: 313, info: 'Släpets säkerhetsvajer ska alltid fästas här.' });

  // ================================================================ ball on its arm
  // Straight down from the ball, a tight bend and forwards into the tube.
  const BEND = 48;
  const arm = [[BX, BY - 14, 0], ...Array.from({ length: 13 }, (_, k) => (k / 24) * Math.PI).map((w) => [BX - BEND + BEND * Math.cos(w), Y + BEND - BEND * Math.sin(w), 0]), [3702, Y, 0], [3560, Y, 0]];
  t.add('drag_kula', 'Kuldel med dragkula', {
    steel: mv(ball(25, { seg: 40 }), BX, BY, 0),
    black_steel: pipe(arm, 16.4, { smooth: 0, radial: 24 }),
  }, { ex: [360, -100, 0], page: 310, info: 'Kulan ska rengöras och smörjas med fett. Får dra 1 300 kg med broms och belastas med 75 kg. Handboken visar en löstagbar kuldel med låsratt, men någon ratt syns inte på bilderna av bilen.' });
  const dome = (r) => Array.from({ length: 13 }, (_, k) => [r * Math.cos((k / 12) * (Math.PI / 2)), r * Math.sin((k / 12) * (Math.PI / 2))]);
  t.add('drag_kulskydd', 'Skydd över dragkulan', { silver: mv(lathe([[28.6, -51], [29.4, -48], [28.8, -42], [28.2, -20], ...dome(27.8)], { seg: 44, crease: 40 }), BX, BY, 0), dark: mv(lathe([[28.6, -51], [26, -51], [25.8, -20], ...dome(25.6)], { seg: 44, crease: 40 }), BX, BY, 0) }, { ex: [360, 200, 0], info: 'Plastlock som håller smutsen borta från kulan och fettet borta från kläderna.' });

  // ================================================================ trailer socket
  const [SX, SY, SZ] = [3664, 280, 84];
  t.add('drag_eluttag_faste', 'Fäste för släpvagnskontakten', { black_steel: [
    mv(extrude([[-30, -12, 10], [-30, 14, 12], [-18, 31, 12], [18, 32, 14], [36, 27, 9], [37, 10, 8], [30, -14, 14], [18, -29, 16], [-14, -30, 16]], 3.5, { axis: 'x', holes: [disc(0, 0, 25, 30)], bevel: 0.6 }), SX - 25, SY, SZ),
    mv(box(66, 46, 3.5, 1), SX - 57, SY + 14, SZ - 28),
    bolts([[SX - 23, SY + 19, SZ + 25]], 6, 16, '+x', { flange: true }),
  ] }, { ex: [80, -140, 120] });
  t.add('drag_eluttag', 'Släpvagnskontakt', {
    plastic: [
      mv(lathe([[0, -34], [21, -34], [24, -30], [24, -14], [0, -14]], { axis: 'x', seg: 44 }), SX - 20, SY, SZ),
      mv(cyl(11, 22, 'x'), SX - 62, SY, SZ),
      mv(box(20, 8, 26, 2.5), SX - 12, SY + 31, SZ), // hinge
      mv(lathe([[24, -26], [27, -3], [30.5, -1], [31.5, 1], [31.5, 4], [30, 6], [27, 6], [25.6, 4.5], [25, -14], [24, -26]], { axis: 'x', seg: 44 }), SX - 20, SY, SZ),
    ],
    grey: mv(cyl(17.5, 1, 'x', { seg: 44 }), SX - 33.9, SY, SZ),
    dark: Array.from({ length: 13 }, (_, k) => {
      const [r, w] = k < 9 ? [13.4, (k / 9) * 2 * Math.PI] : [5.6, ((k - 9) / 4) * 2 * Math.PI];
      return mv(ring(2.5, 1, 0.6, 'x', { seg: 16 }), SX - 33.2, SY + r * Math.sin(w), SZ + r * Math.cos(w));
    }),
    brass: Array.from({ length: 13 }, (_, k) => {
      const [r, w] = k < 9 ? [13.4, (k / 9) * 2 * Math.PI] : [5.6, ((k - 9) / 4) * 2 * Math.PI];
      return dim(mv(cyl(1.1, 0.8, 'x', { seg: 10 }), SX - 33.4, SY + r * Math.sin(w), SZ + r * Math.cos(w)), 0.35);
    }),
  }, { ex: [200, -140, 120], page: 308, system: 'el', info: '13 poler. Sitter till vänster om kulan. Har släpet en 7-polig kontakt behövs en adapter.' });
  // Drawn as in the photos: standing open, so that the pins show.
  t.add('drag_eluttag_lock', 'Lock till släpvagnskontakten', { plastic: [
    mv(lathe([[0, 3], [24, 3], [25, 0], [27, 0], [28, 2], [28, 6], [25.5, 10], [18, 12.5], [0, 13.5]], { axis: 'y', seg: 44 }), SX + 16, SY + 32, SZ),
    ...[-9, 9].map((z) => mv(box(20, 6, 5, 2), SX - 10, SY + 37, SZ + z)),
  ] }, { ex: [330, -80, 120], system: 'el', info: 'Ritat öppet så att stiften syns. En fjäder stänger locket när kontakten inte används, så att vatten och smuts hålls ute.' });
  t.add('drag_kablage', 'Kablage till släpvagnskontakten', {
    plastic: pipe([[SX - 72, SY, SZ], [3576, 292, 90], [3556, 336, 118], [3520, 366, 176], [3478, 398, 262], [3456, 430, 330], [3444, 466, 368], [3420, 488, 420], [3370, 494, 470], [3310, 498, 500], [3288, 500, 512]], 6.5, { smooth: 70, radial: 10 }),
    rubber: mv(lathe([[7, -9], [15, -9], [20, -4], [16, 0], [20, 4], [15, 9], [7, 9]], { seg: 24 }), 3444, 466, 368),
  }, { ex: [-60, 300, 120], system: 'el', info: 'Går upp genom golvet i en gummigenomföring. Dragningen är förenklad.' });
  t.add('drag_styrenhet', 'Styrenhet för släpvagn', { plastic: [mv(box(104, 28, 78, 4), 3228, 500, 515), mv(box(16, 20, 52, 3), 3284, 500, 515)], mark: mv(box(46, 0.8, 30, 0.2), 3220, 514.4, 515) }, { ex: [-160, 420, 160], page: 390, system: 'el', info: 'Matar släpets lampor och säger till om någon av dem är trasig. Har egna säkringar i lastutrymmet. Placeringen är ungefärlig.' });
}
