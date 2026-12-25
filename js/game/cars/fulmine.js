/* Fulmine V12: low, angular supercar body */

import {
  addFenderLips,
  addSeams,
  addSideWindows,
  addWheelSet,
  createAdder,
  enableShadows,
  extrudeShape,
  makeGlassStrip,
  pointAlong,
  sampleLine,
  wheelArc,
} from './geometry.js';

export function buildFulmine(materials) {
  const car = new THREE.Group();
  const sides = [-1, 1];
  const { box: B, add: C } = createAdder(car);

  const wheel = { radius: .37, tube: .105, arch: .50, x: 1.40, y: .37, z: .85, spokes: 5 };
  const bodyDepth = 1.72;
  const bodyThickness = .09;
  const floor = .26;
  const sideEdge = bodyDepth / 2 + bodyThickness + .005;
  const { dx, leftAngle, rightAngle } = wheelArc(wheel, floor);

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.22, floor);
  bodyShape.lineTo(-wheel.x - dx, floor);
  bodyShape.absarc(-wheel.x, wheel.y, wheel.arch, leftAngle, rightAngle, true);
  bodyShape.lineTo(wheel.x - dx, floor);
  bodyShape.absarc(wheel.x, wheel.y, wheel.arch, leftAngle, rightAngle, true);
  bodyShape.lineTo(2.10, floor);
  bodyShape.lineTo(2.38, .33);
  bodyShape.lineTo(2.46, .48);
  bodyShape.lineTo(2.30, .59);
  bodyShape.lineTo(1.12, .72);
  bodyShape.lineTo(-.60, .78);
  bodyShape.lineTo(-1.62, .87);
  bodyShape.lineTo(-2.24, .88);
  bodyShape.lineTo(-2.42, .84);
  bodyShape.lineTo(-2.45, .57);
  bodyShape.lineTo(-2.34, .33);
  bodyShape.closePath();
  car.add(new THREE.Mesh(
    extrudeShape(bodyShape, bodyDepth, { bevel: .08, thickness: bodyThickness, segments: 5, curve: 12 }),
    materials.paint,
  ));

  const cabinDepth = 1.20;
  const cabinThickness = .07;
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.58, .85);
  cabinShape.lineTo(-1.10, 1.01);
  cabinShape.lineTo(-.42, 1.16);
  cabinShape.lineTo(-.08, 1.20);
  cabinShape.lineTo(.22, 1.17);
  cabinShape.lineTo(.55, 1.06);
  cabinShape.lineTo(1.12, .715);
  cabinShape.closePath();
  car.add(new THREE.Mesh(
    extrudeShape(cabinShape, cabinDepth, { bevel: .05, thickness: cabinThickness, segments: 4, curve: 8 }),
    materials.paint,
  ));

  const glassOffset = .05 + .012;
  const windshieldPoints = [
    ...sampleLine({ x: .22, y: 1.17 }, { x: .55, y: 1.06 }, .08, 1, 4),
    ...sampleLine({ x: .55, y: 1.06 }, { x: 1.12, y: .715 }, .04, .94, 10).slice(1),
  ];
  car.add(new THREE.Mesh(makeGlassStrip(windshieldPoints, .44, glassOffset), materials.gloss));
  const rearGlassPoints = [
    ...sampleLine({ x: -1.58, y: .85 }, { x: -1.10, y: 1.01 }, .08, 1, 4),
    ...sampleLine({ x: -1.10, y: 1.01 }, { x: -.42, y: 1.16 }, .04, .94, 10).slice(1),
  ];
  car.add(new THREE.Mesh(makeGlassStrip(rearGlassPoints, .40, glassOffset), materials.gloss));
  for (const t of [.25, .38, .51, .64, .77]) {
    const point = pointAlong(rearGlassPoints, t);
    const before = pointAlong(rearGlassPoints, t - .03);
    const after = pointAlong(rearGlassPoints, t + .03);
    const tx = after.x - before.x;
    const ty = after.y - before.y;
    const length = Math.hypot(tx, ty) || 1;
    const slat = B(
      .045, .02, .72,
      materials.darkMetal,
      point.x - (ty / length) * .074,
      point.y + (tx / length) * .074,
      0,
    );
    slat.rotation.z = Math.atan2(ty, tx);
  }

  addSideWindows(
    car,
    materials,
    cabinDepth / 2 + cabinThickness + .006,
    [
      [[-.46, .875], [-.46, 1.13], [-.68, 1.085], [-.94, 1.01], [-1.24, .885]],
      [[.86, .79], [-.32, .865], [-.32, 1.125], [-.10, 1.13], [.16, 1.07], [.48, .955]],
    ],
  );
  addFenderLips(car, materials, wheel, bodyDepth / 2 + bodyThickness + .006);

  B(4.55, .18, 1.55, materials.chassis, 0, .34, 0);
  const wheels = addWheelSet(car, materials, wheel);

  B(.48, .035, 1.80, materials.trim, 2.32, .27, 0);
  B(.06, .11, 1.06, materials.trim, 2.535, .425, 0);
  B(.045, .028, 1.24, materials.darkMetal, 2.60, .405, 0).rotation.z = .42;
  for (const side of sides) {
    B(.06, .17, .36, materials.trim, 2.47, .475, side * .71).rotation.z = .2;
  }

  function hoodBlade(ax, az, bx, bz) {
    const length = Math.hypot(bx - ax, bz - az);
    const holder = new THREE.Group();
    const surface = .678 + (2.20 - (ax + bx) / 2) * .115;
    holder.position.set((ax + bx) / 2, surface + .012, (az + bz) / 2);
    holder.rotation.y = Math.atan2(bx - ax, bz - az);
    const back = new THREE.Mesh(new THREE.BoxGeometry(.052, .016, length + .02), materials.trim);
    const glow = new THREE.Mesh(new THREE.BoxGeometry(.024, .024, length), materials.headlight);
    glow.position.y = .008;
    holder.add(back, glow);
    car.add(holder);
  }
  for (const side of sides) {
    hoodBlade(2.26, side * .53, 2.08, side * .77);
    hoodBlade(2.24, side * .53, 2.06, side * .45);
  }

  const badge = C(new THREE.ConeGeometry(.045, .08, 4), materials.chrome, 1.94, .723, 0);
  badge.rotation.x = Math.PI;
  badge.rotation.y = Math.PI / 4;
  badge.scale.set(.45, 1, 1);

  B(.055, .25, 1.34, materials.trim, -2.535, .705, 0);
  B(.04, .13, .46, materials.chassis, -2.57, .60, 0);
  for (const side of sides) {
    const lamp = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.BoxGeometry(.022, .11, .018), materials.taillight);
    stem.position.y = .055;
    const upperArm = new THREE.Mesh(new THREE.BoxGeometry(.022, .15, .018), materials.taillight);
    upperArm.position.set(-.055, -.06, 0);
    upperArm.rotation.z = .72;
    const outerArm = new THREE.Mesh(new THREE.BoxGeometry(.022, .15, .018), materials.taillight);
    outerArm.position.set(.055, -.06, 0);
    outerArm.rotation.z = -.72;
    lamp.add(stem, upperArm, outerArm);
    lamp.rotation.y = side === 1 ? -Math.PI / 2 : Math.PI / 2;
    lamp.position.set(-2.572, .775, side * .56);
    car.add(lamp);
  }

  B(.05, .16, .56, materials.trim, -2.47, .455, 0);
  for (const side of sides) {
    C(new THREE.CylinderGeometry(.066, .066, .18, 28), materials.chrome, -2.55, .455, side * .16).rotation.z = Math.PI / 2;
    C(new THREE.CylinderGeometry(.05, .05, .014, 28), materials.chassis, -2.646, .455, side * .16).rotation.z = Math.PI / 2;
  }

  B(.22, .10, 1.46, materials.trim, -2.46, .30, 0);
  for (const z of [-.50, -.25, 0, .25, .50]) {
    B(.24, .14, .024, materials.darkMetal, -2.53, .295, z);
  }
  const wingShape = new THREE.Shape();
  wingShape.moveTo(-.20, -.004);
  wingShape.quadraticCurveTo(-.02, .058, .20, .02);
  wingShape.lineTo(.18, -.012);
  wingShape.quadraticCurveTo(0, -.03, -.20, -.004);
  wingShape.closePath();
  C(
    extrudeShape(wingShape, 1.74, { bevel: .016, thickness: .016, segments: 4, curve: 16 }),
    materials.darkMetal,
    -2.12,
    1.16,
    0,
  );
  for (const side of sides) {
    B(.18, .24, .045, materials.trim, -2.0, 1.06, side * .56).rotation.z = -.24;
    B(.44, .15, .03, materials.trim, -2.12, 1.17, side * .87);
  }

  addSeams(car, materials, sideEdge, [.64, -.34]);
  for (const side of sides) {
    B(.44, .14, .022, materials.trim, -.63, .67, side * (sideEdge + .006)).rotation.z = .16;
    B(.045, .22, .038, materials.paint, -.67, .665, side * (sideEdge + .014)).rotation.z = -.24;
    B(1.72, .06, .04, materials.trim, -.01, .29, side * (sideEdge - .002));
    B(.16, .022, .03, materials.chrome, .02, .775, side * (sideEdge + .004));
    B(.05, .024, .17, materials.trim, .62, .845, side * .91);
    C(new THREE.SphereGeometry(1, 24, 16), materials.paint, .60, .885, side * 1.01).scale.set(.11, .052, .085);
    const mirrorGlass = C(new THREE.CircleGeometry(.045, 24), materials.mirror, .495, .885, side * 1.01);
    mirrorGlass.rotation.y = -Math.PI / 2;
    mirrorGlass.scale.set(.72, 1, 1);
  }

  enableShadows(car);
  return { group: car, wheels, spoiler: [] };
}
