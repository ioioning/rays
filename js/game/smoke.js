/* Tyre smoke particle effects during races */

import { trackScene } from './track.js';

const SMOKE_COUNT = 40;
const smokeGeometry = new THREE.IcosahedronGeometry(.6, 0);
const puffs = [];

for (let i = 0; i < SMOKE_COUNT; i++) {
  const mesh = new THREE.Mesh(
    smokeGeometry,
    new THREE.MeshBasicMaterial({ color: 0xf3e9e4, transparent: true, opacity: 0 }),
  );
  mesh.visible = false;
  mesh.userData.life = 0;
  trackScene.add(mesh);
  puffs.push(mesh);
}

let smokeIndex = 0;

export function spawnSmoke(x, z) {
  const mesh = puffs[smokeIndex++ % SMOKE_COUNT];
  mesh.position.set(x, .6, z);
  mesh.userData.life = .9;
  mesh.visible = true;
}

export function updateSmoke(dt) {
  puffs.forEach(mesh => {
    if (mesh.userData.life > 0) {
      mesh.userData.life -= dt;
      const ratio = mesh.userData.life / .9;
      mesh.material.opacity = ratio * .8;
      mesh.scale.setScalar(1.8 - ratio);
      if (ratio <= 0) mesh.visible = false;
    }
  });
}
