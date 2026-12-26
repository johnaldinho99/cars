// Panel gaps and outlines. Read in photos of the car, taken from eight sides, and laid on
// the skins. A third number rounds the corner.
// side: [x, y] seen from the left. arc: [distance round the car from the nose, y].

export function createLines(kit, skins) {
  const { polygon, union, smoothstep, monotone, evenly } = kit;
  const { arches, contour } = skins;
  const G = 2; // half the gap between two panels
  const back = (list) => [...list].reverse();
  /** The other half of a shape that lies across the middle of the car. */
  const both = (half) => polygon([...half, ...back(half.slice(1, -1)).map(([s, ...rest]) => [-s, ...rest])]);

  // ---- doors -------------------------------------------------------------
  // Edge of the paint above the windows, from the front door's upper corner to the quarter window.
  const frame = [
    [534, 911], [540, 932], [547, 952], [556, 969], [568, 986], [581, 1000], [609, 1024], [638, 1048], [672, 1072], [723, 1108], [762, 1131], [803, 1154], [845, 1177], [889, 1200],
    [935, 1222], [984, 1244], [1035, 1266], [1113, 1292], [1190, 1318], [1270, 1339], [1350, 1355], [1428, 1367], [1585, 1382], [1712, 1388],
  ];
  const frameRear = [[1712, 1388], [1900, 1388], [2058, 1386], [2215, 1380], [2373, 1370], [2528, 1357]];
  const doorSplit = [
    [1712, 1388], [1695, 1315], [1681, 1252], [1667, 1189], [1653, 1126], [1640, 1063], [1627, 1005], [1612, 940], [1597, 886], [1585, 831], [1578, 777], [1573, 722], [1568, 668],
    [1564, 613], [1562, 558], [1561, 449], [1560, 385], [1561, 368], [1566, 345], [1574, 306],
  ];
  const rearEdge = [
    [2528, 1357], [2536, 1338], [2560, 1292], [2585, 1245], [2609, 1199], [2632, 1153], [2654, 1106], [2667, 1078], [2671, 1060], [2664, 1034], [2651, 1010], [2634, 978], [2616, 942],
    [2598, 902], [2582, 870], [2556, 830], [2529, 789], [2501, 749], [2473, 709], [2445, 668], [2417, 628], [2389, 588], [2361, 547], [2334, 507], [2307, 467], [2281, 426], [2250, 378],
    [2218, 345], [2186, 328], [2143, 321, 20],
  ];
  const frontFoot = [[543.5, 267.5], [609, 270.5], [744, 276], [849, 281.5], [950, 285.5], [1047, 288.5], [1141, 292], [1278, 296], [1366, 299], [1453, 302.5], [1574, 306]];
  const rearFoot = [[1574, 306], [1697, 310], [1850, 314], [1996, 318.5], [2143, 321]];
  const frontDoor = polygon([[538, 290], [533, 307], [529.5, 322], [523, 367], [517, 417], [512, 466], [509, 516], [508, 565], [508, 615], [510, 664], [513, 713], [517, 763], [522, 812], [527, 862], ...frame, ...doorSplit.slice(1), ...back(frontFoot).slice(1)]);
  const rearDoor = polygon([...frameRear, ...rearEdge.slice(1), ...back(rearFoot).slice(1), ...back(doorSplit).slice(1, -1)]);
  const doors = union(frontDoor, rearDoor);
  // Everything below the doors, with the step up in front of the rear wheel. The gap under the doors is wider than the others.
  const sill = polygon([[400, 100], [400, 264], ...[...frontFoot, ...rearFoot.slice(1)].map(([x, y]) => [x, y - 2]), ...back(rearEdge.slice(25, -1)), [2333, 424.5], [2402, 426], [2440, 428], [2440, 100]]);

  // ---- windows -----------------------------------------------------------
  // One opening in the paint for all the side windows, with a trim round it. The numbers
  // after the place say where the trim begins and ends, and where the glass begins.
  const top = [...frame, ...frameRear.slice(1, -1), [2540, 1354], [2615, 1346], [2700, 1336], [2790, 1323], [2880, 1309], [2960, 1293], [3020, 1278], [3060, 1261], [3100, 1238], [3135, 1211]].map((p) => [...p, 10, 26, 31]);
  const tip = [[3160, 1185], [3174, 1163], [3175, 1141], [3161, 1123]].map((p) => [...p, 8, 28, 34]);
  const foot = [
    [3130, 1108], [3090, 1095], [3030, 1085], [2950, 1080], [2850, 1075], [2750, 1071], [2650, 1068], [2513, 1061], [2375, 1053], [2238, 1045], [2100, 1037], [1963, 1028], [1825, 1019],
    [1688, 1010], [1550, 1000], [1413, 989], [1275, 977], [1138, 963], [1000, 951], [850, 938], [702, 928], [620, 921], [560, 918.5],
  ].map(([x, y]) => {
    const wide = 13 + 9 * (1 - smoothstep(700, 1400, x)) + 5 * smoothstep(2700, 3100, x);
    return [x, y, 0, wide, wide + 3];
  });
  const opening = [...top, ...tip, ...foot];
  const inwards = (k) => polygon(opening.map((p, i) => {
    const [a, b] = [opening.at(i - 1), opening[(i + 1) % opening.length]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [p[0] + ((b[1] - a[1]) / l) * p[k], p[1] - ((b[0] - a[0]) / l) * p[k]];
  }));
  /** Upper edge of the paint under the windows. */
  const footY = monotone([[534, 911], ...back(foot)].map(([x, y]) => [x, y]));
  /** The trims stop in the front corner: at the paint under the window, and at the panel that carries the mirror. */
  const trimEnd = (x, y) => {
    if (x > 600 && y < 965) return 627 + (y - 923) * 0.64 - x;
    return x < 640 ? footY(x) + 1 - y : -1e3;
  };
  const windows = polygon(opening.map(([x, y]) => [x, y]));
  const [trimOut, trimIn, glassIn] = [2, 3, 4].map(inwards);
  // The panes between their front and rear edges, both going up. Above and below, `glassIn` is the limit.
  const panes = {
    front: [[[752, 900], [759, 982], [763, 1025], [773, 1067], [786, 1106], [860, 1260]], [[1530, 900], [1554, 1012], [1573, 1074], [1594, 1150], [1614, 1230], [1630, 1307], [1638, 1355], [1650, 1420]]],
    rear: [[[1712, 900], [1739, 1028], [1751, 1133], [1758, 1210], [1764, 1286], [1769, 1359], [1773, 1420]], [[2250, 900], [2278, 1061], [2287, 1111], [2298, 1186], [2310, 1265], [2322, 1342], [2334, 1420]]],
    fixed: [[[2294, 900], [2322, 1067], [2329, 1112], [2340, 1180], [2351, 1268], [2361, 1341], [2372, 1420]], [[2650, 900], [2575, 1077], [2551, 1138], [2523, 1207], [2493, 1276], [2468, 1333], [2430, 1420]]],
  };
  const [frontGlass, rearGlass, fixedGlass] = ['front', 'rear', 'fixed'].map((k) => polygon([...panes[k][0], ...back(panes[k][1])]));
  /** The part of an edge that shows between the trims, from its lower end up: count + 1 places. */
  const clip = (line, count) => {
    const up = monotone([...line].sort((a, b) => a[1] - b[1]).map(([x, y]) => [y, x]));
    const seen = Array.from({ length: 521 }, (_, k) => 900 + k).filter((y) => glassIn(up(y), y) < 0);
    return Array.from({ length: count + 1 }, (_, k) => seen[0] + ((seen.at(-1) - seen[0]) * k) / count).map((y) => [up(y), y]);
  };
  /** Pairs of places at the same heights, on such an edge and on a line `away` mm from another. */
  const beside = (line, other, away) => {
    const at = monotone([...other].sort((a, b) => a[1] - b[1]).map(([x, y]) => [y, x]));
    return clip(line, 26).map(([x, y]) => (away < 0 ? [[x, y], [at(y) + away, y]] : [[at(y) + away, y], [x, y]]));
  };
  const fixedClear = polygon([[2364, 1306, 6], [2430, 1303], [2464, 1293, 16], [2485, 1256], [2505, 1210], [2528, 1154], [2545, 1112, 14], [2528, 1084, 14], [2456, 1079], [2340, 1075, 6], [2335, 1122], [2350, 1220]]);
  const sideFront = [[2716, 1040], [2699, 1086], [2678, 1126], [2644, 1192], [2607, 1263], [2580, 1312], [2540, 1396]];
  const sideGlass = polygon([...back(sideFront), [3300, 1040], [3300, 1396]]);
  const sideClear = polygon([
    [2672, 1290, 8], [2718, 1286], [2773, 1278], [2827, 1268], [2881, 1258], [2933, 1246], [2984, 1233], [3035, 1213], [3085, 1181], [3104, 1163, 12], [3075, 1142], [3039, 1137], [2940, 1131], [2838, 1128],
    [2752, 1124, 12], [2728, 1171], [2703, 1225],
  ]);

  // On the right-hand side of the car only.
  const fuelLid = polygon([[2703, 1024, 46], [2918, 1022, 34], [2906, 930], [2893, 866, 46], [2715, 861, 52], [2707, 940]]);

  // Front pillar: the edge along the windscreen, and the seam where the wing ends.
  // The moulding beside the windscreen, from the bottom, where it bends in under the rear corner of the bonnet:
  // its ridge and its outer edge, as [distance round the house, height].
  const moulding = [
    [[630, 970], [655, 967]], [[649, 984], [676, 983]], [[662, 992], [690, 992]], [[672, 1001], [699, 1001]], [[679, 1010], [704.5, 1009]], [[682, 1020], [707, 1020]], [[683.5, 1040], [707.5, 1040]],
    [[683.5, 1060], [707, 1060]], [[682.5, 1080], [706.5, 1080]], [[682, 1100], [707, 1100]], [[681, 1130], [707.5, 1130]], [[680, 1160], [707, 1160]], [[679, 1200], [706.5, 1200]], [[679, 1240], [706, 1240]],
    [[681, 1280], [707, 1280]], [[685, 1310], [710, 1310]], [[695, 1330], [721, 1330]], [[716, 1345], [739.5, 1345]], [[728, 1352], [747, 1352]], [[737, 1357], [755, 1357]],
  ];
  /** Less than zero on the windscreen and its mouldings, by distance round the house and height. */
  const windscreen = polygon([[-60, 900], [610, 940], ...moulding.map(([, q]) => q), [800, 1420], [-60, 1420]]);
  const pillarFoot = polygon([[300, 800], [300, 1100], [530, 1057], [547, 1043], [564, 1030], [582, 1018], [598, 1006], [640, 960], [640, 800]]);

  /** The edge of the windscreen at each height, as a distance round the house, and half the width of the rear window between the lamps. */
  const screenHalf = monotone(moulding.map(([[s, y]]) => [y, s - 14]));
  const rearHalf = monotone([[1008, 564], [1018, 568], [1035, 571], [1052, 575], [1079, 579], [1108, 577], [1138, 575], [1168, 571], [1199, 565], [1229, 559], [1250, 552], [1281, 544], [1319, 536]]);

  // ---- tail --------------------------------------------------------------
  // The gap from the roof, round the spoiler, along the lamp and down to the wheel arch.
  const tailSeam = [
    [3044, 1520], [3044, 1398], [3046.5, 1384], [3056.5, 1365], [3075, 1350], [3092, 1337], [3107, 1323, 4], [3126, 1311], [3146, 1296], [3167, 1280], [3187, 1264], [3207, 1248], [3226, 1233], [3245, 1218],
    [3264, 1202], [3281, 1187], [3298, 1171], [3313, 1156], [3328, 1140], [3342, 1125], [3357, 1108], [3369, 1093], [3376.5, 1080], [3379, 1069], [3376, 1057], [3368.5, 1040], [3356, 1020], [3341, 995],
    [3323, 970], [3304, 942], [3279, 900], [3242, 839], [3216, 804], [3198, 778], [3179, 752], [3161, 727], [3142, 705], [3124, 688], [3105, 675], [3087, 665], [3067, 657], [3047, 648], [3020, 640],
  ];
  const tail = polygon([...tailSeam, [2980, 600], [2980, 100], [4200, 100], [4200, 1520]]);
  /** Seam between the rear lamp and the corner of the spoiler over it. */
  const pillarTop = (x) => 1326.5 - (6 * (x - 3107)) / 74;
  /** Seam between the roof and the spoiler, across the car. */
  const spoilerSeam = (z) => 2986 + 68 * (Math.abs(z) / 510) ** 1.35;

  // ---- front, unrolled round the corner
  const lampTop = [[741, 728], [779, 736], [818, 743], [859, 750], [904, 757], [962, 762], [1024, 765], [1076, 768], [1125, 770]];
  const lamp = polygon([
    ...lampTop, [1157, 771, 10], [1155, 741], [1134, 714], [1112, 686], [1089, 659], [1063, 638], [1030, 624.5], [1000, 618], [954, 609.5], [903, 602], [855, 595], [810, 589], [765, 583], [720, 578],
    [691, 574.5], [662, 571.5], [634, 568], [606, 565.5], [592, 564.5], [566, 567, 14], [571, 592], [583, 614], [593, 630], [605, 653], [614, 668], [625, 684], [654, 702], [684, 714], [714, 722],
  ]);
  // The gap round the lamp is wider under it and beside the grille.
  const underLamp = polygon([
    [690, 721], [680, 719], [650, 707.5], [620, 688.5], [609, 671], [600, 656], [588, 632], [578, 616], [565.5, 593], [562, 580], [563, 570], [568, 563], [577, 559.5], [588, 559], [609, 559.5], [640, 561.5], [673, 564], [708, 568], [734, 571], [763, 575], [808, 581], [853, 587], [900, 594], [951, 601], [1005, 610], [1034, 621], [1060, 634], [1000, 660], [700, 700],
  ]);
  /** Less than zero in the opening of the paint where the lamp sits. */
  const lampHole = (s, y) => Math.min(lamp(s, y) - G, underLamp(s, y));
  // The bonnet folds down over the edge of the wing. Its gap ends in the top of the lamp.
  const bonnetSide = polygon([
    [-60, 791], [0, 791], [90, 790.5], [160, 789.5], [235, 786.5], [311, 782], [396, 777.5], [440, 775.5], [482, 774], [530, 773], [563, 772], [586, 770], [607, 766.5], [630, 762], [651, 757],
    [672, 750.5], [693, 743], [718, 733], ...lampTop, [1157, 771, 14], [1193, 779], [1232, 787], [1283, 797], [1336, 805], [1387, 813],
    [1441, 820], [1491, 827], [1542, 834], [1592, 841], [1642, 849], [1694, 862], [1748, 882], [1801, 910], [1855, 951], [1907, 985], [1919, 991], [1924, 1010], [1924, 1300], [-60, 1300],
  ]);
  /**
   * The gap along the front and the side of the bonnet, from the nose to the rear corner. The third number says how
   * long a millimetre across the gap is on the sheet, which slopes here.
   */
  const bonnetGap = evenly(bonnetSide.points.filter(([s, y]) => s >= 0 && s < 1920 && y < 1000), 11).map((q, i, all) => {
    const [a, b] = [all[Math.max(i - 1, 0)], all[Math.min(i + 1, all.length - 1)]];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [p, r] = [3, -3].map((k) => skins.lower.on(q[0] + (k * (b[1] - a[1])) / l, q[1] - (k * (b[0] - a[0])) / l).p);
    return [...q, Math.hypot(...p.map((v, c) => v - r[c])) / 6];
  });
  /** A rolled edge along the gap. side: 1 is the bumper and the wing, -1 the bonnet. */
  const gapEdge = (side) => [[10, 0.25], [G + 1.8, 0.25], [G + 0.4, -0.1], [G, -1.2, 0.5], [G + 0.5, -3.5, 0.12], [G + 1.2, -14, 0.02]].map(([d, h, light]) => (q) => [(side * d) / q[2], h, light]);
  const bumper = polygon([[-60, 900], [760, 900], [760, 690], [1060, 690], [1088, 658], [1127, 648], [1170, 636], [1225, 619], [1291, 597], [1340, 580], [1340, 60], [-60, 60]]);
  const grille = both([
    [0, 705], [57, 705.5], [145, 705.5], [230, 704.5], [300, 703.2], [360, 701.3], [413, 700], [450, 698.3], [480, 694], [495, 686, 9], [482, 645], [468, 613.5], [448, 585.5], [425, 561], [398, 547],
    [362, 533], [324, 523], [290, 515], [255, 509], [218, 504], [180, 501.5], [142, 501], [0, 501],
  ]);
  const intake = both([[0, 376], [330, 375, 16], [382, 356], [432, 316], [478, 281], [535, 267, 4], [520, 262], [469, 257], [398, 249], [335, 246], [279, 241], [179, 236], [0, 235]]);
  // The dark insert outside the plate, with the daytime running light along its upper edge.
  const sideIntake = polygon([
    [486, 370, 3], [558, 347], [603, 331], [650, 322], [699, 320], [748, 325], [801, 326], [857, 326], [882, 330], [907, 344], [926, 375], [938, 406], [910, 407], [878, 406], [848, 404], [817, 402],
    [788, 400], [760, 397], [732, 394], [708, 389], [600, 368],
  ]);
  const drl = polygon([[704, 387, 3], [722, 407, 8], [751, 415], [793, 420], [835, 425], [883, 428], [930, 429], [966, 429, 5], [961, 409, 4], [910, 409], [848, 406], [788, 402], [746, 398]]);
  // The groove round the lower part of the side intake, from the corner of the lower intake.
  const groove = [[540, 268], [578, 272], [628, 271], [677, 275], [727, 279], [778, 282], [832, 282], [888, 284], [912, 295], [930, 313], [944, 335], [955, 357], [964, 379], [970, 400]];
  const washer = polygon([[857, 497, 10], [862, 530], [884, 552], [924, 560], [959, 563, 12], [968, 541], [957, 509], [925, 496], [890, 493]]);
  const towCover = polygon([[597, 485, 8], [560, 479], [527, 470], [502, 452, 10], [518, 430], [552, 423], [582, 436], [597, 465]]);

  // ---- back, unrolled round the corner
  const end = contour.total;
  // Along the inner edge of the lamp, and down the side of the tailgate.
  const lampInner = [[5168.5, 846.5], [5163.5, 860.5], [5160.5, 874], [5157.5, 889], [5155, 903.5], [5156, 916], [5162, 930], [5172, 941.5], [5185, 953], [5204, 964.5], [5228, 975], [5249, 985], [5265, 993.5], [5291, 1005]];
  const gateSide = [
    [end + 60, 624], [5760, 625], [5620, 627], [5510, 630], [5430, 633], [5385, 636], [5344.5, 641.5], [5316, 651], [5299, 664.5], [5280, 682], [5264.5, 702], [5244, 726], [5223, 752], [5207.5, 779], [5189.5, 804],
    [5177, 829],
  ];
  const tailgate = polygon([...gateSide, ...lampInner, [5290, 1060], [end + 60, 1060]]);
  const lampBlock = polygon([[4600, 1200], [4600, 838], [4801, 838], [4900, 838], [5005, 840], [5098, 843], ...lampInner, [5290, 1200]]);
  // Clear part of the lamp, the dark strip under it, and the strip with the name.
  const reverse = polygon([
    [5056.5, 919.5, 3], [5061.5, 937], [5068, 955], [5074.5, 975], [5083.5, 988.5, 10], [5104, 1002.5], [5131, 1015], [5160, 1025], [5190, 1031], [5222, 1032, 10], [5248, 1026], [5271.5, 1011.5, 6],
    [5252.5, 1002.5], [5229.5, 990], [5204, 977.5], [5179, 962], [5156.5, 946.5], [5143, 931.5], [5138, 918, 3],
  ]);
  const fog = polygon([[5051, 914, 2], [5140, 913, 2], [5141, 885, 2], [5039, 885, 2]]);
  const reflex = polygon([[4889, 886, 3], [5144, 884, 2], [5153, 852, 3], [5048, 855], [4980, 851], [4921, 850.5], [4863, 852, 3]]);
  const nameStrip = polygon([[5299.5, 1003], [5313, 984], [5328.5, 964.5], [5346, 944.5], [end + 60, 945], [end + 60, 1005.5], [5530, 1005], [5401, 1004]]);
  // The panel in the lower part of the rear bumper, and the grey piece below it.
  const skirt = polygon([
    [5164, 320], [5165, 340], [5168, 349], [5174, 353], [5184, 357], [5199, 364], [5213, 372.5], [5227, 382.5], [5237, 393.5], [5246, 406], [5256, 418.5], [5272, 436.5], [5289, 449.5], [5308, 459.5], [5325, 465], [5342, 468], [5378, 471], [5453, 473.5], [5545, 476], [5780, 476.5], [end + 60, 476.5],
    [end + 60, 100], [5164, 100],
  ]);
  const skirtLow = polygon([
    [5157, 270], [5160, 291], [5168, 299], [5190, 303], [5215, 307], [5236, 314], [5250, 322], [5262, 333], [5271, 344], [5281, 356], [5290, 365], [5300, 371], [5311, 376], [5322, 378.5], [5340, 379], [5370, 377.5], [5400, 376], [5450, 376], [5500, 377], [5600, 379.5], [5700, 383], [5750, 384], [end + 60, 384.5],
    [end + 60, 100], [5157, 100],
  ]);

  // ---- rear window, seen from behind: [z, y]. Its lower edge goes round the foot of the wiper.
  const across = (half) => polygon([...half, ...back(half).filter(([z]) => z > 0).map(([z, ...rest]) => [-z, ...rest])]);
  const heights = [1020, 1035, 1052, 1079, 1108, 1138, 1168, 1199, 1229, 1250, 1281, 1319, 1345];
  const backGlass = across([[0, 1052], [40, 1051], [75, 1047], [100, 1040], [122, 1030], [143, 1020], [165, 1015.5], [245, 1014.5], [350, 1014.5], [460, 1014.5], [530, 1013], [558, 1012], ...heights.map((y) => [rearHalf(y), y]), [500, 1400], [0, 1400]]);
  // The part of it that is not covered by the black border.
  const backClear = across([[0, 1086], [44, 1084], [80, 1080], [113, 1073], [140, 1060], [160, 1050], [182, 1046.5], [285, 1047], [357, 1047.5], [402, 1049], [420, 1052], [434, 1058], [447, 1069], [457, 1079], [467, 1093], [473, 1107], [476, 1121], [476, 1137], [473, 1156], [469, 1185], [465, 1217], [459, 1243], [452, 1267], [443, 1285], [425, 1400], [0, 1400]]);

  return {
    G, frame, doorSplit, rearEdge, frontDoor, rearDoor, doors, opening, footY, trimEnd, windows, trimOut, trimIn, glassIn, panes, clip, beside, frontGlass, rearGlass, fixedGlass, fixedClear, sideFront, sideGlass, sideClear, arches, sill, fuelLid, moulding, windscreen, pillarFoot, screenHalf, rearHalf,
    tailSeam, tail, lampTop, lamp, lampHole, bonnetSide, bonnetGap, gapEdge, bumper, grille, intake, sideIntake, drl, groove, washer, towCover, gateSide, lampInner, tailgate, lampBlock, pillarTop, reverse, fog, reflex, nameStrip, skirt, skirtLow, backGlass, backClear, spoilerSeam, end,
  };
}
