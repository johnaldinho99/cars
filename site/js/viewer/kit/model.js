// A car as a tree of assemblies and parts. Every part knows how far it moves when
// the car is pulled apart: first together with its assembly, then on its own.
import * as THREE from 'three';
import { dim, merge, mirror, turned } from './shapes.js';

const ease = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));
/** When each level of the tree moves, for paths with 1, 2 or 3 levels. */
const STAGES = {
  1: [[0, 1]],
  2: [[0, 0.62], [0.34, 1]],
  3: [[0, 0.5], [0.24, 0.76], [0.5, 1]],
};

const each = (body, change) => Object.fromEntries(Object.entries(body).map(([m, geo]) => [m, change(merge(geo))]));

export class CarModel {
  /** @param {function} light (x, y, z, system, ny) => how much daylight a place on the assembled car gets, 0 to 1. ny is 1 where the surface faces up and -1 where it faces down. */
  constructor({ light = null } = {}) {
    this.light = light;
    this.root = new THREE.Group();
    this.root.scale.setScalar(0.001); // modelled in millimetres
    this.parts = [];
    this.byId = new Map();
  }

  /**
   * An assembly of parts.
   * @param {string} system which filter the parts belong to; a part can name one more
   * @param {number[]} ex how far the whole assembly moves, [x, y, z] in mm
   */
  group(system, ex = [0, 0, 0], parent = null) {
    const model = this;
    const chain = [...(parent?.chain ?? []), ex];
    const g = {
      system,
      chain,
      /**
       * @param {object} body geometry per material: { steel: g, rubber: [g, g] }
       * @param {object} opts ex, info, page, book, system, and cover for a part that hides
       *   others and should turn to mist in the x-ray mode
       */
      add(id, name, body, opts = {}) {
        return model.#add(g, id, name, body, opts);
      },
      /** The same part on both sides of the car. Model it on the left (z > 0). */
      pair(id, name, body, { ex: v = [0, 0, 0], ...opts } = {}) {
        model.#add(g, `${id}_v`, `${name}, vänster`, body, { ...opts, ex: v });
        model.#add(g, `${id}_h`, `${name}, höger`, each(body, mirror), { ...opts, ex: [v[0], v[1], -v[2]] });
      },
      group(sub, own) {
        return model.group(own ?? system, sub, g);
      },
    };
    return g;
  }

  /**
   * A left and a right assembly that move in mirrored directions. Model the left one. The right one is its mirror
   * image, or with `turn` the same part turned round a post at that x, so that text on it still reads the right way.
   */
  sides(system, ex, parent = null) {
    const L = this.group(system, ex, parent?.L ?? parent);
    const R = this.group(system, [ex[0], ex[1], -ex[2]], parent?.R ?? parent);
    const both = {
      L,
      R,
      add(id, name, body, { ex: v = [0, 0, 0], turn = null, ...opts } = {}) {
        L.add(`${id}_v`, `${name}, vänster`, body, { ...opts, ex: v });
        R.add(`${id}_h`, `${name}, höger`, each(body, turn === null ? mirror : (g) => turned(g, turn)), { ...opts, ex: [v[0], v[1], -v[2]] });
      },
      sides: (sub, own) => this.sides(own ?? system, sub, both),
    };
    return both;
  }

  #add(group, id, name, body, { ex = [0, 0, 0], info = '', page = null, book = null, system = null, cover = false } = {}) {
    if (this.byId.has(id)) throw new Error(`Duplicate part id: ${id}`);
    const object = new THREE.Group();
    object.name = id;
    let triangles = 0;
    for (const [material, geo] of Object.entries(body)) {
      const g = merge(geo);
      if (!g.attributes.position?.count) continue;
      if (!g.attributes.shade) dim(g, 1);
      if (this.light) this.#light(g, group.system);
      const mesh = new THREE.Mesh(g);
      mesh.userData.material = material;
      triangles += g.index.count / 3;
      object.add(mesh);
    }
    if (!object.children.length) throw new Error(`Empty part: ${id}`);
    // A generator belongs to the engine as well as to the electrics.
    const systems = [...new Set([system, group.system].filter(Boolean))];
    const part = { id, name, systems, info, page, book, cover, chain: [...group.chain, ex], object, triangles, number: this.parts.length + 1 };
    object.userData.part = part;
    this.parts.push(part);
    this.byId.set(id, part);
    this.root.add(object);
    return part;
  }

  #light(g, system) {
    const [p, n, shade] = ['position', 'normal', 'shade'].map((a) => g.attributes[a].array);
    for (let k = 0; k < shade.length; k++) shade[k] *= this.light(p[k * 3], p[k * 3 + 1], p[k * 3 + 2], system, n[k * 3 + 1]);
  }

  /** Pulls the car apart: 0 is assembled, 1 is fully apart. */
  explode(amount) {
    for (const p of this.parts) {
      const o = p.object.position.set(0, 0, 0);
      const stages = STAGES[p.chain.length] ?? STAGES[3];
      p.chain.forEach((v, i) => {
        const [a, b] = stages[Math.min(i, stages.length - 1)];
        const k = ease((amount - a) / (b - a));
        o.x += v[0] * k;
        o.y += v[1] * k;
        o.z += v[2] * k;
      });
    }
  }
}
