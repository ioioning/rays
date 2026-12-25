/* Global HUD and header refresh after state changes */

import { MAX_FUEL } from '../config/app.js';
import { $, app, formatCompact, formatNumber } from '../core/utils.js';
import { state } from '../core/state.js';
import { CAR_SPECS } from '../data/cars.js';
import { classOfLevel, upgradesOf } from '../game/upgrades.js';
import { getThumb } from '../game/showcase.js';
import { renderBiomePreview } from './biomePreview.js';

export function refresh() {
  const dtText = (state.dt >= 1e6 ? formatCompact(state.dt) : formatNumber(state.dt)) + ' DT';
  $('#p1').textContent = dtText;
  $('#p2').textContent = dtText;
  $('#p3').textContent = dtText;
  app.dataset.g = state.gar || 'classic';
  $('#sb').textContent = formatNumber(state.stars);
  $('#fu').textContent = state.fuel;
  $('#claim').disabled = state.fuel >= MAX_FUEL;

  const spec = CAR_SPECS[state.sel];
  $('#gname').innerHTML = spec.name + ' · <span class="yel">' + spec.rarity + '</span>';
  $('#gimg').src = getThumb(state.sel);
  $('#gx').textContent = 'Cars ×' + spec.multiplier;
  $('#gcls').textContent = classOfLevel(upgradesOf(state.sel).lvl);
  $('#bprev').innerHTML = renderBiomePreview(state.bio);
}
