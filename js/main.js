/* Application entry point: wiring, startup and animation loop */

import { $ } from './core/utils.js';
import { state } from './core/state.js';
import { RACE_CAR_PRELOAD_DELAY, THUMBNAIL_DELAY } from './config/app.js';
import {
  isDetailedShowcase,
  look,
  makeThumbnails,
  raceCar,
  raceCamera,
  renderer,
  renderShowcaseFrame,
  setShow,
} from './game/showcase.js';
import { raceSession } from './game/raceSession.js';
import { step } from './game/race.js';
import { updateSnow, trackScene } from './game/track.js';
import { updateSmoke } from './game/smoke.js';
import { initInput } from './game/input.js';
import { refresh } from './ui/refresh.js';
import { renderCars } from './ui/screens/carsScreen.js';
import { renderMarket } from './ui/screens/marketScreen.js';
import { go } from './ui/navigation.js';
import { initNavigationController } from './controllers/navigationController.js';
import { initCarsController } from './controllers/carsController.js';
import { initBiomesController } from './controllers/biomesController.js';
import { initTasksController } from './controllers/tasksController.js';
import { initFrensController } from './controllers/frensController.js';
import { initMarketController } from './controllers/marketController.js';
import { initUpgradeController } from './controllers/upgradeController.js';
import { initGarageController } from './controllers/garageController.js';
import { initRaceController } from './controllers/raceController.js';
import { initPaymentController } from './controllers/paymentController.js';

initInput();
initNavigationController();
initCarsController();
initBiomesController();
initTasksController();
initFrensController();
initMarketController();
initUpgradeController();
initGarageController();
initRaceController();
initPaymentController();

let lastFrame = performance.now();

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min(.05, (now - lastFrame) / 1000);
  lastFrame = now;

  if (raceSession.mode === 'game') {
    if (!raceSession.paused) step(dt);
    if (raceSession.mode === 'game') {
      updateSnow(dt);
      updateSmoke(dt);
      look(false);
      renderer.render(trackScene, raceCamera);
    }
  } else {
    renderShowcaseFrame(dt);
  }
}

setShow();
refresh();
go('race');

setTimeout(() => {
  makeThumbnails(() => {
    refresh();
    if ($('#cars').classList.contains('on')) renderCars();
    if ($('#market').classList.contains('on')) renderMarket();
  });
}, THUMBNAIL_DELAY);

setTimeout(() => {
  if (isDetailedShowcase()) {
    try {
      raceCar(state.sel);
    } catch (e) {
      /* ignore preload failures */
    }
  }
}, RACE_CAR_PRELOAD_DELAY);

animate(lastFrame);
