/* Payment modal rendering */

import { $, formatNumber } from '../core/utils.js';
import { state } from '../core/state.js';
import { FUEL_PACKS, STAR_PACKS } from '../data/shop.js';
import { uiState } from './uiState.js';

export function showTopUpModal() {
  $('#tb').textContent = formatNumber(state.stars);
  $('#tpacks').innerHTML = STAR_PACKS.map((pack, index) =>
    '<button class="cta" data-tp="' + index + '">+' + pack.amount +
    ' Stars<small>за ' + pack.pay + ' Telegram Stars</small></button>',
  ).join('');
  $('#top').classList.add('on');
}

export function showFuelPaymentSelector(pack) {
  $('#fst').textContent = '+' + pack.fuel + ' топлива';
  $('#fdt').textContent = pack.dt + ' DT';
  $('#fstar').textContent = pack.star + ' Stars';
  $('#fsel').classList.add('on');
}

export function selectedFuelPack() {
  return FUEL_PACKS[uiState.fuelSelectionIndex];
}

export function showPayModal(title, price) {
  $('#pt').textContent = title;
  $('#pp').textContent = price;
  $('#pay').classList.add('on');
}

export function hideModal(id) {
  $('#' + id).classList.remove('on');
}
