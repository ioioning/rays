/* Geometry helpers shared by the detailed car models */

import { CAR_DIMENSIONS } from './materials.js';

/* three r128 has no CapsuleGeometry, so build one with LatheGeometry */
export function capsuleGeometry(radius, length) {
  const points = [];
  const segments = 6;
  for (let i = 0; i <= segments; i++) {
    const angle = -Math.PI / 2 + i / segments * Math.PI / 2;
    points.push(new THREE.Vector2(Math.max(1e-4, Math.cos(angle) * radius), -length / 2 + Math.sin(angle) * radius));
  }
  for (let i = 0; i <= segments; i++) {
    const angle = i / segments * Math.PI / 2;
    points.push(new THREE.Vector2(Math.max(1e-4, Math.cos(angle) * radius), length / 2 + Math.sin(angle) * radius));
  }
  return new THREE.LatheGeometry(points, 16);
}

export function quadPoint(p0, p1, p2, t) {
  const u = 1 - t;
  return {
    x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x,
    y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y,
  };
}

export function sampleQuad(p0, p1, p2, from, to, steps) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    points.push(quadPoint(p0, p1, p2, from + (to - from) * i / steps));
  }
  return points;
}

export function sampleLine(p0, p1, from, to, steps) {
  const points = [];
  for (let i = 0; i <= steps; i++) {
    const t = from + (to - from) * i / steps;
    points.push({
      x: p0.x + (p1.x - p0.x) * t,
      y: p0.y + (p1.y - p0.y) * t,
    });
  }
  return points;
}

export function pointAlong(points, fraction) {
  const span = (points.length - 1) * Math.min(1, Math.max(0, fraction));
  const index = Math.min(points.length - 2, Math.floor(span));
  const ratio = span - index;
  const a = points[index];
  const b = points[index + 1];
  return {
    x: a.x + (b.x - a.x) * ratio,
    y: a.y + (b.y - a.y) * ratio,
  };
}

export function extrudeShape(shape, depth, options = {}) {
  const bevel = options.bevel ?? .05;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    steps: 1,
    curveSegments: options.curve ?? 24,
    bevelEnabled: true,
    bevelThickness: options.thickness ?? bevel,
    bevelSize: bevel,
    bevelSegments: options.segments ?? 5,
  });
  geometry.translate(0, 0, -depth / 2);
  geometry.deleteAttribute('uv');
  geometry.deleteAttribute('normal');
  const merged = THREE.BufferGeometryUtils.mergeVertices(geometry, 1e-4);
  merged.computeVertexNormals();
  geometry.dispose();
  return merged;
}

export function makeBodyShape() {
  const { arch, x: wheelX, y: wheelY } = CAR_DIMENSIONS.wheel;
  const floor = .30;
  const dx = Math.sqrt(arch * arch - (wheelY - floor) ** 2);
  const leftAngle = Math.atan2(floor - wheelY, -dx);
  const rightAngle = Math.atan2(floor - wheelY, dx);
  const shape = new THREE.Shape();
  shape.moveTo(-2.12, floor);
  shape.lineTo(-wheelX - dx, floor);
  shape.absarc(-wheelX, wheelY, arch, leftAngle, rightAngle, true);
  shape.lineTo(wheelX - dx, floor);
  shape.absarc(wheelX, wheelY, arch, leftAngle, rightAngle, true);
  shape.lineTo(2.12, floor);
  shape.quadraticCurveTo(2.36, .30, 2.40, .48);
  shape.quadraticCurveTo(2.42, .62, 2.32, .72);
  shape.quadraticCurveTo(1.98, .83, 1.30, .90);
  shape.lineTo(1.10, .925);
  shape.lineTo(-1.55, .93);
  shape.quadraticCurveTo(-1.95, .94, -2.24, .90);
  shape.lineTo(-2.30, .89);
  shape.quadraticCurveTo(-2.38, .88, -2.40, .76);
  shape.quadraticCurveTo(-2.42, .46, -2.28, .32);
  shape.lineTo(-2.12, floor);
  shape.closePath();
  return shape;
}

export function makeCabinShape() {
  const shape = new THREE.Shape();
  shape.moveTo(-1.62, .86);
  shape.quadraticCurveTo(-1.42, 1.04, -1.02, 1.28);
  shape.quadraticCurveTo(-.84, 1.40, -.50, 1.43);
  shape.quadraticCurveTo(0, 1.46, .36, 1.40);
  shape.quadraticCurveTo(.62, 1.26, 1.14, .87);
  shape.closePath();
  return shape;
}

export function makeSideWindow(points) {
  const shape = new THREE.Shape();
  shape.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], points[i][1]);
  }
  shape.closePath();
  return new THREE.ShapeGeometry(shape);
}

export function makeGlassStrip(points, halfWidth, offset) {
  const lifted = points.map((point, index) => {
    const previous = points[Math.max(0, index - 1)];
    const next = points[Math.min(points.length - 1, index + 1)];
    const tx = next.x - previous.x;
    const ty = next.y - previous.y;
    const length = Math.hypot(tx, ty) || 1;
    return {
      x: point.x + (-ty / length) * offset,
      y: point.y + (tx / length) * offset,
    };
  });
  const positions = [];
  for (let i = 0; i < lifted.length - 1; i++) {
    const a = lifted[i];
    const b = lifted[i + 1];
    positions.push(
      a.x, a.y, halfWidth,
      b.x, b.y, halfWidth,
      b.x, b.y, -halfWidth,
      a.x, a.y, halfWidth,
      b.x, b.y, -halfWidth,
      a.x, a.y, -halfWidth,
    );
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  const welded = THREE.BufferGeometryUtils.mergeVertices(geometry, 1e-4);
  welded.computeVertexNormals();
  geometry.dispose();
  return welded;
}

export function addPolySeams(car, material, zEdge, lines) {
  for (const side of [-1, 1]) {
    const positions = [];
    for (const line of lines) {
      for (let i = 0; i < line.length - 1; i++) {
        positions.push(
          line[i][0], line[i][1], side * zEdge,
          line[i + 1][0], line[i + 1][1], side * zEdge,
        );
      }
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    car.add(new THREE.LineSegments(geometry, material));
  }
}

export function addSeams(car, materials, zEdge, xPositions) {
  addPolySeams(
    car,
    materials.seam,
    zEdge,
    xPositions.map(x => [[x, .31], [x, .60], [x, .89]]),
  );
}

export function addFenderLips(car, materials, wheel, zOffset) {
  const geometry = new THREE.TorusGeometry(wheel.arch, .018, 10, 64, Math.PI * 1.06);
  geometry.rotateZ((Math.PI - Math.PI * 1.06) / 2);
  for (const side of [-1, 1]) {
    for (const x of [-wheel.x, wheel.x]) {
      const lip = new THREE.Mesh(geometry, materials.trim);
      lip.position.set(x, wheel.y, side * zOffset);
      car.add(lip);
    }
  }
}

export function addSideWindows(car, materials, halfDepth, windows) {
  for (const z of [-halfDepth, halfDepth]) {
    for (const points of windows) {
      const geometry = new THREE.Mesh(makeSideWindow(points), materials.gloss);
      geometry.position.z = z;
      car.add(geometry);
    }
  }
}

export function enableShadows(car) {
  car.traverse(object => {
    if (object.isMesh) {
      object.castShadow = true;
      object.receiveShadow = true;
    }
  });
}

export function createAdder(car) {
  const box = (w, h, d, material, x, y, z) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y, z);
    car.add(mesh);
    return mesh;
  };
  const add = (geometry, material, x, y, z) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    car.add(mesh);
    return mesh;
  };
  return { box, add };
}

export function wheelArc(wheel, floor) {
  const dx = Math.sqrt(wheel.arch * wheel.arch - (wheel.y - floor) ** 2);
  return {
    dx,
    leftAngle: Math.atan2(floor - wheel.y, -dx),
    rightAngle: Math.atan2(floor - wheel.y, dx),
  };
}

/* Common wheel construction for the detailed models */
export function createWheel(materials, side, offset, spec = CAR_DIMENSIONS.wheel) {
  const wheel = new THREE.Group();
  const { radius, tube } = spec;
  const spokeCount = spec.spokes || 7;
  wheel.add(new THREE.Mesh(new THREE.TorusGeometry(radius - tube, tube, 22, 72), materials.rubber));
  const barrel = new THREE.Mesh(
    new THREE.CylinderGeometry(.245, .245, .20, 64, 1, true),
    new THREE.MeshStandardMaterial({
      color: 0x1c2027,
      metalness: .85,
      roughness: .4,
      side: THREE.DoubleSide,
    }),
  );
  barrel.rotation.x = Math.PI / 2;
  wheel.add(barrel);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(.188, .188, .03, 48), materials.brake);
  disc.rotation.x = Math.PI / 2;
  disc.position.z = .015;
  wheel.add(disc);
  const caliper = new THREE.Mesh(capsuleGeometry(.036, .085), materials.caliper);
  caliper.position.set(-.115, .085, .075);
  caliper.rotation.z = -.55;
  caliper.scale.z = 1.35;
  wheel.add(caliper);
  const lip = new THREE.Mesh(new THREE.TorusGeometry(.247, .02, 12, 64), materials.rim);
  lip.position.z = .104;
  wheel.add(lip);
  const innerLip = new THREE.Mesh(new THREE.TorusGeometry(.247, .014, 10, 64), materials.rim);
  innerLip.position.z = -.104;
  wheel.add(innerLip);
  const spoke = new THREE.Shape();
  spoke.moveTo(-.034, .045);
  spoke.lineTo(.034, .045);
  spoke.lineTo(.021, .238);
  spoke.lineTo(-.021, .238);
  spoke.closePath();
  const spokeGeometry = extrudeShape(spoke, .042, {
    bevel: .007,
    thickness: .012,
    segments: 3,
    curve: 6,
  });
  for (let i = 0; i < spokeCount; i++) {
    const holder = new THREE.Group();
    holder.rotation.z = offset + i * Math.PI * 2 / spokeCount;
    const mesh = new THREE.Mesh(spokeGeometry, materials.rim);
    mesh.position.z = .086;
    holder.add(mesh);
    wheel.add(holder);
  }
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(.072, .072, .05, 32), materials.rim);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = .106;
  wheel.add(hub);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(.037, .037, .014, 24), materials.trim);
  cap.rotation.x = Math.PI / 2;
  cap.position.z = .135;
  wheel.add(cap);
  wheel.position.set(spec.x * (side === 'front' ? 1 : -1), spec.y, spec.z);
  return wheel;
}

export function addWheelSet(car, materials, wheelSpec) {
  const wheels = [];
  const placements = [
    { front: 1, z: 1, offset: .18 },
    { front: 1, z: -1, offset: .42 },
    { front: 0, z: 1, offset: .30 },
    { front: 0, z: -1, offset: .06 },
  ];
  for (const placement of placements) {
    const wheel = createWheel(materials, placement.front ? 'front' : 'rear', placement.offset, wheelSpec);
    wheel.position.z *= placement.z;
    if (placement.z === -1) wheel.rotation.y = Math.PI;
    wheels.push(wheel);
    car.add(wheel);
  }
  return wheels;
}
