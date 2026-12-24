// Line mode: the car as a dashed black and white drawing.
// 1. Every part is drawn into a buffer with its number, surface direction and depth.
// 2. Edges are found where the part, the direction or the depth jumps.
// 3. The edges are dashed along their own direction.
// While the picture stands still, slightly shifted frames are averaged so that the
// lines become as smooth as in print.
import * as THREE from 'three';

const QUAD = 'varying vec2 uv_; void main() { uv_ = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';

const surfaceShader = (glass) => ({
  uniforms: { id: { value: 0 }, front: { value: null }, clippingPlanes: { value: null } },
  vertexShader: 'varying vec3 n; varying float w; void main() { n = normalMatrix * normal; vec4 p = modelViewMatrix * vec4(position, 1.0); w = -p.z; gl_Position = projectionMatrix * p; }',
  fragmentShader: `
    varying vec3 n; varying float w; uniform float id;
    ${glass ? 'uniform sampler2D front;' : ''}
    void main() {
      ${glass ? 'float d = texelFetch(front, ivec2(gl_FragCoord.xy), 0).a; if (d > 0.0 && w > d) discard;' : ''}
      vec3 m = normalize(n) * (gl_FrontFacing ? 1.0 : -1.0);
      gl_FragColor = vec4(m.xy, id, w);
    }`,
  side: THREE.DoubleSide,
});

const EDGE = `
  varying vec2 uv_; uniform sampler2D a; uniform sampler2D b; uniform vec2 px; uniform float width;
  vec3 full(vec2 n) { return vec3(n, sqrt(max(0.0, 1.0 - dot(n, n)))); }
  // How different two points are: x = outline of a part, y = fold within a part.
  vec2 jump(vec4 p, vec4 q) {
    if (p.z != q.z) return vec2(1.0, 0.0);
    if (p.z == 0.0) return vec2(0.0);
    float near = min(p.w, q.w);
    float slope = max(0.12, min(full(p.xy).z, full(q.xy).z));
    float step_ = smoothstep(0.012, 0.03, abs(p.w - q.w) / near * slope);
    float fold = smoothstep(0.10, 0.34, 1.0 - dot(full(p.xy), full(q.xy)));
    return vec2(step_, fold);
  }
  void main() {
    vec4 ca = texture2D(a, uv_); vec4 cb = texture2D(b, uv_);
    vec2 ink = vec2(0.0); vec2 g = vec2(0.0); vec3 J = vec3(0.0);
    for (int k = 0; k < 12; k++) {
      float t = float(k) * 0.5235988;
      vec2 o = vec2(cos(t), sin(t));
      vec2 near = jump(ca, texture2D(a, uv_ + o * px * width));
      near = max(near, 0.8 * jump(cb, texture2D(b, uv_ + o * px * width)));
      ink += near;
      vec2 far = jump(ca, texture2D(a, uv_ + o * px * (width + 2.2)));
      far = max(far, 0.8 * jump(cb, texture2D(b, uv_ + o * px * (width + 2.2))));
      float w = max(far.x, far.y);
      g += w * o; J += w * vec3(o.x * o.x, o.y * o.y, o.x * o.y);
    }
    ink = smoothstep(vec2(0.5), vec2(4.5), ink);
    // Direction across the edge, stored as a doubled angle so that opposite signs agree.
    float across = length(g) > 0.7 ? atan(g.y, g.x) : 0.5 * atan(2.0 * J.z, J.x - J.y);
    gl_FragColor = vec4(max(ink.x, ink.y * 0.72), cos(2.0 * across) * 0.5 + 0.5, sin(2.0 * across) * 0.5 + 0.5, ink.x);
  }`;

const DRAW = `
  varying vec2 uv_; uniform sampler2D edge; uniform sampler2D a; uniform sampler2D b; uniform sampler2D whole; uniform vec2 px; uniform vec2 size;
  uniform vec3 paper; uniform vec3 ink; uniform vec3 mark; uniform float picked; uniform float hover; uniform float dash; uniform float gap; uniform vec2 shift;
  void main() {
    vec4 e = texture2D(edge, uv_);
    vec3 col = paper;
    float id = texture2D(a, uv_).z; float idb = texture2D(b, uv_).z;
    if (picked > 0.0 && (id == picked || idb == picked)) col = mix(paper, mark, 0.42);
    else if (picked > 0.0 && texture2D(whole, uv_).z > 0.0) col = mix(paper, mark, 0.26); // behind something else
    else if (hover > 0.0 && (id == hover || idb == hover)) col = mix(paper, mark, 0.2);
    if (e.x > 0.02) {
      vec2 sum = vec2(0.0);
      for (int y = -2; y <= 2; y++) for (int x = -2; x <= 2; x++) {
        vec4 s = texture2D(edge, uv_ + vec2(float(x), float(y)) * px * 1.7);
        sum += s.x * (s.yz * 2.0 - 1.0);
      }
      // Direction along the edge in steps of 22.5 degrees keeps the dashes even.
      float along = 0.5 * atan(sum.y, sum.x) + 1.5707963;
      float q = floor(along / 0.3926991 + 0.5) * 0.3926991;
      vec2 t = vec2(cos(q), sin(q));
      float period = dash + gap;
      float m = mod(dot(uv_ * size - shift, t), period);
      float on = smoothstep(0.0, 1.2, m) * (1.0 - smoothstep(dash - 0.2, dash + 1.0, m));
      col = mix(col, ink, e.x * on);
    }
    gl_FragColor = vec4(col, 1.0);
  }`;

export class Linework {
  /** @param {THREE.Color} mark the colour of the picked part */
  constructor(renderer, mark) {
    this.renderer = renderer;
    const target = (opts) => new THREE.WebGLRenderTarget(4, 4, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, type: THREE.HalfFloatType, depthBuffer: false, ...opts });
    this.solid = target({ depthBuffer: true, type: THREE.FloatType });
    this.glass = target({ depthBuffer: true, type: THREE.FloatType });
    this.whole = target({ type: THREE.UnsignedByteType }); // all of the picked part, also what is hidden
    this.edge = target({ type: THREE.UnsignedByteType });
    this.sum = [target(), target()];
    this.solidMaterial = new THREE.ShaderMaterial(surfaceShader(false));
    this.glassMaterial = new THREE.ShaderMaterial(surfaceShader(true));
    this.glassMaterial.uniforms.front.value = this.solid.texture;
    const pass = (fragmentShader, uniforms) => new THREE.ShaderMaterial({ vertexShader: QUAD, fragmentShader, uniforms, depthTest: false, depthWrite: false, toneMapped: false });
    const v2 = () => ({ value: new THREE.Vector2() });
    this.find = pass(EDGE, { a: { value: this.solid.texture }, b: { value: this.glass.texture }, px: v2(), width: { value: 1 } });
    this.draw = pass(DRAW, {
      edge: { value: this.edge.texture }, a: { value: this.solid.texture }, b: { value: this.glass.texture }, whole: { value: this.whole.texture }, px: v2(), size: v2(), shift: v2(),
      paper: { value: new THREE.Color('#ffffff') }, ink: { value: new THREE.Color('#111418') }, mark: { value: mark.clone().convertLinearToSRGB() }, // as shown, the shader draws straight to the screen
      picked: { value: 0 }, hover: { value: 0 }, dash: { value: 6 }, gap: { value: 4 },
    });
    this.blend = pass('varying vec2 uv_; uniform sampler2D old; uniform sampler2D now; uniform float k; void main() { gl_FragColor = mix(texture2D(old, uv_), texture2D(now, uv_), k); }', { old: { value: null }, now: { value: null }, k: { value: 1 } });
    this.show = pass('varying vec2 uv_; uniform sampler2D map; void main() { gl_FragColor = texture2D(map, uv_); }', { map: { value: null } });
    this.frame = target({ type: THREE.UnsignedByteType });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.quad.frustumCulled = false;
    this.flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.count = 0;
  }

  resize(w, h, ratio) {
    for (const t of [this.solid, this.glass, this.whole, this.edge, this.frame, ...this.sum]) t.setSize(w, h);
    for (const p of [this.find, this.draw]) p.uniforms.px.value.set(1 / w, 1 / h);
    this.draw.uniforms.size.value.set(w, h);
    this.find.uniforms.width.value = Math.max(0.8, 0.75 * ratio);
    this.draw.uniforms.dash.value = 6.5 * ratio;
    this.draw.uniforms.gap.value = 3.6 * ratio;
    this.count = 0;
  }

  #pass(material, target) {
    this.quad.material = material;
    this.renderer.setRenderTarget(target);
    this.renderer.render(this.quad, this.flat);
  }

  /**
   * @param {THREE.Mesh[]} meshes visible meshes, with userData.number and userData.clear
   * @param {boolean} moving true restarts the averaging
   * @returns {boolean} true while more frames would improve the picture
   */
  render(scene, camera, meshes, { moving, picked = 0, hover = 0, frames = 14 }) {
    const { renderer } = this;
    if (moving) this.count = 0;
    if (this.count >= frames) return false;
    const { width: w, height: h } = this.solid;
    // Halton points inside one pixel.
    const halton = (i, b) => {
      let f = 1;
      let r = 0;
      while (i > 0) {
        f /= b;
        r += f * (i % b);
        i = Math.floor(i / b);
      }
      return r;
    };
    const jx = this.count ? halton(this.count, 2) - 0.5 : 0;
    const jy = this.count ? halton(this.count, 3) - 0.5 : 0;
    camera.setViewOffset(w, h, jx, jy, w, h);
    this.draw.uniforms.shift.value.set(-jx, jy);

    const clear = renderer.getClearColor(new THREE.Color());
    const alpha = renderer.getClearAlpha();
    renderer.setClearColor(0x000000, 0);
    const keep = meshes.map((m) => m.visible);
    const layer = (belongs, material, target) => {
      meshes.forEach((m, i) => (m.visible = keep[i] && belongs(m.userData)));
      renderer.setRenderTarget(target);
      renderer.clear();
      scene.overrideMaterial = material;
      this.current = material;
      renderer.render(scene, camera);
    };
    const background = scene.background;
    scene.background = null;
    layer((m) => !m.clear, this.solidMaterial, this.solid);
    layer((m) => m.clear, this.glassMaterial, this.glass);
    if (picked) layer((m) => m.number === picked, this.solidMaterial, this.whole);
    meshes.forEach((m, i) => (m.visible = keep[i]));
    this.current = null;
    scene.overrideMaterial = null;
    scene.background = background;
    renderer.setClearColor(clear, alpha);
    camera.clearViewOffset();

    this.draw.uniforms.picked.value = picked;
    this.draw.uniforms.hover.value = hover;
    this.#pass(this.find, this.edge);
    this.#pass(this.draw, this.frame);
    const [from, to] = this.count % 2 ? [this.sum[1], this.sum[0]] : [this.sum[0], this.sum[1]];
    this.blend.uniforms.old.value = from.texture;
    this.blend.uniforms.now.value = this.frame.texture;
    this.blend.uniforms.k.value = 1 / (this.count + 1);
    this.#pass(this.blend, to);
    this.show.uniforms.map.value = to.texture;
    this.#pass(this.show, null);
    this.count++;
    return this.count < frames;
  }

  /** Called before each mesh is drawn: hands the part number to the shader. */
  tag(mesh) {
    if (!this.current) return;
    this.current.uniforms.id.value = mesh.userData.number;
    this.current.uniformsNeedUpdate = true;
  }
}
