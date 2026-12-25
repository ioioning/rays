/* Aurelia body style */

import {
  addFenderLips,
  addPolySeams,
  addWheelSet,
  capsuleGeometry,
  enableShadows,
  extrudeShape,
  makeBodyShape,
  makeCabinShape,
  makeGlassStrip,
  makeSideWindow,
  sampleQuad,
} from './geometry.js';
import { CAR_DIMENSIONS } from './materials.js';

export function buildAurelia(materials) {
  const car = new THREE.Group();
  const sides = [-1, 1];
  const spoilerParts = [];

  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    car.add(mesh);
    return mesh;
  };
  const box = (w, h, d, material, x, y, z) => add(new THREE.BoxGeometry(w, h, d), material, x, y, z);

  car.add(new THREE.Mesh(
    extrudeShape(makeBodyShape(), CAR_DIMENSIONS.bodyDepth, {
      bevel: CAR_DIMENSIONS.bodyBevel,
      thickness: CAR_DIMENSIONS.bodyThickness,
      segments: 6,
      curve: 32,
    }),
    materials.paint,
  ));
  car.add(new THREE.Mesh(
    extrudeShape(makeCabinShape(), CAR_DIMENSIONS.cabinDepth, {
      bevel: CAR_DIMENSIONS.cabinBevel,
      thickness: CAR_DIMENSIONS.cabinThickness,
      segments: 6,
      curve: 28,
    }),
    materials.paint,
  ));

  const glassOffset = CAR_DIMENSIONS.cabinBevel + .012;
  const windshield = [{ x: .36, y: 1.40 }, { x: .62, y: 1.26 }, { x: 1.14, y: .87 }];
  const rearGlass = [{ x: -1.62, y: .86 }, { x: -1.42, y: 1.04 }, { x: -1.02, y: 1.28 }];
  car.add(new THREE.Mesh(makeGlassStrip(sampleQuad(...windshield, .08, .86, 16), .54, glassOffset), materials.gloss));
  car.add(new THREE.Mesh(makeGlassStrip(sampleQuad(...rearGlass, .37, .97, 14), .50, glassOffset), materials.gloss));

  const sideGlassZ = CAR_DIMENSIONS.cabinDepth / 2 + CAR_DIMENSIONS.cabinThickness + .006;
  const quarterWindow = [[-1.12, .97], [-.82, 1.23], [-.58, 1.34], [-.20, 1.35], [-.20, .97]];
  const doorWindow = [[-.05, .97], [-.05, 1.35], [.18, 1.35], [.44, 1.27], [.86, .99]];
  for (const z of [-sideGlassZ, sideGlassZ]) {
    const quarter = new THREE.Mesh(makeSideWindow(quarterWindow), materials.gloss);
    const door = new THREE.Mesh(makeSideWindow(doorWindow), materials.gloss);
    quarter.position.z = z;
    door.position.z = z;
    car.add(quarter, door);
  }
  for (const side of sides) {
    box(2.0, .014, .02, materials.chrome, -.12, .962, side * (sideGlassZ + .008));
  }

  addFenderLips(
    car,
    materials,
    CAR_DIMENSIONS.wheel,
    CAR_DIMENSIONS.bodyDepth / 2 + CAR_DIMENSIONS.bodyThickness + .006,
  );

  box(4.1, .24, 1.5, materials.chassis, 0, .40, 0);
  const wheels = addWheelSet(car, materials, CAR_DIMENSIONS.wheel);

  box(.34, .035, 1.60, materials.trim, 2.27, .275, 0);
  box(.06, .15, .96, materials.trim, 2.455, .405, 0);
  for (const y of [.365, .405, .445]) {
    box(.018, .016, .84, materials.chrome, 2.488, y, 0);
  }
  const badge = add(new THREE.OctahedronGeometry(.046, 0), materials.chrome, 2.502, .595, 0);
  badge.scale.set(.36, 1, 1);

  for (const side of sides) {
    box(.05, .085, .20, materials.trim, 2.438, .40, side * .64);
    const housing = add(capsuleGeometry(.048, .255), materials.trim, 2.438, .662, side * .56);
    housing.rotation.x = Math.PI / 2;
    const headlight = add(capsuleGeometry(.025, .29), materials.headlight, 2.482, .668, side * .56);
    headlight.rotation.x = Math.PI / 2;
    for (const x of [1.58, 1.72]) {
      const vent = box(.32, .012, .08, materials.trim, x, .957 - (x - 1.58) * .172, side * .33);
      vent.rotation.z = -.17;
    }
  }

  box(.06, .088, 1.26, materials.trim, -2.465, .795, 0);
  box(.018, .018, .44, materials.taillight, -2.499, .795, 0);
  for (const side of sides) {
    const tail = add(capsuleGeometry(.025, .31), materials.taillight, -2.501, .795, side * .42);
    tail.rotation.x = Math.PI / 2;
  }
  box(.10, .12, 1.30, materials.trim, -2.415, .385, 0);
  for (const z of [-.24, 0, .24]) {
    box(.14, .11, .022, materials.darkMetal, -2.455, .36, z);
  }
  for (const side of sides) {
    const exhaust = add(new THREE.CylinderGeometry(.048, .048, .16, 24), materials.chrome, -2.48, .36, side * .46);
    exhaust.rotation.z = Math.PI / 2;
    const exhaustHole = add(new THREE.CylinderGeometry(.034, .034, .014, 24), materials.chassis, -2.558, .36, side * .46);
    exhaustHole.rotation.z = Math.PI / 2;
  }

  const spoilerShape = new THREE.Shape();
  spoilerShape.moveTo(-.14, -.004);
  spoilerShape.quadraticCurveTo(-.02, .048, .15, .014);
  spoilerShape.lineTo(.14, -.004);
  spoilerShape.quadraticCurveTo(0, -.028, -.14, -.004);
  spoilerShape.closePath();
  spoilerParts.push(add(
    extrudeShape(spoilerShape, 1.42, { bevel: .016, thickness: .016, segments: 4, curve: 16 }),
    materials.paint,
    -2.0,
    1.085,
    0,
  ));
  for (const side of sides) {
    const strut = box(.07, .105, .05, materials.trim, -1.98, 1.025, side * .48);
    strut.rotation.z = -.18;
    spoilerParts.push(strut);
  }

  addPolySeams(
    car,
    materials.seam,
    CAR_DIMENSIONS.bodyDepth / 2 + CAR_DIMENSIONS.bodyThickness + .005,
    [
      [[.67, .31], [.65, .59], [.61, .87]],
      [[-.43, .31], [-.38, .59], [-.35, .87]],
    ],
  );

  for (const side of sides) {
    box(.18, .024, .03, materials.chrome, -.14, .815, side * .926);
    box(1.82, .055, .035, materials.trim, 0, .295, side * .916);
    for (let i = 0; i < 3; i++) {
      const vent = box(.026, .15, .016, materials.trim, .76 + i * .055, .63, side * .922);
      vent.rotation.z = -.32;
    }
    const fillerCap = add(new THREE.CircleGeometry(.068, 32), materials.darkMetal, -.76, .78, side * .917);
    if (side === -1) fillerCap.rotation.y = Math.PI;
    box(.055, .028, .17, materials.trim, .88, .99, side * .84);
    const mirrorShell = add(new THREE.SphereGeometry(1, 24, 16), materials.paint, .86, 1.04, side * .95);
    mirrorShell.scale.set(.11, .062, .085);
    const mirrorGlass = add(new THREE.CircleGeometry(.048, 24), materials.mirror, .752, 1.04, side * .95);
    mirrorGlass.rotation.y = -Math.PI / 2;
    mirrorGlass.scale.set(.72, 1, 1);
  }

  enableShadows(car);
  return { group: car, wheels, spoiler: spoilerParts };
}
