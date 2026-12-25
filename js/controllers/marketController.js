/* Market screen interactions */

import { $ } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { FUEL_REGEN_AMOUNT } from '../config/app.js';
import { CAR_SPECS } from '../data/cars.js';
import { FUEL_PACKS } from '../data/shop.js';
import { setShow } from '../game/showcase.js';
import { refresh } from '../ui/refresh.js';
import { renderMarket } from '../ui/screens/marketScreen.js';
import { showFuelPaymentSelector } from '../ui/paymentModals.js';
import { uiState } from '../ui/uiState.js';
import { toast } from '../ui/feedback.js';
import { syncMe } from '../backend/cloud.js';
import { payAsk, spendStars } from '../payments/paymentService.js';

function buyCarWithDt(carId) {
  const spec = CAR_SPECS[carId];
  if (state.dt < spec.cost) {
    toast('Не хватает DT');
    return;
  }
  state.dt -= spec.cost;
  state.own[carId] = 1;
  state.sel = carId;
  saveState();
  setShow();
  refresh();
  renderMarket();
  syncMe();
  toast('Машина куплена');
}

function openFuelSelector(index) {
  uiState.fuelSelectionIndex = index;
  showFuelPaymentSelector(FUEL_PACKS[index]);
}

export function initMarketController() {
  $('#mtabs').addEventListener('click', event => {
    const tab = event.target.dataset.mt;
    if (tab) {
      uiState.marketTab = tab;
      renderMarket();
    }
  });

  $('#mlist').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const data = button.dataset;

    if (data.free) {
      state.free = Date.now();
      state.fuel += FUEL_REGEN_AMOUNT;
      saveState();
      refresh();
      renderMarket();
      toast('+7 топлива');
    } else if (data.fo !== undefined) {
      openFuelSelector(+data.fo);
    } else if (data.id) {
      const carId = data.id;
      if (data.m === 'dt') {
        buyCarWithDt(carId);
      } else if (data.m === 'star') {
        spendStars(
          CAR_SPECS[carId].star,
          () => {
            state.own[carId] = 1;
            state.sel = carId;
            setShow();
          },
          'Машина куплена',
        );
      } else {
        payAsk(data.m, { type: 'car', id: carId });
      }
    }
  });
}
