// Volvo V60 (2015) built part by part. Shapes are modelled from the measurements
// in the owner's manual; hidden parts are simplified from how the car is built.
import { APART } from './layout.js';
import { createSkins } from './skins.js';
import { createLines } from './lines.js';
import { front } from './front.js';
import { carrier } from './carrier.js';
import { exterior } from './exterior.js';
import { cowl } from './cowl.js';
import { rear } from './rear.js';
import { doors } from './doors.js';
import { lights } from './lights.js';
import { structure } from './structure.js';
import { wheels } from './wheels.js';
import { chassis } from './chassis.js';
import { underbody } from './underbody.js';
import { engine } from './engine.js';
import { turbo } from './turbo.js';
import { cover } from './cover.js';
import { drivetrain } from './drivetrain.js';
import { cooling } from './cooling.js';
import { interior } from './interior.js';
import { electrics } from './electrics.js';
import { safety } from './safety.js';
import { towbar } from './towbar.js';
import { rack } from './rack.js';
import { roofbox } from './roofbox.js';

const STEPS = [front, carrier, exterior, cowl, rear, doors, lights, structure, wheels, chassis, underbody, engine, turbo, cover, drivetrain, cooling, interior, electrics, safety, towbar, rack, roofbox];

/**
 * @param {object} kit the shared 3D kit
 * @param {string} plate what the number plates say
 * @param {(done: number) => Promise} tick called between steps
 */
export async function build({ kit, plate = 'ABC123', tick = async () => {} }) {
  const model = new kit.CarModel();
  const ctx = { kit, plate, apart: APART };
  ctx.skins = createSkins(kit);
  ctx.lines = createLines(kit, ctx.skins);
  for (const [i, step] of STEPS.entries()) {
    step(model, ctx);
    await tick((i + 1) / STEPS.length);
  }
  return model;
}
