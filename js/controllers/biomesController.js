/* Biome selection interactions */

import { $ } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { applyBiome } from '../game/track.js';
import { refresh } from '../ui/refresh.js';
import { renderBiomes } from '../ui/screens/biomesScreen.js';

export function initBiomesController() {
  $('#biolist').addEventListener('click', event => {
    const biomeId = event.target.dataset.b;
    if (!biomeId) return;
    state.bio = biomeId;
    saveState();
    applyBiome();
    refresh();
    renderBiomes();
  });
}
