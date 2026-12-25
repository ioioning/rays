/* Transient toast messages and in-race score popups */

import { TOAST_DURATION } from '../config/app.js';
import { $ } from '../core/utils.js';

let toastTimer;

export function toast(text) {
  const element = $('#toast');
  element.textContent = text;
  element.classList.add('on');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => element.classList.remove('on'), TOAST_DURATION);
}

export function showPop(text) {
  const element = $('#pop');
  element.textContent = text;
  element.classList.remove('go');
  void element.offsetWidth;
  element.classList.add('go');
}
