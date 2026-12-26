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
  /** @param {HTMLCanvasElement} canvas @param {object} on callbacks: pick(part), hover(part, x, y), draw() after each picture */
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
    Object.assign(this.controls, { enableDamping: true, dampingFactor: 0.09, minDistance: 0.15, maxDistance: 32, zoomToCursor: true, rotateSpeed: 0.8 });
    this.controls.addEventListener('change', () => {
      if (this.model) this.#shade();
      this.invalidate();
    });
    // What is picked has the same colour here as on the rest of the page.
    this.accent = new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue('--accent').trim());
    this.lines = new Linework(this.renderer, this.accent);
    this.mode = 'color';
    this.amount = 0;
    this.hidden = new Set(); // switched-off systems
    this.only = null; // a single part shown on its own
    this.picked = null;
    this.hovered = null;
    this.meshes = [];
    this.moving = true;
    this.follow = true; // keeps everything in the picture, until someone zooms or pans
    this.chasing = false;
    // Shows the picked part through whatever is in front of it.
    this.through = new THREE.MeshBasicMaterial({ color: this.accent, transparent: true, opacity: 0.3, depthFunc: THREE.GreaterDepth, depthWrite: false, toneMapped: false });
    this.#pointer();
    new ResizeObserver(() => this.resize()).observe(canvas);
    this.resize();
  }

  /** Shows a car built with the kit, without the systems in hidden. */
  setModel(model, { paint, hidden = [] } = {}) {
    this.clear();
    this.model = model;
    this.hidden = new Set(hidden);
    this.shadows = { value: 1 };
    this.materials = createMaterials({ paint, shadows: this.shadows });
    this.ghost = new THREE.MeshPhysicalMaterial({ color: '#8fa3b0', transparent: true, opacity: 0.09, depthWrite: false, roughness: 0.4, side: THREE.DoubleSide, forceSinglePass: true });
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
    this.anchors = new Map(); // the point on each part that its number points to
    this.scene.add(model.root);
    model.root.updateMatrixWorld(true);
    const size = new THREE.Box3().setFromObject(model.root);
    const s = size.getSize(new THREE.Vector3());
    const c = size.getCenter(new THREE.Vector3());
    this.shadow = floorShadow(s.x, s.z * 0.9);
    this.shadow.position.set(c.x, size.min.y + 0.002, c.z);
    this.scene.add(this.shadow);
    this.#dress();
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
    // Twice the pixels even on an ordinary screen makes fine edges smooth, up to what a 4K picture costs.
    const ratio = Math.max(Math.min(window.devicePixelRatio || 1, 2), Math.min(2, Math.sqrt(8e6 / (w * h))));
    this.renderer.setPixelRatio(ratio);
    this.renderer.setSize(w, h, false);
    this.lines.resize(Math.round(w * ratio), Math.round(h * ratio), ratio);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.chasing = this.follow;
    // The canvas is empty now, so there must be a picture before the page is shown.
    this.moving = true;
    this.#draw(performance.now());
  }

  // ---- what is shown ----

  explode(amount) {
    this.amount = amount;
    this.model.explode(amount);
    this.chasing = this.follow;
    this.shadow.material.opacity = Math.max(0, 1 - amount * 3);
    this.#shade();
    this.invalidate();
  }

  /**
   * What lies inside is dark, but only as long as the car is assembled and closed. Seen from
   * below the ground it is lit as on a lift.
   */
  #shade() {
    const closed = this.mode !== 'xray' && !this.only && !this.hidden.has('kaross');
    const below = THREE.MathUtils.smoothstep(-this.camera.position.y, 0, 1);
    this.shadows.value = closed ? Math.max(0, 1 - this.amount * 8) * (1 - 0.85 * below) : 0;
  }

  setMode(mode) {
    this.mode = mode;
    this.#dress();
  }

  setHidden(systems) {
    this.hidden = new Set(systems);
    this.chasing = this.follow;
    this.#dress();
  }

  /** Shows one part on its own, in its own colours, or the whole car again. */
  setOnly(part) {
    this.only = part;
    this.#dress();
  }

  pick(part) {
    this.picked = part;
    this.#dress();
  }

  hover(part) {
    if (part === this.hovered) return;
    this.hovered = part;
    this.invalidate();
  }

  shown(part) {
    return this.only ? part === this.only : part.systems.some((s) => !this.hidden.has(s));
  }

  #dress() {
    if (!this.model) return;
    for (const part of this.model.parts) {
      part.object.visible = this.shown(part);
      const body = part.cover || part.systems.some((s) => SHELL.has(s));
      for (const mesh of part.object.children) mesh.material = this.mode === 'xray' && body && part !== this.picked ? this.ghost : this.materials[mesh.userData.material];
    }
    this.#shade();
    this.shadow.visible = this.mode !== 'lines' && !this.only && !this.hidden.has('kaross') && !this.hidden.has('hjul');
    this.invalidate();
  }

  // ---- camera ----

  /** The box around each part that is shown right now, in metres. */
  bounds() {
    const shown = this.model.parts.filter((p) => this.shown(p));
    return (shown.length ? shown : this.model.parts).map((p) => this.#box(p));
  }

  #box(part) {
    return this.boxes.get(part).clone().translate(part.object.position).applyMatrix4(this.model.root.matrixWorld);
  }

  /** Goes out to where everything is seen, unless all of the part is in the picture already. */
  bringIn(part) {
    const { projectionMatrix, matrixWorldInverse } = this.camera;
    const picture = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(projectionMatrix, matrixWorldInverse));
    const { min, max } = this.#box(part);
    const inside = [min.x, max.x].every((x) => [min.y, max.y].every((y) => [min.z, max.z].every((z) => picture.containsPoint(new THREE.Vector3(x, y, z)))));
    if (!inside) this.view('here');
  }

  /** Looks at everything that is shown from a given side, or from where the camera is now. */
  view(name, animate = true) {
    const dir = VIEWS[name] ? new THREE.Vector3(...VIEWS[name]).normalize() : this.#direction();
    this.frame(this.bounds(), dir, animate);
    this.follow = true;
  }

  /** Moves the camera so that a box, or a list of them, just fills the picture. */
  frame(boxes, dir = this.#direction(), animate = true) {
    const { position, target } = this.#fit([boxes].flat(), dir);
    this.follow = this.chasing = false;
    this.#fly(position, target, animate ? 650 : 0);
  }

  /**
   * Goes this many times closer, or further away when it is less than one. The picked part, or
   * else the middle, stays where it is in the picture.
   */
  zoom(times) {
    const { position, target } = this.flight ? this.goal : { position: this.camera.position, target: this.controls.target };
    const still = this.#inPicture(this.picked) ? this.#spot(this.picked) : target.clone();
    const { minDistance, maxDistance } = this.controls;
    const [near, far] = [Math.min(position.distanceTo(still), position.distanceTo(target)), position.distanceTo(target)];
    const k = THREE.MathUtils.clamp(1 / times, Math.min(1, minDistance / near), Math.max(1, maxDistance / far));
    const move = (p) => p.clone().sub(still).multiplyScalar(k).add(still);
    this.follow = this.chasing = false;
    this.#fly(move(position), move(target), 260);
  }

  #direction() {
    return this.camera.position.clone().sub(this.controls.target).normalize();
  }

  /** Where the camera must be to just see all boxes from a direction. */
  #fit(boxes, dir) {
    const right = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), dir).normalize();
    const up = new THREE.Vector3().crossVectors(dir, right).normalize();
    const tan = Math.tan((this.camera.fov * Math.PI) / 360) * 0.94; // leaves a little air
    const [tx, ty] = [tan * this.camera.aspect, tan];
    const edge = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity };
    const p = new THREE.Vector3();
    let near = -Infinity;
    let far = Infinity;
    for (const box of boxes) {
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
    return { position: at(distance), target: at((near + far) / 2) };
  }

  /** Glides towards the distance where everything fits, without changing the angle. */
  #glide(now) {
    const { position, target } = this.#fit(this.bounds(), this.#direction());
    const k = 1 - Math.exp(-Math.min(50, now - (this.lastDraw ?? now) || 16) / 90);
    this.camera.position.lerp(position, k);
    this.controls.target.lerp(target, k);
    if (this.camera.position.distanceTo(position) < 0.004) this.chasing = false;
    this.invalidate();
  }

  /** Where a part is on the canvas, in CSS pixels, or null if it is behind the camera. */
  locate(part) {
    const p = this.#spot(part).project(this.camera);
    return p.z < 1 ? [((p.x + 1) / 2) * this.canvas.clientWidth, ((1 - p.y) / 2) * this.canvas.clientHeight] : null;
  }

  #inPicture(part) {
    const [x, y] = (part && this.shown(part) && this.locate(part)) || [-1, -1];
    return x >= 0 && y >= 0 && x <= this.canvas.clientWidth && y <= this.canvas.clientHeight;
  }

  /** The point in the room that the number of a part points to. */
  #spot(part) {
    if (!this.anchors.has(part)) this.anchors.set(part, this.#anchor(part));
    return this.anchors.get(part).clone().add(part.object.position).applyMatrix4(this.model.root.matrixWorld);
  }

  /** The point on the surface that is nearest to the middle of the part. */
  #anchor(part) {
    const middle = this.boxes.get(part).getCenter(new THREE.Vector3());
    const best = new THREE.Vector3();
    const v = new THREE.Vector3();
    let least = Infinity;
    for (const { geometry } of part.object.children) {
      const { position } = geometry.attributes;
      for (let i = 0; i < position.count; i++) {
        const d = v.fromBufferAttribute(position, i).distanceToSquared(middle);
        if (d < least) [least] = [d, best.copy(v)];
      }
    }
    return best;
  }

  #fly(position, target, ms) {
    const p0 = this.camera.position.clone();
    const t0 = this.controls.target.clone();
    const start = performance.now();
    this.goal = { position, target };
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
      return ray.intersectObjects(this.model.parts.filter((p) => p.object.visible).map((p) => p.object), true)[0] ?? null;
    };
    const partOf = (hit) => hit?.object.parent.userData.part ?? null;
    const letGo = () => (this.follow = this.chasing = false);
    this.canvas.addEventListener('wheel', letGo, { passive: true });
    this.canvas.addEventListener('touchstart', (e) => e.touches.length > 1 && letGo(), { passive: true });
    this.canvas.addEventListener('pointerdown', (e) => {
      down = [e.clientX, e.clientY];
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) letGo(); // pans
    });
    this.canvas.addEventListener('pointerup', (e) => {
      if (down && !e.button && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < 5) {
        const hit = find(e);
        const part = partOf(hit);
        // The number points at the spot that was clicked.
        if (part) this.anchors.set(part, part.object.worldToLocal(hit.point.clone()));
        this.on.pick?.(part);
      }
      down = null;
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (e.buttons || e.pointerType === 'touch' || performance.now() - last < 45) return;
      last = performance.now();
      const part = partOf(find(e));
      this.hover(part);
      this.on.hover?.(part, e.clientX, e.clientY);
    });
    this.canvas.addEventListener('pointerleave', () => {
      this.hover(null);
      this.on.hover?.(null);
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
    this.moving = this.controls.update() || this.moving;
    if (this.flight) this.flight(now);
    else if (this.chasing) this.#glide(now);
    this.lastDraw = this.chasing || this.flight ? now : null;
    const { moving } = this;
    this.moving = false;
    if (this.mode === 'lines') {
      const number = (part) => (part && part !== this.only ? part.number : 0);
      if (this.lines.render(this.scene, this.camera, this.meshes, { moving, picked: number(this.picked), hover: number(this.hovered) })) this.#request();
    } else this.#drawColour();
    this.on.draw?.();
  }

  #drawColour() {
    const { renderer, scene, camera, picked } = this;
    const lit = new Set([this.hovered, picked].filter((part) => part && part !== this.only));
    const own = new Map();
    for (const part of lit) {
      for (const mesh of part.object.children) {
        own.set(mesh, mesh.material);
        mesh.material = mesh.material.clone();
        mesh.material.onBeforeCompile = own.get(mesh).onBeforeCompile;
        mesh.material.emissive.copy(this.accent);
        mesh.material.emissiveIntensity = part === picked ? 0.5 : 0.22;
      }
    }
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
    for (const [mesh, material] of own) {
      mesh.material.dispose();
      mesh.material = material;
    }
    if (!lit.has(picked) || !picked.object.visible) return;
    for (const mesh of picked.object.children) mesh.material = this.through;
    renderer.autoClear = false;
    renderer.render(picked.object, camera);
    renderer.autoClear = true;
    for (const mesh of picked.object.children) mesh.material = own.get(mesh);
  }
}
