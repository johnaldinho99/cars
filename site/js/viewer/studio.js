// Light for the colour mode: a photo studio with soft boxes, used as reflections.
import * as THREE from 'three';

/** Environment map with a bright ceiling panel and long side lights. */
export function studioEnvironment(renderer) {
  const scene = new THREE.Scene();
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 p; void main() { p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 p; void main() {
        float h = normalize(p).y;
        vec3 c = mix(vec3(0.62, 0.64, 0.66), vec3(0.30, 0.32, 0.35), smoothstep(-0.05, 0.55, h));
        c = mix(c, vec3(0.16, 0.17, 0.18), smoothstep(0.04, -0.3, h));
        gl_FragColor = vec4(c, 1.0); }`,
    }),
  );
  scene.add(dome);
  const panel = (w, h, power, x, y, z, tint = 0xffffff) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(tint).multiplyScalar(power), side: THREE.DoubleSide }));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  panel(13, 5, 5.5, 0, 9, 0);
  panel(14, 2.2, 3.4, 0, 4.2, 11, 0xfff6ec);
  panel(14, 2.2, 3.4, 0, 4.2, -11, 0xeef4ff);
  panel(3, 4, 2.6, -13, 4, 3);
  panel(3, 4, 2.2, 13, 4.5, -3);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const map = pmrem.fromScene(scene, 0.02).texture;
  pmrem.dispose();
  scene.traverse((o) => {
    o.geometry?.dispose();
    o.material?.dispose();
  });
  return map;
}

/** Soft shadow on the floor below the car, drawn once on a canvas. */
export function floorShadow(length, width) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 256;
  const g = c.getContext('2d');
  g.filter = 'blur(16px)';
  g.fillStyle = 'rgba(12, 16, 20, 0.62)';
  g.beginPath();
  g.roundRect(74, 66, 364, 124, 46);
  g.fill();
  g.filter = 'blur(7px)';
  g.fillStyle = 'rgba(8, 10, 12, 0.5)';
  for (const [x, y] of [[136, 70], [136, 170], [352, 70], [352, 170]]) {
    g.beginPath();
    g.roundRect(x - 20, y, 40, 16, 6);
    g.fill();
  }
  const map = new THREE.CanvasTexture(c);
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(length * (512 / 364), width * (256 / 124)),
    new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }),
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.renderOrder = -1;
  return mesh;
}
