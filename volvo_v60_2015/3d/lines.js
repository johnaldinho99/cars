// Panel gaps and outlines. Measured in the same drawing as the skins, and in photos of
// the car (lamps, grille, bumpers, tailgate, wheel arches, bonnet side and windows).
// side: [x, y] seen from the left. arc: [distance round the car from the nose, y].

export function createLines(kit, skins) {
  const { polygon, union } = kit;
  const G = 2; // half the gap between two panels

  // Tops of the doors, from the mirror to the C pillar.
  const frame = [[530, 911], [565, 972], [634, 1032], [756, 1109], [930, 1204], [1105, 1273], [1279, 1317], [1366, 1333], [1526, 1350], [1728, 1360]];
  const frameRear = [[1728, 1360], [1917, 1359], [2100, 1353], [2309, 1343], [2460, 1336], [2574, 1331, 10]];
  const doorSplit = [[1728, 1360], [1641, 990], [1601, 860], [1571, 687], [1557, 515], [1554, 301]];
  const rearEdge = [[2600, 1281], [2628, 1228], [2655, 1169], [2676, 1123], [2689, 1082], [2688, 1062], [2673, 1018], [2639, 960], [2571, 856], [2493, 746], [2428, 646], [2336, 513], [2269, 417], [2221, 350], [2186, 326], [2143, 316, 20]];

  const frontDoor = polygon([[548, 272, 26], [508, 343], [504, 601], [509, 808], ...frame, ...doorSplit.slice(1)]);
  const rearDoor = polygon([...frameRear, ...rearEdge, ...[...doorSplit].reverse().slice(0, -1)]);
  const doors = union(frontDoor, rearDoor);

  // Glass in the doors.
  const frontGlass = polygon([[640, 960], [672, 1010, 20], [775, 1080], [945, 1172], [1115, 1240], [1290, 1287], [1540, 1319], [1642, 1324, 10], [1566, 990], [1566, 880], [640, 880]]);
  const rearGlass = polygon([[1752, 1324, 8], [1900, 1325], [2062, 1320], [2338, 1305, 4], [2284, 1012], [2284, 900], [1668, 900], [1668, 994]]);
  const fixedGlass = polygon([[2380, 1302, 4], [2478, 1296, 14], [2510, 1258, 20], [2566, 1104, 16], [2548, 1080, 10], [2338, 1069, 4]]);
  // The rear side window is one pane with a wide black edge.
  const sideWindow = polygon([[2592, 1337, 8], [2757, 1326], [2904, 1309], [2991, 1296], [3048, 1280], [3104, 1250], [3158, 1212], [3196, 1184, 16], [3207, 1158, 20], [3193, 1127, 16], [3146, 1108], [3086, 1093], [3028, 1084], [2886, 1081], [2706, 1082, 6], [2690, 1123], [2668, 1175], [2642, 1232], [2614, 1285]]);
  const sideClear = polygon([[2706, 1290, 14], [2840, 1267], [2956, 1249], [3042, 1230], [3118, 1192, 20], [3142, 1172, 14], [3112, 1140, 30], [3000, 1112], [2887, 1101], [2764, 1101, 14]]);

  // Wheel arches are a little squarer than circles, and wider behind the front wheel.
  const arch = (cx, cy, front, back, up, n) => polygon(Array.from({ length: 56 }, (_, i) => {
    const t = (i / 56) * 2 * Math.PI;
    const at = (v) => Math.sign(v) * Math.abs(v) ** (2 / n);
    return [cx + at(Math.cos(t)) * (Math.cos(t) < 0 ? front : back), cy + at(Math.sin(t)) * up];
  }));
  const arches = union(arch(15, 318, 368, 398, 376, 2.15), arch(2782, 317, 392, 392, 382, 2.3));
  // Everything below the doors, with the step up in front of the rear wheel.
  const sill = polygon([[400, 100], [400, 262], [740, 276], [1173, 289], [1554, 299], [2000, 311], [2143, 315], [2186, 325], [2221, 349], [2269, 416], [2280, 428], [2430, 431], [2430, 100]]);

  // Windscreen side of the front pillar.
  const windscreen = polygon([[0, 700], [340, 975], [450, 1000], [556, 1040], [756, 1146], [930, 1223], [1146, 1318], [1196, 1400], [1100, 1600], [0, 1600]]);

  // Tail: the gap from the roof, round the spoiler, along the lamp and down to the wheel arch.
  const tailSeam = [[3084, 1520], [3079, 1424], [3104, 1388], [3138, 1350], [3160, 1322], [3200, 1284], [3239, 1247], [3278, 1208], [3331, 1156], [3373, 1113], [3405, 1078, 10], [3407, 1048, 10], [3392, 1012], [3356, 974], [3325, 937], [3295, 894], [3256, 844], [3215, 795], [3175, 744], [3140, 692], [3114, 670], [3084, 653], [3030, 634]];
  const tail = polygon([...tailSeam, [2990, 600], [2990, 100], [4200, 100], [4200, 1520]]);

  // ---- front, unrolled round the corner
  const end = skins.contour.total;
  const lamp = polygon([[548, 572, 8], [616, 567], [748, 577], [884, 585], [1004, 597], [1098, 612, 40], [1146, 660, 30], [1130, 708], [1102, 747], [1072, 771, 10], [980, 764], [884, 747], [808, 732], [728, 706], [656, 676], [596, 641], [564, 608]]);
  // The bonnet reaches over the edge of the wing. Its gap ends in the top of the lamp.
  const bonnetSide = polygon([[600, 780], [680, 744], [744, 712], [808, 732], [884, 747], [980, 764], [1072, 771, 14], [1132, 808], [1190, 836, 30], [1298, 841], [1480, 843], [1597, 859], [1681, 881], [1756, 925, 40], [1812, 975], [1851, 1006], [1851, 1300], [600, 1300]]);
  const bumper = polygon([[-60, 900], [760, 900], [760, 700], [1090, 690], [1126, 640], [1262, 560], [1262, 60], [-60, 60]]);
  const grille = polygon([[-416, 688], [0, 692], [416, 688], [506, 672, 16], [511, 646], [491, 600], [458, 556], [426, 532], [368, 508], [314, 491], [256, 479], [184, 474], [0, 472], [-184, 474], [-256, 479], [-314, 491], [-368, 508], [-426, 532], [-458, 556], [-491, 600], [-511, 646], [-506, 672, 16]]);
  const intake = polygon([[-384, 368, 10], [384, 368, 10], [430, 311], [478, 277], [548, 238, 14], [-548, 238, 14], [-478, 277], [-430, 311]]);
  const sideIntake = polygon([[556, 337, 6], [660, 338], [790, 348], [1086, 372], [1104, 362, 10], [1106, 296, 16], [1000, 283], [868, 283], [700, 294], [606, 322]]);
  const drl = polygon([[786, 346, 3], [1088, 372, 3], [1094, 386, 4], [792, 360, 4]]);

  // ---- back, unrolled round the corner
  const tailgate = polygon([[end + 60, 1060], [5296, 1060], [5296, 1004], [5228, 971, 20], [5190, 943], [5176, 916, 20], [5198, 880], [5206, 841], [5224, 786], [5252, 734], [5280, 690], [5330, 645, 50], [5400, 630], [5572, 616], [end + 60, 607]]);
  const lampBlock = polygon([[4700, 1090], [4700, 841], [5206, 841], [5198, 880], [5176, 916, 20], [5190, 943], [5228, 971, 20], [5296, 1004], [5296, 1090]]);
  // Clear part of the lamp, the dark strip under it, and the strip with the name.
  const reverse = polygon([[5052, 912, 6], [5043, 940], [5044, 966, 12], [5072, 990], [5124, 1009], [5196, 1019], [5244, 1019], [5281, 1005, 4], [5240, 977], [5200, 950], [5176, 930], [5172, 912, 4]]);
  const fog = polygon([[5042, 906, 3], [5170, 906, 3], [5180, 879, 3], [5050, 879, 3]]);
  const nameStrip = polygon([[5304, 1010], [5304, 994], [5384, 934, 60], [5500, 921], [5660, 909], [end + 60, 904], [end + 60, 1010]]);
  // The panel in the lower part of the rear bumper.
  const skirt = polygon([[5224, 347, 14], [5260, 392, 40], [5330, 452, 50], [5420, 459], [end + 60, 459], [end + 60, 100], [5262, 100], [5248, 305, 10]]);

  // Seam between the roof and the spoiler, across the car.
  const spoilerSeam = (z) => 3084 + 80 * (Math.abs(z) / 543) ** 3;

  return {
    G, frame, doorSplit, rearEdge, frontDoor, rearDoor, doors, frontGlass, rearGlass, fixedGlass, sideWindow, sideClear, arches, sill, windscreen, tailSeam, tail,
    lamp, bonnetSide, bumper, grille, intake, sideIntake, drl, tailgate, lampBlock, reverse, fog, nameStrip, skirt, spoilerSeam, end,
  };
}
