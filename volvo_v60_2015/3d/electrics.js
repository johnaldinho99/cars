// Batteries, fuse boxes, control units, wiring, horns and washer system.
// Positions of batteries and fuse boxes follow the pictures in the owner's manual.

export function electrics(model, ctx) {
  const { apart } = ctx;
  const { mv, box, cyl, ring, lathe, rrect, loft, pipe, atY } = ctx.kit;

  // ================================================================ engine bay, left side
  const b = model.group('el', apart.battery);
  const [bx, by, bz] = [-143, 712, 388]; // start battery: 278 x 175 x 190 mm
  b.add('batterihylla', 'Batterihylla', { plastic: [mv(box(300, 10, 196, 4), bx, by - 6, bz), mv(box(300, 60, 8, 3), bx, by + 22, bz + 96), mv(box(8, 60, 196, 3), bx - 148, by + 22, bz)], black_steel: [mv(box(180, 6, 60, 2), bx, by - 14, bz), mv(box(40, 18, 26, 3), bx, by + 8, bz - 96)] }, { ex: [0, -260, 0], page: 376 });
  const cells = Array.from({ length: 6 }, (_, i) => mv(cyl(11, 5, 'y', { seg: 18 }), bx - 105 + i * 42, by + 178, bz - 20));
  b.add('batteri', 'Startbatteri', { plastic: [mv(box(278, 168, 175, 5), bx, by + 84, bz), mv(box(270, 14, 168, 4), bx, by + 173, bz), cells], light_grey: mv(box(200, 1.5, 60, 0.5), bx, by + 181, bz + 44), red: mv(ring(13, 9, 5, 'y'), bx - 110, by + 183, bz - 62), zinc: [mv(cyl(9, 18, 'y', { r2: 8 }), bx - 110, by + 188, bz - 62), mv(cyl(9, 18, 'y', { r2: 8 }), bx + 110, by + 188, bz - 62)] }, { ex: [0, 0, 0], page: 374, info: 'Ett 12 V-batteri. Byt till samma storlek, typ och köldstartförmåga, för diesel 700–800 A. Bil med Start/Stop behöver ett kraftigare batteri (EFB med manuell låda).' });
  b.add('batteripoler', 'Polklämmor', { zinc: [-110, 110].map((x) => [mv(ring(15, 9, 14, 'y'), bx + x, by + 190, bz - 62), mv(box(26, 12, 10, 2), bx + x, by + 190, bz - 80)]), red: mv(box(50, 26, 60, 6), bx - 118, by + 206, bz - 70) }, { ex: [0, 160, 0], page: 376, info: 'Koppla aldrig loss batteriet när motorn går. Vänta minst 5 minuter efter att nyckeln tagits ur startlåset.' });
  b.add('batterikapa', 'Täcklock över batteriet', { plastic: [mv(loft([[0, 0.98], [22, 1], [30, 0.94]].map(([y, k]) => atY(y, rrect(292 * k, 190 * k, 18)))), bx, by + 184, bz), Array.from({ length: 5 }, (_, i) => mv(box(220, 3, 5, 1), bx, by + 215, bz - 50 + i * 25))] }, { ex: [0, 330, 0], page: 376 });
  b.add('batterikablar', 'Batterikablar', { red: [pipe([[bx - 110, by + 192, bz - 88], [bx - 120, by + 150, bz - 120], [-300, 700, 230], [-330, 560, 90], [-329, 500, -60]], 7, { smooth: 40 }), pipe([[bx - 112, by + 196, bz - 60], [bx - 100, by + 180, bz + 70], [-190, 850, 520]], 6, { smooth: 24 })], black_steel: [pipe([[bx + 110, by + 190, bz - 86], [bx + 120, by + 100, bz - 116], [-60, 640, 260], [-80, 540, 240]], 7, { smooth: 30 }), pipe([[bx + 114, by + 192, bz - 60], [60, 850, 440], [90, 800, 470]], 5, { smooth: 20 })] }, { ex: [-160, -60, -160], page: 380, info: 'Minuskabeln går till karossen. Elsystemet är enpoligt och använder chassi och motor som ledare.' });

  const colours = ['red', 'blue', 'yellow', 'orange', 'green', 'white'];
  const fuses = (x, y, z, rows, cols, dx, dz, size = [5, 12, 13]) => {
    const out = {};
    for (let i = 0; i < rows * cols; i++) (out[colours[(i * 5 + (i >> 2)) % 6]] ??= []).push(mv(box(...size, 1), x + (i % cols) * dx, y, z + Math.floor(i / cols) * dz));
    return out;
  };
  const relays = (places) => places.map(([x, y, z]) => mv(box(26, 28, 26, 2), x, y, z));
  const [fx, fz] = [-170, 556];
  b.add('sakringsbox_motor', 'Säkringsbox i motorrummet', { plastic: [mv(loft([[700, 0.86], [730, 1], [830, 1], [836, 1.03], [842, 1.03]].map(([y, k]) => atY(y, rrect(166 * k, 126 * k, 12)))), fx, 0, fz)], black_steel: relays([[fx - 50, 852, fz - 36], [fx - 18, 852, fz - 36], [fx - 50, 852, fz - 4]]), ...fuses(fx + 12, 849, fz - 44, 5, 5, 13, 20) }, { ex: [0, 60, 330], page: 382, info: 'Skyddar bland annat motor och bromsar. En tång för säkringarna sitter på lockets insida, liksom en förteckning.' });
  b.add('sakringsbox_motor_lock', 'Lock till säkringsboxen', { plastic: mv(loft([[844, 1.06], [872, 1.04], [890, 0.94], [896, 0.8]].map(([y, k]) => atY(y, rrect(168 * k, 128 * k, 14)))), fx, 0, fz), yellow: mv(box(10, 40, 6, 2), fx + 50, 866, fz + 40) }, { ex: [0, 260, 330], page: 382 });
  b.add('motorstyrenhet', 'Motorstyrenhet', { alu: [mv(box(190, 130, 26, 4), -430, 700, 592), Array.from({ length: 9 }, (_, i) => mv(box(170, 4, 8, 1), -430, 650 + i * 12.5, 608))], black_steel: [mv(box(60, 50, 34, 4), -480, 700, 570), mv(box(60, 50, 34, 4), -390, 700, 570)] }, { ex: [-420, 130, 330], system: 'motor', info: 'Datorn som styr insprutning, turbo och avgasrening utifrån alla givare.' });

  // ================================================================ engine bay, right side: cold zone with the support battery
  const k = model.group('el', apart.coldZone);
  k.add('stodbatteri', 'Stödbatteri', { plastic: [mv(box(90, 96, 150, 5), 236, 886, -250), mv(box(84, 12, 144, 3), 236, 938, -250)], zinc: [mv(cyl(7, 14, 'y'), 214, 950, -302), mv(cyl(7, 14, 'y'), 214, 950, -198)], red: mv(ring(11, 7, 4, 'y'), 214, 945, -302), black_steel: mv(box(104, 6, 166, 2), 236, 834, -250) }, { ex: [130, 0, 0], page: 378, info: 'Finns bara på bilar med Start/Stop-funktion. Hjälper till när motorn startar igen vid till exempel rödljus.' });
  k.add('sakringsbox_kallzon', 'Säkringar i motorrummets kallzon', { plastic: mv(box(86, 46, 120, 6), 236, 880, -400), ...fuses(212, 906, -444, 6, 2, 26, 16, [18, 10, 9]) }, { ex: [130, 0, -260], page: 391, info: 'Finns bara på bilar med Start/Stop-funktion. Huvudsäkringarna får bara bytas av en verkstad.' });
  k.add('servobehallare', 'Behållare för styrservoolja', { tank: mv(lathe([[0, 0], [40, 0], [46, 10], [46, 78], [36, 92], [24, 96], [24, 104], [0, 104]], { seg: 32 }), -470, 640, -500), black_steel: mv(cyl(28, 20, 'y', { seg: 24 }), -470, 752, -500), rubber: pipe([[-470, 642, -500], [-474, 560, -492], [-470, 432, -470]], 10, { smooth: 16 }) }, { ex: [-420, 0, 0], page: 363, system: 'chassi', info: 'Oljan ska uppfylla WSS M2C204-A2. Kontrollera nivån vid service.' });

  // ================================================================ washer and horns
  const w = model.group('el', apart.washer);
  w.add('spolarvatskebehallare', 'Spolarvätskebehållare', { tank: [loft([[330, 0.8], [350, 1], [560, 1], [592, 0.7]].map(([y, s]) => atY(y, rrect(170 * s, 118 * s, 22, -500, 612)))), pipe([[-470, 580, 612], [-400, 640, 616], [-330, 720, 604], [-296, 796, 578]], 21, { smooth: 26, radial: 14 })], blue: mv(cyl(29, 16, 'y', { seg: 28 }), -294, 806, 577) }, { ex: [0, 0, 420], page: 373, info: 'Rymmer 4,0 liter, eller 5,4 liter på bilar med strålkastarspolning.' });
  w.add('spolarpump', 'Spolarpump', { black_steel: mv(cyl(17, 70, 'y', { seg: 22 }), -396, 372, 612), plastic: mv(box(30, 30, 36, 4), -398, 338, 612) }, { ex: [230, -130, 420], page: 373 });
  w.add('spolarslang', 'Slang till spolarmunstyckena', { rubber: pipe([[-396, 330, 612], [-360, 420, 640], [-300, 700, 640], [-120, 880, 600], [150, 930, 480], [180, 990, 300], [170, 1006, 0], [180, 990, -300]], 4.5, { smooth: 60, radial: 7 }) }, { ex: [160, 330, 330] });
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
  e.add('kabelstam_motor', 'Kabelstam, motor', { plastic: [pipe([[-150, 800, 500], [-230, 700, 300], [-370, 720, 160], [-392, 800, 10], [-392, 812, -200], [-380, 800, -400]], 12, { smooth: 60 }), pipe([[-150, 780, 500], [60, 760, 560], [300, 660, 420], [352, 540, 100]], 11, { smooth: 40 }), ...[-345, -260, -175, -90].map((z) => pipe([[-392, 810, z], [-330, 838, z], [-268, 838, z - 6]], 4, { smooth: 10, radial: 7 })), pipe([[-392, 806, -300], [-420, 700, -330], [-430, 600, -330]], 6, { smooth: 14 }), pipe([[-370, 720, 160], [-360, 600, 60], [-340, 480, -20]], 6, { smooth: 14 })], orange: [-345, -260, -175, -90].map((z) => mv(box(18, 14, 16, 3), -262, 838, z - 6)) }, { ex: [-330, 330, 60], info: 'Förenklad. Binder ihop givare, injektorer, startmotor och generator med motorstyrenheten.' });
}
