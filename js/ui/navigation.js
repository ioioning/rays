/* Screen navigation and active nav highlighting */

import { $, app } from '../core/utils.js';
import { raceSession } from '../game/raceSession.js';
import { setOrbitEnabled, showView } from '../game/showcase.js';
import { renderBiomes } from './screens/biomesScreen.js';
import { renderCars } from './screens/carsScreen.js';
import { renderFrens } from './screens/frensScreen.js';
import { renderMarket } from './screens/marketScreen.js';
import { renderTasks } from './screens/tasksScreen.js';
import { renderUpgrade } from './screens/upgradeScreen.js';

const SCREEN_IDS = ['race', 'garage', 'cars', 'biomes', 'frens', 'tasks', 'market', 'upgrade', 'hud', 'result'];
const NAV_PARENT = { cars: 'garage', biomes: 'garage', upgrade: 'garage' };

export function go(screenId) {
  SCREEN_IDS.forEach(id => {
    $('#' + id).classList.toggle('on', id === screenId);
  });
  $('#nav').classList.toggle('on', screenId !== 'hud' && screenId !== 'result');
  app.dataset.s = screenId;
  setOrbitEnabled(screenId === 'garage' || screenId === 'upgrade');

  const activeNav = NAV_PARENT[screenId] || screenId;
  document.querySelectorAll('nav button').forEach(button => {
    button.classList.toggle('a', button.dataset.go === activeNav);
  });

  if (screenId === 'frens') renderFrens();
  if (screenId === 'tasks') renderTasks();
  if (screenId === 'market') renderMarket();
  if (screenId === 'upgrade') renderUpgrade();
  if (screenId === 'cars') renderCars();
  if (screenId === 'biomes') renderBiomes();
  if (screenId === 'race' || screenId === 'garage' || screenId === 'upgrade') {
    raceSession.mode = 'show';
    showView(screenId);
  }
}
