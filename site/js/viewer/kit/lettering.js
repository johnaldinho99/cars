// Raised letters and digits as real geometry, for number plates and badges.
import { merge, mv, pipe, extrude } from './shapes.js';

// Strokes on a grid that is 4 wide and 6 high.
const GLYPHS = {
  A: [[[0, 0], [2, 6], [4, 0]], [[0.8, 2.2], [3.2, 2.2]]],
  B: [[[0, 0], [0, 6], [2.6, 6], [3.6, 5.2], [3.6, 4], [2.6, 3.2], [0, 3.2]], [[2.6, 3.2], [4, 2.3], [4, 0.9], [2.8, 0], [0, 0]]],
  C: [[[4, 1.2], [3, 0], [1, 0], [0, 1.2], [0, 4.8], [1, 6], [3, 6], [4, 4.8]]],
  D: [[[0, 0], [0, 6], [2.4, 6], [4, 4.4], [4, 1.6], [2.4, 0], [0, 0]]],
  E: [[[4, 0], [0, 0], [0, 6], [4, 6]], [[0, 3.1], [3.2, 3.1]]],
  F: [[[0, 0], [0, 6], [4, 6]], [[0, 3.1], [3.2, 3.1]]],
  G: [[[4, 4.8], [3, 6], [1, 6], [0, 4.8], [0, 1.2], [1, 0], [3, 0], [4, 1.2], [4, 2.8], [2.4, 2.8]]],
  H: [[[0, 0], [0, 6]], [[4, 0], [4, 6]], [[0, 3.1], [4, 3.1]]],
  I: [[[2, 0], [2, 6]]],
  J: [[[4, 6], [4, 1.3], [3, 0], [1.1, 0], [0, 1.3]]],
  K: [[[0, 0], [0, 6]], [[4, 6], [0, 2.4]], [[1.5, 3.7], [4, 0]]],
  L: [[[0, 6], [0, 0], [4, 0]]],
  M: [[[0, 0], [0, 6], [2, 2.6], [4, 6], [4, 0]]],
  N: [[[0, 0], [0, 6], [4, 0], [4, 6]]],
  O: [[[1, 0], [0, 1.2], [0, 4.8], [1, 6], [3, 6], [4, 4.8], [4, 1.2], [3, 0], [1, 0]]],
  P: [[[0, 0], [0, 6], [3, 6], [4, 5.1], [4, 3.7], [3, 2.8], [0, 2.8]]],
  R: [[[0, 0], [0, 6], [3, 6], [4, 5.1], [4, 3.8], [3, 3], [0, 3]], [[2.2, 3], [4, 0]]],
  S: [[[4, 4.9], [3, 6], [1, 6], [0, 5], [0, 4], [1, 3.2], [3, 2.8], [4, 2], [4, 1], [3, 0], [1, 0], [0, 1.1]]],
  T: [[[0, 6], [4, 6]], [[2, 6], [2, 0]]],
  U: [[[0, 6], [0, 1.2], [1, 0], [3, 0], [4, 1.2], [4, 6]]],
  V: [[[0, 6], [2, 0], [4, 6]]],
  W: [[[0, 6], [1, 0], [2, 4], [3, 0], [4, 6]]],
  X: [[[0, 0], [4, 6]], [[0, 6], [4, 0]]],
  Y: [[[0, 6], [2, 3], [4, 6]], [[2, 3], [2, 0]]],
  Z: [[[0, 6], [4, 6], [0, 0], [4, 0]]],
  0: [[[1, 0], [0, 1.2], [0, 4.8], [1, 6], [3, 6], [4, 4.8], [4, 1.2], [3, 0], [1, 0]]],
  1: [[[0.8, 4.8], [2.4, 6], [2.4, 0]]],
  2: [[[0, 4.8], [1, 6], [3, 6], [4, 5], [4, 3.9], [0, 0], [4, 0]]],
  3: [[[0, 5.2], [1, 6], [3, 6], [4, 5.1], [4, 4], [3, 3.2], [1.5, 3.2]], [[3, 3.2], [4, 2.4], [4, 1], [3, 0], [1, 0], [0, 0.9]]],
  4: [[[3, 0], [3, 6], [0, 1.8], [4, 1.8]]],
  5: [[[3.8, 6], [0.4, 6], [0, 3.1], [1.2, 3.7], [3, 3.7], [4, 2.8], [4, 1], [3, 0], [1, 0], [0, 0.9]]],
  6: [[[3.6, 5.4], [2.8, 6], [1.2, 6], [0, 4.6], [0, 1.2], [1, 0], [3, 0], [4, 1.1], [4, 2.5], [3, 3.5], [1, 3.5], [0, 2.6]]],
  7: [[[0, 6], [4, 6], [1.4, 0]]],
  8: [[[1, 3.2], [0.2, 4], [0.2, 5.1], [1, 6], [3, 6], [3.8, 5.1], [3.8, 4], [3, 3.2], [1, 3.2], [0, 2.3], [0, 1], [1, 0], [3, 0], [4, 1], [4, 2.3], [3, 3.2]]],
  9: [[[0.4, 0.6], [1.2, 0], [2.8, 0], [4, 1.4], [4, 4.8], [3, 6], [1, 6], [0, 4.9], [0, 3.5], [1, 2.5], [3, 2.5], [4, 3.4]]],
  '-': [[[0.6, 3], [3.4, 3]]],
  '/': [[[0.4, -0.4], [3.6, 6.4]]],
};

// The letters of the Volvo name, traced from the badge on the car: outlines on a grid 6 high.
const SERIFS = {
  V: [[[0, 6], [3.05, 6], [3.05, 4.74], [2.56, 4.74], [3.25, 1.87], [4.04, 4.74], [3.55, 4.74], [3.55, 6], [5.7, 6], [5.7, 4.74], [4.98, 4.74], [3.74, 0], [2.03, 0], [0.79, 4.74], [0, 4.74]]],
  O: [oval(2, 3, 2, 3), oval(2, 2.95, 0.69, 1.93)],
  L: [[[0, 6], [2.8, 6], [2.8, 4.74], [2.1, 4.55], [2.1, 1.42], [2.7, 1.42], [3.2, 1.62], [3.5, 2.1], [3.6, 2.95], [4.1, 2.95], [4.1, 0], [0, 0], [0, 1.3], [0.77, 1.42], [0.77, 4.55], [0, 4.74]]],
};

/** A slightly square oval round (x, y). */
function oval(x, y, w, h) {
  return Array.from({ length: 28 }, (_, i) => {
    const [c, s] = [Math.cos((i / 28) * 2 * Math.PI), Math.sin((i / 28) * 2 * Math.PI)];
    return [x + w * Math.sign(c) * Math.abs(c) ** 0.9, y + h * Math.sign(s) * Math.abs(s) ** 0.9];
  });
}

/** Rounds the blunt corners of a line and keeps the sharp ones, so that an O is round and a Z is not. */
function rounded(line) {
  const closed = isLoop(line);
  const pts = closed ? line.slice(0, -1) : line;
  const n = pts.length;
  const out = pts.flatMap((p, i) => {
    if (!closed && (i === 0 || i === n - 1)) return [p];
    const [a, b] = [pts[(i + n - 1) % n], pts[(i + 1) % n]];
    const [la, lb] = [Math.hypot(p[0] - a[0], p[1] - a[1]), Math.hypot(b[0] - p[0], b[1] - p[1])];
    const [da, db] = [p.map((v, c) => (v - a[c]) / la), p.map((v, c) => (b[c] - v) / lb)];
    if (da[0] * db[0] + da[1] * db[1] < 0.45) return [p];
    const cut = Math.min(la, lb) * 0.48;
    return [0, 1, 2, 3].map((k) => {
      const t = k / 3;
      return p.map((v, c) => v - da[c] * cut * (1 - t) ** 2 + db[c] * cut * t * t);
    });
  });
  return closed ? [...out, out[0]] : out;
}

const isLoop = (line) => line.length > 2 && line[0][0] === line.at(-1)[0] && line[0][1] === line.at(-1)[1];

/** Outline of a line of a given width with square ends: one loop, or an outer and an inner one when the line is closed. */
function outlineOf(line, width) {
  const closed = isLoop(line);
  const pts = closed ? line.slice(0, -1) : line;
  const n = pts.length;
  const dir = (a, b) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    return [(b[0] - a[0]) / l, (b[1] - a[1]) / l];
  };
  const side = (k) => pts.flatMap((p, i) => {
    const before = closed || i > 0 ? dir(pts[(i + n - 1) % n], p) : null;
    const after = closed || i < n - 1 ? dir(p, pts[(i + 1) % n]) : null;
    const off = ([x, y], r) => [p[0] - y * k * r, p[1] + x * k * r];
    const h = width / 2;
    if (!before) return [off(after, h).map((v, c) => v - after[c] * h * 0.6)];
    if (!after) return [off(before, h).map((v, c) => v + before[c] * h * 0.6)];
    // Sharp corners are cut off instead of ending in a spike.
    const cos = before[0] * after[0] + before[1] * after[1];
    const outside = (before[0] * after[1] - before[1] * after[0]) * k < 0;
    if (outside && cos < 0.1) return [off(before, h).map((v, c) => v + before[c] * h * 0.55), off(after, h).map((v, c) => v - after[c] * h * 0.55)];
    const mid = [before[0] + after[0], before[1] + after[1]];
    const l = Math.hypot(...mid) || 1;
    return [off(mid.map((v) => v / l), h / Math.max(Math.sqrt((1 + cos) / 2), 0.3))];
  });
  return closed ? [side(1), side(-1)] : [[...side(1), ...side(-1).reverse()]];
}

/** Flat strokes of a given width along lines in the xy plane, facing +z. Blunt corners are rounded. */
export function strokes(lines, width, depth, { bevel = 0 } = {}) {
  return merge(lines.map((line) => {
    const loops = outlineOf(rounded(line), width).sort((a, b) => Math.abs(area(b)) - Math.abs(area(a)));
    return extrude(loops[0], depth, { bevel, holes: loops.slice(1) });
  }));
}

/**
 * Text in the xy plane, centred on the origin and facing +z. The height is that of the middle of
 * the strokes. serif: the letters V, O and L of the Volvo name, whose height is the whole letter.
 * wide: the width of the letters compared with the grid.
 */
export function lettering(text, height, { stroke = height * 0.15, depth = 2, tracking = 1.9, wide = 1, flat = true, serif = false, bevel = 0 } = {}) {
  const u = height / 6;
  const list = [];
  let x = 0;
  for (const ch of text) {
    const at = (line) => line.map(([a, b]) => [(x + a * wide) * u, b * u]);
    if (serif && SERIFS[ch]) {
      const [outline, ...holes] = SERIFS[ch].map(at);
      list.push(extrude(outline, depth, { bevel, holes }));
      x += (ch === 'V' ? 5.7 : 4) * wide + tracking;
      continue;
    }
    const lines = (GLYPHS[ch] ?? []).map(at);
    if (flat && lines.length) list.push(strokes(lines, stroke, depth, { bevel }));
    if (!flat) for (const points of lines) for (let i = 1; i < points.length; i++) list.push(pipe([[...points[i - 1], 0], [...points[i], 0]], stroke / 2, { smooth: 0, radial: 6 }));
    x += ch === ' ' ? 2.6 * wide : 4 * wide + tracking;
  }
  return mv(merge(list), (-(x - tracking) * u) / 2, -height / 2, 0);
}

const area = (loop) => loop.reduce((sum, [x, y], i) => sum + x * loop[(i + 1) % loop.length][1] - loop[(i + 1) % loop.length][0] * y, 0) / 2;
