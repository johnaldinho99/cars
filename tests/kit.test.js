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
