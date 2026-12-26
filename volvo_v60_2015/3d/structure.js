// Body in white: floors, beams, pillars and crash structure.

export function structure(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { both, grow, mv, box, lathe, extrude, rrect, disc, sweep, loft, atX, skinFrom, smoothstep, lerp, monotone, bolts, circle, stripOn, dim } = kit;
  const { lower, house } = skins;
  const body = model.group('stomme', apart.body);

  // ---- floors
  const tunnel = (z, h, w) => h * (1 - smoothstep(w * 0.55, w, Math.abs(z)));
  const beads = (x, z) => 5 * Math.max(0, Math.cos((x / 150) * 2 * Math.PI)) * smoothstep(190, 240, Math.abs(z)) * (1 - smoothstep(610, 680, Math.abs(z)));
  const frontFloor = skinFrom((u, v) => {
    const x = lerp(400, 1930, v);
    const z = lerp(-790, 790, u);
    const toe = 230 * (1 - smoothstep(400, 640, x)) ** 1.5;
    return [x, 212 + toe + tunnel(z, 190 - toe * 0.6, 170) + beads(x, z) + 26 * smoothstep(690, 780, Math.abs(z)), z];
  }, 60, 52);
  body.add('golv_fram', 'Golvplåt fram med kardantunnel', { shell: frontFloor.cut(() => -1, { edge: 6 }) }, { ex: [0, -420, 0], info: 'Tunneln styvar upp golvet och ger plats för avgasröret.' });
  const rearFloor = skinFrom((u, v) => {
    const x = lerp(1936, 3550, v);
    const z = lerp(-1, 1, u) * (640 - 95 * smoothstep(3280, 3550, x)); // narrower where the bumper curves in
    const kick = 212 + 150 * smoothstep(1936, 2030, x) + 100 * smoothstep(2300, 2460, x);
    const well = 40 * (1 - smoothstep(255, 315, Math.hypot(x - 3120, z)));
    return [x, kick + tunnel(z, 190 * (1 - smoothstep(1940, 2040, x)), 170) - well + beads(x * 0.8, z * 0.9) * smoothstep(2520, 2600, x) * (Math.hypot(x - 3120, z) > 340 ? 1 : 0), z];
  }, 56, 64);
  body.add('golv_bak', 'Golvplåt bak med bagagerumsgolv', { shell: rearFloor.cut((x, y, z) => Math.min(Math.abs(z) - 556, 426 - Math.hypot(x - 2782, y - 317)), { edge: 6 }) }, { ex: [250, -420, 0], info: 'Under baksätet är golvet upphöjt för bränsletanken. Längst bak finns en grop för verktyg och punkteringssats.' });

  // ---- bulkhead between engine and cabin
  const wall = skinFrom((u, v) => {
    const z = lerp(-735, 735, u);
    const y = lerp(300, 925, v);
    const belly = 34 * Math.cos((z / 735) * Math.PI * 0.5);
    return [388 - belly - 40 * smoothstep(620, 860, y) + 40 * (1 - smoothstep(300, 470, y)), y, z];
  }, 70, 34, { flip: true });
  const opening = (y, z) => Math.min(circle(215, 760, 62)(z, y), circle(-40, 700, 46)(z, y), circle(350, 520, 40)(z, y), circle(-330, 640, 58)(z, y), circle(90, 540, 34)(z, y));
  body.add('torpedvagg', 'Torpedvägg', { shell: wall.cut((x, y, z) => Math.max(-opening(y, z), Math.min(Math.abs(z) - 552, 14 - skins.arches(x, y))), { edge: 8 }) }, { ex: [-420, 0, 0], info: 'Skiljer motorrummet från kupén. Hålen är för rattstång, bromsservo, kablage och luftkonditionering.' });
  body.add('torpedbalk', 'Tvärbalk under vindrutan', { shell: sweep([[420, 905, -745], [385, 930, -400], [366, 940, 0], [385, 930, 400], [420, 905, 745]], [[-44, -34], [44, -34], [52, 10], [30, 34], [-30, 34], [-52, 10]], { smooth: 24 }) }, { ex: [-260, 330, 0] });

  // ---- pillars and door openings, inside of the body side
  const openings = [grow(L.frontDoor, -48), grow(L.rearDoor, -50)];
  const ring = (x, y) => Math.max(grow(L.doors, 12)(x, y), ...openings.map((f) => -f(x, y)));
  const sides = model.sides('stomme', apart.body);
  const innerZ = monotone([[200, 836], [330, 866], [700, 876], [860, 852], [960, 792], [1100, 728], [1250, 660], [1360, 592]]);
  const innerSide = skinFrom((u, v) => {
    const x = lerp(470, 2730, u);
    const y = lerp(225, 1362, v);
    return [x, y, innerZ(y)];
  }, 120, 60);
  ctx.inner = { side: innerSide, ring, wall, opening, frontFloor, rearFloor }; // the cabin module dresses these
  // Behind the gaps round the doors and the windows it is dark, and a rubber strip keeps the draught out.
  const onSide = (x, y, inset) => (y > skins.waist(x) ? house : lower).facing(x, y, inset);
  const seals = [L.doorSplit, L.rearEdge, L.frontDoor.points.filter(([x, y]) => x < 700 && y < 1000), [[452, 264.5], [543, 266], [609, 269], [744, 274.5]]].flatMap((line) => stripOn(onSide, line, [[-9, -15], [9, -15]], { step: 24 }));
  seals.push(...stripOn((x, y, inset) => house.facing(x, y, inset), L.opening.slice(0, -1), [[-5, -12], [9, -12]], { step: 24 }));
  sides.add('dorrkarm', 'Dörröppningar med A-, B- och C-stolpe', { rubber: seals, shell: [dim(innerSide.cut((x, y) => ring(x, y), { edge: 34, edgeLean: 5 }), 0.15), innerSide.coarse(2).cut((x, y) => ring(x, y) + 3, { inset: 40, edge: 0 })] }, { ex: [0, 0, 260], info: 'Stolparna och takkanten bildar en bur runt kupén. B-stolpen är av höghållfast stål.' });
  sides.add('b_stolpe', 'Förstärkning i B-stolpen', { steel: loft([[1602, 250, 846, 120, 60], [1602, 420, 868, 92, 58], [1612, 700, 872, 84, 56], [1650, 960, 772, 80, 46], [1700, 1180, 692, 74, 40], [1730, 1322, 616, 96, 36]].map(([x, y, z, w, d]) => rrect(w, d, 8, 0, 0, 2).map(([a, b]) => [x + a, y, z - 46 + b]))) }, { ex: [0, 0, 460], system: 'sakerhet', info: 'Tar upp krafter vid sidokrock och för dem vidare till golv och tak.' });
  sides.add('troskelbalk', 'Tröskelbalk', { shell: loft([480, 900, 1500, 2100, 2376].map((x) => atX(x, [[748, 190], [778, 190], [806, 212], [832, 240], [846, 264], [836, 284], [782, 284], [764, 236]]))) }, { ex: [0, -230, 330], info: 'Kraftig balk under dörrarna. Domkraften ansätts mot fästena här.', page: 354 });
  sides.add('bakstycke_inre', 'Bakre sidoplåt, inre', { shell: [house.coarse(2).cut((x, y, z) => Math.max(2612 - x, 34 - L.tail(x, y), 14 - L.windows(x, y), 400 - z), { inset: 40, edge: 18 })] }, { ex: [0, 0, 330] });

  // ---- beams
  sides.add('langbalk_fram', 'Längsgående balk fram', { shell: loft([[-742, 508, 455, 74, 116], [-420, 508, 455, 74, 122], [-60, 500, 452, 76, 126], [180, 452, 448, 80, 118], [360, 300, 440, 84, 92], [520, 206, 430, 90, 62], [900, 192, 420, 90, 46]].map(([x, y, z, w, h]) => atX(x, rrect(w, h, 10, z, y, 2)))) }, { ex: [-260, -330, 180], info: 'Bär motor och framvagn. Deformeras stegvis vid en frontalkrock.' });
  sides.add('langbalk_bak', 'Längsgående balk bak', { shell: loft([[2130, 226, 640, 76, 70], [2330, 330, 522, 72, 84], [2620, 437, 524, 76, 58], [3000, 437, 520, 80, 58], [3200, 428, 490, 80, 74], [3380, 418, 466, 78, 92], [3510, 416, 466, 78, 92]].map(([x, y, z, w, h]) => atX(x, rrect(w, h, 10, z, y, 2)))) }, { ex: [260, -330, 160] });
  sides.add('skarmbalk', 'Övre skärmbalk', { shell: loft([[520, 872, 752, 40, 90], [330, 858, 742, 44, 76], [200, 850, 742, 44, 66], [40, 836, 742, 44, 60], [-121, 788, 742, 44, 60], [-251, 748, 756, 42, 52], [-314, 733, 760, 40, 48]].map(([x, y, z, w, h]) => atX(x, rrect(w, h, 8, z, y, 2)))) }, { ex: [-160, 200, 420] });
  // Front wheel house with the tower that carries the strut.
  const house2 = skinFrom((u, v) => {
    const x = lerp(-430, 350, u);
    const y = lerp(470, 900, v);
    const dx = x - 34;
    const t = Math.max(0, 1 - (dx / 150) ** 2);
    return [x, y - 10 * (1 - t), 498 + 118 * smoothstep(500, 830, y) * (0.35 + 0.65 * (1 - t)) + 34 * (1 - t)];
  }, 36, 22);
  const top = lathe([[34, 0], [70, 0], [84, 5], [106, -4], [112, -40], [116, -130]], { axis: 'y', seg: 36 });
  sides.add('fjadertorn', 'Fjädertorn och hjulhus fram', { shell: [house2.cut((x, y) => y - 888 + Math.max(0, -60 - x) * 0.3, { edge: 5 }), mv(top, 34, 884, 594)], steel: bolts([[34, 890, 642], [-10, 890, 566], [78, 890, 566]], 10, 16) }, { ex: [-60, 260, 260], info: 'Fjäderbenet skruvas fast i tornets ovansida.' });
  const rearHouse = lathe([[424, 560], [420, 720], [414, 800]], { axis: 'z', seg: 40, from: 4, to: 176 });
  const rearInner = extrude([...disc(0, 0, 422, 40).filter(([, y]) => y > 30), [-330, 30], [330, 30]].sort((a, b) => Math.atan2(a[1] - 80, a[0]) - Math.atan2(b[1] - 80, b[0])), 4, { bevel: 0 });
  sides.add('hjulhus_bak', 'Hjulhus bak', { shell: [mv(rearHouse, 2782, 317, 0), mv(rearInner, 2782, 317, 560)] }, { ex: [60, 160, 260] });

  // ---- cross members
  const cross = (x, y, w, h, half) => sweep([[x, y, -half], [x, y, half]], [[-w / 2 - 16, 0], [w / 2 + 16, 0], [w / 2, h], [-w / 2, h]]);
  const arched = (x, half) => sweep([[x, 238, -half], [x, 238, -190], [x, 330, -140], [x, 408, -96], [x, 408, 96], [x, 330, 140], [x, 238, 190], [x, 238, half]], [[-44, -10], [44, -10], [32, 26], [-32, 26]], { up: [0, 1, 0.001] });
  body.add('tvarbalk_1', 'Tvärbalk under framsätena, främre', { shell: arched(1010, 740) }, { ex: [0, -140, 0], info: 'Sprider krafter från en sidokrock tvärs över golvet. Stolsskenorna skruvas här.' });
  body.add('tvarbalk_2', 'Tvärbalk under framsätena, bakre', { shell: arched(1400, 740) }, { ex: [0, -140, 0] });
  body.add('tvarbalk_3', 'Tvärbalk framför baksätet', { shell: cross(2010, 372, 70, 46, 640) }, { ex: [60, -140, 0] });
  body.add('tvarbalk_4', 'Tvärbalk över bakaxeln', { shell: cross(2470, 470, 80, 48, 560) }, { ex: [140, -140, 0] });
  body.add('bakplat', 'Bakre tvärplåt', { shell: sweep([[3478, 470, -560], [3508, 470, -300], [3516, 470, 0], [3508, 470, 300], [3478, 470, 560]], [[-8, -10], [8, -10], [12, 60], [6, 146], [46, 152], [46, 142], [-6, 134], [-10, 60]], { smooth: 20 }) }, { ex: [420, -60, 0], info: 'Här sitter låsbygeln för bakluckan.' });
  sides.add('bakstolpe_nedre', 'Bakstolpe, nedre del', { shell: extrude([[-90, -120], [60, -150], [80, 40], [40, 230], [-60, 190]], 6, { axis: 'x', r: 20 }).translate(3462, 720, 566) }, { ex: [360, 60, 160] });
  body.add('takbalk_fram', 'Takbalk över vindrutan', { shell: header((i) => house.point(i, house.nv), (p) => p[0] < 1215, 26) }, { ex: [-120, 520, 0] });
  function header(get, ok, down) {
    const line = [];
    for (let i = 0; i <= house.nu; i += 8) {
      const p = get(i);
      if (ok(p)) line.push([p[0] + 22, p[1] - down, p[2]]);
    }
    const all = [...line.slice(1).reverse().map(([x, y, z]) => [x, y, -z]), ...line];
    return sweep(all, [[-40, -10], [30, -14], [44, 4], [30, 10], [-36, 10]]);
  }
  const rearHead = [];
  for (let k = -10; k <= 10; k++) rearHead.push([3050, skins.roofY(3050, k * 47) - 34, k * 47]);
  body.add('takbalk_bak', 'Takbalk över bakluckan', { shell: sweep(rearHead, [[-46, -14], [30, -20], [36, 6], [-40, 12]]) }, { ex: [120, 520, 0] });

  // ---- front carrier and crash beams
  body.add('frontbrygga', 'Övre frontbalk', { shell: sweep([[-648, 728, -500], [-656, 728, -440], [-662, 728, -360], [-700, 729, -290], [-770, 730, -200], [-792, 730, 0], [-770, 730, 200], [-700, 729, 290], [-662, 728, 360], [-656, 728, 440], [-648, 728, 500]], [[-26, -12], [26, -12], [26, 6], [15, 10], [-15, 10], [-26, 6]], { smooth: 36 }), plastic: both(mv(box(40, 56, 34, 4), -652, 696, 484)) }, { ex: [-620, 260, 0], info: 'Bär huvlåsen och övre delen av kylpaketet. Ligger under kåpan.' });
  const beamPath = lower.path(-590, 590, 470, { inset: 132, n: 24 });
  body.add('krockbalk_fram', 'Krockbalk fram', { alu: sweep(beamPath, [[-26, -56], [26, -56], [26, -36], [12, -30], [12, -8], [26, -4], [26, 4], [12, 8], [12, 30], [26, 36], [26, 56], [-26, 56]]) }, { ex: [-1180, 0, 0], system: 'sakerhet', info: 'Fördelar kraften till båda sidors längsgående balkar.' });
  sides.add('krockbox_fram', 'Krockbox fram', { alu: loft([[-748, 78, 108], [-770, 70, 100], [-790, 78, 108], [-806, 70, 98]].map(([x, w, h]) => atX(x, rrect(w, h, 8, 455, 510, 2)))), steel: mv(box(8, 150, 116, 3), -744, 510, 455) }, { ex: [-880, 0, 0], system: 'sakerhet', info: 'Knycklas ihop vid lätta krockar och skyddar balkarna bakom. Byts som en egen del.' });
  body.add('krockbalk_bak', 'Krockbalk bak', { steel: sweep([...lower.path(5190, L.end, 500, { inset: 104, n: 14 }), ...lower.path(-L.end, -5190, 500, { inset: 104, n: 14 }).slice(1)], [[-20, -50], [16, -50], [16, 50], [-20, 50]]) }, { ex: [1650, -250, 0], system: 'sakerhet' });
  sides.add('fastplat_bak', 'Fäste för krockbalk bak', { steel: [mv(box(56, 92, 62, 4), 3546, 512, 468), mv(box(8, 206, 76, 3), 3518, 474, 468)] }, { ex: [1300, -250, 0], system: 'sakerhet' });

  // ---- closing plates and mats
  sides.add('underredsskydd', 'Underredsskydd', { plastic: extrude([[480, 190], [2050, 190], [2120, 330], [2130, 690], [2050, 736], [500, 736], [470, 620]], 4, { axis: 'y', r: 26, holes: [disc(900, 460, 16), disc(1500, 460, 16)] }).translate(0, 172, 0) }, { ex: [0, -800, 60], info: 'Släta plastskivor som minskar luftmotståndet och skyddar underredet.' });
  body.add('motorskydd', 'Stänkskydd under motorn', { plastic: [extrude([[-854, -290], [-854, 290], [-844, 385], [-810, 468], [-752, 540], [-620, 566], [-440, 530], [-440, -530], [-620, -566], [-752, -540], [-810, -468], [-844, -385]], 4, { axis: 'y', r: 40, holes: [disc(-540, 190, 56), rrect(130, 56, 14, -600, -170)] }).translate(0, 214, 0), [-240, -80, 80, 240].map((z) => mv(box(240, 9, 8, 2), -576, 220, z))] }, { ex: [-420, -1050, 0], page: 356, info: 'Skyddar motorn mot smuts, vatten och stenskott. Tas ner vid oljebyte.' });
  body.add('ljudmatta_torped', 'Ljudmatta mot torpedväggen', { foam: wall.coarse(2).cut((x, y, z) => Math.max(-opening(y, z) + 14, Math.abs(z) - 700, y - 900, 330 - y), { inset: -26, edge: 14 }) }, { ex: [-210, 0, 0], system: 'interior' });
}
