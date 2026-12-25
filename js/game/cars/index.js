/* Detailed 3D car model factory */

import { buildAurelia } from './aurelia.js';
import { buildFulmine } from './fulmine.js';
import { buildVolt } from './volt.js';

export { LOOK, MODEL_FRAMING, CAR_DIMENSIONS, createCarMaterials } from './materials.js';

export function buildDetailedCar(model, materials) {
  if (model === 'fulmine') return buildFulmine(materials);
  if (model === 'volt') return buildVolt(materials);
  return buildAurelia(materials);
}
