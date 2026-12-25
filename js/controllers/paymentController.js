/* Payment dialogs and fuel purchase method selection */

import { $ } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { refresh } from '../ui/refresh.js';
import { renderMarket } from '../ui/screens/marketScreen.js';
import { hideModal, selectedFuelPack } from '../ui/paymentModals.js';
import { toast } from '../ui/feedback.js';
import { syncMe } from '../backend/cloud.js';
import {
  cancelPendingPayment,
  confirmPendingPayment,
  openTopUp,
  payAsk,
  spendStars,
} from '../payments/paymentService.js';

export function initPaymentController() {
  $('#topbtn').onclick = openTopUp;
  $('#tclose').onclick = () => hideModal('top');

  $('#tpacks').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    hideModal('top');
    payAsk('star', { type: 'topup', i: +button.dataset.tp });
  });

  $('#fcancel').onclick = () => hideModal('fsel');

  $('#fdt').onclick = () => {
    const pack = selectedFuelPack();
    if (state.dt < pack.dt) {
      toast('Не хватает DT');
      return;
    }
    hideModal('fsel');
    state.dt -= pack.dt;
    state.fuel += pack.fuel;
    saveState();
    refresh();
    renderMarket();
    syncMe();
    toast('+' + pack.fuel + ' топлива');
  };

  $('#fstar').onclick = () => {
    hideModal('fsel');
    const pack = selectedFuelPack();
    spendStars(
      pack.star,
      () => {
        state.fuel += pack.fuel;
      },
      '+' + pack.fuel + ' топлива',
    );
  };

  $('#pn').onclick = cancelPendingPayment;
  $('#py').onclick = confirmPendingPayment;
}
