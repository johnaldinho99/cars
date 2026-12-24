// The 3D view: turn, zoom, pull apart, pick parts and switch between colour and lines.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createMaterials } from './kit/materials.js';
import { studioEnvironment, floorShadow } from './studio.js';
import { Linework } from './linework.js';

const CLEAR = new Set(['glass', 'lens']); // see-through in every mode
const SHELL = new Set(['kaross', 'stomme', 'glas', 'belysning']); // turns to mist in the x-ray mode
const VIEWS = {
  start: [-0.78, 0.36, 0.86],
  front: [-1, 0.1, 0.0001],
  back: [1, 0.12, 0.0001],
  left: [0, 0.06, 1],
  right: [0, 0.06, -1],
  top: [0, 1, 0.001],
  below: [0, -1, 0.001],
};

export class Viewer {
  /** @param {HTMLCanvasElement} canvas @param {object} on callbacks: pick(part), hover(part, x, y) */
  constructor(canvas, on = {}) {
    this.canvas = canvas;
    this.on = on;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.scene = new THREE.Scene();
    this.scene.environment = studioEnvironment(this.renderer);
    const sun = new THREE.DirectionalLight(0xffffff, 1.1);
    sun.position.set(-3, 6, 4);
    this.scene.add(sun);
    this.camera = new THREE.PerspectiveCamera(28, 1, 0.05, 80);
    this.controls = new OrbitControls(this.camera, canvas);
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.09, minDistance: 0.35, maxDistance: 32, zoomToCursor: true, rotateSpeed: 0.8 });
    this.controls.addEventListener('change', () => this.invalidate());
    this.lines = new Linework(this.renderer);
    this.mode = 'color';
    this.amount = 0;
    this.hidden = new Set(); // switched-off systems
    this.only = null; // a single part shown on its own
    this.picked = null;
    this.hovered = null;
    this.meshes = [];
    this.moving = true;
    this.#pointer();
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
  }

  /** Shows a car built with the kit. */
  setModel(model, { paint } = {}) {
    this.clear();
    this.model = model;
    this.materials = createMaterials({ paint });
    this.ghost = new THREE.MeshPhysicalMaterial({ color: '#8fa3b0', transparent: true, opacity: 0.09, depthWrite: false, roughness: 0.4, side: THREE.DoubleSide });
    this.boxes = new Map(); // where each part is when the car is assembled
    for (const part of model.parts) {
      const box = new THREE.Box3();
      for (const mesh of part.object.children) {
        mesh.userData.number = part.number;
        mesh.userData.clear = CLEAR.has(mesh.userData.material);
        mesh.material = this.materials[mesh.userData.material];
        mesh.onBeforeRender = () => this.lines.tag(mesh);
        this.meshes.push(mesh);
        mesh.geometry.computeBoundingBox();
        box.union(mesh.geometry.boundingBox);
      }
      this.boxes.set(part, box);
    }
    this.scene.add(model.root);
    model.root.updateMatrixWorld(true);
    const size = new THREE.Box3().setFromObject(model.root);
    const s = size.getSize(new THREE.Vector3());
    const c = size.getCenter(new THREE.Vector3());
    this.shadow = floorShadow(s.x, s.z * 0.9);
    this.shadow.position.set(c.x, 0.002, c.z);
    this.scene.add(this.shadow);
    this.explode(0);
    this.view('start', false);
  }

  clear() {
    if (!this.model) return;
    this.scene.remove(this.model.root, this.shadow);
    for (const m of this.meshes) m.geometry.dispose();
    this.meshes = [];
    this.model = this.picked = this.hovered = this.only = null;
  }

  resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.lines.resize(Math.round(w * ratio), Math.round(h * ratio), ratio);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.invalidate();
  }

  // ---- what is shown ----

  explode(amount) {
    this.amount = amount;
    this.model.explode(amount);
    this.shadow.material.opacity = Math.max(0, 1 - amount * 3);
    this.invalidate();
  }

  setMode(mode) {
    this.mode = mode;
    this.#dress();
  }

  setHidden(systems) {
    this.hidden = new Set(systems);
    this.#dress();
  }

  setOnly(part) {
    this.only = part;
    this.#dress();
  }

  pick(part) {
    this.picked = part;
    this.#dress();
  }

  shown(part) {
    return this.only ? part === this.only : part.systems.some((s) => !this.hidden.has(s));
  }

  #dress() {
    if (!this.model) return;
    for (const part of this.model.parts) {
      part.object.visible = this.shown(part);
      const body = part.systems.some((s) => SHELL.has(s));
      for (const mesh of part.object.children) mesh.material = this.mode === 'xray' && body && part !== this.picked ? this.ghost : this.materials[mesh.userData.material];
    }
    this.shadow.visible = this.mode !== 'lines' && !this.only && !this.hidden.has('kaross') && !this.hidden.has('hjul');
    this.invalidate();
  }

  // ---- camera ----

  /** The box around each part that is shown right now, in metres. */
  bounds() {
    const shown = this.model.parts.filter((p) => this.shown(p));
    return (shown.length ? shown : this.model.parts).map((p) => this.boxes.get(p).clone().translate(p.object.position).applyMatrix4(this.model.root.matrixWorld));
  }

  /** Looks at everything that is shown from a given side, or from where the camera is now. */
  view(name, animate = true) {
    const dir = VIEWS[name] ? new THREE.Vector3(...VIEWS[name]) : this.camera.position.clone().sub(this.controls.target);
    this.frame(this.bounds(), dir.normalize(), animate);
  }

  /** Moves the camera so that a box, or a list of them, just fills the picture. */
  frame(boxes, dir = this.camera.position.clone().sub(this.controls.target).normalize(), animate = true) {
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
    const up = new THREE.Vector3().crossVectors(dir, right).normalize();
    const tan = Math.tan((this.camera.fov * Math.PI) / 360) * 0.94; // leaves a little air
    const [tx, ty] = [tan * this.camera.aspect, tan];
    const edge = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    const p = new THREE.Vector3();
    let near = -Infinity;
    let far = Infinity;
    for (const box of [boxes].flat()) {
      for (let i = 0; i < 8; i++) {
        p.set(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z);
        const [x, y, z] = [p.dot(right), p.dot(up), p.dot(dir)];
        // The edges of the picture, followed back to the plane through the origin.
        edge.x0 = Math.min(edge.x0, x - z * tx);
        edge.x1 = Math.max(edge.x1, x + z * tx);
        edge.y0 = Math.min(edge.y0, y - z * ty);
        edge.y1 = Math.max(edge.y1, y + z * ty);
        near = Math.max(near, z);
        far = Math.min(far, z);
      }
    }
    const distance = Math.max((edge.x1 - edge.x0) / (2 * tx), (edge.y1 - edge.y0) / (2 * ty), near + this.controls.minDistance);
    const at = (z) => new THREE.Vector3().addScaledVector(right, (edge.x0 + edge.x1) / 2).addScaledVector(up, (edge.y0 + edge.y1) / 2).addScaledVector(dir, z);
    this.#fly(at(distance), at((near + far) / 2), animate ? 650 : 0);
  }

  #fly(position, target, ms) {
    const p0 = this.camera.position.clone();
    const t0 = this.controls.target.clone();
    const start = performance.now();
    this.flight = (now) => {
      const k = ms ? Math.min(1, (now - start) / ms) : 1;
      const e = 1 - (1 - k) ** 3;
      this.camera.position.lerpVectors(p0, position, e);
      this.controls.target.lerpVectors(t0, target, e);
      this.camera.lookAt(this.controls.target);
      if (k >= 1) this.flight = null;
      this.invalidate();
    };
    this.invalidate();
  }

  // ---- pointer ----

  #pointer() {
    const ray = new THREE.Raycaster();
    const at = new THREE.Vector2();
    let down = null;
    let last = 0;
    const find = (e) => {
      if (!this.model) return null;
      const r = this.canvas.getBoundingClientRect();
      at.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(at, this.camera);
      const hit = ray.intersectObjects(this.model.parts.filter((p) => p.object.visible).map((p) => p.object), true)[0];
      return hit ? hit.object.parent.userData.part : null;
    };
    this.canvas.addEventListener('pointerdown', (e) => (down = [e.clientX, e.clientY]));
    this.canvas.addEventListener('pointerup', (e) => {
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) this.on.pick?.(find(e));
      down = null;
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.buttons || e.pointerType === 'touch' || performance.now() - last < 45) return;
      last = performance.now();
      const part = find(e);
      if (part !== this.hovered) {
        this.hovered = part;
        this.invalidate();
      }
      this.on.hover?.(part, e.clientX, e.clientY);
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.hovered = null;
      this.on.hover?.(null);
      this.invalidate();
    });
  }

  // ---- drawing, only when something has changed ----

  invalidate() {
    this.moving = true;
    this.#request();
  }

  #request() {
    this.waiting ??= requestAnimationFrame((now) => {
      this.waiting = null;
      this.#draw(now);
    });
  }

  #draw(now) {
    if (!this.model) return;
    this.flight?.(now);
    this.controls.update();
    const moving = this.moving;
    this.moving = false;
    if (this.mode === 'lines') {
      const more = this.lines.render(this.scene, this.camera, this.meshes, { moving, picked: this.picked?.number, hover: this.hovered?.number });
      if (more) this.#request();
      return;
    }
    const lit = [this.hovered, this.picked].filter(Boolean);
    const restore = [];
    for (const part of new Set(lit)) {
      for (const mesh of part.object.children) {
        restore.push([mesh, mesh.material]);
        const m = mesh.material.clone();
        m.emissive.set('#ffb800');
        m.emissiveIntensity = part === this.picked ? 0.42 : 0.2;
        mesh.material = m;
      }
    }
    this.renderer.setRenderTarget(null);
    this.renderer.render(this.scene, this.camera);
    for (const [mesh, material] of restore) {
      mesh.material.dispose();
      mesh.material = material;
    }
  }
}
