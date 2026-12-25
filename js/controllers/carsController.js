/* Cars screen interactions */

import { $ } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { CAR_SPECS } from '../data/cars.js';
import { refresh } from '../ui/refresh.js';
import { renderCars } from '../ui/screens/carsScreen.js';
import { setShow } from '../game/showcase.js';
import { syncMe } from '../backend/cloud.js';
import { toast } from '../ui/feedback.js';

export function initCarsController() {
  $('#carlist').addEventListener('click', event => {
    const carId = event.target.dataset.c;
    if (!carId) return;
    if (!state.own[carId]) {
      if (state.dt < CAR_SPECS[carId].cost) {
        toast('Не хватает DT');
        return;
      }
      state.dt -= CAR_SPECS[carId].cost;
      state.own[carId] = 1;
    }
    state.sel = carId;
    saveState();
    setShow();
    refresh();
    renderCars();
    syncMe();
  });
}
