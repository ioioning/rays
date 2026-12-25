/* Global click delegation for navigation and tooltip buttons */

import { toast } from '../ui/feedback.js';
import { go } from '../ui/navigation.js';

export function initNavigationController() {
  document.addEventListener('click', event => {
    const target = event.target.closest('[data-go],[data-t]');
    if (!target) return;
    if (target.dataset.go) go(target.dataset.go);
    else toast(target.dataset.t);
  });
}
