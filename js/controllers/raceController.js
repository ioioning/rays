/* Race controls: start, quit confirmation and fuel claim */

import { $ } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { MAX_FUEL } from '../config/app.js';
import { abortRace, startRace } from '../game/race.js';
import { raceSession } from '../game/raceSession.js';
import { resetInput } from '../game/input.js';
import { refresh } from '../ui/refresh.js';
import { toast } from '../ui/feedback.js';

export function initRaceController() {
  $('#start').onclick = startRace;
  $('#again').onclick = startRace;

  $('#quit').onclick = () => {
    raceSession.paused = true;
    resetInput();
    $('#confirm').classList.add('on');
  };

  $('#no').onclick = () => {
    raceSession.paused = false;
    $('#confirm').classList.remove('on');
  };

  $('#yes').onclick = () => {
    $('#confirm').classList.remove('on');
    abortRace();
  };

  $('#claim').onclick = () => {
    state.fuel = Math.max(state.fuel, MAX_FUEL);
    saveState();
    refresh();
    toast('Бак полон');
  };
}
