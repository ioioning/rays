/* Garage background picker interactions */

import { $ } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { refresh } from '../ui/refresh.js';
import { renderGarageBackgrounds } from '../ui/screens/garageScreen.js';

export function initGarageController() {
  $('#gear').onclick = () => {
    renderGarageBackgrounds();
    $('#gar').classList.add('on');
  };

  $('#gg').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    state.gar = button.dataset.g;
    saveState();
    refresh();
    renderGarageBackgrounds();
  });

  $('#gclose').onclick = () => {
    $('#gar').classList.remove('on');
  };
}
