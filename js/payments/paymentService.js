/* Shared purchase flow: modal state, payment method dispatch and fulfillment */

import { MAX_LEVEL } from '../config/app.js';
import { formatNumber } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { FUEL_PACKS, STAR_PACKS } from '../data/shop.js';
import { CAR_SPECS } from '../data/cars.js';
import { levelStars, upgradesOf } from '../game/upgrades.js';
import { setShow } from '../game/showcase.js';
import { syncMe } from '../backend/cloud.js';
import { paymentApiReady } from '../backend/api.js';
import { toast } from '../ui/feedback.js';
import { refresh } from '../ui/refresh.js';
import { renderMarket } from '../ui/screens/marketScreen.js';
import { renderUpgrade } from '../ui/screens/upgradeScreen.js';
import { hideModal, showPayModal, showTopUpModal } from '../ui/paymentModals.js';
import { requestStarsPayment } from './telegramStars.js';
import { requestTonPayment } from './tonConnect.js';

let pendingPayment = null;

export async function requestPayment(method, item) {
  if (!paymentApiReady()) throw new Error('Оплата пока недоступна');
  if (method === 'star') return await requestStarsPayment(item);
  if (method === 'ton') return await requestTonPayment(item);
  return false;
}

function grantPurchase(item) {
  if (item.type === 'car') {
    state.own[item.id] = 1;
    state.sel = item.id;
    setShow();
  } else if (item.type === 'lvl') {
    const upgrade = upgradesOf(state.sel);
    upgrade.lvl = Math.min(MAX_LEVEL, upgrade.lvl + 1);
  } else if (item.type === 'topup') {
    state.stars += STAR_PACKS[item.i].amount;
  } else {
    state.fuel += FUEL_PACKS[item.i].fuel;
  }
  saveState();
  refresh();
  renderMarket();
  renderUpgrade();
  syncMe();
}

export function payAsk(method, item) {
  if (!paymentApiReady()) {
    toast('Оплата ' + (method === 'ton' ? 'TON' : 'Stars') + ' пока недоступна');
    return;
  }
  let price;
  if (item.type === 'car') {
    price = method === 'ton'
      ? CAR_SPECS[item.id].ton + ' TON'
      : formatNumber(CAR_SPECS[item.id].star) + ' Stars';
  } else if (item.type === 'lvl') {
    price = levelStars(upgradesOf(state.sel).lvl) + ' Stars';
  } else if (item.type === 'topup') {
    price = STAR_PACKS[item.i].pay + ' Stars';
  } else {
    price = FUEL_PACKS[item.i].star + ' Stars';
  }

  let title;
  if (item.type === 'car') title = 'Купить ' + CAR_SPECS[item.id].name;
  else if (item.type === 'lvl') title = 'Уровень машины +1';
  else if (item.type === 'topup') title = 'Пополнить +' + STAR_PACKS[item.i].amount + ' Stars';
  else title = '+' + FUEL_PACKS[item.i].fuel + ' топлива';

  pendingPayment = { method, item };
  showPayModal(title, price);
}

export function cancelPendingPayment() {
  pendingPayment = null;
  hideModal('pay');
}

export async function confirmPendingPayment() {
  const payment = pendingPayment;
  pendingPayment = null;
  hideModal('pay');
  if (!payment) return;
  try {
    if (await requestPayment(payment.method, payment.item)) {
      grantPurchase(payment.item);
      toast('Покупка выполнена');
    } else {
      toast('Оплата не прошла');
    }
  } catch (e) {
    toast(e.message || 'Оплата не прошла');
  }
}

export function openTopUp() {
  showTopUpModal();
}

export function spendStars(price, onSuccess, message) {
  if (state.stars < price) {
    toast('Не хватает Stars. Пополни баланс');
    showTopUpModal();
    return;
  }
  state.stars -= price;
  onSuccess();
  saveState();
  refresh();
  renderMarket();
  renderUpgrade();
  syncMe();
  toast(message);
}
