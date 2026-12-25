/* Garage background picker */

import { $ } from '../../core/utils.js';
import { state } from '../../core/state.js';
import { GARAGE_BACKGROUNDS } from '../../data/garage.js';

export function renderGarageBackgrounds() {
  $('#gg').innerHTML = GARAGE_BACKGROUNDS.map(background => (
    '<button data-g="' + background.id + '" class="' + ((state.gar || 'classic') === background.id ? 'sel' : '') + '">' +
    '<i style="background:radial-gradient(circle at 50% 35%,' + background.gradient + ')"></i>' +
    background.name +
    '</button>'
  )).join('');
}
