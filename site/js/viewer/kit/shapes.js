// Solid shapes in millimetres. Everything returns an indexed BufferGeometry with
// position and normal only, so that any two shapes can be merged. A shape that lies in
// shadow, such as the edge of a panel, also has a shade.
// Car axes: x backwards, y up, z to the car's left. Angles are in degrees.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { fillet } from './sdf.js';
import { curve } from './spline.js';

const rad = Math.PI / 180;

// Round shapes get more corners than asked for, so that they still look round when one part
// fills the whole picture. Few corners are meant to be seen, as on a hexagon. A multiple of
// four puts corners at the outermost points, so that the size stays exact.
const FINE = 1.6;
const fine = (corners, few = 12) => (corners < few ? corners : Math.round((corners * FINE) / 4) * 4);

// ---------------------------------------------------------------- basics

/** Keeps position, normal, shade and index; everything else would block merging. */
function clean(g) {
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal' && name !== 'shade') g.deleteAttribute(name);
  g.clearGroups();
  if (!g.index) {
    const n = g.attributes.position.count;
    g.setIndex(Array.from({ length: n }, (_, i) => i));
  }
  return g;
}

export function geometry(position, normal, index) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(position, 3));
  if (normal) g.setAttribute('normal', new THREE.Float32BufferAttribute(normal, 3));
  g.setIndex(index);
  return g;
}

/** Joins shapes (nested lists are fine) into one geometry. */
export function merge(...list) {
  const all = list.flat(Infinity).filter((g) => g && g.attributes?.position?.count);
  if (all.length === 1) return clean(all[0]);
  let v = 0;
  let t = 0;
  for (const g of all) {
    clean(g);
    v += g.attributes.position.count;
    t += g.index.count;
  }
  const pos = new Float32Array(v * 3);
  const nor = new Float32Array(v * 3);
  const idx = new Uint32Array(t);
  const shade = all.some((g) => g.attributes.shade) ? new Uint8Array(v).fill(255) : null;
  let vo = 0;
  let to = 0;
  for (const g of all) {
    pos.set(g.attributes.position.array, vo * 3);
    nor.set(g.attributes.normal.array, vo * 3);
    if (g.attributes.shade) shade.set(g.attributes.shade.array, vo);
    const src = g.index.array;
    for (let i = 0; i < src.length; i++) idx[to + i] = src[i] + vo;
    vo += g.attributes.position.count;
    to += src.length;
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  if (shade) out.setAttribute('shade', new THREE.BufferAttribute(shade, 1, true));
  out.setIndex(new THREE.BufferAttribute(idx, 1));
  return out;
}

/** Puts a shape in shadow for as long as the car is assembled: 0 is black, 1 full light. */
export function dim(g, light) {
  const p = g.attributes.position.array;
  const at = typeof light === 'function' ? (_, k) => light(p[k * 3], p[k * 3 + 1], p[k * 3 + 2], k) * 255 : () => light * 255;
  g.setAttribute('shade', new THREE.BufferAttribute(Uint8Array.from({ length: p.length / 3 }, at), 1, true));
  return g;
}

/** Evens out how a small surface shines: every normal becomes the mean of those within `radius` mm. */
export function soften(g, radius) {
  const [p, n] = [g.attributes.position.array, g.attributes.normal.array];
  const from = n.slice();
  for (let i = 0; i < p.length; i += 3) {
    const sum = [0, 0, 0];
    for (let k = 0; k < p.length; k += 3) {
      const far = Math.hypot(p[k] - p[i], p[k + 1] - p[i + 1], p[k + 2] - p[i + 2]) / radius;
      if (far < 1) for (let c = 0; c < 3; c++) sum[c] += from[k + c] * (1 - far * far) ** 2;
    }
    const l = Math.hypot(...sum) || 1;
    for (let c = 0; c < 3; c++) n[i + c] = sum[c] / l;
  }
  return g;
}

export const copy = (g) => g.clone();
/** Moves a shape. */
export const mv = (g, x = 0, y = 0, z = 0) => g.translate(x, y, z);
/** Turns a shape around the origin: first x, then y, then z. */
export function rot(g, x = 0, y = 0, z = 0) {
  if (x) g.rotateX(x * rad);
  if (y) g.rotateY(y * rad);
  if (z) g.rotateZ(z * rad);
  return g;
}

function flipWinding(g) {
  const i = g.index.array;
  for (let k = 0; k < i.length; k += 3) [i[k + 1], i[k + 2]] = [i[k + 2], i[k + 1]];
  return g;
}

/** The same part on the other side of the car (z -> -z). */
export function mirror(g) {
  const m = clean(g.clone());
  const p = m.attributes.position.array;
  const n = m.attributes.normal.array;
  for (let k = 2; k < p.length; k += 3) {
    p[k] = -p[k];
    n[k] = -n[k];
  }
  return flipWinding(m);
}

/** A copy on the other side of the car, turned half a turn round a post at x. Text on it reads the right way. */
export const turned = (g, x) => mv(rot(mv(g.clone(), -x, 0, 0), 0, 180, 0), x, 0, 0);

/** A copy on each side, as one geometry. */
export function both(...shapes) {
  const g = merge(...shapes);
  return merge(g, mirror(g));
}

/** Copies of a shape turned evenly around an axis. */
export function around(g, count, axis = 'z', start = 0) {
  return merge(
    Array.from({ length: count }, (_, i) => {
      const a = start + (360 / count) * i;
      return rot(g.clone(), axis === 'x' ? a : 0, axis === 'y' ? a : 0, axis === 'z' ? a : 0);
    }),
  );
}

/**
 * Places a shape modelled facing +z on a surface at p with outward direction n.
 * Text stays readable from the outside on every side of the car.
 */
export function stick(g, { p, n }, up = [0, 1, 0], lift = 0) {
  const z = new THREE.Vector3(...n).normalize();
  const x = new THREE.Vector3(...up).cross(z).normalize();
  const y = z.clone().cross(x);
  const m = new THREE.Matrix4().makeBasis(x, y, z);
  m.setPosition(p[0] + z.x * lift, p[1] + z.y * lift, p[2] + z.z * lift);
  return g.applyMatrix4(m);
}

/** Moves a shape modelled along +y from the origin so that it points from a towards b. */
export function aim(g, a, b) {
  const y = new THREE.Vector3(...b).sub(new THREE.Vector3(...a)).normalize();
  const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), y));
  m.setPosition(...a);
  return g.applyMatrix4(m);
}

/** Swaps axes so that a shape modelled along z points along another axis. */
function toAxis(g, axis) {
  if (axis === 'z') return g;
  const i = axis === 'x' ? 0 : 1; // the component swapped with z
  for (const name of ['position', 'normal']) {
    const a = g.attributes[name].array;
    for (let k = 0; k < a.length; k += 3) [a[k + i], a[k + 2]] = [a[k + 2], a[k + i]];
  }
  return flipWinding(clean(g));
}

const creased = (g, deg) => clean(toCreasedNormals(g, deg * rad));

// ---------------------------------------------------------------- solids

/** Box with rounded edges, centred on the origin. */
export function box(w, h, d, r = Math.min(w, h, d) * 0.12, steps = 1) {
  r = Math.min(r, w / 2, h / 2, d / 2);
  if (r <= 0.01) return clean(new THREE.BoxGeometry(w, h, d));
  const P = [];
  const N = [];
  const I = [];
  const half = [w / 2, h / 2, d / 2];
  // Each face is a grid whose outer rows are bent over the edge.
  const ticks = [];
  for (let i = 0; i <= steps; i++) ticks.push([-1, (i / steps) * 45 - 45]);
  for (let i = 0; i <= steps; i++) ticks.push([1, (i / steps) * 45]);
  const n = ticks.length;
  for (let face = 0; face < 6; face++) {
    const c = face >> 1;
    const s = face & 1 ? -1 : 1;
    const a = (c + 1) % 3;
    const b = (c + 2) % 3;
    const base = P.length / 3;
    for (const [sb, tb] of ticks) {
      for (const [sa, ta] of ticks) {
        const v = [0, 0, 0];
        v[a] = Math.tan(ta * rad);
        v[b] = Math.tan(tb * rad);
        v[c] = s;
        const l = Math.hypot(...v);
        const p = [0, 0, 0];
        p[a] = sa * (half[a] - r) + (v[a] / l) * r;
        p[b] = sb * (half[b] - r) + (v[b] / l) * r;
        p[c] = s * (half[c] - r) + (v[c] / l) * r;
        P.push(...p);
        N.push(v[0] / l, v[1] / l, v[2] / l);
      }
    }
    for (let j = 0; j < n - 1; j++) {
      for (let i = 0; i < n - 1; i++) {
        const q = base + j * n + i;
        if (s > 0) I.push(q, q + 1, q + n + 1, q, q + n + 1, q + n);
        else I.push(q, q + n + 1, q + 1, q, q + n, q + n + 1);
      }
    }
  }
  return geometry(P, N, I);
}

/**
 * Turns a profile of [radius, height] points around an axis. Going from the bottom
 * centre, out, up and back to the centre gives a closed solid with outward normals.
 */
export function lathe(profile, { axis = 'y', seg = 32, from = 0, to = 360, crease = 32 } = {}) {
  seg = fine(seg);
  const P = [];
  const N = [];
  const I = [];
  const segs = [];
  for (let i = 0; i < profile.length - 1; i++) {
    const dr = profile[i + 1][0] - profile[i][0];
    const dh = profile[i + 1][1] - profile[i][1];
    const l = Math.hypot(dr, dh);
    segs.push(l > 1e-6 ? { a: profile[i], b: profile[i + 1], n: [dh / l, -dr / l], l } : null);
  }
  const loop = Math.hypot(profile[0][0] - profile.at(-1)[0], profile[0][1] - profile.at(-1)[1]) < 1e-6;
  const cosCrease = Math.cos(crease * rad);
  const normalAt = (s, other) => {
    if (!other || s.n[0] * other.n[0] + s.n[1] * other.n[1] < cosCrease) return s.n;
    const n = [s.n[0] + other.n[0], s.n[1] + other.n[1]];
    const l = Math.hypot(...n) || 1;
    return [n[0] / l, n[1] / l];
  };
  const list = segs.filter(Boolean);
  list.forEach((s, k) => {
    const prev = k > 0 ? list[k - 1] : loop ? list.at(-1) : null;
    const next = k < list.length - 1 ? list[k + 1] : loop ? list[0] : null;
    const na = normalAt(s, prev);
    const nb = normalAt(s, next);
    const base = P.length / 3;
    for (let i = 0; i <= seg; i++) {
      const t = (from + ((to - from) * i) / seg) * rad;
      const c = Math.cos(t);
      const sn = -Math.sin(t);
      P.push(s.a[0] * c, s.a[1], s.a[0] * sn, s.b[0] * c, s.b[1], s.b[0] * sn);
      N.push(na[0] * c, na[1], na[0] * sn, nb[0] * c, nb[1], nb[0] * sn);
    }
    for (let i = 0; i < seg; i++) {
      const q = base + i * 2;
      if (s.a[0] > 1e-6) I.push(q, q + 2, q + 1);
      if (s.b[0] > 1e-6) I.push(q + 1, q + 2, q + 3);
    }
  });
  const g = geometry(P, N, I);
  if (axis === 'x') g.rotateZ(-90 * rad);
  if (axis === 'z') g.rotateX(90 * rad);
  return g;
}

/** Cylinder or cone with a small bevel, centred on the origin. */
export function cyl(r, len, axis = 'y', { r2 = r, seg = 24, bevel = Math.min(r, r2, len) * 0.08 } = {}) {
  const h = len / 2;
  const b = Math.min(bevel, h * 0.9);
  return lathe(
    [
      [0, -h],
      [Math.max(r - b, 0), -h],
      [r, -h + b],
      [r2, h - b],
      [Math.max(r2 - b, 0), h],
      [0, h],
    ],
    { axis, seg },
  );
}

/** Pipe section or washer, centred on the origin. */
export function ring(ro, ri, len, axis = 'y', { seg = 32, bevel = Math.min(ro - ri, len) * 0.15 } = {}) {
  const h = len / 2;
  const b = bevel;
  return lathe(
    [
      [ri, -h],
      [ro - b, -h],
      [ro, -h + b],
      [ro, h - b],
      [ro - b, h],
      [ri, h],
      [ri, -h],
    ],
    { axis, seg },
  );
}

export function ball(r, { seg = 20, squash = 1 } = {}) {
  const g = clean(new THREE.SphereGeometry(r, fine(seg), Math.round(fine(seg) * 0.6)));
  return squash === 1 ? g : g.scale(1, squash, 1);
}

export function torus(r, tube, axis = 'y', { seg = 40, radial = 10, arc = 360 } = {}) {
  const g = clean(new THREE.TorusGeometry(r, tube, fine(radial, 8), fine(seg), arc * rad));
  if (axis === 'x') g.rotateY(90 * rad);
  if (axis === 'y') g.rotateX(90 * rad);
  return g;
}

/**
 * Pulls a flat outline out along an axis, centred.
 * axis z: points are [x, y]. axis x: points are [z, y]. axis y: points are [x, z].
 */
export function extrude(points, depth, { axis = 'z', r = 0, holes = [], bevel = Math.min(depth * 0.12, 2), crease = 30 } = {}) {
  const outline = fillet(points, r);
  const shape = new THREE.Shape(outline.map((p) => new THREE.Vector2(p[0], p[1])));
  for (const h of holes) shape.holes.push(new THREE.Path(h.map((p) => new THREE.Vector2(p[0], p[1]))));
  const b = Math.min(bevel, depth * 0.45);
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: depth - 2 * b,
    bevelEnabled: b > 0,
    bevelThickness: b,
    bevelSize: b,
    bevelOffset: -b,
    bevelSegments: 1,
    curveSegments: 1,
    steps: 1,
  });
  g.translate(0, 0, -(depth / 2 - b));
  return toAxis(creased(g, crease), axis);
}

/** Points on a circle, for outlines and holes. */
export const disc = (cx, cy, r, n = 20, start = 0) =>
  Array.from({ length: n }, (_, i) => [cx + r * Math.cos(start * rad + (i / n) * 2 * Math.PI), cy + r * Math.sin(start * rad + (i / n) * 2 * Math.PI)]);

/** Outline of a rectangle with rounded corners. */
export const rrect = (w, h, r = 0, cx = 0, cy = 0, steps = 4) =>
  fillet(
    [
      [cx - w / 2, cy - h / 2],
      [cx + w / 2, cy - h / 2],
      [cx + w / 2, cy + h / 2],
      [cx - w / 2, cy + h / 2],
    ],
    r,
    steps,
  );

/**
 * Skin between cross sections: lists of [x, y, z] with the same number of points.
 * The direction of the sections does not matter, the shape is turned right side out.
 */
export function loft(sections, { caps = true, crease = 40, closed = true, loop = false } = {}) {
  const n = sections[0].length;
  const m = sections.length;
  const tri = [];
  const quad = (a, b, c, d) => tri.push(a, b, c, a, c, d);
  const last = loop ? m : m - 1;
  for (let s = 0; s < last; s++) {
    const A = sections[s];
    const B = sections[(s + 1) % m];
    for (let i = 0; i < (closed ? n : n - 1); i++) quad(A[i], A[(i + 1) % n], B[(i + 1) % n], B[i]);
  }
  if (caps && closed && !loop) {
    for (const [s, dir] of [[sections[0], -1], [sections[m - 1], 1]]) {
      const c = [0, 1, 2].map((k) => s.reduce((sum, p) => sum + p[k], 0) / n);
      for (let i = 0; i < n; i++) {
        const a = s[i];
        const b = s[(i + 1) % n];
        if (dir > 0) tri.push(a, b, c);
        else tri.push(b, a, c);
      }
    }
  }
  // Volume sign tells whether the triangles face inwards.
  let volume = 0;
  for (let i = 0; i < tri.length; i += 3) {
    const [a, b, c] = [tri[i], tri[i + 1], tri[i + 2]];
    volume += a[0] * (b[1] * c[2] - b[2] * c[1]) + a[1] * (b[2] * c[0] - b[0] * c[2]) + a[2] * (b[0] * c[1] - b[1] * c[0]);
  }
  if (volume < 0 && closed) for (let i = 0; i < tri.length; i += 3) [tri[i + 1], tri[i + 2]] = [tri[i + 2], tri[i + 1]];
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(tri.flat(), 3));
  g.computeVertexNormals();
  return creased(g, crease);
}

/** Puts a flat outline [a, b] at a given place: at x (a = z, b = y), y (a = x, b = z) or z (a = x, b = y). */
export const atX = (x, pts) => pts.map(([a, b]) => [x, b, a]);
export const atY = (y, pts) => pts.map(([a, b]) => [a, y, b]);
export const atZ = (z, pts) => pts.map(([a, b]) => [a, b, z]);

// ---------------------------------------------------------------- along curves

const V = (p) => new THREE.Vector3(...p);

/**
 * Sweeps a flat outline of [side, up] points along a path.
 * up: a fixed direction, or null to follow the path without twisting.
 */
export function sweep(path, outline, { up = [0, 1, 0], closed = false, caps = true, scale = null, crease = 40, smooth = 0 } = {}) {
  const pts = (smooth ? curve(path, smooth, { closed }) : path).map(V);
  const n = pts.length;
  const sections = [];
  let side = null;
  for (let i = 0; i < n; i++) {
    const a = pts[closed ? (i + n - 1) % n : Math.max(i - 1, 0)];
    const b = pts[closed ? (i + 1) % n : Math.min(i + 1, n - 1)];
    const t = b.clone().sub(a).normalize();
    if (up) side = t.clone().cross(V(up)).normalize();
    else if (!side) {
      const h = Math.abs(t.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      side = t.clone().cross(h).normalize();
    } else side = side.sub(t.clone().multiplyScalar(side.dot(t))).normalize();
    const u = side.clone().cross(t).normalize();
    const k = scale ? scale(i / (n - 1)) : 1;
    sections.push(outline.map(([p, q]) => pts[i].clone().addScaledVector(side, p * k).addScaledVector(u, q * k).toArray()));
  }
  return loft(sections, { caps, crease, loop: closed });
}

/** Round pipe, hose or rod through points. r is a radius or a function of 0..1. */
export function pipe(path, r, { smooth = Math.max(8, path.length * 6), radial = 10, closed = false, caps = true } = {}) {
  const pts = (smooth ? curve(path, smooth, { closed }) : path).map(V);
  radial = fine(radial, 8);
  const n = pts.length;
  const P = [];
  const N = [];
  const I = [];
  let side = null;
  const first = { side: null };
  for (let i = 0; i < n; i++) {
    const a = pts[closed ? (i + n - 1) % n : Math.max(i - 1, 0)];
    const b = pts[closed ? (i + 1) % n : Math.min(i + 1, n - 1)];
    const t = b.clone().sub(a).normalize();
    if (!side) {
      const h = Math.abs(t.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
      side = t.clone().cross(h).normalize();
      first.side = side.clone();
    } else side = side.clone().sub(t.clone().multiplyScalar(side.dot(t))).normalize();
    const u = side.clone().cross(t);
    const rr = typeof r === 'function' ? r(i / (n - 1)) : r;
    for (let k = 0; k <= radial; k++) {
      const w = (k / radial) * 2 * Math.PI;
      const d = side.clone().multiplyScalar(Math.cos(w)).addScaledVector(u, Math.sin(w));
      P.push(pts[i].x + d.x * rr, pts[i].y + d.y * rr, pts[i].z + d.z * rr);
      N.push(d.x, d.y, d.z);
    }
  }
  const w = radial + 1;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n;
    for (let k = 0; k < radial; k++) {
      const a = i * w + k;
      const b = j * w + k;
      I.push(a, b, a + 1, a + 1, b, b + 1);
    }
  }
  if (caps && !closed) {
    for (const [i, s] of [[0, -1], [n - 1, 1]]) {
      const t = pts[s > 0 ? n - 1 : 1].clone().sub(pts[s > 0 ? n - 2 : 0]).normalize().multiplyScalar(s);
      const base = P.length / 3;
      P.push(...pts[i].toArray());
      N.push(...t.toArray());
      for (let k = 0; k <= radial; k++) {
        const q = (i * w + k) * 3;
        P.push(P[q], P[q + 1], P[q + 2]);
        N.push(...t.toArray());
      }
      for (let k = 1; k <= radial; k++) I.push(base, ...(s > 0 ? [base + k + 1, base + k] : [base + k, base + k + 1]));
    }
  }
  return geometry(P, N, I);
}

/** Points at even distances along a polyline, so that long and short stretches bend alike. */
export function evenly(path, step, closed = false) {
  const pts = closed ? [...path, path[0]] : path;
  const out = [];
  let rest = 0;
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const l = Math.hypot(...a.map((v, k) => v - b[k]));
    for (let d = rest; d < l; d += step) out.push(a.map((v, k) => v + ((b[k] - v) * d) / l));
    rest = (step - ((l - rest) % step)) % step;
  }
  if (!closed) out.push(pts.at(-1));
  return out;
}

/** Straight rod between two points. */
export const rod = (a, b, r, opts = {}) => pipe([a, b], r, { smooth: 0, ...opts });

/** Coil spring standing on the origin along y. */
export function coil(r, wire, height, turns, { r2 = r, perTurn = 18, radial = 7 } = {}) {
  const n = Math.round(turns * perTurn);
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    const a = t * turns * 2 * Math.PI;
    const R = r + (r2 - r) * t;
    return [R * Math.cos(a), wire + (height - 2 * wire) * t, R * Math.sin(a)];
  });
  return pipe(pts, wire, { smooth: 0, radial });
}

/** Rubber bellows along an axis, starting at the origin. */
export function bellows(r1, r2, len, folds, axis = 'y', { depth = 0.18, seg = 24 } = {}) {
  const p = [[0, 0]];
  const n = folds * 2;
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const r = r1 + (r2 - r1) * t;
    p.push([i % 2 ? r : r * (1 - depth), len * t]);
  }
  p.push([0, len]);
  return lathe(p, { axis, seg, crease: 20 });
}

// ---------------------------------------------------------------- machine parts

/** Gear wheel around z. */
export function gear(teeth, r, width, { bore = r * 0.3, depth = Math.min((r * 4.2) / teeth, r * 0.2), axis = 'z', bevel = 0 } = {}) {
  const pts = [];
  const step = (2 * Math.PI) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * step;
    for (const [f, rr] of [[-0.3, r - depth], [-0.14, r], [0.14, r], [0.3, r - depth]]) pts.push([rr * Math.cos(a + f * step), rr * Math.sin(a + f * step)]);
  }
  return extrude(pts, width, { axis, holes: bore > 0 ? [disc(0, 0, bore, 24)] : [], bevel, crease: 20 });
}

/** Hexagon bolt along y with the head on top, underside of the head at the origin. */
export function bolt(d, len, { flange = false, seg = 10 } = {}) {
  const k = d * 0.65;
  const hex = extrude(disc(0, 0, d * 0.98, 6), k, { axis: 'y', bevel: k * 0.15, crease: 10 });
  return merge(
    mv(hex, 0, k / 2 + (flange ? d * 0.18 : 0)),
    flange ? mv(cyl(d * 1.25, d * 0.2, 'y', { seg: 16 }), 0, d * 0.1) : null,
    mv(cyl(d / 2, len, 'y', { seg }), 0, -len / 2),
  );
}

/** Bolts at given places. dir: which way the head points ('+x', '-y' ...). */
export function bolts(places, d, len, dir = '+y', opts) {
  const turn = { '+y': [0, 0, 0], '-y': [180, 0, 0], '+x': [0, 0, -90], '-x': [0, 0, 90], '+z': [90, 0, 0], '-z': [-90, 0, 0] }[dir];
  const one = rot(bolt(d, len, opts), ...turn);
  return merge(places.map((p) => mv(one.clone(), ...p)));
}

/**
 * Path of a belt around pulleys [x, y, r, turn], listed counter-clockwise.
 * turn -1 marks a pulley that runs on the back of the belt.
 */
function beltPath(pulleys, gap = 0) {
  const n = pulleys.length;
  const tangents = [];
  for (let i = 0; i < n; i++) {
    const [x1, y1, r1, s1 = 1] = pulleys[i];
    const [x2, y2, r2, s2 = 1] = pulleys[(i + 1) % n];
    const D = Math.hypot(x2 - x1, y2 - y1);
    const u = [(x2 - x1) / D, (y2 - y1) / D];
    const c = Math.max(-1, Math.min(1, (s1 * (r1 + gap * s1) - s2 * (r2 + gap * s2)) / D));
    const s = -Math.sqrt(1 - c * c);
    const nn = [c * u[0] - s * u[1], c * u[1] + s * u[0]];
    tangents.push([
      [x1 + s1 * (r1 + gap * s1) * nn[0], y1 + s1 * (r1 + gap * s1) * nn[1]],
      [x2 + s2 * (r2 + gap * s2) * nn[0], y2 + s2 * (r2 + gap * s2) * nn[1]],
    ]);
  }
  const path = [];
  for (let i = 0; i < n; i++) {
    const [x, y, r, s = 1] = pulleys[i];
    const a = tangents[(i + n - 1) % n][1];
    const b = tangents[i][0];
    const a0 = Math.atan2(a[1] - y, a[0] - x);
    let a1 = Math.atan2(b[1] - y, b[0] - x);
    if (s > 0) while (a1 < a0 - 1e-6) a1 += 2 * Math.PI;
    else while (a1 > a0 + 1e-6) a1 -= 2 * Math.PI;
    const steps = Math.max(2, Math.ceil(Math.abs(a1 - a0) / 0.16));
    const R = r + gap * s;
    for (let k = 0; k <= steps; k++) {
      const t = a0 + ((a1 - a0) * k) / steps;
      path.push([x + R * Math.cos(t), y + R * Math.sin(t)]);
    }
  }
  return path;
}

/** Flat belt around pulleys in the xy plane, centred on z = 0. */
export function belt(pulleys, width, thickness) {
  const inner = beltPath(pulleys, 0);
  const outer = beltPath(pulleys, thickness);
  const n = Math.min(inner.length, outer.length);
  const sections = [];
  for (let i = 0; i < n; i++) {
    const [a, b] = [inner[i], outer[i]];
    sections.push([[a[0], a[1], -width / 2], [b[0], b[1], -width / 2], [b[0], b[1], width / 2], [a[0], a[1], width / 2]]);
  }
  return loft(sections, { loop: true, crease: 30 });
}

/** Pulley around z with grooves. */
export function pulley(r, width, { bore = r * 0.25, grooves = 4, web = 0.35, seg = 40 } = {}) {
  const h = width / 2;
  const p = [[bore, -h * web], [r * 0.72, -h * web], [r * 0.76, -h], [r, -h]];
  for (let i = 0; i < grooves; i++) {
    const a = -h + ((i + 0.5) / grooves) * width;
    const w = width / grooves / 2.4;
    p.push([r, a - w], [r - w * 0.9, a], [r, a + w]);
  }
  p.push([r, h], [r * 0.76, h], [r * 0.72, h * web], [bore, h * web], [bore, -h * web]);
  return lathe(p, { axis: 'z', seg, crease: 20 });
}

/** Hose clamp with a worm screw at p, round a hose of radius r that runs towards q. turn: where the screw sits. */
export function hoseClamp(p, q, r, turn = 0) {
  const parts = [ring(r + 1.6, r, 11, 'y', { bevel: 0 }), rot(mv(box(15, 9, 15, 2), r + 6, 0, 0), 0, turn, 0), rot(mv(cyl(4, 24, 'z', { seg: 12 }), r + 7, 0, 0), 0, turn, 0)];
  return merge(parts.map((g) => aim(g, p, q)));
}

/** Cooler: tubes between two tanks, with fins in between. Centred, thin along x. */
export function core(width, height, depth, { rows = 24, tube = 3 } = {}) {
  const pitch = height / rows;
  const list = [];
  for (let i = 0; i < rows; i++) {
    const y = -height / 2 + pitch * (i + 0.5);
    list.push(mv(box(depth, tube, width, 0), 0, y, 0));
  }
  // Fins as a thin zigzag sheet between the tubes.
  const zig = [];
  const steps = Math.round(width / 11);
  for (let i = 0; i <= steps; i++) zig.push([-width / 2 + (width * i) / steps, i % 2 ? pitch / 2 : -pitch / 2]);
  const P = [];
  const N = [];
  const I = [];
  for (let r = 0; r < rows - 1; r++) {
    const y0 = -height / 2 + pitch * (r + 1);
    for (let i = 0; i < zig.length - 1; i++) {
      const [z0, a0] = zig[i];
      const [z1, a1] = zig[i + 1];
      const l = Math.hypot(z1 - z0, a1 - a0);
      const nn = [0, (z1 - z0) / l, -(a1 - a0) / l];
      const b = P.length / 3;
      const d = depth * 0.46;
      P.push(-d, y0 + a0, z0, d, y0 + a0, z0, d, y0 + a1, z1, -d, y0 + a1, z1);
      for (let k = 0; k < 4; k++) N.push(...nn);
      I.push(b, b + 2, b + 1, b, b + 3, b + 2);
    }
  }
  return merge(list, geometry(P, N, I));
}

/** Seat-like cushion: a box with a soft bulge, sized w (x) by h (y) by d (z). */
export function cushion(w, h, d, { r = 30, bulge = 0.12, nx = 12, nz = 12 } = {}) {
  const pos = [];
  const idx = [];
  const f = (a) => Math.sign(a) * (1 - (1 - Math.abs(a)) ** 1.6);
  const face = (get, flip) => {
    const base = pos.length / 3;
    for (let j = 0; j <= nz; j++) {
      for (let i = 0; i <= nx; i++) {
        const u = f((i / nx) * 2 - 1);
        const v = f((j / nz) * 2 - 1);
        pos.push(...get(u, v));
      }
    }
    for (let j = 0; j < nz; j++) {
      for (let i = 0; i < nx; i++) {
        const q = base + j * (nx + 1) + i;
        const w1 = nx + 1;
        if (flip) idx.push(q, q + 1, q + w1 + 1, q, q + w1 + 1, q + w1);
        else idx.push(q, q + w1 + 1, q + 1, q, q + w1, q + w1 + 1);
      }
    }
  };
  // Super-ellipsoid shell: rounded edges and gently domed faces.
  const shape = (x, y, z) => {
    const k = 1 / Math.max(Math.abs(x), Math.abs(y), Math.abs(z), 1e-6);
    let p = [x * k, y * k, z * k];
    const half = [w / 2, h / 2, d / 2];
    const inner = half.map((s) => Math.max(s - r, 1));
    const q = p.map((c, i) => c * half[i]);
    const core = q.map((c, i) => Math.max(-inner[i], Math.min(inner[i], c)));
    const o = q.map((c, i) => c - core[i]);
    const l = Math.hypot(...o) || 1;
    p = core.map((c, i) => c + (o[i] / l) * Math.min(r, half[i]));
    const dome = (1 - (p[0] / half[0]) ** 2) * (1 - (p[2] / half[2]) ** 2);
    p[1] += Math.sign(p[1]) * dome * h * bulge;
    return p;
  };
  face((u, v) => shape(u, 1, v), false);
  face((u, v) => shape(u, -1, v), true);
  face((u, v) => shape(1, u, v), true);
  face((u, v) => shape(-1, u, v), false);
  face((u, v) => shape(u, v, 1), true);
  face((u, v) => shape(u, v, -1), false);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return creased(g.toNonIndexed(), 50);
}
