/* Task claiming and simulated social task completion */

import { $, formatNumber } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { TASKS } from '../data/tasks.js';
import { TASK_COMPLETE_DELAY } from '../config/app.js';
import { renderTasks } from '../ui/screens/tasksScreen.js';
import { uiState } from '../ui/uiState.js';
import { refresh } from '../ui/refresh.js';
import { toast } from '../ui/feedback.js';
import { syncMe } from '../backend/cloud.js';

export function initTasksController() {
  $('#tlist').addEventListener('click', event => {
    const data = event.target.dataset;
    if (data.ts) {
      uiState.pendingTasks[data.ts] = 1;
      renderTasks();
      toast('Выполняй задание...');
      setTimeout(() => {
        delete uiState.pendingTasks[data.ts];
        state.tasks[data.ts] = 'ready';
        saveState();
        renderTasks();
      }, TASK_COMPLETE_DELAY);
    }
    if (data.tc) {
      const task = TASKS.find(item => item.id === data.tc);
      state.dt += task.reward;
      state.tasks[task.id] = 'done';
      saveState();
      refresh();
      renderTasks();
      syncMe();
      toast('+' + formatNumber(task.reward) + ' DT');
    }
  });
}
