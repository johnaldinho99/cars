// Belts, airbags and sensors. Seat airbags and WHIPS are built with the seats.

const DRIVER = 368; // middle of the front seats

export function safety(model, ctx) {
  const { apart } = ctx;
  const { mv, rot, box, cyl, sweep, loft, pipe, rod, cushion, bolts, rrect, atX, torus } = ctx.kit;

  // ================================================================ front belts, on the B pillars
  const s = model.sides('sakerhet', apart.frontBelts);
  const webbing = (path) => sweep(path, [[-1, -23], [1, -23], [1, 23], [-1, 23]], { up: [1, 0, 0], smooth: 30 });
  s.add('balte_fram', 'Säkerhetsbälte fram', { belt: [webbing([[1640, 360, 790], [1646, 700, 800], [1668, 960, 736], [1684, 1116, 686]]), webbing([[1684, 1112, 676], [1640, 900, 690], [1600, 600, 716], [1586, 330, 750]])], satin: mv(rot(box(34, 60, 4, 1.5), 0, 0, 10), 1614, 690, 706), plastic: mv(box(40, 40, 14, 3), 1612, 660, 706) }, { ex: [0, 0, 0], page: 26, info: 'Placera bältet så högt som möjligt på axeln utan att det skaver mot halsen.' });
  s.add('balteshojd', 'Höjdjustering för bältet', { plastic: [mv(rot(box(46, 60, 26, 6), 0, 0, 0), 1686, 1126, 700), mv(rot(box(26, 220, 12, 3), 0, 0, -9), 1676, 1090, 716)], steel: mv(torus(16, 4, 'z', { seg: 20, radial: 6 }), 1686, 1112, 684) }, { ex: [30, 200, 0], page: 26 });
  s.add('baltesrulle', 'Bältesrulle med bältesförsträckare', { steel: [mv(box(70, 80, 5, 2), 1640, 330, 806), mv(box(5, 80, 46, 2), 1606, 330, 784), mv(box(5, 80, 46, 2), 1674, 330, 784)], belt: mv(cyl(30, 58, 'x', { seg: 28 }), 1640, 332, 780), plastic: [mv(cyl(34, 22, 'x', { seg: 28 }), 1688, 332, 780), mv(cyl(30, 14, 'x', { seg: 28 }), 1598, 332, 780)], zinc: pipe([[1700, 316, 786], [1716, 296, 786], [1724, 340, 788], [1720, 420, 792]], 10, { smooth: 18 }) }, { ex: [0, -180, 60], page: 28, info: 'Vid en kraftig kollision sträcks bältet på ett ögonblick, så att kroppen fångas upp tidigare.' });

  // ================================================================ rear belts
  const r = model.group('sakerhet', apart.rearBelts);
  const reel = (x, y, z) => ({ steel: mv(box(56, 60, 50, 3), x, y, z), belt: mv(cyl(26, 44, 'z', { seg: 26 }), x, y + 4, z), plastic: mv(cyl(28, 12, 'z', { seg: 26 }), x, y + 4, z + 30) });
  const rearBelt = (id, name, z, side) => r.add(id, name, { ...reel(2790, 936, z), belt: [reel(2790, 936, z).belt, webbing([[2776, 964, z], [2716, 1040, z - side * 10], [2650, 1016, z - side * 20], [2560, 780, z - side * 40], [2452, 480, z - side * 40]])], satin: mv(rot(box(6, 52, 34, 1.5), 0, 0, -24), 2590, 850, z - side * 36) }, { ex: [260, 230, side * 330], page: 26 });
  rearBelt('balte_bak_v', 'Säkerhetsbälte bak, vänster', 520, 1);
  rearBelt('balte_bak_m', 'Säkerhetsbälte bak, mitten', 96, 0);
  rearBelt('balte_bak_h', 'Säkerhetsbälte bak, höger', -520, -1);
  r.add('balteslas_bak', 'Bälteslås bak', { plastic: [-210, -120, 150, 210].map((z) => mv(rot(box(44, 66, 24, 5), 0, 0, 24), 2432, 522, z)), red: [-210, -120, 150, 210].map((z) => mv(rot(box(28, 7, 16, 2), 0, 0, 24), 2418, 554, z)), black_steel: [-210, -120, 150, 210].map((z) => rod([2452, 424, z], [2440, 500, z], 5)) }, { ex: [-260, 60, 0], page: 26, info: 'Låstungorna passar bara i rätt lås.' });

  // ================================================================ airbags
  const p = model.group('sakerhet', apart.dashboard);
  p.add('krockkudde_passagerare', 'Krockkudde, passagerarsidan', { airbag: mv(cushion(150, 60, 250, { r: 20 }), 660, 912, -DRIVER), steel: [loft([[570, 0.96], [580, 1], [748, 1], [756, 0.96]].map(([x, k]) => atX(x, rrect(270 * k, 74 * k, 8, -DRIVER, 870)))), mv(cyl(30, 220, 'z', { seg: 26 }), 660, 836, -DRIVER)], trim: mv(box(170, 5, 270, 2), 664, 952, -DRIVER) }, { ex: [-160, 330, -160], page: 31, info: 'Sitter ovanför handskfacket. Placera aldrig ett bakåtvänt barnskydd framför en aktiverad krockkudde.' });
  const c = model.sides('sakerhet', apart.curtains);
  const curtain = [[1236, 1338, 540], [1420, 1358, 548], [1700, 1372, 548], [2050, 1370, 536], [2400, 1352, 522], [2760, 1328, 500], [2960, 1306, 480]];
  c.add('krockgardin', 'Krockgardin (IC)', { airbag: pipe(curtain, 15, { smooth: 60, radial: 10 }), steel: [pipe([[2420, 1366, 508], [2700, 1348, 494]], 13, { smooth: 0 }), ...[1420, 1800, 2200, 2600].map((x, i) => mv(box(24, 40, 4, 1), x, [1370, 1384, 1374, 1352][i], [556, 550, 536, 516][i]))] }, { ex: [0, 0, 160], page: 36, info: 'Fälls ner längs båda sidorna och skyddar huvudet på fram- och baksätets ytterplatser. Lasta högst till 50 mm under fönstrens överkant.' });

  // ================================================================ control unit and sensors
  const e = model.group('sakerhet', apart.console);
  e.add('srs_styrenhet', 'Styrenhet för krockkuddar', { alu: mv(box(130, 34, 96, 4), 1130, 424, 0), orange: mv(box(26, 24, 70, 3), 1210, 424, 0), black_steel: bolts([[1080, 444, 40], [1080, 444, -40], [1180, 444, 40]], 8, 14) }, { ex: [0, -160, 0], system: 'el', page: 30, info: 'Avgör utifrån krocksensorerna vilka krockkuddar och bältesförsträckare som ska lösa ut.' });
  const front = model.group('sakerhet', apart.frontSensors);
  front.pair('krocksensor_fram', 'Krocksensor fram', { plastic: mv(box(30, 34, 44, 5), -742, 690, 330), orange: mv(box(20, 18, 16, 3), -722, 690, 330), steel: mv(box(4, 60, 30, 1), -760, 700, 330) }, { ex: [0, 60, 60], system: 'el', page: 30, info: 'Känner av en frontalkrock och signalerar till styrenheten.' });
  const mid = model.sides('sakerhet', apart.sideSensors);
  mid.add('krocksensor_sida', 'Krocksensor sida', { plastic: mv(box(40, 34, 24, 5), 1636, 470, 806), orange: mv(box(18, 18, 14, 3), 1636, 446, 800), steel: bolts([[1636, 492, 818]], 8, 10, '+z') }, { ex: [0, -60, 330], system: 'el', page: 34, info: 'Känner av en sidokrock.' });
  const glass = model.group('sakerhet', apart.windscreen);
  glass.add('city_safety', 'City Safety, lasersensor', { plastic: [mv(rot(box(120, 44, 150, 12), 0, 0, 24), 1048, 1330, -4), mv(rot(box(60, 24, 100, 6), 0, 0, 24), 1000, 1296, -4)], gloss: mv(rot(box(6, 26, 110, 2), 0, 0, 24), 978, 1284, -4) }, { ex: [-160, -160, 0], page: 215, system: 'el', info: 'Mäter avståndet till bilen framför och kan bromsa automatiskt i låg fart. Håll rutan framför sensorn ren från is och smuts.' });
}
