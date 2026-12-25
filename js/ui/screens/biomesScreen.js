/* Biome selection screen */

import { $ } from '../../core/utils.js';
import { state } from '../../core/state.js';
import { BIOMES } from '../../data/biomes.js';
import { renderBiomePreview } from '../biomePreview.js';

export function renderBiomes() {
  $('#biolist').innerHTML = Object.keys(BIOMES).map(id => {
    const selected = state.bio === id;
    const button = selected
      ? '<button class="get" disabled>Used</button>'
      : '<button class="get" data-b="' + id + '">Use</button>';
    return (
      '<div class="bc ' + (selected ? 'sel' : '') + '">' +
      renderBiomePreview(id) +
      '<h3>' + BIOMES[id].name + '</h3>' +
      button +
      '</div>'
    );
  }).join('');
}
