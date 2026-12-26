// The outer shape of the V60 as smooth surfaces (millimetres, x = 0 at the front axle,
// y = 0 at the ground, z = 0 in the middle and positive to the left). Length, height and
// wheelbase come from the dimension drawing on page 403 of the owner's manual. The rest is
// measured in photos of a car, from lines that are seen in at least two of them.

/**
 * The lower body. Each row is a place on the widest contour seen from above, [x, z], from
 * the nose round the left side to the tail, and the points of the profile there:
 * [height, distance inwards from the contour], from the lower edge to the upper. Along the
 * doors the third is where they meet the sill and the fourth the crease above it. In front of
 * the windscreen the last three are the gap of the bonnet and two places on the bonnet itself.
 */
const SIDE = [
  [-943, 0, [[203, 49], [238, 54], [265.7, 41.3], [295, 21], [380, 6], [470, 0], [560, -2], [590, -2], [650, -1], [702, 4], [747, 45], [792, 106], [816, 146], [828, 171], [837, 191]]],
  [-935, 200, [[203, 38], [238, 52], [265.5, 41.4], [295, 21], [380, 6], [470, 1], [560, 0], [590, -1], [650, -1], [706, 1], [748, 47], [787, 108], [811, 148], [822.6, 173], [831, 193]]],
  [-890, 430, [[203, 20], [242, 16], [267.9, 12.7], [295, 9], [380, 1], [470, 3], [560, 7], [590, 4], [650, -1], [701, 0], [740, 47], [774.5, 104], [799, 144], [809.7, 169], [817, 189]]],
  [-862, 494, [[204, 24], [243, 14], [269.3, 11.4], [297, 10], [382, 1], [468, 2], [545, 10], [600, 14], [650, 7], [694, -3], [735, 41], [773.5, 92], [796, 132], [805.4, 157], [812, 177]]],
  [-828, 555, [[205, 27], [245, 11], [271.8, 9.3], [300, 10], [385, 0], [465, 3], [540, 22], [562, 45], [630, 51], [712, 27], [743, 51], [770.5, 77], [791, 117], [801, 142], [809, 162]]],
  [-795, 606, [[206, 41], [245, 25], [275.5, 18.2], [308, 14], [395, 5], [472, 4], [541, 22], [561, 47], [660, 51], [746, 50], [753.5, 58], [761, 68], [784, 108], [796.3, 133], [806, 153]]],
  [-727, 700, [[207, 41], [245, 24], [280.1, 19.3], [318, 18], [405, 5], [480, 7], [540, 19], [569, 46], [650, 52], [700, 58], [716, 64], [730, 74], [781, 114], [798.6, 138], [810, 159]]],
  [-650, 782, [[207, 47], [245, 25], [279.8, 19.9], [318, 20], [410, 8], [490, 6], [550, 11], [588, 36], [660, 50], [705, 67], [730, 79], [751, 92], [786, 132], [806.1, 157], [823, 177]]],
  [-567, 842, [[207, 52], [245, 29], [279.8, 22.6], [318, 22], [410, 11], [490, -1], [560, 6], [604, 24], [670, 43], [715, 61], [740, 77], [762, 95], [788, 135], [808, 160], [827, 180]]],
  [-470, 873, [[207, 59], [245, 32], [279.8, 20.7], [318, 15], [410, 3], [490, -1], [570, 8], [640, 11], [690, 25], [725, 43], [748, 63], [767.5, 88], [796, 128], [816.8, 153], [835, 173]]],
  [-350, 891, [[192, 75], [235, 35], [266.3, 20.2], [300, 12], [400, 6], [490, 0], [570, 0], [640, 6], [695, 18], [735, 33], [758, 46], [779, 62], [806, 102], [826.1, 127], [845, 147]]],
  [-200, 912, [[179, 70], [229, 34], [274.5, 15.7], [320, 7], [400, 3], [480, 0], [600, 2], [670, 7], [725, 24], [765, 41], [787, 55], [806, 71], [837, 111], [860, 136], [881, 156]]],
  [0, 920, [[168, 72], [226, 39], [274.5, 23.2], [322, 15], [410, 7], [500, 1], [640, 4], [700, 5], [750, 18], [792, 41], [814, 56], [834, 73], [868, 113], [893.2, 138], [916, 158]]],
  [200, 919, [[165, 75], [228, 40], [277.5, 26.9], [325, 21], [415, 12], [500, 2], [650, 3], [720, 12], [790, 28], [843, 65], [863, 80], [881, 94], [924, 134], [946.5, 159], [964, 179]]],
  [350, 906, [[163, 76], [229, 40], [279.1, 29.4], [327, 25], [420, 13], [500, 5], [660, 3], [750, 9], [830, 25], [900, 61], [930.4, 86], [955, 108], [980, 133], [986.4, 147], [990, 158]]],
  [440, 899, [[172, 104], [218, 52], [254, 34], [316, 17], [425, 8], [520, 2], [610, 1], [700, 2], [775, 9], [850, 29], [881.7, 45], [910, 61], [952, 85], [973.1, 116], [985, 149]]],
  [560, 897, [[170, 102], [220, 50], [261, 33], [318, 21.5], [420, 7], [510, 1.5], [595, -1], [680, -2], [730, -1], [780, 8], [805.4, 17], [830, 28], [875, 48], [899.1, 60], [918, 70]]],
  [596, 897.5, [[170, 103], [221, 50.5], [262, 32.5], [319.5, 21.7], [421, 7.5], [511.5, 2], [597.5, -1], [683.5, -2.4], [734, -2], [784, 7.5], [809, 16.8], [834, 27.6], [879.5, 45.8], [903, 57], [920.3, 69]]],
  [640, 898, [[171, 104], [222, 51], [263, 32], [321, 22], [422, 8], [513, 2.5], [600, -1], [687, -2.7], [738, -2.8], [788, 7], [813, 16.5], [838, 27], [884, 43.5], [907, 54.5], [923, 69]]],
  [800, 903, [[174, 108], [228, 52], [270, 30.5], [327.5, 21.5], [425, 9.5], [520, 3.5], [610, 0], [700, -3], [755, -4], [808, -2], [832.2, 3], [856, 10], [902, 28], [922, 50], [935, 72]]],
  [1000, 907.4, [[177, 113], [234, 52], [278, 29.5], [337, 20], [432, 11], [520, 4.5], [610, 0], [703.1, -3.6], [761.8, -4.3], [819.4, -4.4], [845.3, -2], [870.7, 3.4], [917.7, 23.8], [938.1, 52.2], [951.1, 78.8]]],
  [1150, 909, [[179, 117], [238, 53], [283, 29], [344, 19], [436, 11.5], [522, 5], [610, 0], [700, -4], [760, -4], [820, -1], [848.4, 2], [876, 8], [925, 29], [948, 56], [963, 83]]],
  [1400, 911.4, [[181, 122], [244, 52.5], [291, 27.5], [356, 17], [440, 12], [520, 6], [610, 1], [698.5, -3.6], [760.9, -2.2], [824.1, 3], [855.2, 7.1], [885.4, 13.7], [939.1, 36.7], [966.3, 61.9], [985.4, 87.3]]],
  [1600, 913, [[184, 126], [250, 49.5], [299, 25.5], [366.5, 16], [443, 12], [518, 7], [610, 2], [700, -2], [765, 0], [831, 5], [863.4, 10], [895, 17], [952, 42], [981.3, 67], [1003, 91]]],
  [1847, 913.9, [[194, 122], [255, 47.5], [306, 24.5], [377, 16.5], [450, 13], [520, 8.5], [610, 3.5], [701.7, 1.1], [770.9, 2.9], [841.5, 8.1], [875.7, 14.3], [908.8, 22.4], [968.3, 49.3], [998.4, 75.1], [1021.1, 99.4]]],
  [2100, 912, [[198, 118], [259, 45], [311.5, 24], [383.5, 19.5], [450, 17], [522, 10.5], [610, 5], [700, 2], [775, 4], [850, 10], [885.7, 17], [920, 26], [982, 55], [1013.6, 84], [1037, 112]]],
  [2267, 909.4, [[200, 116], [262, 42], [322, 24.5], [385.5, 22.5], [450, 20], [520, 10.5], [610, 3.5], [695.7, 0.1], [775.4, 3.4], [852.4, 10.3], [888.7, 17.6], [923.8, 26.8], [988.3, 57.5], [1022.2, 90.4], [1046.9, 122.4]]],
  [2440, 911, [[200, 115], [262, 43], [325, 26.5], [386, 24], [450, 18], [522, 9], [605, 2], [690, 0], [775, 6], [855, 15], [893.1, 24], [930, 35], [997, 68], [1031.9, 105], [1057, 139]]],
  [2600, 919, [[190, 100], [250, 50], [296, 42], [345, 36], [430, 24], [520, 12], [602, 3], [685, 3], [775, 13], [860, 27], [900.8, 39], [940, 53], [1008, 87], [1042.2, 127], [1066, 160]]],
  [2776, 925, [[190, 101], [250, 57], [295.7, 45], [340, 40], [430, 25], [520, 11], [600, 1], [680, 0], [775, 17], [865, 43], [906, 55], [945, 67], [1012, 95], [1050, 139], [1076, 177]]],
  [2950, 922, [[205, 109], [256, 63], [299.5, 47.8], [343, 40], [428, 21], [510, 7], [590, -3], [670, -3], [770, 21], [865, 56], [907.9, 68], [948, 78], [1015, 104], [1055.7, 150], [1085, 192]]],
  [3040, 915, [[215, 112], [262, 65], [303.4, 48.1], [345, 39], [425, 20], [500, 4], [580, -3], [660, 2], [765, 27], [865, 57], [910.4, 68], [952, 81], [1018, 112], [1060.7, 164], [1092, 200]]],
  [3105, 903, [[225, 111], [270, 63], [310, 44.9], [350, 35], [425, 17], [500, 1], [570, -3], [660, 7], [765, 28], [865, 51], [912.1, 62], [955, 77], [1020, 112], [1065, 165], [1099, 197]]],
  [3200, 876, [[240, 106], [285, 58], [322.9, 40.1], [360, 30], [430, 13], [500, 0], [570, -2], [670, 10], [770, 20], [865, 36], [917.6, 49], [965, 67], [1025, 106], [1065.5, 151], [1096, 178]]],
  [3300, 847, [[255, 108], [300, 60], [335.5, 43.6], [370, 34], [440, 16], [508, 6], [560, 5], [675, 14], [770, 15], [865, 24], [922.9, 36], [975, 55], [1035, 97], [1065.9, 132], [1088, 158]]],
  [3400, 811, [[262, 105], [305, 57], [340.4, 39.6], [375, 30], [442, 14], [510, 5], [560, 5], [665, 8], [760, 3], [865, 19], [930.5, 20], [985, 33], [1040, 86], [1062.4, 117], [1080, 138]]],
  [3487, 768, [[267, 103], [311, 53], [346.2, 37], [380, 28], [445, 11], [510, 2], [555, 0], [650, -7], [755, 7], [865, 39], [934.2, 34], [990, 45], [1040, 97], [1060.3, 126], [1076, 153]]],
  [3540, 731, [[276, 108], [316, 53], [348, 36], [380, 26], [448, 9], [508, 2], [555, 1], [640, -5], [750, 32], [865, 57], [932.8, 68], [985, 66], [1018, 60], [1053, 88], [1071, 154]]],
  [3580, 690, [[288, 145], [302, 92], [319, 52], [357, 30], [446, 6], [500, 0], [552, 2], [625, 17], [745, 64], [865, 82], [926.5, 84], [975, 81], [1014, 80], [1046.4, 107], [1066, 157]]],
  [3608, 643, [[290, 158], [304, 90], [319, 44], [354, 17], [444, -1], [495, -4.5], [548, 2], [612, 42], [742, 84], [865, 87], [917.7, 96], [960, 96], [1006, 88], [1038.1, 112], [1060, 153]]],
  [3628, 578, [[293, 160], [310, 80], [327, 29], [358, 10], [442, -10], [490, -7], [545, 2], [608, 67], [742, 93], [865, 87], [910.2, 92], [945, 94], [985, 95], [1002.8, 102], [1016, 110]]],
  [3646, 524, [[295, 172], [317, 86], [336, 28], [361, 18.5], [440, -3], [485, -3], [542, 3], [608, 75], [742, 92], [850, 87], [891.8, 91], [925, 96], [968, 105], [993.8, 106], [1015, 106]]],
  [3667, 413, [[296, 183], [322, 92], [343, 27], [362, 23.5], [438, 2], [482, 0], [540, 3], [608, 83], [742, 93], [845, 90], [884.9, 96], [918, 100], [965, 101], [992.1, 104], [1014, 107]]],
  [3682, 210, [[296, 185], [323, 91], [344, 23], [362, 21.5], [438, 2], [480, 0], [538, 2], [608, 85], [742, 92], [830, 92], [872.1, 96], [910, 95], [965, 87], [992.6, 94], [1014, 103]]],
  [3692, 0, [[296, 185], [323, 90], [344, 21], [362, 19.5], [438, 1], [480, 0], [538, 2], [608, 85], [742, 94], [830, 97], [872.2, 99], [910, 98], [965, 93], [992.6, 97], [1014, 104]]],
];
/** The line of the grid that each point of a profile lies on. */
const SIDE_ROWS = [0, 4, 7, 11, 20, 30, 40, 50, 59, 68, 73, 78, 87, 92, 96];

/**
 * Rear bumper, by the distance round the car. The fold round it, and the loading ledge: the
 * height of its outer edge and of its inner edge, which turns up beside the tailgate, each
 * with the distance inwards from the contour.
 */
const BUMPER_FOLD = [[4640, 428], [4739, 441], [4777, 446], [4863, 456], [4946, 468], [5021, 477], [5088, 485], [5150, 491], [5207, 498], [5276, 501], [5341, 501], [5440, 504], [5533, 506], [5650, 507], [5790, 510], [5890, 511]];
/** The crease along the panel in the lower part of the bumper. */
const PANEL_FOLD = [[4640, 400], [5290, 408], [5330, 404.5], [5366, 403], [5400, 401.5], [5440, 401.5], [5500, 402], [5550, 403.5], [5600, 405], [5650, 406.5], [5700, 407.5], [5770, 409], [5890, 409.5]];
const LEDGE_OUT = [[4640, 590, 0], [4900, 612, 0], [5060, 640, 0], [5140, 642, 0], [5172, 618, 7], [5205, 606, 6], [5240, 597, 4], [5268, 589, 2], [5300, 585, 1], [5336, 581, 1], [5432, 577, 2], [5528, 574, 3], [5632, 572, 3], [5890, 572, 3]];
const LEDGE_IN = [
  [5168, 845, 83], [5176, 812, 72], [5190, 777, 60], [5202, 757, 56], [5214, 740, 55], [5227, 725, 52], [5243, 708, 48], [5261, 688, 43], [5276, 670, 36], [5291, 656, 31], [5306, 646, 28], [5322, 638, 26],
  [5350, 625, 32], [5380, 617, 40], [5420, 608, 48], [5460, 603, 52], [5500, 598, 56], [5540, 594, 58.5], [5590, 591, 61.5], [5650, 589, 64.5], [5750, 586, 70], [5890, 585, 74],
];

/** The edges of the wheel arches seen from the side, from the front of the arch and round to the back. */
const ARCHES = [
  [
    [-353, 100], [-355, 200], [-355, 280], [-352, 350], [-345, 410], [-331, 476], [-310, 530], [-280, 578], [-238, 618], [-187, 650], [-130, 677], [-63, 695], [10, 702], [80, 698], [148, 685],
    [205, 663], [255, 631], [297, 592], [330, 549], [354, 503], [374, 452], [390, 408], [408, 354], [425, 299], [446, 230], [485, 100],
  ],
  [
    [2378, 100], [2381, 200], [2387, 285], [2396, 362], [2411, 445], [2428, 497], [2450, 540], [2480, 579], [2519, 616], [2560, 646], [2610, 673], [2670, 694], [2730, 705], [2790, 708], [2850, 705],
    [2905, 696], [2955, 682], [3000, 659], [3045, 628], [3082, 590], [3110, 549], [3128, 505], [3140, 455], [3149, 400], [3160, 350], [3175, 290], [3205, 100],
  ],
];

/**
 * Bonnet: the middle, and then the lines out to its edge, [x, y, z]: the crease on top of it, a
 * soft line, a firmer fold, and the gap to the lamp and the wing. In front of the lamp the
 * last two run on over the bumper.
 */
const HOOD_CENTRE = [[-880, 760], [-836, 792], [-740, 841], [-600, 878], [-400, 918], [-200, 955], [0, 988], [160, 1014], [339, 1040]];
const HOOD_CREASE = [
  [-850, 752.7, 324.9], [-800, 784, 327.1], [-750, 808.8, 330.1], [-700, 828.1, 333.7], [-650, 843.3, 338], [-600, 856.2, 343], [-550, 868.1, 349.2], [-500, 879.7, 357.1], [-450, 891.5, 366.9],
  [-400, 903.4, 379.1], [-350, 915, 393.7], [-300, 926, 410.9], [-250, 935.9, 430.6], [-200, 944.3, 452.7], [-150, 951.3, 476.8], [-100, 956.9, 502.7], [-50, 961.5, 530.3], [0, 965.4, 559.4],
  [50, 968.9, 590.1], [100, 972.2, 622.1], [150, 975.4, 654.5], [200, 978.7, 685.3], [250, 982, 711.4], [300, 985.9, 729.7], [350, 990.9, 739.8], [400, 996.9, 742.5],
];
const HOOD_SOFT = [
  [-850, 736.1, 378], [-800, 768.5, 407.9], [-750, 791.4, 440.1], [-700, 805.5, 474.4], [-650, 815.6, 509.7], [-600, 825.6, 543.4], [-550, 837.2, 573.6], [-500, 850.2, 599.3], [-450, 863.8, 620.6],
  [-400, 876.9, 638], [-350, 888.9, 652.3], [-300, 899.4, 664.5], [-250, 908.5, 675.2], [-200, 916.5, 684.8], [-150, 923.8, 693.6], [-100, 930.6, 701.9], [-50, 937.2, 709.5], [0, 943.6, 716.7],
  [50, 950.1, 723.2], [100, 956.5, 729], [150, 962.9, 733.9], [200, 969.5, 738.1], [250, 976.5, 742], [300, 984, 746.2], [350, 991.9, 750.9], [400, 1000, 756],
];
const HOOD_FOLD = [
  [-850, 683.8, 504.9], [-800, 717.1, 545.8], [-760, 740.5, 572], [-720, 759, 591.6], [-680, 774.2, 606.9], [-640, 787.4, 621.4], [-600, 799.5, 636.3], [-560, 810.8, 651.5], [-520, 821.7, 666.4], [-480, 832.1, 680.2], [-440, 842.4, 692.7],
  [-400, 852.2, 703.8], [-360, 861.5, 713.7], [-320, 870.1, 722.4], [-280, 878, 730.1], [-240, 885.2, 736.9], [-200, 891.8, 742.5], [-160, 898, 747.2], [-120, 903.8, 751], [-80, 909.5, 754.1], [-40, 915, 756.7], [0, 920.5, 759],
  [40, 926, 761.1], [80, 931.6, 763], [120, 937, 765], [160, 942.4, 766.9], [200, 947.8, 769.1], [240, 954, 771.6], [280, 962.7, 774.5], [320, 974, 776.9], [360, 986.2, 777.9], [400, 997.4, 777.1],
];
const HOOD_EDGE = [
  [-850, 630, 540], [-800, 668, 585], [-750, 702, 614], [-710, 718, 634], [-679, 728, 648], [-648, 736, 668], [-620, 743, 689], [-591, 750, 711], [-560, 757, 731], [-525, 762, 752], [-488, 765, 773],
  [-448, 768, 792], [-405, 770, 812], [-375, 772, 825], [-339, 779, 830], [-300, 787, 835], [-249, 797, 838], [-199, 805, 841], [-151, 813, 843], [-99, 820, 846], [-50, 827, 847], [1, 834, 847],
  [51, 841, 845], [100, 849, 842], [150, 862, 835], [200, 882, 825], [250, 910, 815], [301, 949, 800], [351, 980, 797], [400, 994, 797],
];

/** Roof: the middle, and the edge along the outside of the rails. Behind x = 3062 it is the spoiler. */
const ROOF_CENTRE = [
  [1097, 1363], [1192, 1396], [1366, 1432.5], [1609, 1451.5], [1888, 1462], [2236, 1462], [2584, 1449], [2863, 1431], [2958, 1419.5], [3072, 1405], [3200, 1387], [3328, 1367],
];
const ROOF_EDGE = [
  [1100, 1306, 634], [1180, 1345, 622], [1335, 1381, 601], [1490, 1405, 579], [1645, 1419, 559], [1800, 1426, 546], [1955, 1430, 540], [2110, 1431, 539], [2265, 1430, 540],
  [2420, 1426, 539], [2575, 1420, 535], [2730, 1411, 530], [2885, 1401, 526], [2940, 1398, 519], [2991, 1394.5, 512], [3050, 1388, 508], [3105, 1383.5, 506.5], [3155, 1376, 508],
  [3180, 1371, 508], [3205, 1364, 507], [3240, 1352.5, 503.5], [3330, 1319, 480],
];
/** The front edge of the roof: distance from the middle, x, and how far the edge bends down to the glass. */
const ROOF_FRONT = [[0, 1097, 0], [150, 1094, 0], [235, 1096, 0], [300, 1101, 0.1], [340, 1106, 0.9], [365, 1111, 1.8], [390, 1116, 3], [415, 1123, 4.6], [440, 1130, 6.9], [465, 1138, 9.1], [488, 1145, 10.8], [511, 1150, 11.9], [533, 1154, 11.3], [552, 1154, 9.2], [568, 1156, 6.2], [580, 1166, 3.4], [600, 1190, 0]];

/**
 * Windows and pillars. Each row goes from the lower body to the roof: seven points, or three
 * for the side windows (the waist, the top of the window and the edge of the roof), whose
 * glass bulges by the last number. The metal over the rear side window and round the corner is
 * flatter than a smooth curve through those points: there `middle` is a place half-way up it.
 */
const HOUSE = [
  // the windscreen, from the middle of the car to the pillar
  [[255, 972, 0], [462, 1078, 0], [672, 1181, 0], [882, 1275, 0], [1025, 1334, 0], [1070, 1352, 0], [1097, 1363, 0]],
  [[270, 969, 250], [474, 1075, 250], [681, 1178, 250], [886, 1272, 250], [1026, 1331, 250], [1070, 1349, 250], [1097, 1360, 250]],
  [[320, 964, 480], [518, 1070, 466], [717, 1172, 452], [916, 1266, 437], [1054, 1322, 426], [1098, 1341, 422], [1124, 1352, 420]],
  [[392, 961, 662], [574, 1062, 638], [762, 1163, 610], [951, 1256, 580], [1084, 1313, 557], [1127, 1332, 547], [1154, 1342, 540]],
  // the pillar: along the windscreen, and along the front door
  [[431, 985, 748], [561, 1051, 740], [725, 1138, 708], [920, 1237, 663], [1084, 1307, 625], [1140, 1330, 606], [1168, 1347, 578]],
  [[548, 926, 826], [594, 1012, 782], [723, 1108, 754], [935, 1222, 704], [1140, 1301, 672], [1262, 1366, 611], [1276, 1385, 566]],
  // the side windows
  [[702, 928, 830], [1330, 1351, 628], [1400, 1392, 591], 15],
  [[960, 947, 829], [1480, 1373, 605], [1545, 1410, 572], 17],
  [[1260, 975, 825], [1620, 1384, 600], [1660, 1420, 558], 18],
  [[1600, 1003, 822], [1790, 1388, 605], [1810, 1427, 545], 18],
  [[2100, 1037, 801], [2150, 1383, 609], [2150, 1431, 539], 15.2],
  [[2443, 1057, 776], [2440, 1364, 618], [2430, 1426, 539], 9.8],
  [[2778, 1076, 751], [2752, 1330, 624], [2740, 1410, 530], 6],
  [[2941, 1085, 733], [2919, 1304, 630], [2900, 1400, 525.5], 2.4, { middle: [2910, 1352, 585] }],
  // behind the side windows, along the front and the rear edge of the lamp
  [[3060, 1093, 715], [3088, 1147, 692], [3088, 1192, 665], [3069, 1241, 643], [3050, 1298, 610], [3040, 1389.5, 510], [3040, 1393.5, 466], { middle: [3045, 1350, 574] }],
  [[3149, 1092, 709], [3190, 1140, 675], [3182, 1190, 654], [3150, 1238, 630], [3105, 1299, 602], [3086, 1385.5, 507], [3086, 1389.5, 462], { middle: [3082, 1345, 574.5] }],
  [[3346, 1085, 678], [3334, 1128, 654], [3292, 1172, 642], [3225, 1233, 624], [3145, 1293, 599], [3130, 1380, 507.5], [3130, 1384, 462], { middle: [3110, 1328, 584] }],
  [[3471, 1060, 586], [3410, 1130, 579], [3345, 1195, 568], [3264, 1259, 552], [3206, 1304, 542], [3185, 1322, 542], [3205, 1356, 506]],
  // the rear window
  [[3559, 1014, 450], [3485, 1090, 455], [3404, 1168, 451], [3318, 1234, 443], [3246, 1284, 436], [3215, 1305, 433], [3180, 1326, 428]],
  [[3580, 1014, 220], [3505, 1090, 222], [3422, 1170, 219], [3334, 1240, 214], [3262, 1291, 210], [3230, 1312, 208], [3195, 1334, 206]],
  [[3588, 1014, 0], [3512, 1090, 0], [3428, 1171, 0], [3340, 1242, 0], [3268, 1294, 0], [3236, 1315, 0], [3200, 1337, 0]],
];
const HOUSE_ROWS = [0, 9, 18, 27, 36, 39, 42, 46];

export function createSkins(kit) {
  const { curve, spline, monotone, column, Skin, skinFrom, polygon, union, lerp, clamp, smoothstep } = kit;
  const line = (list, c) => monotone(list.map((p) => [p[0], p[c]]));

  // ---- bonnet -----------------------------------------------------------
  const hoodC = spline(HOOD_CENTRE);
  const across = [HOOD_CREASE, HOOD_SOFT, HOOD_FOLD, HOOD_EDGE].map((list) => [1, 2].map((c) => spline(list.map((p) => [p[0], p[c]]))));
  /** Lines of the bonnet where a plane straight across the car meets them: [height, distance from the middle]. */
  const hoodLines = (x) => across.map((line) => line.map((f) => f(x)));
  /** How much is cut off a fold where the slope changes by `turn`, `d` from it. */
  const rounded = (turn, d, width) => (turn * Math.max(width - Math.abs(d), 0) ** 2) / (4 * width);
  // Towards the windscreen the crease is a sharp ridge: the slope changes by twice `sharp` within `RIDGE` mm of it.
  const RIDGE = 50;
  const hoodY = (x, z, lines = hoodLines(x)) => {
    const sharp = 0.25 * smoothstep(-300, 220, x) * (1 - smoothstep(290, 380, x));
    const [[top, out], ...rest] = lines;
    const low = (sharp * RIDGE) / 2;
    return hoodBase(x, z, [[top - low, out], ...rest]) + low * Math.max(0, 1 - Math.abs(Math.abs(z) - out) / RIDGE) ** 2;
  };
  const hoodBase = (x, z, [crease, soft, fold, edge]) => {
    const a = Math.abs(z);
    if (a <= crease[1]) {
      const w = 0.45 * smoothstep(-400, 200, x);
      const k = a / crease[1];
      return hoodC(x) - (hoodC(x) - crease[0]) * ((1 - w) * k ** 2 + w * k ** 10);
    }
    const [s1, s2, s3] = [[crease, soft], [soft, fold], [fold, edge]].map(([p, q]) => (p[0] - q[0]) / (q[1] - p[1]));
    // Hollow under the crease and under the fold. In front it bends a little between them.
    const bend = 0.65 * (1 - smoothstep(-800, -560, x));
    const cut = rounded(s2 * (1 - bend) - s1 * 1.026, a - soft[1], 24) + rounded(s3 * 1.25 - s2 * (1 + bend), a - fold[1], 12);
    if (a <= soft[1]) {
      const t = (a - crease[1]) / (soft[1] - crease[1]);
      return soft[0] + (crease[0] - soft[0]) * (1 - 0.833 * t - 0.5263 * ((t - 0.65) ** 3 + 0.65 ** 3)) - cut;
    }
    if (a <= fold[1]) {
      const t = (a - soft[1]) / (fold[1] - soft[1]);
      return soft[0] - (soft[0] - fold[0]) * ((1 - bend) * t + bend * t * t) - cut;
    }
    const t = (a - fold[1]) / (edge[1] - fold[1]);
    return fold[0] - (fold[0] - edge[0]) * (t > 1 ? 1 + 0.75 * (t - 1) : 1.25 * t - 0.25 * t * t) - cut;
  };
  // The lines of the grid follow those of the bonnet, and go on a little outside its edge.
  const HOOD_AT = [0, 0.32, 0.56, 0.7, 0.93, 1];
  const hood = skinFrom((u, v) => {
    const x = lerp(-872, 400, v);
    const lines = hoodLines(x);
    const stops = [0, ...lines.map((p) => p[1]), lines[3][1] + 30];
    const k = Math.abs(2 * u - 1);
    const i = Math.min(HOOD_AT.findLastIndex((at) => at <= k), 4);
    const z = lerp(stops[i], stops[i + 1], (k - HOOD_AT[i]) / (HOOD_AT[i + 1] - HOOD_AT[i]));
    return [x, hoodY(x, z, lines), Math.sign(2 * u - 1) * z];
  }, 200, 128);

  // ---- lower body -------------------------------------------------------
  // The contour is mirrored before smoothing, so it crosses the middle at a right angle.
  const loop = [...SIDE, ...SIDE.slice(1, -1).reverse().map(([x, z]) => [x, -z])].map(([x, z]) => [x, z]);
  const N = 3000;
  const dense = curve(loop, N, { closed: true });
  const half = dense.slice(0, dense.findIndex(([, z], i) => i > N * 0.3 && z <= 0));
  half[0][1] = 0;
  half.push([SIDE.at(-1)[0], 0]);
  const arc = [0];
  for (let i = 1; i < half.length; i++) arc.push(arc[i - 1] + Math.hypot(half[i][0] - half[i - 1][0], half[i][1] - half[i - 1][1]));
  const total = arc.at(-1);
  /** Distance round the car from the nose to the place on the contour nearest to [x, z]. */
  const arcOf = ([x, z]) => {
    let best = 0;
    half.forEach((p, i) => {
      if (Math.hypot(p[0] - x, p[1] - z) < Math.hypot(half[best][0] - x, half[best][1] - z)) best = i;
    });
    return arc[best];
  };
  const stations = SIDE.map((p, i) => (i === 0 ? 0 : i === SIDE.length - 1 ? total : arcOf(p)));
  const xAt = spline(arc.map((s, i) => [s, half[i][0]]));
  const zAt = spline(arc.map((s, i) => [s, half[i][1]]));
  const rows = SIDE_ROWS.map((_, r) => [0, 1].map((c) => spline(stations.map((s, i) => [s, SIDE[i][2][r][c]]))));
  const inwards = (s) => {
    if (s === 0 || s === total) return [s ? -1 : 1, 0];
    const [a, b] = [Math.max(s - 5, 0), Math.min(s + 5, total)];
    const [tx, tz] = [xAt(b) - xAt(a), zAt(b) - zAt(a)];
    const l = Math.hypot(tx, tz);
    return [tz / l, -tx / l];
  };
  // Closer together round the corners than along the doors.
  const step = line([[0, 11], [1200, 11], [1800, 18], [4400, 18], [4750, 11], [5500, 11], [total, 16]], 1);
  const cols = [0];
  while (cols.at(-1) < total) cols.push(cols.at(-1) + step(cols.at(-1)));
  cols.forEach((s, i) => (cols[i] = i === cols.length - 1 ? total : (s * total) / cols.at(-1)));
  const LV = SIDE_ROWS.at(-1);
  const joint = monotone([[5290, 1012], [5346, 1013.3], [5400, 1014], [5500, 1014.5], [total, 1014.5]]);
  /** The profile at a distance round the car: row => [height, distance inwards], and how to place such a point. */
  const profileAt = (s) => {
    const at = column(rows.map(([y, off]) => [y(s), off(s)]), SIDE_ROWS);
    if (s < 5270) return at;
    // At the tail the top edge is the joint under the rear window.
    const [a, b] = [at(90), at(LV)];
    const lift = (joint(s) - b[0]) * smoothstep(5270, 5300, s);
    return (row) => {
      const [y, off] = at(row);
      const d = lift * smoothstep(80, LV, row);
      return [y + d, off + (d * (b[1] - a[1])) / (b[0] - a[0])];
    };
  };
  const placeAt = (s) => {
    const [nx, nz] = inwards(s);
    return ([y, off]) => [xAt(s) + nx * off, y, zAt(s) + nz * off];
  };
  /** A skin over some of the lower body: distances round the car, and the points of the profile in each. */
  const sheet = (list, points) => {
    const net = list.map((s) => points(s).map(placeAt(s)));
    const [nu, nv] = [list.length - 1, net[0].length - 1];
    const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
    net.forEach((c, i) => c.forEach((p, j) => pos.set(p, (j * (nu + 1) + i) * 3)));
    return new Skin(pos, nu, nv, { half: true, s: list });
  };
  const range = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));
  // Two lines of the grid lie close together on either side of the crease along the doors, which keeps it sharp.
  const creased = (j) => (j < 11 || j > 19 ? j : j === 11 ? 10.94 : lerp(11.06, 20, (j - 12) / 8));
  const whole = (s) => range(LV, (t) => creased(Math.round(t * LV))).map(profileAt(s));
  const flat = sheet(cols, whole);
  const lower = sheet(cols, whole);
  // The tail again, on a finer grid, for the crisp shapes there.
  const tailCols = [...range(24, (t) => lerp(4640, 4940, t)).slice(0, -1), ...range(Math.round((total - 4940) / 7), (t) => lerp(4940, total, t))];
  const fine = () => sheet(tailCols, (s) => range(104, (t) => lerp(44, LV, t)).map(profileAt(s)));
  const tail = fine();

  // Pressed shapes: the edge from the grille's upper corner to the bonnet, the hollow under the grille, the shoulder line,
  // the crease along the door bottoms, and the fold along the lower edge of the tailgate.
  const underGrille = line([[0, 391], [270, 391], [320, 397], [375, 395], [441, 378], [506, 348], [537, 336], [569, 325], [631, 322]], 1);
  const shoulder = monotone([[500, 842], [921, 859], [1400, 879], [1758, 903], [2181, 931], [2459, 967], [2760, 990]]);
  const crease = line([[470, 0], [530, 4.5], [640, 5], [800, 6], [1000, 7], [1150, 7.5], [1400, 9], [1560, 9.5], [1700, 9.5], [1850, 8.5], [2000, 7], [2130, 6], [2270, 5], [2300, 4], [2340, 0]], 1);
  const archLines = ARCHES.map((points) => curve(points, 100));
  const arches = union(...archLines.map((points) => polygon(points)));
  // The crease round the bowl, measured from the middle of the tail.
  const bowlLow = monotone([[0, 723], [150, 723.5], [200, 726], [241, 729], [262, 732], [298, 742], [330, 759], [351, 773.5], [374, 789.5], [393, 805], [409, 819], [427, 834.5], [450, 853.5], [467, 867.5], [486, 882], [502, 895], [524, 912], [539, 925.5], [554, 942], [571, 961], [586, 980], [598, 996], [640, 1052]]);
  /** Less than zero inside the bowl. */
  const inBowl = (s, y) => bowlLow(total - Math.abs(s)) - y;
  const noseFold = monotone([[480, 690], [505, 694], [540, 702], [575, 712], [605, 728], [635, 746], [655, 757]]);
  /** A sharp fold d mm from its line, that has died away after `reach`. */
  const ridge = (d, height, reach) => height * Math.max(0, 1 - Math.abs(d) / reach) ** 2;
  const pressed = (x, y, z, s) => {
    let d = 0;
    if (s > 440 && s < 670) {
      const up = y - noseFold(s);
      d += ridge(up, 6, up > 0 ? 18.5 : 26.3) * smoothstep(440, 500, s) * (1 - smoothstep(645, 670, s));
    }
    if (x < -400 && s < 640) d -= 5 * Math.exp(-(((y - underGrille(s) - 24) / 20) ** 2)) * (1 - smoothstep(480, 640, s));
    const t = total - s;
    if (t < 560) d += ridge(y - 667, 2.2, 32) * (1 - smoothstep(470, 560, t));
    if (z < 500) return d;
    if (x > 420 && x < 2800) d += 2.5 * Math.exp(-(((y - shoulder(x)) / 20) ** 2)) * smoothstep(420, 640, x) * (1 - smoothstep(2640, 2800, x));
    if (x > 470 && x < 2340) {
      const up = y - rows[3][0](s);
      d += ridge(up, crease(x), up > 0 ? 55 : 70);
    }
    return d;
  };
  // How far in the bowl goes. Outside the crease it goes on outwards, so that the two surfaces cross there.
  const sunk = (x, y, z, s) => {
    const deep = clamp(-inBowl(s, y), -40, 1e3);
    return total - s < 640 ? (0.55 * deep) / (1 + Math.abs(deep) / 160) : 0;
  };
  lower.displace((x, y, z, s) => pressed(x, y, z, s) - Math.max(sunk(x, y, z, s), 0) * (1 - smoothstep(950, 1000, y)));
  tail.displace(pressed);
  // Inside the crease the tailgate is a surface of its own, which keeps the crease sharp.
  const bowl = fine().displace((x, y, z, s) => pressed(x, y, z, s) - sunk(x, y, z, s));

  // ---- rear bumper ------------------------------------------------------
  // Its rows follow the lines of the bumper, so that the edges of the ledge come out sharp. On
  // the side of the car it is the same surface as the lower body.
  const [bumperFold, panelFold] = [monotone(BUMPER_FOLD), monotone(PANEL_FOLD)];
  const [outY, outOff, inY, inOff] = [[LEDGE_OUT, 1], [LEDGE_OUT, 2], [LEDGE_IN, 1], [LEDGE_IN, 2]].map(([list, c]) => line(list, c));
  const bumperCols = [...range(28, (t) => lerp(4590, 4940, t)).slice(0, -1), ...range(32, (t) => lerp(4940, 5160, t)).slice(0, -1), ...range(30, (t) => lerp(5160, 5340, t)).slice(0, -1), ...range(Math.round((total - 5340) / 14), (t) => lerp(5340, total, t))];
  const bumper = sheet(bumperCols, (s) => {
    const profile = range(LV, (t) => t * LV).map(profileAt(s));
    const low = monotone(profile);
    const top = s < LEDGE_IN[0][0] ? [846, low(846)] : [inY(s), inOff(s)];
    const crisp = smoothstep(5080, 5215, s);
    const edge = [outY(s), outOff(s)];
    const from = edge[0] - 46;
    const off = (y) => {
      const t = (y - edge[0]) / (top[0] - edge[0]);
      const sharp = y < from ? low(y) : y < edge[0] ? lerp(low(from), edge[1], (y - from) / 46) : lerp(edge[1], top[1], t) - Math.min(0.012 * (top[0] - edge[0]), 3) * 4 * t * (1 - t);
      return lerp(low(y), sharp, crisp);
    };
    // The underside ends at the third point of the profile. There are two rows close together at
    // each crease, which keeps it sharp, and they are closer together next to the ledge's edges.
    const [bottom, bend, low2, fold] = [profile[0][0], rows[2][0](s), panelFold(s), bumperFold(s)];
    const near = (t) => lerp(t, smoothstep(0, 1, t), 0.55);
    return [
      ...range(8, (t) => lerp(bottom, bend, t)), ...range(6, (t) => lerp(bend, low2 - 0.6, t)).slice(1), ...range(8, (t) => lerp(low2 + 0.6, fold - 0.6, t)),
      fold + 0.6, ...range(10, (t) => lerp(fold + 5, edge[0], near(t))), ...range(14, (t) => lerp(edge[0], top[0], near(t))).slice(1),
    ].map((y) => [y, y >= top[0] ? top[1] : off(y)]);
  });
  const underFold = monotone([[4711, 304], [4746, 326], [4799, 334], [4850, 344], [4925, 355], [5004, 366], [5075, 361], [5146, 349], [5200, 340]]);
  bumper.displace((x, y, z, s) => {
    const side = smoothstep(4745, 4850, s);
    const up = y - bumperFold(s);
    // The upper side of the crease leans more next to it, and shows as a thin light line.
    const lip = up > 0 ? 2.2 * Math.max(0, 1 - up / 4.8) * smoothstep(5120, 5260, s) : 0;
    return lip + ridge(up, 2.6, 42) * side + ridge(y - underFold(s), 3, 34) * side * (1 - smoothstep(5080, 5170, s)) + ridge(y - panelFold(s), 2.6, 34) * smoothstep(5255, 5330, s);
  });

  // ---- roof -------------------------------------------------------------
  const roofC = spline(ROOF_CENTRE);
  const [edgeY, edgeZ] = [1, 2].map((c) => line(ROOF_EDGE, c));
  // At the corners of the windscreen its front edge bends down to the glass.
  const [frontX, bend] = [1, 2].map((c) => line(ROOF_FRONT, c));
  const roofY = (x, z) => {
    const c = roofC(x);
    const out = Math.abs(z);
    const y = c - (c - edgeY(x)) * Math.min(out / edgeZ(x), 1.12) ** lerp(2.9, 3.8, smoothstep(3050, 3250, x));
    return x < 1310 ? y - bend(out) * (1 - clamp((x - frontX(out)) / 120, 0, 1)) ** 2 : y;
  };
  const roof = skinFrom((u, v) => {
    const x = lerp(1050, 3336, v);
    const z = lerp(-660, 660, u);
    return [x, roofY(x, z), z];
  }, 104, 176);

  // ---- windows and pillars ----------------------------------------------
  const houseNet = HOUSE_ROWS.map(() => []);
  HOUSE.forEach((points, c) => {
    let row = points.filter((p) => !p.middle);
    if (row.length === 4) {
      // Unit vector out from the car, square to the line from the waist to the top.
      const [a, b, edge, bulge] = row;
      const [prev, next] = [HOUSE[c - 1][0], HOUSE[c + 1][0]];
      const t = next.map((v, i) => v - prev[i]);
      const w = b.map((v, i) => v - a[i]);
      const n = [t[1] * w[2] - t[2] * w[1], t[2] * w[0] - t[0] * w[2], t[0] * w[1] - t[1] * w[0]];
      const l = Math.hypot(...n);
      const at = (k) => a.map((v, i) => v + w[i] * k + (n[i] / l) * bulge * 4 * k * (1 - k));
      const inn = [edge[0], 0, edge[2] - 45];
      inn[1] = roofY(inn[0], inn[2]);
      row = [a, at(0.25), at(0.5), at(0.75), b, edge, inn];
    }
    const middle = points.at(-1).middle ?? column(row, HOUSE_ROWS.filter((r) => r !== 39))(39);
    [...row.slice(0, 5), middle, ...row.slice(5)].forEach((p, r) => houseNet[r].push(p));
  });
  const [NU, NV] = [380, HOUSE_ROWS.at(-1)];
  // Knots along the car from all the rows together, up the car from each column alone.
  const knots = HOUSE.map((_, c) => houseNet.reduce((sum, r) => sum + (c ? Math.hypot(...r[c].map((v, d) => v - r[c - 1][d])) : 0), 0));
  knots.forEach((_, c) => (knots[c] += c ? knots[c - 1] : 0));
  const rowsUp = houseNet.map((r) => [0, 1, 2].map((d) => spline(r.map((p, c) => [knots[c] / knots.at(-1), p[d]]))));
  const grid = new Float32Array((NU + 1) * (NV + 1) * 3);
  for (let i = 0; i <= NU; i++) {
    const up = column(rowsUp.map((r) => r.map((f) => f(i / NU))), HOUSE_ROWS);
    for (let j = 0; j <= NV; j++) grid.set(up(j), (j * (NU + 1) + i) * 3);
  }
  // From the front door and back the windows stand on the top edge of the body: move the
  // lowest row there, and the rows above it a little less.
  const minus = (a, b) => a.map((v, c) => v - b[c]);
  const dot = (a, b) => a.reduce((sum, v, c) => sum + v * b[c], 0);
  const unit = (v) => v.map((c) => c / (Math.hypot(...v) || 1));
  const mix = (a, b, t) => a.map((v, c) => lerp(v, b[c], t));
  /** The place on a line of points nearest to p: [distance, index with decimals]. */
  const nearest = (list, p) => {
    let best = [Infinity, 0];
    for (let i = 1; i < list.length; i++) {
      const e = minus(list[i], list[i - 1]);
      const t = clamp(dot(e, minus(p, list[i - 1])) / (dot(e, e) || 1));
      const d = Math.hypot(...minus(p, mix(list[i - 1], list[i], t)));
      if (d < best[0]) best = [d, i - 1 + t];
    }
    return best;
  };
  const rim = Array.from({ length: lower.nu + 1 }, (_, i) => lower.point(i, lower.nv));
  const rimWay = [0];
  rim.slice(1).forEach((p, i) => rimWay.push(rimWay[i] + Math.hypot(...minus(p, rim[i]))));
  const wayTo = monotone(rimWay.map((w, i) => [i, w]));
  const wayBack = monotone(rimWay.map((w, i) => [w, i]).filter(([w], i) => !i || w > rimWay[i - 1]));
  const lowPoint = (i) => [...grid.slice(i * 3, i * 3 + 3)];
  const ways = Array.from({ length: NU + 1 }, (_, i) => (i === NU ? rimWay.at(-1) : lowPoint(i)[0] > 400 ? wayTo(nearest(rim, lowPoint(i))[1]) : 0));
  for (let i = 0; i <= NU; i++) {
    const p = lowPoint(i);
    const k = smoothstep(405, 432, p[0]);
    if (!k) continue;
    // Round the rear corner the nearest place jumps, so take the mean of the columns beside it.
    const wide = Math.min(9, NU - i);
    const mean = ways.slice(i - wide, i + wide + 1).reduce((sum, w) => sum + w, 0) / (2 * wide + 1);
    const u = wayBack(lerp(ways[i], mean, smoothstep(3200, 3440, p[0])));
    const q = mix(rim[Math.floor(u)], rim[Math.min(Math.floor(u) + 1, rim.length - 1)], u % 1);
    for (let j = 0; j < 9; j++) {
      for (let c = 0; c < 3; c++) grid[(j * (NU + 1) + i) * 3 + c] += (q[c] - p[c]) * k * (1 - j / 9) ** 2;
    }
  }
  const house = new Skin(grid, NU, NV, { half: true });
  // Behind the side windows the metal and the lamp go on past the line where the skins meet.
  // The hollow there is rounded off, `ROUND` mm to each side.
  const ROUND = 55;
  /** A column of a skin as points from the joint and outwards. u may have decimals. */
  const strand = (skin, u) => {
    const i = Math.min(Math.floor(u), skin.nu - 1);
    return Array.from({ length: skin.nv + 1 }, (_, k) => (skin === house ? k : skin.nv - k)).map((j) => mix(skin.point(i, j), skin.point(i + 1, j), u - i));
  };
  /** The place `way` mm along such a column. */
  const along = (list, way) => {
    for (let k = 1; k < list.length; k++) {
      const l = Math.hypot(...minus(list[k], list[k - 1]));
      if (l >= way) return mix(list[k - 1], list[k], way / l);
      way -= l;
    }
    return list.at(-1);
  };
  const lowest = Array.from({ length: NU + 1 }, (_, i) => house.point(i, 0));
  const meeting = [];
  for (let i = 1; i < lower.nu; i++) {
    const p = lower.point(i, lower.nv);
    const k = lower.s[i] < 5300 ? smoothstep(2980, 3100, p[0]) * (1 - smoothstep(5262, 5298, lower.s[i])) : 0;
    if (!k) continue;
    const forward = unit(minus(lower.point(i + 1, lower.nv), lower.point(i - 1, lower.nv)));
    // The two surfaces from the joint, square to it.
    const [down, up] = [strand(lower, i), strand(house, nearest(lowest, p)[1])].map((list) => {
      const d = minus(along(list, ROUND), list[0]);
      const across = dot(d, forward);
      return unit(d.map((v, c) => v - across * forward[c]));
    });
    meeting.push({ p, fill: down.map((v, c) => (v + up[c]) * k) });
  }
  const joined = meeting.map((m) => m.p);
  const fills = meeting.map((_, i) => {
    const near = meeting.slice(Math.max(i - 3, 0), i + 4);
    return [0, 1, 2].map((c) => near.reduce((sum, m) => sum + m.fill[c], 0) / near.length);
  });
  for (const skin of [house, lower, flat, tail, bowl]) {
    for (let k = 0; k < skin.pos.length; k += 3) {
      const p = [...skin.pos.slice(k, k + 3)];
      if (p[0] < 2900 || p[1] < 940 || p[1] > 1160 || p[2] < 480) continue;
      const [d, u] = nearest(joined, p);
      if (d >= ROUND) continue;
      const i = Math.min(Math.floor(u), joined.length - 2);
      mix(fills[i], fills[i + 1], u - i).forEach((v, c) => (skin.pos[k + c] = p[c] + (v * (ROUND - d) ** 2) / (4 * ROUND)));
    }
    skin.displace(() => 0);
  }
  // The rear corner once more as one piece, from the tail and on up beside the window, for the lamp.
  const corner = (() => {
    const low = Array.from({ length: NU + 1 }, (_, i) => house.point(i, 0));
    const n = tail.s.findIndex((s) => s > 5312);
    const above = Array.from({ length: n }, (_, i) => strand(house, nearest(low, tail.point(i, tail.nv))[1]));
    const rows = tail.nv + 1 + NV;
    const pos = new Float32Array(n * rows * 3);
    for (let i = 0; i < n; i++) {
      const top = tail.point(i, tail.nv);
      const off = minus(top, above[i][0]);
      for (let j = 0; j < rows; j++) {
        const k = j - tail.nv;
        pos.set(k <= 0 ? tail.point(i, j) : above[i][k].map((v, c) => v + off[c] * Math.max(1 - k / 5, 0)), (j * n + i) * 3);
      }
    }
    // The lamp twists where the pillar meets the block under the window. Even that out, straight in or out.
    const at = (i, j) => [...pos.subarray((j * n + i) * 3, (j * n + i) * 3 + 3)];
    for (let round = 0; round < 30; round++) {
      const moves = [];
      for (let j = tail.nv - 13; j < tail.nv + 14; j++) {
        const across = 0.6 * (1 - smoothstep(3, 13, Math.abs(j - tail.nv)));
        for (let i = 1; i < n - 1; i++) {
          const k = across * smoothstep(5130, 5190, tail.s[i]) * (1 - smoothstep(5268, 5300, tail.s[i]));
          if (!k) continue;
          const near = [at(i - 1, j), at(i + 1, j), at(i, j - 1), at(i, j + 1)];
          const [e, f] = [minus(near[1], near[0]), minus(near[3], near[2])];
          const out = unit([e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]]);
          const here = at(i, j);
          const far = dot(out, minus([0, 1, 2].map((c) => near.reduce((sum, q) => sum + q[c], 0) / 4), here)) * k;
          moves.push([(j * n + i) * 3, here.map((v, c) => v + out[c] * far)]);
        }
      }
      for (const [q, p] of moves) pos.set(p, q);
    }
    return new Skin(pos, n - 1, rows - 1, { s: tail.s.slice(0, n) });
  })();
  for (const skin of [lower, tail]) {
    const top = skin.nv * (skin.nu + 1);
    for (let i = 0; i <= skin.nu; i++) {
      const p = skin.point(i, skin.nv);
      const k = smoothstep(2980, 3100, p[0]) * (1 - smoothstep(5270, 5300, skin.s[i]));
      if (!k) continue;
      const j = Math.round(nearest(lowest, p)[1]);
      const mean = unit([0, 1, 2].map((c) => skin.nor[(top + i) * 3 + c] + house.nor[j * 3 + c]));
      mean.forEach((v, c) => {
        skin.nor[(top + i) * 3 + c] = lerp(skin.nor[(top + i) * 3 + c], v, k);
        if (skin === tail || p[0] < 3040) house.nor[j * 3 + c] = lerp(house.nor[j * 3 + c], v, k);
      });
    }
  }

  /** Height of the joint between the body and the windows, by the distance round the car, at the rear corner. */
  const jointY = monotone(Array.from({ length: corner.nu + 1 }, (_, i) => [corner.s[i], corner.point(i, tail.nv)[1]]));
  // Height of the joint between the body and the side windows.
  const waist = monotone(Array.from({ length: lower.nu + 1 }, (_, i) => lower.point(i, LV)).filter(([x], i, all) => x > 560 && x < 2950 && (!i || x > all[i - 1][0])));
  // `flat` is the lower body before the pressed shapes, for trims that lie across them.
  return { lower, flat, tail, bowl, inBowl, corner, jointY, bumper, house, roof, hood, arches, archLines, roofY, roofEdge: { y: edgeY, z: edgeZ }, hoodY, roofC, waist, houseRows: HOUSE_ROWS, arcOf, contour: { x: xAt, z: zAt, total } };
}
