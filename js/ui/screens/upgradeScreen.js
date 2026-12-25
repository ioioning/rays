/* Car upgrade screen */

import { UPGRADE_BANNER_DURATION } from '../../config/app.js';
import { $, formatNumber } from '../../core/utils.js';
import { state } from '../../core/state.js';
import { CAR_SPECS } from '../../data/cars.js';
import { UPGRADE_STATS } from '../../data/upgrades.js';
import {
  classOfLevel,
  isMaxLevel,
  levelCost,
  levelStars,
  statCost,
  upgradesOf,
} from '../../game/upgrades.js';

let bannerTimer;

export function showUpgradeBanner(cost) {
  $('#ubc').textContent = '-' + formatNumber(cost) + ' DT';
  $('#ubanner').classList.add('on');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => {
    $('#ubanner').classList.remove('on');
  }, UPGRADE_BANNER_DURATION);
}

export function renderUpgrade() {
  const spec = CAR_SPECS[state.sel];
  const upgrade = upgradesOf(state.sel);
  const maxed = isMaxLevel(upgrade.lvl);

  $('#uname').textContent = spec.name;
  $('#ucls').textContent = classOfLevel(upgrade.lvl);
  $('#lvbar').innerHTML = Array.from({ length: 10 }, (_, index) =>
    '<i class="' + (index < upgrade.lvl ? 'on' : '') + '">' + (index + 1) + '</i>',
  ).join('');
  $('#ulvl').disabled = maxed;
  $('#ulvs').disabled = maxed;
  $('#ulvl').innerHTML = maxed
    ? 'MAX LEVEL'
    : 'BUY NEXT LVL<small>' + formatNumber(levelCost(upgrade.lvl)) + ' DT</small>';
  $('#ulvs').innerHTML = maxed
    ? 'MAX LEVEL'
    : 'BUY NEXT LVL<small>' + formatNumber(levelStars(upgrade.lvl)) + ' Stars</small>';

  $('#ustats').innerHTML = UPGRADE_STATS.map(stat => {
    const level = upgrade[stat.key];
    const capped = level >= 10;
    const locked = !capped && level >= upgrade.lvl;
    let label = 'BUY AN UPGRADE<small>' + formatNumber(statCost(level)) + ' DT</small>';
    if (capped) label = 'MAX LEVEL';
    else if (locked) label = 'RAISE CAR LVL FIRST';
    return (
      '<div class="ust">' +
      '<div class="ush"><b>' + stat.name + '</b><span>' + level + '/10 LVL</span></div>' +
      '<div class="upb"><i style="width:' + level * 10 + '%"></i></div>' +
      '<small>' + stat.describe(level) + '</small>' +
      '<button class="ubtn" data-st="' + stat.key + '"' + (capped || locked ? ' disabled' : '') + '>' +
      label +
      '</button></div>'
    );
  }).join('');
}
