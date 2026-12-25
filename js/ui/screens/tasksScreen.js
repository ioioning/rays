/* Tasks screen */

import { $, formatNumber } from '../../core/utils.js';
import { state } from '../../core/state.js';
import { TASKS } from '../../data/tasks.js';
import { uiState } from '../uiState.js';

function taskStatus(task) {
  if (state.tasks[task.id] === 'done') return 2;
  if (
    state.tasks[task.id] === 'ready' ||
    (task.goal && task.progress(state) >= task.goal)
  ) {
    return 0;
  }
  return 1;
}

export function renderTasks() {
  $('#tcount').textContent = TASKS.filter(task => state.tasks[task.id] !== 'done').length;
  $('#tlist').innerHTML = TASKS.slice().sort((a, b) => taskStatus(a) - taskStatus(b)).map(task => {
    const status = taskStatus(task);
    const progress = task.goal && status !== 2
      ? '<small class="p">' + Math.min(task.progress(state), task.goal) + ' / ' + task.goal + '</small>'
      : '';
    let button;
    if (status === 2) {
      button = '<button class="btn" disabled>Done</button>';
    } else if (status === 0) {
      button = '<button class="btn ok" data-tc="' + task.id + '">Claim</button>';
    } else if (uiState.pendingTasks[task.id]) {
      button = '<button class="btn" disabled>...</button>';
    } else if (task.social) {
      button = '<button class="btn" data-ts="' + task.id + '">Start</button>';
    } else {
      button = '<button class="btn" data-go="race">Play</button>';
    }
    return (
      '<div class="trow">' +
      '<div class="tic"><svg class="i"><use href="#i-' + task.icon + '"/></svg></div>' +
      '<div><h4>' + task.title + '</h4>' +
      '<small>+' + formatNumber(task.reward) + ' DT</small>' + progress + '</div>' +
      button +
      '</div>'
    );
  }).join('');
}
