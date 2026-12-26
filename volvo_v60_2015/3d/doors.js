// Doors: skin, frame, glass and its trims, handles, winder, lock, inner trim and speaker.
// The outside is measured in photos of the car. What is inside the door is simplified.

/** The outside handles are all alike, 250 mm long. Along the handle from its middle: half its width, and how far it stands out. */
const WIDTH = [[-125, 0.6], [-124.2, 3], [-121, 7.2], [-115, 10.8], [-107, 13.8], [-97, 16.2], [-85, 18], [-68, 19.4], [-40, 20.1], [0, 20.3], [44, 20.8], [60, 21], [77, 20.6], [97, 19.3], [110, 16.9], [118, 13.6], [122.6, 9.2], [124.4, 4.5], [125, 0.6]];
const PROUD = [[-125, 1], [-124, 4], [-121, 6.6], [-115, 9], [-104, 11.4], [-88, 13.4], [-66, 15], [-36, 16], [0, 16.4], [40, 16.2], [65, 15.7], [90, 15], [104, 14.2], [115, 12.4], [121, 9.4], [124, 5], [125, 1]];
/** The bowl behind it: its middle along the handle, half its length, half its height and its middle across the handle. */
const BOWL = [-14.5, 58, 53.5, -1.9];

export function doors(model, ctx) {
  const { apart } = ctx;
  const { kit, skins, lines: L } = ctx;
  const { polygon, mv, rot, box, cyl, lathe, extrude, rrect, sweep, pipe, rod, loft, merge, lerp, circle, roundRect, evenly, monotone, smoothstep, skinFrom, stripOn, panelOn, dim } = kit;
  const { lower, house } = skins;
  const { G } = L;
  const lowerC = lower.coarse(2);
  const houseC = house.coarse(2);
  const skinAt = (x, y, inset = 0) => {
    const { p, n } = lower.at(x, y, (a, b, z) => z > 500);
    return p.map((v, c) => v - n[c] * inset);
  };

  const onHouse = (x, y, inset) => house.facing(x, y, inset);

  // ---- outside handles. u: along the handle from its middle, v: across it, h: height over the door
  const [half, proud] = [monotone(WIDTH), monotone(PROUD)];
  const ENDS = [-125, -124.7, -124.2, -123, -121, -118, -115, -111, -107, -102, -97, -91, -85];
  const ALONG = [...ENDS, -76, -70, -66, -62, -58, -54, -50, -40, -28, -14.5, 0, 8, 15, 22, 28, 34, 40, 46, 58, 68, 77, ...ENDS.slice(0, -1).map((u) => -u).reverse()];
  /** The hole in the door for a handle and its bowl, going clockwise, and the two parts that fill it. */
  const handleAt = ({ handle: [cx, cy, rise], split, bulge }) => {
    const l = Math.hypot(1, rise);
    const side = (u, v) => [cx + (u - v * rise) / l, cy + (u * rise + v) / l];
    // A small finer skin, which is quicker to look up places in.
    const patch = skinFrom((a, b) => lower.facing(...side(lerp(-150, 150, a), lerp(-76, 76, b))).p, 24, 16);
    const { n: out } = patch.facing(cx, cy);
    const [a, b] = [-110, 110].map((u) => patch.facing(...side(u, 0)).p);
    const t = b.map((c, k) => (c - a[k]) / 220);
    const up = [out[1] * t[2] - out[2] * t[1], out[2] * t[0] - out[0] * t[2], out[0] * t[1] - out[1] * t[0]];
    // Close to the door a place follows the sheet. Further out the handle is straight across.
    const on = (u, v, h) => {
      const [near, level] = [patch.facing(...side(u, v)).p, patch.facing(...side(u, 0)).p];
      const far = smoothstep(0, 14, h);
      return near.map((c, k) => lerp(c, level[k] + up[k] * v, far) + out[k] * h);
    };
    const edge = (more) => [...ALONG.map((u) => [u * (1 + more / 125), half(u) + more]), ...[...ALONG].reverse().map((u) => [u * (1 + more / 125), -half(u) - more])];
    const slot = polygon(edge(2.3));
    const bowl = (u, v) => (Math.hypot((u - BOWL[0]) / BOWL[1], (v - BOWL[3]) / BOWL[2]) - 1) * 55;
    const ring = Array.from({ length: 90 }, (_, k) => (k / 45) * Math.PI).map((t) => [BOWL[0] + BOWL[1] * Math.cos(t), BOWL[3] + BOWL[2] * Math.sin(t)]);
    const angle = ([u, v]) => Math.atan2(v, u - BOWL[0]);
    let rim = evenly([...evenly(slot.points, 4, true).filter((q) => bowl(...q) > 0), ...ring.filter((q) => slot(...q) > 0)].sort((a, b) => angle(b) - angle(a)), 4, true);
    for (let pass = 0; pass < 2; pass++) rim = rim.map((q, i) => q.map((c, k) => (rim.at(i - 1)[k] + 2 * c + rim[(i + 1) % rim.length][k]) / 4));
    const hole = rim.map((q) => side(...q));

    const slice = (u, less = 0) => {
      // Over the bowl there is room for the fingers: the grip is narrower, and stands free of the door.
      const narrow = 6 * Math.min(smoothstep(-100, -50, u), 1 - smoothstep(24, 48, u));
      const [w, top, low] = [half(u) - less, proud(u) - less, lerp(-3, 4, Math.min(smoothstep(-78, -54, u), 1 - smoothstep(20, 44, u)))];
      // Seen from the end it is an arch with its crest below the middle: a long slope up to it, and a rounder fall under it.
      const crest = -6.5 * Math.max(1 - (u / 125) ** 4, 0);
      const point = (a, s, h0, h1) => {
        const [c, q] = [Math.cos(a), Math.sin(a)];
        const v = s * (c > 0 ? crest + (w - crest - narrow) * c ** 1.15 : crest - (w + crest) * Math.abs(c) ** 0.62);
        const pull = bulge * (1 - (v / 24) ** 2) * Math.exp(-Math.abs(u - split) / 14);
        return on(u - pull, v, lerp(h0, h1, c > 0 ? q : q ** 0.45));
      };
      return [...Array.from({ length: 19 }, (_, k) => point((k / 18) * Math.PI, 1, low, Math.max(top, low + 0.4))), ...Array.from({ length: 5 }, (_, k) => point(((5 - k) / 6) * Math.PI, 0.96, low, low - 4))];
    };
    const piece = (list, less) => loft(list.map((u) => slice(u, less)), { crease: 50 });
    const grip = piece([...ALONG.filter((u) => u < split - 4), split - 0.8]);
    const lid = piece([split + 0.8, ...ALONG.filter((u) => u > split + 4)]);
    const seam = piece([split - 3, split, split + 3], 1.4);
    // The dark plate under the ends of the handle stops at the bowl.
    const base = [-1, 1].map((end) => loft(Array.from({ length: 13 }, (_, k) => [-1, -0.6, -0.2, 0.2, 0.6, 1].map((s) => {
      const v = s * (half(end * lerp(129, 60, k / 12)) + 5);
      return on(lerp(end * 129, BOWL[0] + end * (BOWL[1] * Math.sqrt(1 - ((v - BOWL[3]) / BOWL[2]) ** 2) - 1), k / 12), v, -7);
    })), { closed: false }));
    const round = Array.from({ length: 15 }, (_, k) => (k / 14) * Math.PI * 0.46);
    const cup = skinFrom((a, b) => {
      const t = round[Math.round(b * 14)];
      const r = (Math.sin(t) / Math.sin(round[14])) * 0.993;
      return on(BOWL[0] + BOWL[1] * r * Math.cos(a * 2 * Math.PI), BOWL[3] - BOWL[2] * r * Math.sin(a * 2 * Math.PI), -1.4 - 28.2 * ((Math.cos(t) - Math.cos(round[14])) / (1 - Math.cos(round[14]))) ** 0.85);
    }, 48, 14).cut(() => -1, { edge: 0 });
    // The handle and the edge over it keep the light out of the upper half.
    const heart = on(BOWL[0], BOWL[3], 0);
    dim(cup, (x, y, z) => lerp(1, 0.12, smoothstep(-12, 14, [x, y, z].reduce((sum, v, c) => sum + (v - heart[c]) * up[c], 0))));
    const edgeLip = lower.shine(merge(stripOn((x, y, inset) => patch.facing(x, y, inset), hole, [[-11, 0.15], [-2.4, 0.15], [-0.9, -0.2], [0, -1.2], [-0.9, -9]], { closed: true, step: 5, crease: 40 })));
    return { hole: polygon(hole), door: [cup, edgeLip], parts: { paint: [grip, lid], dark: [...base, seam] } };
  };

  const make = (id, title, shape, spec, group) => {
    const { glass, posts, holes, hinge, lockAt, speaker, winder, armrest, beam, ex } = spec;
    const { handle } = spec;
    const inGlass = (x, y) => Math.max(L.glassIn(x, y), Math.min(...glass.map((f) => f(x, y))));
    const d = model.sides('kaross', ex, group);

    // Skin and frame
    const grab = handleAt(spec);
    d.add(`${id}_plat`, `${title}, ytterplåt`, { paint: [ctx.pressing((x, y) => Math.max(shape(x, y) + G, 5 - grab.hole(x, y))), ...grab.door] }, { ex: [0, 0, 520] });
    d.add(`${id}_stomme`, `${title}, stomme`, {
      paint: house.cut((x, y) => Math.max(shape(x, y) + G + 6, -inGlass(x, y) + 9), { inset: 9, edge: 25 }),
      shell: lowerC.cut((x, y) => Math.max(shape(x, y) + 13, ...holes.map((h) => -h(x, y))), { inset: 62, edge: 40, edgeLean: -8 }),
    }, { info: 'Pressad innerplåt med fönsterram. Bär gångjärn, lås och fönsterhiss.' });
    const trims = ctx.windowTrim((x, y) => shape(x, y) + G);
    const shaded = (x, y) => (y < 965 ? lerp(0.2, 1, smoothstep(650, 780, x)) : 1); // the arm of the mirror keeps the light out
    for (const g of Object.values(trims).flat()) dim(g, shaded);
    d.add(`${id}_lister`, `${title}, glaslister`, trims, { ex: [0, 0, 640], info: 'Mattgrå list med gummi mot rutan.' });
    d.add(`${id}_stolpkapa`, `${title}, stolpklädsel`, {
      sash: posts.map(({ pairs, lanes }) => panelOn(onHouse, pairs, lanes)),
      rubber: posts.flatMap(({ seal, turn }) => stripOn(onHouse, seal, SEAL.map(([w, h]) => [w * turn, h]))),
    }, { ex: [0, 0, 760], info: 'Mattgrå klädsel på dörrstolpen.' });

    // Reinforcement
    const b0 = skinAt(...beam[0], 34);
    const b1 = skinAt(...beam[1], 34);
    d.add(`${id}_krockbalk`, `${title}, sidokrockskydd`, { steel: [rod(b0, b1, 17, { radial: 14 }), mv(box(70, 80, 5, 2), ...b0), mv(box(70, 80, 5, 2), ...b1)] }, { ex: [0, 0, 330], system: 'sakerhet', info: 'Balk av höghållfast stål. En del av SIPS, Volvos sidokrockskydd.', page: 34 });

    // Windows
    glass.forEach((f, k) => {
      const fixed = k > 0;
      const inside = (x, y) => Math.max(L.glassIn(x, y) - 8, f(x, y) - 7, shape(x, y) + G + 3);
      d.add(`${id}_ruta${fixed ? '_fast' : ''}`, `${title}, ${fixed ? 'fast ruta' : 'ruta'}`, {
        glass: houseC.cut(inside, { inset: 4, edge: 4 }),
        ...(fixed ? { frit: house.cut((x, y) => Math.max(inside(x, y), -L.fixedClear(x, y)), { inset: 5.5, edge: 0 }) } : {}),
      }, { ex: [0, 0, 210], system: 'glas', page: fixed ? null : 98, info: fixed ? '' : 'Elmanövrerad ruta med klämskydd.' });
    });
    const [wx, wy, ww] = winder;
    const railZ = skinAt(wx, wy, 88)[2];
    const rail = (x) => sweep([[x, wy - 190, railZ - 6], [x + 6, wy, railZ + 4], [x + 14, wy + 190, railZ - 22]], [[-14, -4], [14, -4], [14, 4], [9, 4], [9, 0], [-9, 0], [-9, 4], [-14, 4]], { up: [0, 0, 1], smooth: 10 });
    d.add(`${id}_hiss`, `${title}, fönsterhiss`, {
      zinc: [rail(wx - ww * 0.55), rail(wx + ww * 0.55)],
      black_steel: [pipe([[wx - ww * 0.55, wy - 176, railZ], [wx + ww * 0.55, wy + 176, railZ - 10]], 2.2, { smooth: 0 }), pipe([[wx - ww * 0.55, wy + 176, railZ - 10], [wx + ww * 0.55, wy - 176, railZ]], 2.2, { smooth: 0 })],
      plastic: [mv(box(44, 34, 16, 4), wx - ww * 0.55 + 6, wy + 30, railZ + 8), mv(box(44, 34, 16, 4), wx + ww * 0.55 + 6, wy + 30, railZ + 8), mv(cyl(34, 26, 'z'), wx, wy - 20, railZ - 6)],
      alu: [mv(cyl(21, 88, 'x'), wx + 62, wy - 20, railZ - 12), mv(box(40, 48, 34, 6), wx + 16, wy - 20, railZ - 12)],
    }, { ex: [0, 0, 110], system: 'el', info: 'Motor, vajrar och skenor som för rutan upp och ner.', page: 97 });

    // Lock and handles
    const lk = skinAt(...lockAt, 70);
    d.add(`${id}_las`, `${title}, lås`, {
      black_steel: [mv(box(58, 116, 34, 5), lk[0] - 32, lk[1], lk[2]), mv(box(22, 96, 60, 3), lk[0] - 8, lk[1], lk[2] - 12)],
      steel: [mv(extrude([[-16, -18], [16, -18], [16, 16], [6, 16], [6, -4], [-6, -4], [-6, 16], [-16, 16]], 9, { axis: 'x' }), lk[0] + 4, lk[1], lk[2] - 18), rod([lk[0] - 40, lk[1] + 50, lk[2]], [handle[0] + 90, handle[1] - 6, lk[2] + 10], 3)],
    }, { ex: [120, 0, 60], page: 170, info: 'Centrallås. Styrs med fjärrnyckeln eller knappen i förardörren.' });
    d.add(`${id}_handtag`, `${title}, ytterhandtag`, grab.parts, { ex: [0, 0, 700], info: 'Fjädrande handtag i bilens färg. Bakom kåpan längst bak sitter låset.' });

    // Trim
    const inside = (x, y) => Math.max(shape(x, y) + 34, y - skins.waist(x) + 18);
    const speakerHole = circle(speaker[0], speaker[1], speaker[2]);
    const pad = roundRect(armrest[0], armrest[1] + 118, armrest[2] * 1.55, 150, 40);
    d.add(`${id}_kladsel`, `${title}, klädsel`, {
      trim: lowerC.cut((x, y) => Math.max(inside(x, y), -speakerHole(x, y), pad(x, y) < 0 ? 2 : -2), { inset: 112, edge: 26, edgeLean: 0 }),
      seat: lowerC.cut((x, y) => Math.max(inside(x, y) + 2, pad(x, y)), { inset: 122, edge: 10 }),
      plastic: [
        sweep([[-1, 0], [-0.55, 6], [0.1, 12], [0.7, 22], [1, 30]].map(([u, h]) => [armrest[0] + u * armrest[2], armrest[1] + h, skinAt(armrest[0] + u * armrest[2], armrest[1], 140)[2] - 6]), rrect(64, 40, 12), { smooth: 16, up: [0, 1, 0] }),
        sweep([[speaker[0] + speaker[2] + 40, 330], [lerp(speaker[0], lockAt[0], 0.6), 318], [lockAt[0] - 150, 330]].map(([x, y]) => [x, y, skinAt(x, y, 150)[2]]), rrect(56, 118, 12), { smooth: 12 }),
      ],
      satin: sweep([[0.9, 118], [0.3, 122], [-0.5, 116]].map(([u, h]) => [armrest[0] + u * armrest[2], armrest[1] + h + 96, skinAt(armrest[0] + u * armrest[2], armrest[1] + h, 128)[2]]), rrect(6, 18, 3), { smooth: 14 }),
    }, { ex: [0, 0, -420], system: 'interior', info: 'Klädsel med armstöd, förvaringsfack och högtalargaller.' });
    const sp = skinAt(speaker[0], speaker[1], 116);
    d.add(`${id}_hogtalare`, `${title}, högtalare`, {
      black_steel: mv(lathe([[30, -46], [46, -46], [52, -22], [speaker[2] - 12, -6], [speaker[2], -4], [speaker[2], 0], [speaker[2] - 8, 0], [30, -30], [30, -46]], { axis: 'z', seg: 36 }), ...sp),
      foam: mv(rot(lathe([[0, 14], [26, 14], [speaker[2] - 14, 0], [speaker[2] - 5, 4], [speaker[2] - 3, 0]], { axis: 'z', seg: 36 }), 0, 0, 0), sp[0], sp[1], sp[2] - 18),
    }, { ex: [0, 0, -210], system: 'el' });
    const ih = skinAt(armrest[0] - armrest[2] * 0.62, armrest[1] + 160, 128);
    d.add(`${id}_innerhandtag`, `${title}, innerhandtag`, { satin: mv(sweep([[-52, 0, 0], [0, 6, -14], [52, 0, -4]], rrect(9, 24, 4), { smooth: 10 }), ...ih), plastic: mv(box(130, 46, 10, 5), ih[0], ih[1], ih[2] + 6) }, { ex: [0, 0, -560], system: 'interior' });
    d.add(`${id}_fuktskydd`, `${title}, fuktskydd`, { tank: lowerC.cut((x, y) => Math.max(shape(x, y) + 46, y - skins.waist(x) + 45, -circle(speaker[0], speaker[1], speaker[2] - 6)(x, y)), { inset: 100, edge: 0 }) }, { ex: [0, 0, -110], info: 'Tät folie som håller vatten borta från klädsel och elektronik.' });

    // Hinges, stay, seal
    const hg = hinge.map(([x, y]) => skinAt(x, y, 66));
    d.add(`${id}_gangjarn`, `${title}, gångjärn`, { steel: hg.map(([x, y, z]) => merge(mv(box(62, 46, 9, 2), x + 26, y, z), mv(box(9, 46, 46, 2), x - 8, y, z - 22), mv(cyl(9, 62, 'y'), x - 8, y, z))) }, { ex: [-170, 0, 40] });
    const st = skinAt(hinge[0][0], (hinge[0][1] + hinge[1][1]) / 2, 74);
    d.add(`${id}_dorrstopp`, `${title}, dörrstopp`, { black_steel: [mv(extrude([[0, -9], [150, -13], [156, 13], [0, 9]], 7, { r: 5, axis: 'z' }), st[0] - 20, st[1], st[2]), mv(box(36, 46, 38, 4), st[0] + 32, st[1], st[2])] }, { ex: [-120, -20, 60] });
    const onBody = ([x, y], inset) => {
      const g = y > skins.waist(x) - 4 ? house.at(x, y, (u, v, z) => z > 400) : lower.at(x, y, (u, v, z) => z > 500);
      return g.p.map((v, c) => v - g.n[c] * inset);
    };
    const cx = shape.points.reduce((sum, p) => sum + p[0], 0) / shape.points.length;
    const sealLine = evenly(shape.points, 34, true).map((p) => onBody(p, 64)).map(([x, y, z]) => [cx + (x - cx) * 0.975, y > 600 ? y - 12 : y + 14, z]);
    d.add(`${id}_tatning`, `${title}, tätningslist`, { rubber: pipe(sealLine, 8, { closed: true, smooth: 0, radial: 7 }) }, { ex: [0, 0, -300], info: 'Håller vatten, damm och vindbrus ute.' });
    return d;
  };

  // ---- posts beside the panes: matt panels with a rubber edge towards the glass
  const SEAL = [[-1, -6], [-1, -1], [1.5, -1], [5, -3.7], [5, -8]];
  const FLAT = [[0, -7], [0, -1.6], [1, -1.6], [1, -7]];
  const tailEdge = L.rearEdge.filter(([, y]) => y > 1055);

  const front = make('framdorr', 'Framdörr', L.frontDoor, {
    ex: apart.frontDoors,
    handle: [1382, 810.2, 0.06],
    split: 65,
    bulge: 4.5,
    glass: [L.frontGlass],
    posts: [{ pairs: L.beside(L.panes.front[1], L.doorSplit, -G - 1.5), lanes: FLAT, seal: L.clip(L.panes.front[1], 26), turn: -1 }],
    holes: [polygon([[640, 400], [1010, 340], [1040, 880], [640, 860]], 60), polygon([[1100, 340], [1430, 340], [1420, 640], [1110, 640]], 60), polygon([[1110, 700], [1440, 700], [1450, 880], [1110, 880]], 40)],
    hinge: [[560, 760], [560, 440]],
    lockAt: [1545, 770],
    speaker: [700, 470, 84],
    winder: [1090, 690, 190],
    armrest: [1120, 640, 230],
    beam: [[600, 690], [1500, 430]],
  });
  ctx.frontDoor = front;
  make('bakdorr', 'Bakdörr', L.rearDoor, {
    ex: apart.rearDoors,
    handle: [2362, 878.2, 0.046],
    split: 56,
    bulge: 0,
    glass: [L.rearGlass, L.fixedGlass],
    posts: [
      { pairs: L.beside(L.panes.rear[0], L.doorSplit, G + 1.5), lanes: [[0, -7], [0, -1.6], [0.82, -1.6], [0.84, -0.8], [1, -0.8], [1, -7]], seal: L.clip(L.panes.rear[0], 26), turn: 1 },
      { pairs: L.beside(L.panes.fixed[1], tailEdge, -G), lanes: FLAT, seal: L.clip(L.panes.fixed[1], 26), turn: -1 },
    ],
    holes: [polygon([[1690, 340], [2020, 340], [2030, 880], [1720, 880]], 60), polygon([[2090, 420], [2230, 440], [2330, 620], [2090, 640]], 50), polygon([[2090, 700], [2400, 700], [2470, 860], [2100, 880]], 40)],
    hinge: [[1612, 760], [1598, 440]],
    lockAt: [2516, 866],
    speaker: [1780, 470, 72],
    winder: [2010, 730, 170],
    armrest: [2110, 680, 200],
    beam: [[1650, 690], [2232, 480]],
  });

  // Fixed divider between the two rear panes, and the switches.
  const bar = L.clip(L.panes.rear[1], 26).map((p, k, all) => [p, L.clip(L.panes.fixed[0], all.length - 1)[k]]);
  const rd = model.sides('kaross', apart.rearDoors);
  rd.add('bakdorr_delare', 'Bakdörr, glasdelare', {
    sash: panelOn(onHouse, bar, [[0.155, -8], [0.155, -0.9], [0.19, -0.4], [0.9, -0.4], [0.95, -0.9], [0.95, -8]]),
    rubber: panelOn(onHouse, bar, [[-0.03, -8], [0, -3.4], [0.155, -1.2], [0.165, -8]]),
  }, { ex: [0, 0, 700] });

  const sw = skinAt(980, 760, 142);
  front.L.add('fonsterknappar_v', 'Knappar för fönster och speglar, förardörren', {
    plastic: mv(box(170, 12, 62, 5), sw[0], sw[1] - 72, sw[2] - 18),
    gloss: [0, 1].flatMap((a) => [0, 1].map((b) => mv(rot(box(34, 8, 20, 3), 0, 0, 7), sw[0] - 20 + a * 44, sw[1] - 64, sw[2] - 32 + b * 28))).concat(mv(cyl(11, 9, 'y'), sw[0] - 62, sw[1] - 63, sw[2] - 18)),
  }, { ex: [0, 90, -640], system: 'el', info: 'Fyra knappar för fönsterhissarna och en för sidospeglarna.', page: 97 });
  front.R.add('fonsterknappar_h', 'Knapp för fönster, passagerardörren', { plastic: mv(box(90, 12, 50, 5), sw[0], sw[1] - 72, -(sw[2] - 18)), gloss: mv(rot(box(34, 8, 20, 3), 0, 0, 7), sw[0], sw[1] - 64, -(sw[2] - 18)) }, { ex: [0, 90, 640], system: 'el', page: 97 });
}
