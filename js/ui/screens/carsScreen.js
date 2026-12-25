/* Cars collection screen */

import { $, formatNumber } from '../../core/utils.js';
import { state } from '../../core/state.js';
import { CAR_IDS, CAR_SPECS } from '../../data/cars.js';
import { getThumb } from '../../game/showcase.js';

export function renderCars() {
  $('#carlist').innerHTML = CAR_IDS.map(carId => {
    const spec = CAR_SPECS[carId];
    const owned = state.own[carId];
    const button = state.sel === carId
      ? '<button class="get" disabled>Used</button>'
      : owned
        ? `<button class="get" data-c="${carId}">Use</button>`
        : `<button class="get" data-c="${carId}">Get ${formatNumber(spec.cost)} DT</button>`;
    return (
      `<div class="cc ${spec.cls}">` +
      `<b class="mx">X${spec.multiplier}</b>` +
      `<img src="${getThumb(carId)}" alt="">` +
      `<h3>${spec.name} · ${spec.rarity}</h3>` +
      `<p>${spec.desc}</p>` +
      button +
      '</div>'
    );
  }).join('');
}
