/* SVG preview card for a biome */

import { hexColor } from '../core/utils.js';
import { BIOMES } from '../data/biomes.js';

const CITY_PATH = '<path d="M0 78h34V40h24v38h20V24h28v54h22V50h26v28h30V34h22v44h44v20H0z" fill="#2a2d40"/>';

const DECORATIONS = {
  city: CITY_PATH,
  desert: '<path d="M0 84Q80 50 160 80T320 76V90H0z" fill="#c99a52"/><circle cx="260" cy="30" r="16" fill="#fff3c4"/>',
  neon: CITY_PATH.replace('#2a2d40', '#0b0618').replace('/>', ' stroke="#ff4fd8" stroke-width="1.5"/>'),
  snow: '<path d="M30 84l18-42 18 42zM70 84l14-30 14 30zM250 84l20-46 20 46z" fill="#6f8a7a"/>',
};

export function renderBiomePreview(id) {
  const biome = BIOMES[id] || BIOMES.city;
  const decoration = DECORATIONS[id] || CITY_PATH;
  return (
    '<svg class="pv" viewBox="0 0 320 120" preserveAspectRatio="xMidYMid slice">' +
    '<rect width="320" height="120" fill="' + hexColor(biome.sky) + '"/>' +
    decoration +
    '<rect y="84" width="320" height="36" fill="' + hexColor(biome.ground) + '"/>' +
    '<path d="M110 120L140 84h40l30 36z" fill="' + hexColor(biome.road) + '"/>' +
    '<path d="M150 120l6-36h8l6 36z" fill="' + hexColor(biome.edge) + '" opacity=".7"/>' +
    '</svg>'
  );
}
