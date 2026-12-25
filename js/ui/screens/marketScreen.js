/* Market screen: cars and fuel offers */

import { FUEL_REGEN_MS } from '../../config/app.js';
import { $, formatNumber } from '../../core/utils.js';
import { state } from '../../core/state.js';
import { CAR_IDS, CAR_SPECS } from '../../data/cars.js';
import { FUEL_PACKS } from '../../data/shop.js';
import { getThumb } from '../../game/showcase.js';
import { uiState } from '../uiState.js';

export function renderMarket() {
  document.querySelectorAll('#mtabs button').forEach(button => {
    button.classList.toggle('a', button.dataset.mt === uiState.marketTab);
  });
  $('#mt').textContent = uiState.marketTab === 'fuel' ? 'Gasoline' : 'Cars';
  let html = '';

  if (uiState.marketTab === 'cars') {
    html = CAR_IDS.map(carId => {
      const spec = CAR_SPECS[carId];
      const actions = state.own[carId]
        ? '<div class="pr"><button disabled>Куплено</button></div>'
        : (
          '<div class="pr">' +
          '<button data-m="dt" data-id="' + carId + '">' + formatNumber(spec.cost) + ' DT</button>' +
          '<button class="ton" data-m="ton" data-id="' + carId + '">' + spec.ton + ' TON</button>' +
          '<button class="st" data-m="star" data-id="' + carId + '">' + formatNumber(spec.star) + ' Stars</button>' +
          '</div>'
        );
      return (
        '<div class="cc ' + spec.cls + '">' +
        '<b class="mx">X' + spec.multiplier + '</b>' +
        '<img src="' + getThumb(carId) + '" alt="">' +
        '<h3>' + spec.name + ' · ' + spec.rarity + '</h3>' +
        '<p>' + spec.desc + '</p>' +
        actions +
        '</div>'
      );
    }).join('');
  } else {
    const remaining = FUEL_REGEN_MS - (Date.now() - state.free);
    const ready = remaining <= 0;
    const hours = Math.ceil(remaining / 3600000);
    html =
      '<div class="fk e85">' +
      '<span class="nm">7 Gasoline</span>' +
      '<span class="dsc">Get gasoline for free!</span>' +
      '<button class="get" data-free="1"' + (ready ? '' : ' disabled') + '>' +
      (ready ? 'GET' : 'через ' + hours + ' ч') +
      '</button></div>';
    html += FUEL_PACKS.map((pack, index) => (
      '<div class="fk red">' +
      '<span class="top">' + pack.fuel + ' circle · ' + pack.star + ' Stars</span>' +
      '<b class="big">' + pack.title + '</b>' +
      '<span class="sub">' + pack.subtitle + '</span>' +
      '<button class="get" data-fo="' + index + '">GET</button>' +
      '</div>'
    )).join('');
  }

  $('#mlist').innerHTML = html;
}
