/* Volt S: smooth electric fastback body */

import {
  addFenderLips,
  addSeams,
  addSideWindows,
  addWheelSet,
  capsuleGeometry,
  createAdder,
  enableShadows,
  extrudeShape,
  makeGlassStrip,
  sampleQuad,
  wheelArc,
} from './geometry.js';

export function buildVolt(materials) {
  const car = new THREE.Group();
  const sides = [-1, 1];
  const { box: B, add: C } = createAdder(car);

  const wheel = { radius: .37, tube: .105, arch: .50, x: 1.44, y: .37, z: .80, spokes: 10 };
  const bodyDepth = 1.68;
  const bodyThickness = .10;
  const floor = .30;
  const sideEdge = bodyDepth / 2 + bodyThickness + .005;
  const { dx, leftAngle, rightAngle } = wheelArc(wheel, floor);

  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-2.10, floor);
  bodyShape.lineTo(-wheel.x - dx, floor);
  bodyShape.absarc(-wheel.x, wheel.y, wheel.arch, leftAngle, rightAngle, true);
  bodyShape.lineTo(wheel.x - dx, floor);
  bodyShape.absarc(wheel.x, wheel.y, wheel.arch, leftAngle, rightAngle, true);
  bodyShape.lineTo(2.10, floor);
  bodyShape.quadraticCurveTo(2.36, floor, 2.43, .45);
  bodyShape.quadraticCurveTo(2.46, .63, 2.33, .74);
  bodyShape.quadraticCurveTo(2.08, .88, 1.42, .93);
  bodyShape.lineTo(1.12, .95);
  bodyShape.lineTo(-1.48, .98);
  bodyShape.quadraticCurveTo(-1.98, .99, -2.26, .985);
  bodyShape.quadraticCurveTo(-2.43, .975, -2.45, .86);
  bodyShape.quadraticCurveTo(-2.46, .56, -2.30, .35);
  bodyShape.quadraticCurveTo(-2.25, .305, -2.10, floor);
  bodyShape.closePath();
  car.add(new THREE.Mesh(
    extrudeShape(bodyShape, bodyDepth, { bevel: .09, thickness: bodyThickness, segments: 6, curve: 32 }),
    materials.paint,
  ));

  const cabinDepth = 1.34;
  const cabinThickness = .085;
  const cabinShape = new THREE.Shape();
  cabinShape.moveTo(-1.78, .945);
  cabinShape.quadraticCurveTo(-1.64, 1.16, -1.16, 1.33);
  cabinShape.quadraticCurveTo(-.86, 1.43, -.36, 1.455);
  cabinShape.quadraticCurveTo(.06, 1.47, .38, 1.415);
  cabinShape.quadraticCurveTo(.78, 1.27, 1.16, .93);
  cabinShape.closePath();
  car.add(new THREE.Mesh(
    extrudeShape(cabinShape, cabinDepth, { bevel: .06, thickness: cabinThickness, segments: 6, curve: 28 }),
    materials.paint,
  ));

  const glassOffset = .06 + .014;
  const windshield = sampleQuad({ x: .38, y: 1.415 }, { x: .78, y: 1.27 }, { x: 1.16, y: .93 }, .06, .94, 14);
  const rearGlass = sampleQuad({ x: -1.78, y: .945 }, { x: -1.64, y: 1.16 }, { x: -1.16, y: 1.33 }, .05, .94, 14);
  const roofGlass = [
    ...sampleQuad({ x: -1.16, y: 1.33 }, { x: -.86, y: 1.43 }, { x: -.36, y: 1.455 }, .12, 1, 6),
    ...sampleQuad({ x: -.36, y: 1.455 }, { x: .06, y: 1.47 }, { x: .38, y: 1.415 }, .03, .9, 6).slice(1),
  ];
  for (const [points, halfWidth] of [[windshield, .50], [rearGlass, .48], [roofGlass, .46]]) {
    car.add(new THREE.Mesh(makeGlassStrip(points, halfWidth, glassOffset), materials.gloss));
  }

  const sideGlassZ = cabinDepth / 2 + cabinThickness + .006;
  addSideWindows(car, materials, sideGlassZ, [
    [[-1.38, .995], [-1.16, 1.16], [-.90, 1.285], [-.74, 1.31], [-.74, .995]],
    [[-.62, .995], [-.62, 1.355], [-.34, 1.38], [-.18, 1.37], [-.18, .995]],
    [[-.06, .995], [-.06, 1.375], [.15, 1.365], [.45, 1.24], [.86, .94]],
  ]);
  B(2.30, .014, .02, materials.chrome, -.20, .987, sideGlassZ + .008);
  B(2.30, .014, .02, materials.chrome, -.20, .987, -(sideGlassZ + .008));

  addFenderLips(car, materials, wheel, bodyDepth / 2 + bodyThickness + .006);

  B(4.60, .18, 1.55, materials.chassis, 0, .36, 0);
  const wheels = addWheelSet(car, materials, wheel);

  B(.24, .032, 1.62, materials.trim, 2.34, .305, 0);
  B(.055, .085, 1.06, materials.trim, 2.515, .425, 0);
  C(new THREE.OctahedronGeometry(.042, 0), materials.chrome, 2.475, .70, 0).scale.set(.34, 1, 1);

  for (const side of sides) {
    const lamp = new THREE.Group();
    const housing = new THREE.Mesh(capsuleGeometry(.045, .26), materials.trim);
    housing.rotation.x = Math.PI / 2;
    const led = new THREE.Mesh(capsuleGeometry(.019, .29), materials.headlight);
    led.rotation.x = Math.PI / 2;
    led.position.set(.026, .018, 0);
    lamp.add(housing, led);
    lamp.rotation.order = 'ZXY';
    lamp.position.set(2.18, .90, side * .60);
    lamp.rotation.y = -side * .38;
    lamp.rotation.z = -.16;
    car.add(lamp);
  }

  B(.06, .095, 1.44, materials.trim, -2.555, .855, 0);
  C(capsuleGeometry(.022, 1.28), materials.taillight, -2.602, .855, 0).rotation.x = Math.PI / 2;
  B(.04, .15, .48, materials.chassis, -2.585, .65, 0);
  B(.18, .11, 1.46, materials.trim, -2.46, .375, 0);
  for (const z of [-.48, -.24, 0, .24, .48]) {
    B(.22, .12, .022, materials.darkMetal, -2.53, .37, z);
  }

  addSeams(car, materials, sideEdge, [.95, .02, -.78, -1.52]);
  for (const side of sides) {
    B(1.86, .06, .04, materials.trim, 0, .31, side * (sideEdge - .002));
    for (const x of [.58, -.30]) {
      B(.22, .05, .02, materials.trim, x, .855, side * sideEdge);
      B(.16, .024, .024, materials.chrome, x, .855, side * (sideEdge + .012));
    }
    B(.05, .026, .17, materials.trim, .82, .995, side * .86);
    C(new THREE.SphereGeometry(1, 24, 16), materials.paint, .80, 1.035, side * .95).scale.set(.105, .06, .085);
    const mirrorGlass = C(new THREE.CircleGeometry(.046, 24), materials.mirror, .696, 1.035, side * .95);
    mirrorGlass.rotation.y = -Math.PI / 2;
    mirrorGlass.scale.set(.72, 1, 1);
  }
  C(new THREE.CircleGeometry(.06, 32), materials.darkMetal, -1.03, .79, sideEdge + .004);
  C(new THREE.TorusGeometry(.062, .008, 8, 32), materials.chrome, -1.03, .79, sideEdge + .008);

  enableShadows(car);
  return { group: car, wheels, spoiler: [] };
}
