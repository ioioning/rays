/* Car level and stat upgrade rules */

import { MAX_LEVEL } from '../config/app.js';
import { state } from '../core/state.js';

export function upgradesOf(carId) {
  return state.up[carId] || (state.up[carId] = { lvl: 1, pts: 1, spd: 1, hdl: 1, time: 1 });
}

export function classOfLevel(level) {
  return level >= 10 ? 'S' : level >= 7 ? 'A' : level >= 4 ? 'B' : 'C';
}

export const levelCost = level => 150 * level;
export const statCost = level => 60 * level;
export const levelStars = level => 40 * level;

export function isMaxLevel(level) {
  return level >= MAX_LEVEL;
}
