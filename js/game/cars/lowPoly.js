/* Low-detail fallback car model used before/without the studio models */

import { CAR_SPECS } from '../../data/cars.js';

export function carMaterial(color, emissive) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: .45,
    metalness: .25,
    emissive: emissive || 0,
    emissiveIntensity: emissive ? 1 : 0,
  });
}

export function addBox(w, h, d, color, x, y, z, parent, emissive) {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), carMaterial(color, emissive));
  mesh.position.set(x, y, z);
  parent.add(mesh);
  return mesh;
}

export function buildLowPolyCar(carId, paintColor) {
  const spec = CAR_SPECS[carId];
  const group = new THREE.Group();
  const bodyY = .5 + spec.h / 2;
  const top = .5 + spec.h;

  addBox(spec.w, spec.h, spec.l, paintColor || spec.body, 0, bodyY, 0, group);
  addBox(spec.w * .86, spec.ch, spec.cl, 0x141b2b, 0, top + spec.ch / 2, spec.cz, group);
  addBox(spec.w * .8, .06, spec.cl * .8, paintColor || spec.body, 0, top + spec.ch, spec.cz, group);
  addBox(.32, .03, spec.l + .02, spec.acc, 0, top + .01, 0, group);
  addBox(spec.w + .02, .12, .3, spec.acc, 0, .62, spec.l / 2, group);

  [-1, 1].forEach(x => {
    addBox(.4, .14, .08, 0xfff6c8, x * spec.w * .32, bodyY + .05, spec.l / 2 + .02, group, 0xfff6c8);
    addBox(.4, .12, .08, 0xff2020, x * spec.w * .32, bodyY + .05, -spec.l / 2 - .02, group, 0xff2020);
    [-1, 1].forEach(z => {
      const wheel = new THREE.Mesh(
        new THREE.CylinderGeometry(.44, .44, .36, 14),
        carMaterial(0x15161a),
      );
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(x * spec.w / 2, .44, z * spec.l * .32);
      group.add(wheel);
    });
  });

  if (spec.sp) {
    addBox(spec.w * .95, .08, .55, spec.acc, 0, top + .55, -spec.l / 2 + .1, group);
    [-1, 1].forEach(x => {
      addBox(.08, .5, .1, 0x222, x * spec.w * .35, top + .28, -spec.l / 2 + .1, group);
    });
  }

  return group;
}
