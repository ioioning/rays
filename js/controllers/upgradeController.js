/* Upgrade screen interactions */

import { $ } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { levelCost, levelStars, statCost, upgradesOf } from '../game/upgrades.js';
import { refresh } from '../ui/refresh.js';
import { renderUpgrade, showUpgradeBanner } from '../ui/screens/upgradeScreen.js';
import { toast } from '../ui/feedback.js';
import { syncMe } from '../backend/cloud.js';
import { spendStars } from '../payments/paymentService.js';
import { go } from '../ui/navigation.js';

function finishUpgrade(cost) {
  saveState();
  refresh();
  renderUpgrade();
  showUpgradeBanner(cost);
  syncMe();
}

export function initUpgradeController() {
  $('#ubk').onclick = () => go('garage');

  $('#upgrade').addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    const upgrade = upgradesOf(state.sel);

    if (button.id === 'ulvl') {
      const cost = levelCost(upgrade.lvl);
      if (state.dt < cost) {
        toast('Не хватает DT');
        return;
      }
      state.dt -= cost;
      upgrade.lvl++;
      finishUpgrade(cost);
    } else if (button.id === 'ulvs') {
      spendStars(
        levelStars(upgrade.lvl),
        () => {
          upgrade.lvl++;
        },
        'Уровень машины +1',
      );
    } else if (button.dataset.st) {
      const statKey = button.dataset.st;
      const cost = statCost(upgrade[statKey]);
      if (state.dt < cost) {
        toast('Не хватает DT');
        return;
      }
      state.dt -= cost;
      upgrade[statKey]++;
      finishUpgrade(cost);
    }
  });
}
