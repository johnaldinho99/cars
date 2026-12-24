// A skin is one smooth body surface sampled on a grid. Panels are cut out of it
// with signed distance functions, so neighbouring panels always line up and
// share the same surface normals.
import * as THREE from 'three';
import { evenly, loft } from './shapes.js';

export class Skin {
  /**
   * @param {Float32Array} pos (nu + 1) * (nv + 1) points, rows of constant v
   * @param {object} opts flip: turn the normals around. half: the skin is the left
   *   half of a symmetric surface, whose first and last columns lie on z = 0.
   *   measure: how far up (0..1) the distance s along the surface is measured.
   */
  constructor(pos, nu, nv, { flip = false, half = false, measure = 0.5 } = {}) {
    this.nu = nu;
    this.nv = nv;
    this.pos = pos;
    this.flip = flip;
    this.half = half;
    this.nor = this.#normals();
    // Distance along the surface for every column.
    this.s = new Float32Array(nu + 1);
    const j = Math.round(nv * measure);
    for (let i = 1; i <= nu; i++) {
      const a = this.point(i - 1, j);
      const b = this.point(i, j);
      this.s[i] = this.s[i - 1] + Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    }
  }

  /** Moves the surface along its normals by f(x, y, z, s) mm: creases, flares, dents. */
  displace(f) {
    const { pos, nor } = this;
    for (let k = 0; k < pos.length; k += 3) {
      const d = f(pos[k], pos[k + 1], pos[k + 2], this.s[(k / 3) % (this.nu + 1)]);
      if (d) for (let c = 0; c < 3; c++) pos[k + c] += nor[k + c] * d;
    }
    this.nor = this.#normals();
    return this;
  }

  /** The same surface with every n:th line only, for hidden or very smooth parts. */
  coarse(n) {
    const take = (count) => {
      const list = [];
      for (let i = 0; i < count; i += n) list.push(i);
      if (list.at(-1) !== count) list.push(count);
      return list;
    };
    const us = take(this.nu);
    const vs = take(this.nv);
    const pos = new Float32Array(us.length * vs.length * 3);
    let k = 0;
    for (const j of vs) for (const i of us) for (const c of this.point(i, j)) pos[k++] = c;
    const out = new Skin(pos, us.length - 1, vs.length - 1, { flip: this.flip, half: this.half });
    out.s = Float32Array.from(us, (i) => this.s[i]);
    return out;
  }

  /** Point and outward direction nearest to a given side-view position. */
  at(x, y, ok = () => true) {
    let best = -1;
    let d = Infinity;
    for (let k = 0; k < this.pos.length; k += 3) {
      const q = (this.pos[k] - x) ** 2 + (this.pos[k + 1] - y) ** 2;
      if (q < d && ok(this.pos[k], this.pos[k + 1], this.pos[k + 2])) [d, best] = [q, k];
    }
    return { p: [...this.pos.slice(best, best + 3)], n: [...this.nor.slice(best, best + 3)] };
  }

  /** Point and outward direction at distance s along the skin and height y. Negative s: right side. */
  on(s, y, inset = 0) {
    const a = Math.abs(s);
    let i = 1;
    while (i < this.nu && this.s[i] < a) i++;
    const t = Math.min(1, Math.max(0, (a - this.s[i - 1]) / (this.s[i] - this.s[i - 1] || 1)));
    const w = this.nu + 1;
    const mix = (arr, j, c) => arr[(j * w + i - 1) * 3 + c] * (1 - t) + arr[(j * w + i) * 3 + c] * t;
    let j = 1;
    while (j < this.nv && mix(this.pos, j, 1) < y) j++;
    const y0 = mix(this.pos, j - 1, 1);
    const y1 = mix(this.pos, j, 1);
    const k = Math.min(1, Math.max(0, (y - y0) / (y1 - y0 || 1)));
    const get = (arr) => [0, 1, 2].map((c) => mix(arr, j - 1, c) * (1 - k) + mix(arr, j, c) * k);
    const p = get(this.pos);
    const n = get(this.nor);
    const l = Math.hypot(...n) || 1;
    const side = s < 0 ? -1 : 1;
    return { p: p.map((v, c) => (v - (n[c] / l) * inset) * (c === 2 ? side : 1)), n: n.map((v, c) => (v / l) * (c === 2 ? side : 1)) };
  }

  /** Point and outward direction at a side-view position, between the grid points. */
  facing(x, y, inset = 0) {
    const { nu, nv } = this;
    let k = 0;
    let d = Infinity;
    for (let q = 0; q < this.pos.length; q += 3) {
      const e = (this.pos[q] - x) ** 2 + (this.pos[q + 1] - y) ** 2;
      if (e < d) [d, k] = [e, q / 3];
    }
    let u = k % (nu + 1);
    let v = Math.floor(k / (nu + 1));
    const mix = (arr) => {
      const i = Math.min(Math.floor(u), nu - 1);
      const j = Math.min(Math.floor(v), nv - 1);
      const [a, b] = [u - i, v - j];
      const at = (ii, jj, c) => arr[(jj * (nu + 1) + ii) * 3 + c];
      return [0, 1, 2].map((c) => (at(i, j, c) * (1 - a) + at(i + 1, j, c) * a) * (1 - b) + (at(i, j + 1, c) * (1 - a) + at(i + 1, j + 1, c) * a) * b);
    };
    for (let step = 0; step < 6; step++) {
      const p = mix(this.pos);
      const i = Math.min(Math.floor(u), nu - 1);
      const j = Math.min(Math.floor(v), nv - 1);
      const [o, r, t] = [this.point(i, j), this.point(i + 1, j), this.point(i, j + 1)];
      const [ax, ay, bx, by] = [r[0] - o[0], r[1] - o[1], t[0] - o[0], t[1] - o[1]];
      const det = ax * by - ay * bx;
      if (Math.abs(det) < 1e-6) break;
      const [ex, ey] = [x - p[0], y - p[1]];
      u = Math.min(nu, Math.max(0, u + (ex * by - ey * bx) / det));
      v = Math.min(nv, Math.max(0, v + (ey * ax - ex * ay) / det));
    }
    const n = mix(this.nor);
    const l = Math.hypot(...n) || 1;
    return { p: mix(this.pos).map((c, q) => c - (n[q] / l) * inset), n: n.map((c) => c / l) };
  }

  /** A path along the skin at a height (number or function of s) between two distances. */
  path(s0, s1, y, { inset = 0, n = 40 } = {}) {
    const out = [];
    for (let k = 0; k <= n; k++) {
      const s = s0 + ((s1 - s0) * k) / n;
      out.push(this.on(s, typeof y === 'function' ? y(s) : y, inset).p);
    }
    return out;
  }

  point(i, j) {
    const k = (j * (this.nu + 1) + i) * 3;
    return [this.pos[k], this.pos[k + 1], this.pos[k + 2]];
  }

  #normals() {
    const { nu, nv, pos } = this;
    const nor = new Float32Array(pos.length);
    const w = nu + 1;
    const sign = this.flip ? -1 : 1;
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const l = (j * w + Math.max(i - 1, 0)) * 3;
        const r = (j * w + Math.min(i + 1, nu)) * 3;
        const d = (Math.max(j - 1, 0) * w + i) * 3;
        const u = (Math.min(j + 1, nv) * w + i) * 3;
        const ax = pos[r] - pos[l];
        const ay = pos[r + 1] - pos[l + 1];
        const az = pos[r + 2] - pos[l + 2];
        const bx = pos[u] - pos[d];
        const by = pos[u + 1] - pos[d + 1];
        const bz = pos[u + 2] - pos[d + 2];
        let nx = ay * bz - az * by;
        let ny = az * bx - ax * bz;
        let nz = ax * by - ay * bx;
        if (this.half && (i === 0 || i === nu)) nz = 0; // smooth across the middle of the car
        const len = Math.hypot(nx, ny, nz) || 1;
        const k = (j * w + i) * 3;
        nor[k] = (sign * nx) / len;
        nor[k + 1] = (sign * ny) / len;
        nor[k + 2] = (sign * nz) / len;
      }
    }
    return nor;
  }

  /**
   * Cuts out the region where f(x, y, z, s, i, j) < 0. s is the distance along the skin.
   * edge: how far the cut edge is folded inwards, so that sheet metal looks solid.
   * inset: moves the whole panel inwards along the normals.
   * edgeLean: moves the folded edge towards the middle of the panel.
   * face: false leaves out the panel itself and keeps the folded edge, like a box without a lid.
   */
  cut(f, { edge = 12, inset = 0, edgeLean = 0, face = true } = {}) {
    const { nu, nv, pos, nor, flip } = this;
    const w = nu + 1;
    const val = new Float32Array(w * (nv + 1));
    for (let j = 0; j <= nv; j++) {
      for (let i = 0; i <= nu; i++) {
        const v = j * w + i;
        const k = v * 3;
        val[v] = f(pos[k], pos[k + 1], pos[k + 2], this.s[i], i, j);
        if (val[v] === 0) val[v] = 1e-4;
      }
    }

    const P = [];
    const N = [];
    const index = [];
    const atVertex = new Map();
    const atEdge = new Map();
    const push = (k0, k1, t) => {
      const p = [0, 0, 0];
      const n = [0, 0, 0];
      for (let c = 0; c < 3; c++) {
        p[c] = pos[k0 * 3 + c] + (pos[k1 * 3 + c] - pos[k0 * 3 + c]) * t;
        n[c] = nor[k0 * 3 + c] + (nor[k1 * 3 + c] - nor[k0 * 3 + c]) * t;
      }
      const l = Math.hypot(...n) || 1;
      P.push(p[0] - (n[0] / l) * inset, p[1] - (n[1] / l) * inset, p[2] - (n[2] / l) * inset);
      N.push(n[0] / l, n[1] / l, n[2] / l);
      return P.length / 3 - 1;
    };
    const vertex = (v) => {
      if (!atVertex.has(v)) atVertex.set(v, push(v, v, 0));
      return atVertex.get(v);
    };
    const crossing = (a, b) => {
      const key = a < b ? a * val.length + b : b * val.length + a;
      if (!atEdge.has(key)) {
        const [lo, hi] = a < b ? [a, b] : [b, a];
        atEdge.set(key, push(lo, hi, val[lo] / (val[lo] - val[hi])));
      }
      return atEdge.get(key);
    };

    const border = []; // directed segments along the cut
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const c = [j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i];
        const inside = c.map((v) => val[v] < 0);
        const count = inside[0] + inside[1] + inside[2] + inside[3];
        if (count === 0) continue;
        const poly = [];
        const tags = []; // 1 when the point lies on the cut
        for (let e = 0; e < 4; e++) {
          const a = c[e];
          const b = c[(e + 1) % 4];
          if (inside[e]) {
            poly.push(vertex(a));
            tags.push(0);
          }
          if (inside[e] !== inside[(e + 1) % 4]) {
            poly.push(crossing(a, b));
            tags.push(1);
          }
        }
        for (let t = 1; face && t < poly.length - 1; t++) {
          if (flip) index.push(poly[0], poly[t + 1], poly[t]);
          else index.push(poly[0], poly[t], poly[t + 1]);
        }
        if (edge > 0) {
          for (let e = 0; e < poly.length; e++) {
            const n = (e + 1) % poly.length;
            if (tags[e] && tags[n]) border.push([poly[e], poly[n]]);
          }
          // The outer rim of the grid itself is also a sheet edge.
          const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
          for (let e = 0; e < 4; e++) {
            const n = (e + 1) % 4;
            if (!inside[e] || !inside[n]) continue;
            const [ia, ja] = corners[e];
            const [ib, jb] = corners[n];
            const onRim = (!this.half && ia === ib && (ia === 0 || ia === nu)) || (ja === jb && (ja === 0 || ja === nv));
            if (onRim) border.push([vertex(c[e]), vertex(c[n])]);
          }
        }
      }
    }
    if (!index.length && !border.length) return new THREE.BufferGeometry();

    // Fold the edge inwards.
    for (const [a, b] of border) {
      const pa = P.slice(a * 3, a * 3 + 3);
      const pb = P.slice(b * 3, b * 3 + 3);
      const na = N.slice(a * 3, a * 3 + 3);
      const nb = N.slice(b * 3, b * 3 + 3);
      const d = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]];
      let o = [d[1] * na[2] - d[2] * na[1], d[2] * na[0] - d[0] * na[2], d[0] * na[1] - d[1] * na[0]];
      const l = Math.hypot(...o);
      if (l < 1e-6) continue;
      const s = (flip ? -1 : 1) / l;
      o = o.map((v) => v * s);
      const base = P.length / 3;
      const back = (p, n) => p.map((v, c) => v - n[c] * edge - o[c] * edgeLean);
      P.push(...pa, ...pb, ...back(pb, nb), ...back(pa, na));
      for (let q = 0; q < 4; q++) N.push(...o);
      if (flip) index.push(base, base + 1, base + 2, base, base + 2, base + 3);
      else index.push(base, base + 2, base + 1, base, base + 3, base + 2);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setIndex(index);
    return g;
  }
}

/**
 * A narrow frame along a closed outline on a skin, with crisp edges whatever the grid.
 * place(a, b, inset) => { p } puts a point of the outline on the skin.
 * grow: how far outside the outline the frame starts. lift: how far it stands proud.
 */
export function frameOn(place, outline, { width = 10, depth = 8, grow = 0, lift = 0, step = 14 } = {}) {
  const pts = evenly(outline, step, true);
  const n = pts.length;
  const area = pts.reduce((sum, p, i) => sum + p[0] * pts[(i + 1) % n][1] - pts[(i + 1) % n][0] * p[1], 0);
  const sign = area > 0 ? 1 : -1;
  const at = (i, out, inset) => {
    const a = pts[(i + n - 1) % n];
    const b = pts[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return place(pts[i][0] + ((b[1] - a[1]) / l) * out * sign, pts[i][1] - ((b[0] - a[0]) / l) * out * sign, inset).p;
  };
  return loft(pts.map((_, i) => [at(i, grow, -lift), at(i, grow - width, -lift), at(i, grow - width, depth), at(i, grow, depth)]), { loop: true, crease: 35 });
}

/** A skin from a height function over a rectangle: point(u, v) => [x, y, z]. */
export function skinFrom(point, nu, nv, opts) {
  const pos = new Float32Array((nu + 1) * (nv + 1) * 3);
  let k = 0;
  for (let j = 0; j <= nv; j++) {
    for (let i = 0; i <= nu; i++) {
      const p = point(i / nu, j / nv);
      pos[k++] = p[0];
      pos[k++] = p[1];
      pos[k++] = p[2];
    }
  }
  return new Skin(pos, nu, nv, opts);
}
