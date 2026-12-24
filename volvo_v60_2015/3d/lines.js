// Panel gaps and outlines, measured in the same drawing as the skins.
// side: [x, y] seen from the left. arc: [distance round the car from the nose, y].

export function createLines(kit, skins) {
  const { polygon, circle, union } = kit;
  const G = 2; // half the gap between two panels

  // Tops of the doors, from the mirror to the C pillar.
  const frame = [[530, 911], [565, 972], [634, 1032], [756, 1109], [930, 1204], [1105, 1273], [1279, 1316], [1366, 1330], [1526, 1344], [1728, 1342]];
  const frameRear = [[1728, 1342], [1900, 1335], [2062, 1325], [2323, 1307], [2540, 1294, 12]];
  const doorSplit = [[1728, 1342], [1641, 980], [1601, 860], [1571, 687], [1557, 515], [1554, 262]];
  const rearEdge = [[2683, 1023], [2671, 972], [2636, 877], [2549, 722], [2445, 584], [2341, 446], [2285, 374], [2236, 300], [2196, 262, 24]];

  const frontDoor = polygon([[548, 262, 26], [508, 343], [504, 601], [509, 808], ...frame, ...doorSplit.slice(1)]);
  const rearDoor = polygon([...frameRear, ...rearEdge, ...[...doorSplit].reverse().slice(0, -1)]);
  const doors = union(frontDoor, rearDoor);

  // Glass in the doors.
  const frontGlass = polygon([[640, 960], [672, 1010, 20], [775, 1080], [945, 1172], [1115, 1240], [1290, 1284], [1540, 1311], [1640, 1311, 10], [1566, 990], [1566, 880], [640, 880]]);
  const rearGlass = polygon([[1748, 1304, 8], [1900, 1300], [2062, 1290], [2330, 1272, 4], [2286, 1012], [2286, 900], [1668, 900], [1668, 994]]);
  const fixedGlass = polygon([[2372, 1269, 4], [2478, 1261, 14], [2586, 1040, 14], [2578, 1026, 6], [2328, 1014, 4]]);
  const sideWindow = polygon([[2703, 1230, 24], [2767, 1066, 26], [3072, 1075, 18], [3115, 1101, 18], [3089, 1144, 30], [2985, 1183], [2845, 1216]]);

  const arches = union(circle(15, 318, 366), circle(2780, 275, 369));
  const sill = polygon([[440, 100], [440, 257], [2412, 257], [2412, 100]]);

  // Windscreen side of the front pillar.
  const windscreen = polygon([[0, 700], [340, 975], [450, 1000], [556, 1040], [756, 1146], [930, 1223], [1146, 1318], [1196, 1400], [1100, 1600], [0, 1600]]);

  // Tail: gap between the rear wing and the lamp and bumper.
  const tailSeam = [[3072, 1420], [3080, 1307], [3159, 1238], [3280, 1118], [3394, 1006], [3367, 954], [3280, 825], [3124, 618], [3019, 581]];
  const tail = polygon([...tailSeam, [3019, 100], [4200, 100], [4200, 1420]]);

  // ---- front, unrolled round the corner
  const end = skins.contour.total;
  const lamp = polygon([[396, 627, 8], [440, 613], [560, 607], [735, 622], [900, 655], [1030, 695], [1120, 744], [1172, 792, 14], [1176, 815, 8], [1130, 823], [1000, 818], [811, 788], [666, 740], [520, 682], [430, 642]]);
  // Behind the lamp's highest point the wing takes over, so the edge turns down inside the lamp.
  const bumper = polygon([[-60, 900], [800, 900], [800, 740], [1000, 760], [1112, 736], [1255, 577], [1255, 90], [-60, 90]]);
  const grille = polygon([[-400, 762, 30], [400, 762, 34], [398, 700], [330, 572, 40], [-330, 572, 40], [-398, 700]]);
  const intake = polygon([[-372, 420, 14], [372, 420, 14], [450, 299, 22], [-450, 299, 22]]);
  const sideIntake = polygon([[540, 322, 16], [560, 392, 24], [700, 432], [880, 476, 20], [928, 452, 24], [906, 340, 30], [860, 312, 20], [660, 303]]);

  // ---- back, unrolled round the corner
  const tailgate = polygon([[end + 60, 1060], [5195, 1060], [5195, 1004], [5182, 972, 20], [5122, 892, 30], [5116, 806], [5136, 740, 60], [5200, 672, 70], [5330, 640, 60], [end + 60, 634]]);
  const lampBlock = polygon([[4960, 1060], [4960, 1006], [4905, 954], [4790, 822], [5120, 812], [5122, 892, 30], [5182, 972, 20], [5195, 1004], [5195, 1060]]);

  return {
    G, frame, doorSplit, rearEdge, frontDoor, rearDoor, doors, frontGlass, rearGlass, fixedGlass, sideWindow, arches, sill, windscreen, tailSeam, tail,
    lamp, bumper, grille, intake, sideIntake, tailgate, lampBlock, end,
  };
}
