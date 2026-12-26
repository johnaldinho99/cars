import assert from 'node:assert/strict';
import test from 'node:test';
import * as kit from '../site/js/viewer/kit/index.js';

const size = (g) => {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  return [max.x - min.x, max.y - min.y, max.z - min.z].map((v) => Math.round(v * 100) / 100);
};

/** Volume of a closed mesh. Negative if the triangles face inwards. */
function volume(g) {
  const p = g.attributes.position;
  const at = (i) => [p.getX(i), p.getY(i), p.getZ(i)];
  const index = g.index?.array ?? Array.from({ length: p.count }, (_, i) => i);
  let sum = 0;
  for (let i = 0; i < index.length; i += 3) {
    const [a, b, c] = [at(index[i]), at(index[i + 1]), at(index[i + 2])];
    sum += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  return sum / 6;
}

test('signed distances are negative inside a shape', () => {
  const square = kit.polygon([[0, 0], [10, 0], [10, 10], [0, 10]]);
  assert.equal(square(5, 5), -5);
  assert.equal(square(15, 5), 5);
  assert.equal(kit.circle(0, 0, 4)(0, 1), -3);
  assert.equal(kit.subtract(square, kit.circle(5, 5, 2))(5, 5) > 0, true);
});

test('solids have the right size and face outwards', () => {
  assert.deepEqual(size(kit.box(10, 20, 30)), [10, 20, 30]);
  assert.deepEqual(size(kit.cyl(5, 40, 'x')), [40, 10, 10]);
  const solids = { box: kit.box(10, 20, 30, 2), cyl: kit.cyl(5, 40, 'y'), ball: kit.ball(8), torus: kit.torus(20, 4), pipe: kit.pipe([[0, 0, 0], [50, 0, 0], [50, 50, 0]], 4) };
  for (const [name, g] of Object.entries(solids)) assert.ok(volume(g) > 0, name);
});

test('a mirrored shape still faces outwards', () => {
  const g = kit.mirror(kit.mv(kit.box(10, 10, 10), 0, 0, 50));
  g.computeBoundingBox();
  assert.ok(g.boundingBox.max.z < 0);
  assert.ok(volume(g) > 0);
});

test('a car model refuses duplicate and empty parts', () => {
  const model = new kit.CarModel();
  const g = model.group('motor');
  g.add('a', 'A', { steel: kit.box(1, 1, 1) });
  assert.throws(() => g.add('a', 'A igen', { steel: kit.box(1, 1, 1) }), /Duplicate/);
  assert.throws(() => g.add('b', 'B', {}), /Empty/);
});

test('parts are home at 0 and all the way out at 1', () => {
  const model = new kit.CarModel();
  model.group('motor', [100, 0, 0]).add('a', 'A', { steel: kit.box(1, 1, 1) }, { ex: [0, 50, 0] });
  const at = (amount) => {
    model.explode(amount);
    return model.byId.get('a').object.position.toArray();
  };
  assert.deepEqual(at(0), [0, 0, 0]);
  assert.deepEqual(at(1), [100, 50, 0]);
  assert.ok(at(0.5)[0] > 0);
});

test('left and right pairs mirror both shape and movement', () => {
  const model = new kit.CarModel();
  model.group('hjul').pair('hjul', 'Hjul', { rubber: kit.mv(kit.box(1, 1, 1), 0, 0, 700) }, { ex: [0, 0, 300] });
  model.explode(1);
  assert.equal(model.byId.get('hjul_v').object.position.z, 300);
  assert.equal(model.byId.get('hjul_h').object.position.z, -300);
});

test('a right part can be turned round instead of mirrored, so that its text can be read', () => {
  const model = new kit.CarModel();
  const body = kit.mv(kit.box(10, 10, 10), 30, 0, 700);
  model.sides('hjul', [0, 0, 0]).add('nav', 'Nav', { rubber: body }, { turn: 20 });
  model.sides('hjul', [0, 0, 0]).add('ring', 'Ring', { rubber: body });
  const middle = (id) => {
    const g = model.byId.get(id).object.children[0].geometry;
    g.computeBoundingBox();
    return ['x', 'y', 'z'].map((c) => Math.round((g.boundingBox.min[c] + g.boundingBox.max[c]) / 2));
  };
  assert.deepEqual([middle('nav_v'), middle('nav_h'), middle('ring_h')], [[30, 0, 700], [10, 0, -700], [30, 0, -700]]);
});

// ---- light ----

const shades = (g) => [...new Set(g.attributes.shade.array)].sort((a, b) => a - b);

test('a dimmed shape keeps its light when it is merged and mirrored', () => {
  const dark = kit.dim(kit.box(1, 1, 1), 0.2);
  assert.deepEqual(shades(dark), [51]);
  assert.deepEqual(shades(kit.merge([dark, kit.box(1, 1, 1)])), [51, 255]);
  assert.deepEqual(shades(kit.mirror(dark)), [51]);
  assert.deepEqual(shades(kit.dim(kit.box(2, 2, 2), (x) => (x > 0 ? 1 : 0))), [0, 255]);
});

test('the daylight of a model counts on top of the light of a part', () => {
  const model = new kit.CarModel({ light: (x, y, z, system, ny) => (system === 'motor' && ny < -0.5 ? 0 : 0.5) });
  model.group('motor').add('a', 'A', { steel: kit.box(1, 1, 1) });
  model.group('hjul').add('b', 'B', { steel: kit.dim(kit.box(1, 1, 1), 0.4) });
  const of = (id) => shades(model.byId.get(id).object.children[0].geometry);
  assert.deepEqual(of('a'), [0, 127]);
  assert.deepEqual(of('b'), [51]);
  // Without daylight every part is fully lit. A missing shade would be drawn black.
  const plain = new kit.CarModel();
  plain.group('motor').add('a', 'A', { steel: kit.box(1, 1, 1) });
  assert.deepEqual(shades(plain.byId.get('a').object.children[0].geometry), [255]);
});

// ---- skins ----

/** A flat sheet, 200 x 100 mm, that faces the left side of the car. */
const sheet = () => kit.skinFrom((u, v) => [200 * u, 100 * v, 500], 40, 20);
const place = (x, y, inset = 0) => ({ p: [x, y, 500 - inset], n: [0, 0, 1] });
const bounds = (g) => {
  g.computeBoundingBox();
  const { min, max } = g.boundingBox;
  return [min.x, max.x, min.y, max.y, min.z, max.z].map((v) => Math.round(v * 10) / 10);
};

test('a column goes through its points on the given lines of the grid', () => {
  const at = kit.column([[0, 0], [10, 5], [20, 0]], [0, 4, 10]);
  for (const [row, p] of [[0, [0, 0]], [4, [10, 5]], [10, [20, 0]]]) at(row).forEach((v, i) => assert.ok(Math.abs(v - p[i]) < 1e-6));
});

test('a cut follows the line and keeps a sharp corner', () => {
  const s = sheet();
  // The corner at (103, 52) lies in the middle of a cell.
  const g = s.cut(kit.polygon([[41, 21], [103, 21], [103, 52], [41, 52]]), { edge: 0 });
  assert.deepEqual(bounds(g), [41, 103, 21, 52, 500, 500]);
  const p = g.attributes.position;
  const nearest = Math.min(...Array.from({ length: p.count }, (_, i) => Math.hypot(p.getX(i) - 103, p.getY(i) - 52)));
  assert.ok(nearest < 0.5, `the corner is ${nearest} mm off`);
});

test('a cut edge is folded inwards, and that of the skin itself only with a rim', () => {
  // How far down the left edge of the skin and the cut at x = 103 go.
  const folds = (opts) => {
    const p = sheet().cut((x) => x - 103, { edge: 10, ...opts }).attributes.position;
    const deep = (x) => Math.max(...Array.from({ length: p.count }, (_, i) => (Math.abs(p.getX(i) - x) < 0.1 ? 500 - p.getZ(i) : 0)));
    return [0, 103].map((x) => Math.round(deep(x)));
  };
  assert.deepEqual(folds({}), [10, 10]);
  assert.deepEqual(folds({ rim: false }), [0, 10]);
});

test('strips and panels lie on the skin with the given height, width and light', () => {
  const lanes = [[-5, 0, 0.2], [-5, 3], [5, 3], [5, 0, 0.2]];
  const [strip, ...more] = kit.stripOn(place, [[20, 50], [180, 50]], lanes);
  assert.equal(more.length, 0);
  assert.deepEqual(bounds(strip), [20, 180, 45, 55, 500, 503]);
  assert.deepEqual(shades(strip).at(0), 51);
  // Cut in two where keep says so, and with lanes that depend on the place.
  assert.equal(kit.stripOn(place, [[20, 50], [180, 50]], lanes, { keep: (x) => 10 - Math.abs(x - 100) }).length, 2);
  const wedge = kit.stripOn(place, [[20, 50], [180, 50]], [[0, 0], ([x]) => [x / 10, 0]]);
  const [low, high] = bounds(wedge[0]).slice(2, 4);
  assert.equal(high - low, 18);
  const panel = kit.panelOn(place, [[[20, 40], [20, 60]], [[180, 40], [180, 60]]], [[0, 0, 0.2], [0, 2], [1, 2], [1, 0, 0.2]]);
  assert.deepEqual(bounds(panel), [20, 180, 40, 60, 500, 502]);
});

test('a shape can borrow the shine of the skin, and a small one can be evened out', () => {
  const tilted = kit.rot(kit.box(20, 20, 0.1), 8, 0, 0);
  const g = sheet().shine(kit.mv(tilted, 100, 50, 500));
  const n = g.attributes.normal;
  const front = Array.from({ length: n.count }, (_, i) => n.getZ(i)).filter((z) => z > 0.9);
  assert.ok(front.length && front.every((z) => z > 0.999));
  const soft = kit.soften(kit.box(4, 4, 4), 20).attributes.normal;
  assert.ok(Array.from({ length: soft.count }, (_, i) => Math.hypot(soft.getX(i), soft.getY(i), soft.getZ(i))).every((l) => Math.abs(l - 1) < 1e-6));
});

test('letters get the asked for height and depth, with and without serifs', () => {
  // Without serifs the height is that of the middle of the strokes.
  const [, plain, deep] = size(kit.lettering('VOLVO', 20, { depth: 3, stroke: 2 }));
  assert.deepEqual([Math.round(plain), deep], [22, 3]);
  assert.equal(Math.round(size(kit.lettering('VOLVO', 20, { depth: 3, serif: true }))[1]), 20);
});
