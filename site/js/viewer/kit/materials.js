// Material library. Parts name their materials, the viewer decides how they look.
import * as THREE from 'three';

/** name: [colour, metalness, roughness, extras] */
const LIBRARY = {
  // body
  paint: ['#7d8387', 0.55, 0.38, { clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.15 }],
  shell: ['#7d8387', 0.35, 0.55, {}],
  primer: ['#8f9496', 0.2, 0.7, {}],
  // metal
  chrome: ['#dfe3e6', 1, 0.1, {}],
  satin: ['#c3c8cc', 1, 0.32, {}],
  alloy: ['#c6cacd', 0.85, 0.28, { clearcoat: 0.6, clearcoatRoughness: 0.15 }],
  alu: ['#aeb3b7', 0.9, 0.46, {}],
  steel: ['#8e9498', 0.95, 0.36, {}],
  zinc: ['#a3a79c', 0.85, 0.5, {}],
  iron: ['#5a5d60', 0.75, 0.62, {}],
  black_steel: ['#2b2e31', 0.6, 0.5, {}],
  brass: ['#b08d4a', 0.95, 0.35, {}],
  copper: ['#b4693d', 0.95, 0.35, {}],
  disc: ['#a2a6a9', 0.95, 0.3, {}],
  shield: ['#b4b7b6', 0.9, 0.55, {}],
  exhaust: ['#857c72', 0.9, 0.48, {}],
  // plastic and rubber
  plastic: ['#25282b', 0, 0.72, {}],
  gloss: ['#0c0d0e', 0.1, 0.12, { clearcoat: 1, clearcoatRoughness: 0.03 }],
  grey: ['#4d5257', 0, 0.68, {}],
  light_grey: ['#9ba0a3', 0, 0.7, {}],
  tank: ['#d9d6c6', 0, 0.5, { transparent: true, opacity: 0.88 }],
  coolant: ['#6f8d78', 0, 0.42, { transparent: true, opacity: 0.92 }], // an old plastic tank with green coolant in it
  rubber: ['#161718', 0, 0.92, {}],
  foam: ['#3a3d40', 0, 1, {}],
  white: ['#e9ebec', 0, 0.45, {}],
  yellow: ['#e2b01e', 0, 0.55, {}],
  orange: ['#d9731a', 0, 0.5, {}],
  red: ['#b3161b', 0, 0.5, {}],
  blue: ['#2b5d9e', 0, 0.5, {}],
  green: ['#1f6a43', 0.1, 0.6, {}],
  // interior
  seat: ['#43464b', 0, 0.86, {}],
  seat_side: ['#2c2e32', 0, 0.7, {}],
  trim: ['#34373b', 0, 0.8, {}],
  trim_light: ['#b7b1a4', 0, 0.92, {}],
  carpet: ['#4a4d50', 0, 1, {}],
  belt: ['#5b5e63', 0, 0.85, {}],
  airbag: ['#dcdacf', 0, 0.95, {}],
  // glass and lamps
  glass: ['#8fa6a2', 0, 0.04, { transparent: true, opacity: 0.24, envMapIntensity: 0.75, depthWrite: false }],
  frit: ['#0c0d0e', 0, 0.5, { envMapIntensity: 0.1 }], // the black edge of a window
  lens: ['#e8eef0', 0, 0.05, { transparent: true, opacity: 0.12, envMapIntensity: 0.7, depthWrite: false }],
  red_lens: ['#9d0b12', 0, 0.12, { transparent: true, opacity: 0.9, clearcoat: 1 }],
  amber: ['#e08a1c', 0, 0.2, { transparent: true, opacity: 0.92 }],
  reflector: ['#e6e9ea', 1, 0.08, {}],
  bulb: ['#fff6e0', 0, 0.1, { emissive: '#ffe9b8', emissiveIntensity: 0.55 }],
  led: ['#ffffff', 0, 0.3, { emissive: '#f4f8ff', emissiveIntensity: 0.9 }],
  screen: ['#0a1a26', 0, 0.12, { emissive: '#1b5e86', emissiveIntensity: 0.35, clearcoat: 1 }],
  mirror: ['#dfe6ea', 1, 0.02, {}],
  // text and marks
  mark: ['#e8eaec', 0, 0.6, {}],
};

export const MATERIAL_NAMES = Object.keys(LIBRARY);

/** All materials as three.js materials, with the car's own paint colour. */
export function createMaterials({ paint } = {}) {
  const out = {};
  for (const [name, [color, metalness, roughness, extra]] of Object.entries(LIBRARY)) {
    let own = color;
    if (paint && name === 'paint') own = paint;
    // Inside, the paint is thin and dull over the primer.
    if (paint && name === 'shell') own = new THREE.Color(paint).lerp(new THREE.Color(LIBRARY.primer[0]), 0.3);
    // Three.js would otherwise draw see-through surfaces twice, which is slow and makes no visible difference here.
    out[name] = new THREE.MeshPhysicalMaterial({ color: own, metalness, roughness, side: THREE.DoubleSide, forceSinglePass: true, ...extra });
    out[name].name = name;
  }
  return out;
}
