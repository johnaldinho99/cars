// 2D signed distance functions in millimetres. Negative is inside.
// Shapes are functions (x, y) => distance, used to cut panels out of a surface.

/** Rounds the corners of a polygon. Points are [x, y] or [x, y, radius]. */
export function fillet(points, radius = 0, steps = 6) {
  const n = points.length;
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = points[i];
    const a = points[(i + n - 1) % n];
    const b = points[(i + 1) % n];
    const r = p[2] ?? radius;
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]);
    const lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    if (r <= 0 || la < 1e-6 || lb < 1e-6) {
      out.push([p[0], p[1]]);
      continue;
    }
    const ua = [(a[0] - p[0]) / la, (a[1] - p[1]) / la];
    const ub = [(b[0] - p[0]) / lb, (b[1] - p[1]) / lb];
    const half = Math.acos(Math.min(1, Math.max(-1, ua[0] * ub[0] + ua[1] * ub[1]))) / 2;
    const cut = Math.min(r / Math.max(Math.tan(half), 1e-3), la * 0.49, lb * 0.49);
    const s = [p[0] + ua[0] * cut, p[1] + ua[1] * cut];
    const e = [p[0] + ub[0] * cut, p[1] + ub[1] * cut];
    for (let k = 0; k <= steps; k++) {
      const t = k / steps;
      out.push([
        (1 - t) ** 2 * s[0] + 2 * t * (1 - t) * p[0] + t * t * e[0],
        (1 - t) ** 2 * s[1] + 2 * t * (1 - t) * p[1] + t * t * e[1],
      ]);
    }
  }
  return out;
}

/** Polygon from [x, y] points, optionally with rounded corners. */
export function polygon(points, radius = 0) {
  const pts = fillet(points, radius);
  const n = pts.length;
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of pts) {
    minX = Math.min(minX, x);
    minY = Math.min(minY, y);
    maxX = Math.max(maxX, x);
    maxY = Math.max(maxY, y);
  }
  // Seven numbers for each side: both ends, the way between them, and one over its length squared.
  const sides = new Float64Array(n * 7);
  for (let i = 0, j = n - 1; i < n; j = i++) {
    const [a, b] = [pts[j], pts[i]];
    const [ex, ey] = [b[0] - a[0], b[1] - a[1]];
    sides.set([a[0], a[1], b[0], b[1], ex, ey, 1 / (ex * ex + ey * ey || 1)], i * 7);
  }
  const f = (x, y) => {
    // Far outside the box: the distance to the box is close enough, and fast.
    const bx = Math.max(minX - x, x - maxX, 0);
    const by = Math.max(minY - y, y - maxY, 0);
    const box = Math.hypot(bx, by);
    if (box > 60) return box;
    let d2 = Infinity;
    let inside = false;
    for (let k = 0; k < sides.length; k += 7) {
      const ay = sides[k + 1];
      const by = sides[k + 3];
      const ex = sides[k + 4];
      const ey = sides[k + 5];
      const wx = x - sides[k];
      const wy = y - ay;
      let t = (wx * ex + wy * ey) * sides[k + 6];
      if (t < 0) t = 0;
      else if (t > 1) t = 1;
      const dx = wx - ex * t;
      const dy = wy - ey * t;
      const q = dx * dx + dy * dy;
      if (q < d2) d2 = q;
      if (by > y !== ay > y && x < (ex * (y - by)) / ey + sides[k + 2]) inside = !inside;
    }
    return inside ? -Math.sqrt(d2) : Math.sqrt(d2);
  };
  f.points = pts;
  return f;
}

export const circle = (cx, cy, r) => (x, y) => Math.hypot(x - cx, y - cy) - r;

export function roundRect(cx, cy, w, h, r = 0) {
  return (x, y) => {
    const qx = Math.abs(x - cx) - w / 2 + r;
    const qy = Math.abs(y - cy) - h / 2 + r;
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r;
  };
}

export const union = (...f) => (...p) => Math.min(...f.map((g) => g(...p)));
export const subtract = (a, ...rest) => (...p) => Math.max(a(...p), ...rest.map((g) => -g(...p)));
/** Grows the shape by d millimetres (shrinks it when d is negative). */
export const grow = (f, d) => (...p) => f(...p) - d;
/** Only the rim of a shape: from its edge and width millimetres inwards. */
export const rim = (f, width) => (...p) => {
  const d = f(...p);
  return Math.max(d, -d - width);
};
