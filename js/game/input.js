/* Keyboard and on-screen touch controls */

import { $ } from '../core/utils.js';

export const input = { left: 0, right: 0, gas: 0, brake: 0 };

export function resetInput() {
  Object.keys(input).forEach(key => {
    input[key] = 0;
  });
}

function bindHold(element, key) {
  const press = event => {
    event.preventDefault();
    input[key] = 1;
    element.classList.add('d');
  };
  const release = () => {
    input[key] = 0;
    element.classList.remove('d');
  };
  element.addEventListener('pointerdown', press);
  ['pointerup', 'pointerleave', 'pointercancel'].forEach(type => {
    element.addEventListener(type, release);
  });
}

const KEY_MAP = {
  ArrowLeft: 'left',
  a: 'left',
  ArrowRight: 'right',
  d: 'right',
  ArrowUp: 'gas',
  w: 'gas',
  ArrowDown: 'brake',
  s: 'brake',
};

export function initInput() {
  bindHold($('#bl'), 'left');
  bindHold($('#br'), 'right');
  bindHold($('#bg'), 'gas');
  bindHold($('#bb'), 'brake');
  addEventListener('keydown', event => {
    if (KEY_MAP[event.key]) input[KEY_MAP[event.key]] = 1;
  });
  addEventListener('keyup', event => {
    if (KEY_MAP[event.key]) input[KEY_MAP[event.key]] = 0;
  });
}
