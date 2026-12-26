// Smooth curves: natural cubic splines in 1D, 3D polylines and surface grids.

/** Solves for the second derivatives of a natural cubic spline. */
function secondDerivatives(xs, ys) {
  const n = xs.length;
  const y2 = new Float64Array(n);
  const u = new Float64Array(n);
  for (let i = 1; i < n - 1; i++) {
    const sig = (xs[i] - xs[i - 1]) / (xs[i + 1] - xs[i - 1]);
    const p = sig * y2[i - 1] + 2;
    y2[i] = (sig - 1) / p;
    const d = (ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]) - (ys[i] - ys[i - 1]) / (xs[i] - xs[i - 1]);
    u[i] = ((6 * d) / (xs[i + 1] - xs[i - 1]) - sig * u[i - 1]) / p;
  }
  for (let k = n - 2; k >= 0; k--) y2[k] = y2[k] * y2[k + 1] + u[k];
  return y2;
}

/** f(x) through sorted [x, y] points, with straight extrapolation outside. */
export function spline(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const y2 = secondDerivatives(xs, ys);
  const n = xs.length;
  const slope = (i, j, at) => {
    const h = xs[j] - xs[i];
    const s = (ys[j] - ys[i]) / h;
    return at === 'start' ? s - (h * (2 * y2[i] + y2[j])) / 6 : s + (h * (y2[i] + 2 * y2[j])) / 6;
  };
  const s0 = n > 1 ? slope(0, 1, 'start') : 0;
  const s1 = n > 1 ? slope(n - 2, n - 1, 'end') : 0;
  return (x) => {
    if (n === 1) return ys[0];
    if (x <= xs[0]) return ys[0] + s0 * (x - xs[0]);
    if (x >= xs[n - 1]) return ys[n - 1] + s1 * (x - xs[n - 1]);
    let lo = 0;
    let hi = n - 1;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (xs[mid] > x) hi = mid;
      else lo = mid;
    }
    const h = xs[hi] - xs[lo];
    const a = (xs[hi] - x) / h;
    const b = (x - xs[lo]) / h;
    return a * ys[lo] + b * ys[hi] + (((a ** 3 - a) * y2[lo] + (b ** 3 - b) * y2[hi]) * h * h) / 6;
  };
}

/** Like spline(), but never overshoots between the points. Flat outside them. */
export function monotone(points) {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  const n = xs.length;
  if (n === 1) return () => ys[0];
  const d = [];
  for (let i = 0; i < n - 1; i++) d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
  const m = [d[0]];
  for (let i = 1; i < n - 1; i++) {
    if (d[i - 1] * d[i] <= 0) m.push(0);
    else {
      const w1 = 2 * (xs[i + 1] - xs[i]) + (xs[i] - xs[i - 1]);
      const w2 = xs[i + 1] - xs[i] + 2 * (xs[i] - xs[i - 1]);
      m.push((w1 + w2) / (w1 / d[i - 1] + w2 / d[i]));
    }
  }
  m.push(d[n - 2]);
  return (x) => {
    if (x <= xs[0]) return ys[0];
    if (x >= xs[n - 1]) return ys[n - 1];
    let i = 0;
    while (xs[i + 1] < x) i++;
    const h = xs[i + 1] - xs[i];
    const t = (x - xs[i]) / h;
    const t2 = t * t;
    const t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * ys[i] + (t3 - 2 * t2 + t) * h * m[i] + (3 * t2 - 2 * t3) * ys[i + 1] + (t3 - t2) * h * m[i + 1];
  };
}

const dist = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));

/** Knots from chord length, averaged over several rows of points. */
function chordKnots(rows) {
  const n = rows[0].length;
  const t = [0];
  for (let i = 1; i < n; i++) {
    let sum = 0;
    for (const r of rows) sum += dist(r[i], r[i - 1]);
    t.push(t[i - 1] + Math.max(sum / rows.length, 1e-6));
  }
  return t.map((v) => v / t[n - 1]);
}

/** Resamples a polyline (any dimension) as a smooth curve with count + 1 points. */
export function curve(points, count = 32, { closed = false } = {}) {
  const pts = closed ? [...points.slice(-3), ...points, ...points.slice(0, 3)] : points;
  const t = chordKnots([pts]);
  const dims = pts[0].map((_, d) => spline(pts.map((p, i) => [t[i], p[d]])));
  const from = closed ? t[3] : 0;
  const to = closed ? t[3 + points.length] : 1;
  const out = [];
  for (let i = 0; i <= count; i++) {
    const u = from + ((to - from) * i) / count;
    out.push(dims.map((f) => f(u)));
  }
  if (closed) out.pop();
  return out;
}

/**
 * A smooth curve through one column of points, with knots from its own lengths. rows[k] is the
 * grid line that passes through point k. Returns grid line -> point.
 */
export function column(points, rows) {
  const own = [0];
  for (let i = 1; i < points.length; i++) own.push(own[i - 1] + Math.max(dist(points[i], points[i - 1]), 1e-6));
  const at = monotone(rows.map((row, i) => [row, own[i]]));
  const dims = points[0].map((_, d) => spline(points.map((p, i) => [own[i], p[d]])));
  return (row) => dims.map((f) => f(at(row)));
}

/** Evaluates a net of control points net[row][col] = [x, y, z] on a (nu + 1) x (nv + 1) grid. */
export function surfaceGrid(net, nu, nv, { uDensity } = {}) {
  const cols = net[0].length;
  const tu = chordKnots(net);
  const tv = chordKnots(Array.from({ length: cols }, (_, c) => net.map((r) => r[c])));
  const us = Array.from({ length: nu + 1 }, (_, i) => (uDensity ? uDensity(i / nu) : i / nu));
  const rowCurves = net.map((r) => [0, 1, 2].map((d) => spline(r.map((p, i) => [tu[i], p[d]]))));
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
  for (let i = 0; i <= nu; i++) {
    const at = rowCurves.map((f) => f.map((g) => g(us[i])));
    const fv = [0, 1, 2].map((d) => spline(at.map((p, r) => [tv[r], p[d]])));
    for (let j = 0; j <= nv; j++) {
      const k = (j * (nu + 1) + i) * 3;
      for (let d = 0; d < 3; d++) pos[k + d] = fv[d](j / nv);
    }
  }
  return pos;
}

export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
