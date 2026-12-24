// Batteries, fuse boxes, control units, wiring, horns and washer system.
// The boxes in the engine bay are placed after photos of the car, the other batteries and
// fuse boxes after the pictures in the owner's manual.

export function electrics(model, ctx) {
  const { apart } = ctx;
  const { mv, rot, box, cyl, ring, lathe, rrect, fillet, evenly, loft, sweep, extrude, pipe, hoseClamp, around, atY, aim, frameOn, smoothstep } = ctx.kit;

  // ================================================================ engine bay, left side
  const b = model.group('el', apart.battery);
  const [bx, by, bz] = [-11, 668, 392]; // start battery: 278 x 175 x 190 mm
  /** An outline [x, z, radius] drawn in towards a point by some mm, at a height that may vary. */
  const inward = (plan, [cx, cz], step = 9) => {
    const pts = evenly(fillet(plan), step, true);
    return (inset, y) => pts.map(([x, z]) => {
      const d = Math.hypot(x - cx, z - cz);
      const p = [x + ((cx - x) / d) * inset, z + ((cz - z) / d) * inset];
      return [p[0], typeof y === 'function' ? y(...p) : y, p[1]];
    });
  };
  // The box is cut off at the corner towards the engine and narrower beside the strut tower.
  const tray = inward([[136, 282, 14], [-133, 282, 10], [-166, 319, 12], [-151, 505, 14], [-46, 502, 20], [28, 482, 20], [136, 482, 14]], [-20, 392]);
  const wave = (x, z) => 13 * (smoothstep(350, 374, z) - smoothstep(404, 432, z)) * smoothstep(-110, -140, x);
  const edge = (x, z) => 864 + 0.1 * Math.max(0, x + 160) - wave(x, z);
  b.add('batterihylla', 'Batterilåda', {
    plastic: [
      loft([tray(12, 658), tray(7, 666), tray(5, 830), tray(3, (x, z) => edge(x, z) - 14), tray(0, (x, z) => edge(x, z) - 12), tray(0, (x, z) => edge(x, z) - 6), tray(6, (x, z) => edge(x, z) - 6), tray(9, 682), tray(16, 674)], { caps: true, crease: 34 }),
      mv(box(176, 236, 4, 1), -32, 818, 274),
    ],
    grey: [345, 482].map((z) => mv(box(4, 15, 15, 1), -156, 838, z)),
    black_steel: mv(box(180, 6, 60, 2), bx, 654, bz),
  }, { ex: [0, -260, 0], page: 376, info: 'Startbatteriet står i en plastlåda längst bak till vänster i motorrummet.' });
  const cells = Array.from({ length: 6 }, (_, i) => mv(cyl(11, 5, 'y', { seg: 18 }), bx - 105 + i * 42, by + 178, bz - 20));
  b.add('batteri', 'Startbatteri', { plastic: [mv(box(278, 168, 175, 5), bx, by + 84, bz), mv(box(270, 14, 168, 4), bx, by + 173, bz), cells], light_grey: mv(box(200, 1.5, 60, 0.5), bx, by + 181, bz + 44), red: mv(ring(13, 9, 5, 'y'), bx - 110, by + 183, bz - 62), zinc: [mv(cyl(9, 18, 'y', { r2: 8 }), bx - 110, by + 188, bz - 62), mv(cyl(9, 18, 'y', { r2: 8 }), bx + 110, by + 188, bz - 62)] }, { ex: [0, 0, 0], page: 374, info: 'Ett 12 V-batteri. Byt till samma storlek, typ och köldstartförmåga, för diesel 700–800 A. Bil med Start/Stop behöver ett kraftigare batteri (EFB med manuell låda).' });
  b.add('batteripoler', 'Polklämmor', { zinc: [-110, 110].map((x) => [mv(ring(15, 9, 14, 'y'), bx + x, by + 190, bz - 62), mv(box(26, 10, 10, 2), bx + x + 18, by + 190, bz - 62)]), red: mv(box(44, 18, 34, 5), bx - 92, by + 202, bz - 62) }, { ex: [0, 130, 0], page: 376, info: 'Koppla aldrig loss batteriet när motorn går. Vänta minst 5 minuter efter att nyckeln tagits ur startlåset.' });
  // The front lid: a sharp edge with a dip in the middle, and a top that rises towards the windscreen.
  const lid = inward([[72, 282, 10], [-133, 282, 10], [-166, 319, 12], [-151, 505, 14], [-46, 502, 20], [28, 482, 20], [72, 482, 10]], [-50, 392], 7);
  const top = (x) => 873 + 0.155 * (x + 160);
  const onLid = (x, z, inset = 0) => ({ p: [x, top(x) - inset, z] });
  b.add('batterikapa', 'Täcklock över batteriet, främre', { plastic: [
    loft([lid(1, (x, z) => edge(x, z) - 5), lid(-1.5, (x, z) => edge(x, z) - 4), lid(-1.5, (x, z) => edge(x, z) + 1), lid(2, (x, z) => edge(x, z) + 2), lid(5, (x, z) => Math.max(edge(x, z) + 3, top(x) - 7)), lid(9, (x) => top(x) - 1), lid(14, top)], { crease: 26 }),
    frameOn(onLid, rrect(27, 20, 1.5, -130, 474), { width: 2, lift: 1.4, depth: 2, step: 6 }),
    mv(rot(cyl(9, 40, 'z', { bevel: 6 }).scale(1, 0.55, 1), 0, 0, 8), -94, top(-94) + 1, 376), mv(cyl(12, 5, 'y', { r2: 9 }), -118, top(-118) + 2, 446),
    sweep([[-150, top(-150), 300], [-40, top(-40), 304]], [[-3, 0], [3, 0], [2, 2], [-2, 2]]),
  ] }, { ex: [0, 330, 0], page: 376, info: 'Sitter med clips. Batteriet har två lock: ta bort det här först och sedan det bakre, som ligger under gummilisten.' });
  b.add('batterikablar', 'Batterikablar', {
    light_grey: [loft([[868, 30, 20, 0], [852, 32, 24, -4], [838, 26, 24, -9], [826, 20, 20, -13]].map(([y, w, d, dx]) => atY(y, rrect(w, d, 7, -154 + dx, 299 + dx * 0.2))))],
    plastic: pipe([[-167, 828, 296], [-174, 806, 294], [-188, 776, 284], [-204, 750, 262], [-216, 726, 226], [-222, 706, 190]], (k) => 9.4 + 1.3 * Math.sin(k * 40 * Math.PI), { smooth: 80, radial: 10 }),
    red: [pipe([[bx - 74, by + 200, bz - 66], [-118, 868, 306], [-146, 860, 300]], 6, { smooth: 14 }), pipe([[-222, 706, 190], [-226, 660, 150], [-180, 600, 80], [-90, 540, 0], [-21, 505, -60]], 7, { smooth: 40 })],
    black_steel: [pipe([[bx + 126, by + 190, bz - 60], [132, 852, 322], [112, 820, 300], [60, 700, 262], [-20, 640, 240]], 7, { smooth: 30 }), pipe([[bx + 116, by + 192, bz - 76], [70, 872, 296], [50, 840, 270], [70, 760, 262]], 5, { smooth: 20 })],
  }, { ex: [-160, -60, -160], page: 380, info: 'Minuskabeln går till karossen. Elsystemet är enpoligt och använder chassi och motor som ledare.' });

  const colours = ['red', 'blue', 'yellow', 'orange', 'green', 'white'];
  const fuses = (x, y, z, rows, cols, dx, dz, size = [5, 12, 13]) => {
    const out = {};
    for (let i = 0; i < rows * cols; i++) (out[colours[(i * 5 + (i >> 2)) % 6]] ??= []).push(mv(box(...size, 1), x + (i % cols) * dx, y, z + Math.floor(i / cols) * dz));
    return out;
  };
  const relays = (places) => places.map(([x, y, z]) => mv(box(26, 28, 26, 2), x, y, z));
  // The lid of the fuse box slopes down to the front and to the outside.
  const [fx, fz] = [-132, 612];
  const fuse = inward([[-78, 526, 8], [-164, 519, 12], [-173, 640, 24], [-190, 708, 16], [-128, 726, 16], [-82, 704, 12]], [fx, fz], 8);
  const rim = (x, z) => 831 + 0.42 * (x + 166) + 0.05 * (z - 519) - 0.5 * Math.max(0, z - 642);
  const slats = [540, 560, 580, 600, 620, 640].map((z) => mv(box(5, 58, 2.4, 0.5), -168, 790, z));
  b.add('sakringsbox_motor', 'Säkringsbox i motorrummet', {
    plastic: [loft([fuse(20, 700), fuse(14, 712), fuse(8, 770), fuse(6, (x, z) => rim(x, z) - 16), fuse(1, (x, z) => rim(x, z) - 12), fuse(1, (x, z) => rim(x, z) - 6)]), slats],
    black_steel: relays([[fx - 22, 830, fz - 62], [fx + 8, 842, fz - 62], [fx - 22, 830, fz - 32]]), ...fuses(fx - 24, 834, fz + 4, 5, 4, 14, 17),
  }, { ex: [0, 60, 330], page: 382, info: 'Skyddar bland annat motor och bromsar. En tång för säkringarna sitter på lockets insida, liksom en förteckning.' });
  const roof = (x, z) => 853 + 0.34 * (x + 166) + 0.03 * (z - 519) - 0.42 * Math.max(0, z - 636);
  const onRoof = (x, z, inset = 0) => ({ p: [x, roof(x, z) - inset, z] });
  b.add('sakringsbox_motor_lock', 'Lock till säkringsboxen', {
    plastic: [
      loft([fuse(2, (x, z) => rim(x, z) - 5), fuse(-3, (x, z) => rim(x, z) - 4), fuse(-3, (x, z) => rim(x, z) + 1), fuse(4, (x, z) => rim(x, z) + 2), fuse(8, (x, z) => roof(x, z) - 4), fuse(14, roof)], { crease: 28 }),
      frameOn(onRoof, rrect(13, 26, 1, -118, 588), { width: 1.8, lift: 1.3, depth: 2, step: 5 }), mv(box(20, 1.6, 2.4, 0.4), -118, roof(-118, 588) + 0.8, 588), mv(box(12, 26, 34, 3), -178, 836, 530),
    ],
    yellow: mv(box(8, 5, 36, 2), fx + 30, 846, fz + 40),
  }, { ex: [0, 260, 330], page: 382 });
  b.add('motorstyrenhet', 'Motorstyrenhet', { alu: [mv(box(26, 88, 176, 4), -520, 618, 440), Array.from({ length: 6 }, (_, i) => mv(box(8, 4, 156, 1), -537, 586 + i * 13, 440))], black_steel: [mv(box(34, 44, 60, 4), -494, 616, 402), mv(box(34, 44, 60, 4), -494, 616, 476)] }, { ex: [-420, 130, 330], system: 'motor', info: 'Datorn som styr insprutning, turbo och avgasrening utifrån alla givare. Platsen är antagen.' });

  // ================================================================ engine bay, right side: cold zone with the support battery
  const k = model.group('el', apart.coldZone);
  k.add('stodbatteri', 'Stödbatteri', { plastic: [mv(box(90, 96, 150, 5), 236, 886, -250), mv(box(84, 12, 144, 3), 236, 938, -250)], zinc: [mv(cyl(7, 14, 'y'), 214, 950, -302), mv(cyl(7, 14, 'y'), 214, 950, -198)], red: mv(ring(11, 7, 4, 'y'), 214, 945, -302), black_steel: mv(box(104, 6, 166, 2), 236, 834, -250) }, { ex: [130, 0, 0], page: 378, info: 'Finns bara på bilar med Start/Stop-funktion. Hjälper till när motorn startar igen vid till exempel rödljus.' });
  k.add('sakringsbox_kallzon', 'Säkringar i motorrummets kallzon', { plastic: mv(box(86, 46, 120, 6), 236, 880, -400), ...fuses(212, 906, -444, 6, 2, 26, 16, [18, 10, 9]) }, { ex: [130, 0, -260], page: 391, info: 'Finns bara på bilar med Start/Stop-funktion. Huvudsäkringarna får bara bytas av en verkstad.' });
  // Steering fluid: a stepped black lid on a light container, with a thick hose to the pump and a thin one back.
  const [px, pz] = [-410, -524];
  k.add('servobehallare', 'Behållare för styrservoolja', {
    tank: mv(lathe([[0, 0], [30, 0], [34, 6], [34, 40], [36, 42], [36, 46], [34, 48], [34, 58], [36, 60], [36, 64], [34, 66], [35, 84], [0, 84]], { seg: 36 }), px, 676, pz),
    black_steel: [mv(lathe([[0, 0], [37, 0], [40.5, 3], [40.5, 11], [38, 13], [38, 16], [33, 19], [27, 22], [26, 25], [0, 25]], { seg: 44 }), px, 758, pz), mv(lathe([[0, 0], [23, 0], [23, 14], [20, 17], [16, 17], [15, 15], [0, 15]], { seg: 32 }), px + 5, 782, pz - 2), mv(box(8, 30, 60, 2), px - 38, 706, pz - 6)],
    zinc: [hoseClamp([-430, 684, -486], [-438, 684, -462], 11.5), hoseClamp([-444, 676, -480], [-452, 676, -462], 8)],
    rubber: [
      pipe([[-416, 684, -512], [-426, 684, -490], [-444, 686, -430], [-465, 706, -400], [-485, 726, -370], [-499, 734, -340], [-514, 731, -300], [-527, 711, -260], [-544, 684, -226], [-556, 630, -214], [-552, 540, -250], [-520, 450, -400], [-490, 420, -452]], 12, { smooth: 80, radial: 14 }),
      pipe([[-424, 676, -506], [-444, 676, -480], [-470, 676, -440], [-492, 660, -402], [-502, 600, -392], [-500, 480, -420], [-478, 420, -454]], 7.5, { smooth: 50, radial: 12 }),
    ],
  }, { ex: [-420, 0, 0], page: 363, system: 'chassi', info: 'Oljan ska uppfylla WSS M2C204-A2. Kontrollera nivån vid service. Locket är svart och sitter i höger framkant av motorrummet.' });

  // ================================================================ washer and horns
  const w = model.group('el', apart.washer);
  const around18 = () => around(mv(box(5, 9, 5, 1), 31, 7, 0), 18, 'y');
  w.add('spolarvatskebehallare', 'Spolarvätskebehållare', { tank: [loft([[330, 0.8], [350, 1], [560, 1], [592, 0.7]].map(([y, s]) => atY(y, rrect(170 * s, 118 * s, 22, -500, 612)))), pipe([[-474, 580, 620], [-452, 636, 662], [-404, 700, 688], [-346, 768, 690], [-316, 806, 688]], 20, { smooth: 30, radial: 16 })], plastic: [aim(ring(25, 19, 34, 'y'), [-326, 794, 688], [-306, 820, 687]), sweep([[-344, 776, 690], [-352, 772, 722]], rrect(26, 8, 3), { up: [0.5, 0.8, 0] })], steel: aim(cyl(8, 8, 'y', { seg: 6 }), [-353, 778, 720], [-347, 790, 720]), blue: [lathe([[0, 0], [31, 0], [32, 3], [32, 11], [28, 15], [0, 17]], { seg: 36 }), mv(box(46, 7, 9, 3), 0, 18, 0), around18()].map((g) => aim(g, [-314, 808, 688], [-300, 828, 687.6])) }, { ex: [0, 0, 420], page: 373, info: 'Rymmer 4,0 liter, eller 5,4 liter på bilar med strålkastarspolning.' });
  w.add('spolarpump', 'Spolarpump', { black_steel: mv(cyl(17, 70, 'y', { seg: 22 }), -396, 372, 612), plastic: mv(box(30, 30, 36, 4), -398, 338, 612) }, { ex: [230, -130, 420], page: 373 });
  w.add('spolarslang', 'Slang till spolarmunstyckena', { rubber: pipe([[-396, 330, 612], [-366, 420, 646], [-320, 620, 690], [-230, 790, 722], [-60, 868, 716], [120, 906, 712], [236, 926, 700], [226, 968, 640], [168, 1000, 430], [130, 1012, 262], [140, 1018, 0], [130, 1012, -262]], 4.5, { smooth: 90, radial: 7 }) }, { ex: [160, 330, 330] });
  const horn = [cyl(42, 16, 'x', { seg: 36 }), mv(cyl(16, 34, 'x', { seg: 22 }), 16, 0, 0), ring(43, 38, 22, 'x', { seg: 36 })];
  w.pair('signalhorn', 'Signalhorn', { black_steel: horn.map((g) => mv(g, -756, 398, 440)), steel: mv(box(4, 70, 20, 1), -742, 448, 440), copper: mv(cyl(3, 14, 'x'), -720, 398, 448) }, { ex: [0, -160, 60], page: 83 });

  // ================================================================ cabin: control units and fuse boxes under the glovebox
  const c = model.group('el', apart.controlUnits);
  c.add('cem', 'Central elektronikstyrenhet (CEM)', { plastic: mv(box(52, 170, 190, 6), 600, 560, -590), green: mv(box(4, 150, 170, 0.5), 632, 560, -590), ...fuses(636, 604, -656, 5, 4, 0, 22, [10, 8, 14]), black_steel: [mv(box(34, 40, 60, 3), 644, 500, -640), mv(box(34, 40, 60, 3), 644, 500, -550)] }, { ex: [0, 0, -260], page: 388, info: 'Bilens centrala dator för belysning, lås, torkare och larm. Har egna säkringar.' });
  c.add('sakringsbox_kupe', 'Säkringsbox under handskfacket', { plastic: mv(box(60, 120, 170, 6), 610, 566, -370), ...fuses(646, 540, -438, 6, 1, 0, 26, [10, 10, 14]), black_steel: relays([[650, 596, -430], [650, 596, -396], [650, 596, -362], [650, 596, -328]]) }, { ex: [0, 0, 0], page: 386, info: 'Skyddar bland annat infotainment, elstolar, 12 V-uttag och stolsvärme.' });
  c.add('kabelstam_panel', 'Kabelstam, instrumentpanel', { plastic: [pipe([[610, 640, -590], [560, 780, -520], [560, 850, -200], [570, 856, 100], [600, 850, 368], [560, 800, 600], [600, 560, 700]], 13, { smooth: 60 }), pipe([[570, 856, 100], [700, 880, 60], [760, 890, 20]], 7, { smooth: 14 }), pipe([[600, 850, 368], [700, 890, 368], [756, 900, 368]], 7, { smooth: 14 }), pipe([[560, 850, -100], [600, 800, 0], [690, 760, 0]], 7, { smooth: 14 })], orange: [mv(box(24, 20, 36, 3), 760, 890, 20), mv(box(24, 20, 36, 3), 756, 900, 368)] }, { ex: [-370, 400, 420] });

  // ================================================================ floor and cargo area
  const f = model.group('el', apart.floorWiring);
  const loom = (side) => [pipe([[600, 520, side * 700], [660, 300, side * 706], [900, 256, side * 700], [1700, 256, side * 700], [2000, 330, side * 660], [2300, 560, side * 640], [2700, 700, side * 604], [3200, 760, side * 600], [3480, 780, side * 560]], 11, { smooth: 70 }), pipe([[1640, 256, side * 700], [1650, 500, side * 780], [1640, 640, side * 800]], 6, { smooth: 14 }), pipe([[1200, 256, side * 700], [1210, 258, side * 460], [1250, 300, side * 370]], 6, { smooth: 14 })];
  f.add('kabelstam_golv', 'Kabelstam, golv', { plastic: [...loom(1), ...loom(-1)], orange: [1, -1].flatMap((s) => [mv(box(34, 22, 40, 4), 1250, 304, s * 366), mv(box(30, 40, 24, 4), 1640, 650, s * 800), mv(box(34, 40, 26, 4), 3486, 780, s * 556)]) }, { ex: [0, 0, 0], info: 'Förenklad. Kablarna till bakljus, bränslepump, stolar och bromsar går längs trösklarna.' });
  const rear = model.group('el', apart.rearFuses);
  rear.add('sakringsbox_bak', 'Säkringsbox i lastutrymmet', { plastic: mv(box(170, 58, 74, 6), 3390, 556, 520), black_steel: relays([[3340, 594, 506], [3370, 594, 506]]), ...fuses(3396, 590, 502, 2, 5, 13, 22) }, { ex: [0, 0, 0], page: 390, info: 'Under lastgolvet på vänster sida. Skyddar bland annat parkeringsbromsen och bakrutans värme.' });
  // Wiring over the engine
  const e = model.group('el', apart.engineWiring);
  e.add('kabelstam_motor', 'Kabelstam, motor', { plastic: [pipe([[-4, 916, 250], [-40, 904, 252], [-75, 890, 253], [-120, 836, 260], [-157, 796, 262], [-190, 740, 240], [-222, 700, 190]], 14, { smooth: 40, radial: 14 }), pipe([[-120, 836, 260], [-118, 836, 180], [-112, 846, 60], [-108, 852, -60], [-108, 852, -200], [-110, 848, -334]], 9, { smooth: 50 }), pipe([[-150, 780, 500], [60, 760, 560], [300, 660, 420], [352, 540, 100]], 11, { smooth: 40 }), ...[-345, -260, -175, -90].map((z) => pipe([[-108, 852, z + 24], [-132, 858, z + 20], [-154, 846, z + 18]], 3.6, { smooth: 10, radial: 7 })), pipe([[-222, 700, 190], [-250, 640, 120], [-300, 560, 40], [-296, 540, -140], [-300, 560, -262], [-330, 640, -296]], 7, { smooth: 40 }), pipe([[-222, 700, 190], [-160, 620, 60], [-60, 540, 0], [-21, 512, -40]], 6, { smooth: 20 })], rubber: mv(rot(lathe([[8, 0], [16, 0], [18, 14], [24, 18], [26, 62], [20, 68], [8, 68]], { seg: 28 }), 0, 0, -52), -44, 898, 252), orange: [-345, -260, -175, -90].map((z) => mv(box(18, 14, 16, 3), -160, 846, z + 17)) }, { ex: [-330, 330, 60], info: 'Förenklad. Binder ihop givare, injektorer, startmotor och generator med motorstyrenheten.' });
}
