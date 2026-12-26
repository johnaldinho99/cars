// A skin is one smooth body surface sampled on a grid. Panels are cut out of it
// with signed distance functions, so neighbouring panels always line up and
// share the same surface normals.
import * as THREE from 'three';
import { dim, evenly, loft } from './shapes.js';

export class Skin {
  /**
   * @param {Float32Array} pos (nu + 1) * (nv + 1) points, rows of constant v
   * @param {object} opts flip: turn the normals around. half: the skin is the left
   *   half of a symmetric surface, whose first and last columns lie on z = 0.
   *   measure: how far up (0..1) the distance s along the surface is measured.
   *   s: the distance for every column, when it is known already.
   */
  constructor(pos, nu, nv, { flip = false, half = false, measure = 0.5, s } = {}) {
    this.nu = nu;
    this.nv = nv;
    this.pos = pos;
    this.flip = flip;
    this.half = half;
    this.nor = this.#normals();
    // Distance along the surface for every column.
    this.s = Float32Array.from(s ?? new Float32Array(nu + 1));
    if (s) return;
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

  /** The number of the grid point nearest to a side-view position, found in squares of 40 mm from there and outwards. */
  #nearest(x, y) {
    const { pos } = this;
    const size = 40;
    const cell = (cx, cy) => cx * 1e4 + cy;
    if (!this.squares) {
      this.squares = new Map();
      for (let k = 0; k < pos.length; k += 3) {
        const key = cell(Math.floor(pos[k] / size), Math.floor(pos[k + 1] / size));
        if (!this.squares.has(key)) this.squares.set(key, []);
        this.squares.get(key).push(k);
      }
    }
    const [cx, cy] = [Math.floor(x / size), Math.floor(y / size)];
    let best = 0;
    let d = Infinity;
    // What is left after `ring` squares in every direction is at least that far away.
    for (let ring = 0; ring < 400 && d > ((ring - 1) * size) ** 2; ring++) {
      for (let i = -ring; i <= ring; i++) {
        for (let j = -ring; j <= ring; j += Math.abs(i) === ring ? 1 : 2 * ring) {
          for (const k of this.squares.get(cell(cx + i, cy + j)) ?? []) {
            const e = (pos[k] - x) ** 2 + (pos[k + 1] - y) ** 2;
            if (e < d || (e === d && k < best)) [d, best] = [e, k];
          }
        }
      }
    }
    return best / 3;
  }

  /** Point and outward direction at a side-view position, between the grid points. */
  facing(x, y, inset = 0) {
    const { nu, nv } = this;
    const k = this.#nearest(x, y);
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

  /**
   * Lets a shape that lies on the skin reflect the light as the skin does, where the two run within `limit` degrees.
   * at(x, y, z) gives the outward direction there. It has to be given for a skin that cannot be read from the side.
   */
  shine(g, limit = 15, at = (x, y) => this.facing(x, y).n) {
    const [p, n] = [g.attributes.position.array, g.attributes.normal.array];
    const least = Math.cos((limit * Math.PI) / 180);
    const seen = new Map();
    for (let k = 0; k < p.length; k += 3) {
      const key = `${p[k].toFixed(1)} ${p[k + 1].toFixed(1)} ${p[k + 2].toFixed(1)}`;
      if (!seen.has(key)) seen.set(key, at(p[k], p[k + 1], p[k + 2]));
      const m = seen.get(key);
      if (n[k] * m[0] + n[k + 1] * m[1] + n[k + 2] * m[2] > least) for (let c = 0; c < 3; c++) n[k + c] = m[c];
    }
    return g;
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
    this.squares = null; // the points have moved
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
   * rim: false folds only the cut edges, not those of the skin itself, where another piece goes on.
   * roll: radius of a rounded edge outside the cut. Add it to f to keep the panel's size.
   */
  cut(f, { edge = 12, inset = 0, edgeLean = 0, face = true, rim = true, roll = 0 } = {}) {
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
    /** Where f is 0 between two points of the grid. Near a corner of the shape f has a kink, so a straight line is not enough. */
    const zero = (a, b) => {
      const mix = (t, k) => pos[a * 3 + k] + (pos[b * 3 + k] - pos[a * 3 + k]) * t;
      const [ia, ib, ja, jb] = [a % w, b % w, Math.floor(a / w), Math.floor(b / w)];
      let [t0, f0, t1, f1] = [0, val[a], 1, val[b]];
      let t = f0 / (f0 - f1);
      for (let n = 0; n < 8 && t1 - t0 > 0.004; n++) {
        const here = f(mix(t, 0), mix(t, 1), mix(t, 2), this.s[ia] + (this.s[ib] - this.s[ia]) * t, ia + (ib - ia) * t, ja + (jb - ja) * t);
        if (Math.abs(here) < 0.02) break;
        // Halve the value at the end that stays, or that end would never move.
        if (here < 0 === f0 < 0) [t0, f0, f1] = [t, here, f1 / 2];
        else [t1, f1, f0] = [t, here, f0 / 2];
        t = t0 + ((t1 - t0) * f0) / (f0 - f1);
      }
      return t;
    };
    const crossing = (a, b) => {
      const [lo, hi] = a < b ? [a, b] : [b, a];
      const key = lo * val.length + hi;
      if (!atEdge.has(key)) {
        const t = zero(lo, hi);
        atEdge.set(key, [push(lo, hi, t), t]);
      }
      return atEdge.get(key);
    };

    /**
     * The corner of the cut inside a cell, where two straight pieces of it meet, as shares of the cell. The
     * cut crosses the cell's edge in a and b. Without this a corner would be cut off between them.
     */
    const cornerIn = (i, j, c, a, b) => {
      const place = (u, v) => {
        const share = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v];
        return [0, 1, 2].map((k) => c.reduce((sum, q, n) => sum + pos[q * 3 + k] * share[n], 0));
      };
      const probe = (u, v) => f(...place(u, v), this.s[i] + (this.s[i + 1] - this.s[i]) * u, i + u, j + v);
      const chord = Math.abs(probe((a[0] + b[0]) / 2, (a[1] + b[1]) / 2));
      if (!(chord > 0.03 * Math.max(...c.map((v) => Math.abs(val[v]))))) return null;
      const slope = ([u, v]) => {
        const [u0, u1, v0, v1] = [Math.max(u - 0.04, 0), Math.min(u + 0.04, 1), Math.max(v - 0.04, 0), Math.min(v + 0.04, 1)];
        return [(probe(u1, v) - probe(u0, v)) / (u1 - u0), (probe(u, v1) - probe(u, v0)) / (v1 - v0)];
      };
      const [g, h] = [slope(a), slope(b)];
      const det = g[0] * h[1] - g[1] * h[0];
      if (!(Math.abs(det) > 0.15 * Math.hypot(...g) * Math.hypot(...h))) return null;
      const [p, q] = [g[0] * a[0] + g[1] * a[1], h[0] * b[0] + h[1] * b[1]];
      const at = [(p * h[1] - g[1] * q) / det, (g[0] * q - p * h[0]) / det];
      if (Math.abs(probe(...at)) > 0.3 * chord) return null;
      const [di, dj] = at.map((v) => (v < 0 ? -1 : v > 1 ? 1 : 0));
      if (!di && !dj) return at;
      // The tip may stick out into the next cell, over a side with both its ends cut away. If that whole cell is cut
      // away nothing else draws the tip there.
      if ((di && dj) || at.some((v) => v < -1 || v > 2)) return null;
      const next = [i + di, j + dj];
      if (next[0] < 0 || next[0] >= nu || next[1] < 0 || next[1] >= nv) return null;
      const first = next[1] * w + next[0];
      return [first, first + 1, first + w, first + w + 1].every((v) => val[v] >= 0) ? at : null;
    };
    const within = (c, [u, v]) => {
      const share = [(1 - u) * (1 - v), u * (1 - v), u * v, (1 - u) * v];
      const mix = (list) => [0, 1, 2].map((k) => c.reduce((sum, q, n) => sum + list[q * 3 + k] * share[n], 0));
      const [p, n] = [mix(pos), mix(nor)];
      const l = Math.hypot(...n) || 1;
      P.push(...p.map((q, k) => q - (n[k] / l) * inset));
      N.push(...n.map((q) => q / l));
      return P.length / 3 - 1;
    };

    const CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];
    const border = []; // directed segments along the cut
    for (let j = 0; j < nv; j++) {
      for (let i = 0; i < nu; i++) {
        const c = [j * w + i, j * w + i + 1, (j + 1) * w + i + 1, (j + 1) * w + i];
        const inside = c.map((v) => val[v] < 0);
        const count = inside[0] + inside[1] + inside[2] + inside[3];
        if (count === 0) continue;
        const poly = [];
        const tags = []; // 1 when the point lies on the cut
        const crossed = []; // where, as shares of the cell
        for (let e = 0; e < 4; e++) {
          const a = c[e];
          const b = c[(e + 1) % 4];
          if (inside[e]) {
            poly.push(vertex(a));
            tags.push(0);
          }
          if (inside[e] !== inside[(e + 1) % 4]) {
            const [point, share] = crossing(a, b);
            poly.push(point);
            tags.push(1);
            const t = a < b ? share : 1 - share;
            const [p, q] = [CORNERS[e], CORNERS[(e + 1) % 4]];
            crossed.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]);
          }
        }
        const corner = crossed.length === 2 && cornerIn(i, j, c, ...crossed);
        if (corner) {
          // It goes first, between the two crossings: from there the whole of the cell's piece can be seen.
          const e = tags.findIndex((tag, k) => tag && tags[(k + 1) % tags.length]);
          for (const list of [poly, tags]) list.push(...list.splice(0, e + 1));
          poly.unshift(within(c, corner));
          tags.unshift(1);
        }
        for (let t = 1; face && t < poly.length - 1; t++) {
          if (flip) index.push(poly[0], poly[t + 1], poly[t]);
          else index.push(poly[0], poly[t], poly[t + 1]);
        }
        if (edge > 0) {
          for (let e = 0; e < poly.length; e++) {
            const n = (e + 1) % poly.length;
            if (tags[e] && tags[n]) border.push([poly[e], poly[n], true]);
          }
          // The outer rim of the grid itself is also a sheet edge.
          const corners = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]];
          for (let e = 0; rim && e < 4; e++) {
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

    // Fold the edge inwards. It gets darker the further in it goes.
    const light = new Array(P.length / 3).fill(255);
    const quad = (a, b, c, d) => (flip ? index.push(a, b, c, a, c, d) : index.push(a, c, b, a, d, c));
    if (roll) {
      const rounded = border.filter(([, , onCut]) => onCut);
      const next = new Map(rounded);
      const before = new Map(rounded.map(([a, b]) => [b, a]));
      const at = (list, v) => list.slice(v * 3, v * 3 + 3);
      /** The point on the edge a few millimetres away, so that short pieces do not turn the direction. */
      const beyond = (v, way) => {
        let q = v;
        for (let far = 0; far < 5 && way.has(q) && (q !== v || !far);) {
          const [p, r] = [at(P, q), at(P, way.get(q))];
          far += Math.hypot(p[0] - r[0], p[1] - r[1], p[2] - r[2]) + 1e-3;
          q = way.get(q);
        }
        return at(P, q);
      };
      // How far out, how far in, the share of the normal that points outwards, light.
      const steps = [[0.5, 0.134, 0.5, 255], [0.866, 0.5, 0.866, 235], [1, 1, 1, 140], [1, 1 + 2.5 / roll, 1, 40], [1, edge / roll, 1, 5]];
      const row = new Map();
      for (const v of new Set([...next.keys(), ...before.keys()])) {
        const [p, n, a, b] = [at(P, v), at(N, v), beyond(v, before), beyond(v, next)];
        const d = b.map((q, c) => q - a[c]);
        const o = [d[1] * n[2] - d[2] * n[1], d[2] * n[0] - d[0] * n[2], d[0] * n[1] - d[1] * n[0]];
        const l = (flip ? -1 : 1) * (Math.hypot(...o) || 1);
        row.set(v, P.length / 3);
        for (const [out, deep, turn, shade] of steps) {
          P.push(...p.map((q, c) => q + (o[c] / l) * out * roll - n[c] * deep * roll));
          N.push(...n.map((q, c) => q * Math.sqrt(1 - turn * turn) + (o[c] / l) * turn));
          light.push(shade);
        }
      }
      for (const [a, b] of rounded) {
        const [ra, rb] = [row.get(a), row.get(b)];
        quad(a, b, rb, ra);
        for (let k = 0; k < steps.length - 1; k++) quad(ra + k, rb + k, rb + k + 1, ra + k + 1);
      }
    }
    for (const [a, b, onCut] of border) {
      if (roll && onCut) continue;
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
      light.push(70, 70, 6, 6);
      quad(base, base + 1, base + 2, base + 3);
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    if (border.length) g.setAttribute('shade', new THREE.BufferAttribute(Uint8Array.from(light), 1, true));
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

/**
 * A strip laid along a line on a skin, such as the trim round a window or the lip of a wheel
 * arch. The cross section stays crisp whatever the grid is.
 * place(x, y, inset) => { p, n } puts a point on the skin. line: [x, y, ...more numbers].
 * lanes: the cross section from one side to the other, as [distance to the right of the line,
 * height over the skin, light] or as a function of a point of the line that gives them. Light
 * is 1 unless given, and close to 0 for a lane that lies down in a gap.
 * keep: the strip is cut off where keep(x, y) is not negative.
 * Returns one geometry for each stretch of the line that is left.
 */
export function stripOn(place, line, lanes, { keep = () => -1, step = 12, closed = false, crease = 30 } = {}) {
  const pts = evenly(line, step, closed);
  const n = pts.length;
  const total = closed ? n : n - 1;
  const right = pts.map((_, i) => {
    const a = pts[closed ? (i + n - 1) % n : Math.max(i - 1, 0)];
    const b = pts[closed ? (i + 1) % n : Math.min(i + 1, n - 1)];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
  });
  /** Place in the side view, and height, of a lane at a distance t in steps along the line. */
  const flat = (lane, t) => {
    const [i, f] = [Math.floor(t), t % 1];
    const mix = (list) => (f ? list[i % n].map((v, c) => v + (list[(i + 1) % n][c] - v) * f) : list[i % n]);
    const q = mix(pts);
    const [dx, dy] = mix(right);
    const [d, h, light = 1] = typeof lane === 'function' ? lane(q) : lane;
    return [q[0] + dx * d, q[1] + dy * d, h, light];
  };
  const runs = lanes.map((lane) => {
    let v = Array.from({ length: n }, (_, i) => keep(...flat(lane, i)));
    // On a closed line, start in a gap so that no stretch is cut in two.
    const first = closed ? Math.max(v.findIndex((q) => q >= 0), 0) : 0;
    v = Array.from({ length: total + 1 }, (_, k) => v[(first + k) % n]);
    const out = [];
    let from = v[0] < 0 ? 0 : null;
    for (let k = 0; k < total; k++) {
      if (v[k] < 0 === v[k + 1] < 0) continue;
      const t = k + v[k] / (v[k] - v[k + 1]);
      if (from === null) from = t;
      else {
        out.push([first + from, first + t]);
        from = null;
      }
    }
    if (from !== null) out.push([first + from, first + total]);
    return out;
  });
  const wide = lanes.map((lane) => flat(lane, 0)).map(([x, y], i, all) => (i ? Math.hypot(x - all[i - 1][0], y - all[i - 1][1]) : 0));
  const face = wide.indexOf(Math.max(...wide));
  return Array.from({ length: Math.min(...runs.map((r) => r.length)) }, (_, r) => {
    const count = Math.max(2, ...runs.map((q) => Math.ceil(q[r][1] - q[r][0])));
    const rows = lanes.map((lane, l) => Array.from({ length: count + 1 }, (_, k) => {
      const [x, y, h, light] = flat(lane, runs[l][r][0] + ((runs[l][r][1] - runs[l][r][0]) * k) / count);
      return { ...place(x, y, -h), light };
    }));
    // Turn the widest side of the strip outwards.
    const m = count >> 1;
    const [a, b, c] = [rows[face - 1][m].p, rows[face - 1][m + 1].p, rows[face][m].p];
    const [u, w] = [b, c].map((q) => q.map((v, i) => v - a[i]));
    const out = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
    const outwards = out.reduce((sum, v, i) => sum + v * rows[face][m].n[i], 0) > 0;
    if (!outwards) rows.reverse();
    const g = loft(rows.map((row) => row.map((q) => q.p)), { closed: false, crease });
    if (rows.every((row) => row.every((q) => q.light === 1))) return g;
    // The corners come in sixes, two triangles in each square between a lane and the next.
    return dim(g, (x, y, z, k) => {
      const [square, corner] = [Math.floor(k / 6), k % 6];
      return rows[Math.floor(square / count) + [0, 0, 1, 0, 1, 1][corner]][(square % count) + [0, 1, 1, 0, 1, 0][corner]].light;
    });
  });
}

/**
 * A panel between two lines on a skin, for shapes that are narrow or have to be crisp.
 * pairs: one place on each line at a time, [a, b]. step: how far apart the sections are.
 * lanes: the cross section, as [how far across from 0 to 1, height over the skin, light] or as a
 * function of a place on each line that gives them. light: how much light the lane gets, 1 if left out.
 */
export function panelOn(place, pairs, lanes, { step = 10, closed = false, caps = true, crease = 32 } = {}) {
  const n = pairs[0][0].length;
  const rows = evenly(pairs.map(([a, b]) => [...a, ...b]), step).map((q) => [q.slice(0, n), q.slice(n)]);
  const lights = [];
  const sections = rows.map(([a, b]) => lanes.map((lane) => {
    const [t, h, light = 1] = typeof lane === 'function' ? lane(a, b) : lane;
    lights.push(light);
    return place(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, -h).p;
  }));
  const g = loft(sections, { closed, caps, crease });
  if (lights.every((light) => light === 1)) return g;
  // The corners come in sixes, two triangles in each square between a section and the next, and last the ends.
  const m = lanes.length;
  const wide = closed ? m : m - 1;
  return dim(g, (x, y, z, k) => {
    const [s, i] = [Math.floor(k / 6 / wide), Math.floor(k / 6) % wide];
    if (s >= sections.length - 1) return 0.5;
    const corners = [[s, i], [s, (i + 1) % m], [s + 1, (i + 1) % m], [s + 1, i]];
    const far = corners.map(([q, l]) => Math.hypot(...sections[q][l].map((v, c) => v - [x, y, z][c])));
    const [q, l] = corners[far.indexOf(Math.min(...far))];
    return lights[q * m + l];
  });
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
