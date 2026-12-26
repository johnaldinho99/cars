// How much daylight reaches the parts inside the assembled car: 0 is black, 1 full light. In the photos of the car
// everything behind the spokes, behind the grille and under the floor is dark. The viewer leaves this out as soon as
// the car is pulled apart or opened up.

const INSIDE = new Set(['motor', 'drivlina', 'kylning', 'klimat', 'bransle', 'avgas', 'chassi', 'bromsar', 'el', 'hjul', 'stomme']);
const AXLES = [10, 2778];

export function daylight({ lerp, smoothstep, monotone }, { arches }) {
  const inWards = monotone([[740, 0], [785, 0.2], [820, 0.55], [855, 1]]);
  return (x, y, z, system, ny) => {
    // Near the ground, what faces down only sees the dark road.
    if (system === 'kaross') return 1 - 0.75 * smoothstep(620, 280, y) * Math.max(0, -ny);
    // Behind the grille and the lower intake.
    if (x < -560 && y > 205 && (system === 'sakerhet' || INSIDE.has(system))) return 0.07;
    if (!INSIDE.has(system)) return 1;
    const out = Math.abs(z);
    if (out > 490 && ((y < 260 && AXLES.some((a) => Math.abs(x - a) < 340)) || arches(x, y) < 110)) return lerp(lerp(0.12, 0.5, smoothstep(280, 60, y)), 1, inWards(out));
    if (x < 400 && y > 205) return 0.2;
    return y < 235 ? 0.6 : 1;
  };
}
