/* Persistent player state */

import { STORAGE_KEY } from '../config/app.js';

const DEFAULT_STATE = {
  pts: 0,
  fuel: 10,
  dt: 500,
  own: { ai46: 1 },
  sel: 'ai46',
  bio: 'city',
  paint: {},
  free: 0,
  stars: 0,
  up: {},
  tasks: {},
  st: { races: 0, wins: 0, best: 0 },
  fr: {},
  nick: 'Racer' + (1000 + Math.random() * 9000 | 0),
};

export const state = { ...DEFAULT_STATE, own: { ...DEFAULT_STATE.own }, st: { ...DEFAULT_STATE.st } };

try {
  Object.assign(state, JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}'));
} catch (e) {
  /* ignore corrupted stored state */
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {
    /* storage unavailable */
  }
}
