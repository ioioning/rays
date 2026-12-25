/* Drift race session: starting, physics simulation and finishing a run */

import { RACE_DURATION_BASE, WIN_SCORE } from '../config/app.js';
import { $, formatNumber } from '../core/utils.js';
import { state, saveState } from '../core/state.js';
import { CAR_SPECS } from '../data/cars.js';
import { upgradesOf } from './upgrades.js';
import { buildLowPolyCar } from './cars/lowPoly.js';
import { isDetailedShowcase, raceCamera, raceCar } from './showcase.js';
import { raceSession } from './raceSession.js';
import {
  isInZone,
  LONG_ZONES,
  SHORT_ZONES,
  TRACK_POINTS,
  TRACK_SEGMENTS,
  TRACK_WIDTH,
  trackScene,
  trackTangent,
} from './track.js';
import { spawnSmoke } from './smoke.js';
import { input, resetInput } from './input.js';
import { showPop, toast } from '../ui/feedback.js';
import { refresh } from '../ui/refresh.js';
import { go } from '../ui/navigation.js';
import { syncMe } from '../backend/cloud.js';

let race = {};
let raceCarObject = null;
let trackIndex = 0;

export function startRace() {
  if (state.fuel < 1) {
    toast('Нет топлива. Нажми Claim');
    return;
  }
  state.fuel--;
  saveState();
  refresh();

  raceSession.paused = false;
  toast('Цель: ' + WIN_SCORE + ' PTS = +200 DT');

  const car = isDetailedShowcase() ? raceCar(state.sel) : buildLowPolyCar(state.sel);
  trackScene.add(car);
  raceCarObject = car;
  if (car.userData.pointLight) {
    car.remove(car.userData.pointLight);
    car.userData.pointLight = null;
  }
  if (state.bio === 'neon') {
    const pointLight = new THREE.PointLight(0xaa88ff, 1.4, 50);
    pointLight.position.set(0, 5, 0);
    car.add(pointLight);
    car.userData.pointLight = pointLight;
  }

  const tangent = trackTangent(0);
  const upgrade = upgradesOf(state.sel);
  race = {
    x: TRACK_POINTS[0].x,
    z: TRACK_POINTS[0].z,
    h: Math.atan2(tangent.x, tangent.z),
    vx: 0,
    vz: 0,
    time: RACE_DURATION_BASE + (upgrade.time - 1),
    score: 0,
    chain: 0,
    ct: 0,
    spin: 0,
    flag: 0,
    off: false,
    mult: CAR_SPECS[state.sel].multiplier * (1 + .08 * (upgrade.pts - 1)),
    sk: 1 + .03 * (upgrade.spd - 1),
    hk: 1 + .04 * (upgrade.hdl - 1),
  };
  trackIndex = 0;
  go('hud');
  raceSession.mode = 'game';
}

function endRace() {
  raceSession.mode = 'show';
  trackScene.remove(raceCarObject);
  resetInput();

  const score = Math.floor(race.score);
  const win = score >= WIN_SCORE;
  state.pts += score;
  state.st.races++;
  state.st.best = Math.max(state.st.best, score);
  if (win) {
    state.st.wins++;
    state.dt += 200;
  }
  saveState();
  refresh();

  $('#rs').textContent = score + ' PTS';
  $('#rw').textContent = win
    ? 'Победа! +200 DT'
    : 'Цель ' + WIN_SCORE + ' PTS не достигнута';
  syncMe();
  $('#rk').textContent = 'Баланс: ' + formatNumber(state.dt) + ' DT';
  go('result');
}

export function step(dt) {
  if (race.time <= 0) {
    endRace();
    return;
  }

  const controls = input;
  const multiplier = race.mult;
  let steer = (controls.left ? 1 : 0) - (controls.right ? 1 : 0);
  let throttle = controls.gas ? 1 : 0;
  const brake = controls.brake ? 1 : 0;

  let cosH = Math.cos(race.h);
  let sinH = Math.sin(race.h);
  let forward = race.vx * sinH + race.vz * cosH;
  let lateral = -race.vx * cosH + race.vz * sinH;

  if (race.spin > 0) {
    race.spin -= dt;
    steer = 0;
    throttle = 0;
    race.h += 9 * dt;
  }

  const maxSpeed = (race.off ? 13 : 34) * race.sk;
  forward += (
    throttle * 26 -
    brake * (forward > 0 ? 42 : 12) -
    forward * .25 -
    (race.off ? forward * 1.2 : 0)
  ) * dt;
  if (forward > maxSpeed) forward += (maxSpeed - forward) * Math.min(1, dt * 2);
  forward = Math.max(forward, -8);
  race.vx = sinH * forward - cosH * lateral;
  race.vz = cosH * forward + sinH * lateral;

  race.h += steer * 2.3 * race.hk * Math.min(1, Math.abs(forward) / 9) * Math.sign(forward) * dt;

  cosH = Math.cos(race.h);
  sinH = Math.sin(race.h);
  forward = race.vx * sinH + race.vz * cosH;
  lateral = -race.vx * cosH + race.vz * sinH;

  const speed = Math.hypot(race.vx, race.vz);
  let grip = 6.5 - 4.8 * Math.abs(steer) * Math.min(1, speed / 24);
  if (brake && steer && speed > 12) grip = 2.4;
  if (race.spin > 0) {
    grip = 3;
    forward *= Math.exp(-3 * dt);
  }
  lateral *= Math.exp(-grip * dt);
  race.vx = sinH * forward - cosH * lateral;
  race.vz = cosH * forward + sinH * lateral;
  race.x += race.vx * dt;
  race.z += race.vz * dt;

  const slip = Math.atan2(Math.abs(lateral), Math.max(Math.abs(forward), 1));
  if (slip > 1.1 && speed > 12 && race.spin <= 0) {
    race.spin = .9;
    race.chain = 0;
    showPop('SPIN OUT');
  }

  /* Nearest point on the track */
  let bestDistance = 1e9;
  let bestIndex = trackIndex;
  for (let j = -12; j <= 12; j++) {
    const index = (trackIndex + j + TRACK_SEGMENTS) % TRACK_SEGMENTS;
    const distance = Math.hypot(
      race.x - TRACK_POINTS[index].x,
      race.z - TRACK_POINTS[index].z,
    );
    if (distance < bestDistance) {
      bestDistance = distance;
      bestIndex = index;
    }
  }
  trackIndex = bestIndex;
  race.off = bestDistance > TRACK_WIDTH / 2 + .5;
  if (bestDistance > TRACK_WIDTH / 2 + 9) {
    race.x += (TRACK_POINTS[trackIndex].x - race.x) * .08;
    race.z += (TRACK_POINTS[trackIndex].z - race.z) * .08;
    race.vx *= .6;
    race.vz *= .6;
  }

  /* Drift scoring */
  const drifting = slip > .25 && speed > 13 && !race.off;
  if (drifting) {
    const gain = speed * slip * dt * 6 * (isInZone(LONG_ZONES, trackIndex) ? 2 : 1) * multiplier;
    race.score += gain;
    race.chain += gain;
    race.ct = .35;
  } else if (race.chain > 0) {
    race.ct -= dt;
    if (race.ct <= 0) {
      if (race.chain > 8) showPop('+' + Math.round(race.chain) + ' PTS');
      race.chain = 0;
    }
  }

  /* Short zones add time */
  if (isInZone(SHORT_ZONES, trackIndex)) {
    if (!race.flag) {
      race.flag = 1;
      race.time += 3;
      showPop('+3 SEC');
    }
  } else {
    race.flag = 0;
  }
  race.time -= dt;

  if (drifting || race.spin > 0 || (throttle && forward < 8 && speed > 1)) {
    for (const side of [-1, 1]) {
      spawnSmoke(
        race.x - sinH * 1.8 - cosH * .9 * side,
        race.z - cosH * 1.8 + sinH * .9 * side,
      );
    }
  }

  raceCarObject.position.set(race.x, 0, race.z);
  raceCarObject.rotation.y = race.h;
  const wheels = raceCarObject.userData.wheels;
  if (wheels) {
    for (let i = 0; i < 4; i++) {
      wheels[i].rotation.z += (i % 2 ? 1 : -1) * forward / .37 * dt;
    }
  }

  const cameraX = race.x + race.vx * .15;
  const cameraZ = race.z + race.vz * .15;
  raceCamera.position.lerp(new THREE.Vector3(cameraX, 38, cameraZ + 17), .1);
  raceCamera.lookAt(cameraX, 0, cameraZ);

  $('#spd').textContent = Math.round(speed * 2) + ' km/h';
  $('#sc').textContent = race.score.toFixed(2);
  const secondsLeft = Math.max(0, Math.ceil(race.time));
  $('#tm').textContent = '00:' + String(secondsLeft).padStart(2, '0');
}

export function abortRace() {
  raceSession.paused = false;
  resetInput();
  if (raceCarObject) trackScene.remove(raceCarObject);
  raceSession.mode = 'show';
  go('race');
}
