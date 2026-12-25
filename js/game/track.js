/* Race track, biome environment and decorative scenery */

import { state } from '../core/state.js';
import { BIOMES } from '../data/biomes.js';
import { addBox, carMaterial as mat } from './cars/lowPoly.js';
import { raceCamera } from './showcase.js';

export const trackScene = new THREE.Scene();
trackScene.background = new THREE.Color(0x5a4a4e);
trackScene.fog = new THREE.Fog(0x5a4a4e, 90, 230);

const hemisphereLight = new THREE.HemisphereLight(0xfff0e0, 0x4a3a40, 1.2);
trackScene.add(hemisphereLight);
const sunLight = new THREE.DirectionalLight(0xffffff, .8);
sunLight.position.set(-40, 80, 30);
trackScene.add(sunLight);

const ground = new THREE.Mesh(new THREE.PlaneGeometry(900, 900), mat(0x8a6f5f));
ground.rotation.x = -Math.PI / 2;
ground.position.y = -.05;
trackScene.add(ground);

const trackCurve = new THREE.CatmullRomCurve3(
  [[0, 0], [60, -10], [110, 20], [120, 70], [80, 110], [20, 100], [-20, 60], [-70, 50], [-100, 10], [-70, -35], [-30, -30]]
    .map(point => new THREE.Vector3(point[0], 0, point[1])),
  true,
);

export const TRACK_SEGMENTS = 240;
export const TRACK_WIDTH = 16;
export const TRACK_POINTS = trackCurve.getSpacedPoints(TRACK_SEGMENTS).slice(0, TRACK_SEGMENTS);

export function trackTangent(index) {
  return TRACK_POINTS[(index + 1) % TRACK_SEGMENTS]
    .clone()
    .sub(TRACK_POINTS[(index + TRACK_SEGMENTS - 1) % TRACK_SEGMENTS])
    .normalize();
}

function createRibbon(offset, width, color, y) {
  const positions = [];
  const indices = [];
  for (let i = 0; i < TRACK_SEGMENTS; i++) {
    const tangent = trackTangent(i);
    const point = TRACK_POINTS[i];
    const nx = tangent.z;
    const nz = -tangent.x;
    positions.push(
      point.x + nx * (offset + width / 2), y, point.z + nz * (offset + width / 2),
      point.x + nx * (offset - width / 2), y, point.z + nz * (offset - width / 2),
    );
    const a = i * 2;
    const b = ((i + 1) % TRACK_SEGMENTS) * 2;
    indices.push(a, a + 1, b, b, a + 1, b + 1);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const mesh = new THREE.Mesh(
    geometry,
    new THREE.MeshStandardMaterial({ color, side: THREE.DoubleSide, roughness: .9 }),
  );
  trackScene.add(mesh);
  return mesh;
}

const roadMesh = createRibbon(0, TRACK_WIDTH, 0x453c44, .02);
const edgeMeshA = createRibbon(TRACK_WIDTH / 2, .9, 0xf0e2b0, .04);
const edgeMeshB = createRibbon(-TRACK_WIDTH / 2, .9, 0xf0e2b0, .04);

export const LONG_ZONES = [[.10, .19], [.40, .49], [.70, .79]];
export const SHORT_ZONES = [[.27, .30], [.57, .60], [.88, .91]];

export function isInZone(zones, index) {
  return zones.some(zone => index >= zone[0] * TRACK_SEGMENTS && index < zone[1] * TRACK_SEGMENTS);
}

function addStripes(zones, color) {
  zones.forEach(zone => {
    for (let i = Math.floor(zone[0] * TRACK_SEGMENTS); i < zone[1] * TRACK_SEGMENTS; i += 2) {
      const tangent = trackTangent(i);
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(TRACK_WIDTH * .9, .05, 1.3),
        new THREE.MeshBasicMaterial({ color }),
      );
      stripe.position.set(TRACK_POINTS[i].x, .08, TRACK_POINTS[i].z);
      stripe.rotation.y = Math.atan2(tangent.x, tangent.z);
      trackScene.add(stripe);
    }
  });
}

addStripes(LONG_ZONES, 0xffd91a);
addStripes(SHORT_ZONES, 0x3dff2a);

const coneGeometry = new THREE.CylinderGeometry(.9, .9, 1, 10);
const coneMaterials = [mat(0xdd2a2a), mat(0xf0e8e0)];
for (let i = 0; i < TRACK_SEGMENTS; i += 7) {
  const tangent = trackTangent(i);
  const side = i % 14 ? 1 : -1;
  const offset = (TRACK_WIDTH / 2 + 2.2) * side;
  const cone = new THREE.Mesh(coneGeometry, coneMaterials[(i / 7) % 2 | 0]);
  cone.position.set(
    TRACK_POINTS[i].x + tangent.z * offset,
    .5,
    TRACK_POINTS[i].z - tangent.x * offset,
  );
  trackScene.add(cone);
}

const silo = new THREE.Mesh(new THREE.CylinderGeometry(9, 9, 26, 20), mat(0x9aa4b0));
silo.position.set(30, 13, 40);
trackScene.add(silo);
const cityLandmarks = [
  silo,
  addBox(26, 10, 18, 0xb0a090, -30, 5, 10, trackScene),
  addBox(20, 8, 14, 0x8b8f99, 70, 4, 60, trackScene),
];

/* Biome decoration */

const decorations = new THREE.Group();
trackScene.add(decorations);

const flatMaterial = color => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: .9 });

function windowTexture(background, colors) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 64;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, 64, 64);
  for (let y = 4; y < 64; y += 16) {
    for (let x = 4; x < 64; x += 16) {
      if (Math.random() < .6) {
        ctx.fillStyle = colors[Math.random() * colors.length | 0];
        ctx.fillRect(x, y, 8, 10);
      }
    }
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  return texture;
}

const BUILDING_TEXTURES = {
  city: windowTexture('#59607a', ['#ffd98a', '#ffe9b8']),
  neon: windowTexture('#120c26', ['#ff4fd8', '#35e0ff', '#b9ff4f']),
};

function createBuilding(neon) {
  const width = 8 + Math.random() * 9;
  const depth = 8 + Math.random() * 9;
  const height = (neon ? 24 : 16) + Math.random() * (neon ? 70 : 55);
  const texture = BUILDING_TEXTURES[neon ? 'neon' : 'city'].clone();
  texture.needsUpdate = true;
  texture.repeat.set(Math.max(1, Math.round(width / 8)), Math.max(1, Math.round(height / 8)));
  const group = new THREE.Group();
  const building = new THREE.Mesh(
    new THREE.BoxGeometry(width, height, depth),
    new THREE.MeshStandardMaterial({
      color: neon ? 0x7a6ab8 : 0xaab2c8,
      map: texture,
      emissiveMap: texture,
      emissive: 0xffffff,
      emissiveIntensity: neon ? 1.2 : .35,
      roughness: .8,
    }),
  );
  building.position.y = height / 2;
  group.add(building);
  if (neon) {
    const sign = new THREE.Mesh(
      new THREE.BoxGeometry(width + .5, .7, depth + .5),
      new THREE.MeshBasicMaterial({ color: Math.random() < .5 ? 0xff2fd0 : 0x2ff0ff }),
    );
    sign.position.y = height + .35;
    group.add(sign);
  } else if (Math.random() < .4) {
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, 8, 4), flatMaterial(0x333333));
    antenna.position.y = height + 4;
    group.add(antenna);
  }
  return group;
}

const pineGeometries = [
  new THREE.CylinderGeometry(.5, .7, 2, 6),
  new THREE.ConeGeometry(3, 4, 7),
  new THREE.ConeGeometry(2.3, 3.5, 7),
  new THREE.ConeGeometry(1.5, 3, 7),
];

function createPine() {
  const group = new THREE.Group();
  const trunkMaterial = flatMaterial(0x5a3a22);
  const greenMaterial = flatMaterial(0x2c6a4c);
  const snowMaterial = flatMaterial(0xf2f7fb);
  let mesh = new THREE.Mesh(pineGeometries[0], trunkMaterial);
  mesh.position.y = 1;
  group.add(mesh);
  [[1, 4.2, greenMaterial], [2, 6.4, greenMaterial], [3, 8.4, snowMaterial]].forEach(layer => {
    mesh = new THREE.Mesh(pineGeometries[layer[0]], layer[2]);
    mesh.position.y = layer[1];
    group.add(mesh);
  });
  group.scale.setScalar(.9 + Math.random() * 1.2);
  return group;
}

function createCactus() {
  const group = new THREE.Group();
  const material = flatMaterial(0x3f8a4a);
  const add = (geometry, x, y) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, 0);
    group.add(mesh);
  };
  add(new THREE.CylinderGeometry(.7, .8, 6, 7), 0, 3);
  add(new THREE.CylinderGeometry(.4, .4, 2.4, 6), -1.7, 4.2);
  add(new THREE.CylinderGeometry(.4, .4, 2.4, 6), 1.7, 4.6);
  add(new THREE.BoxGeometry(1.8, .7, .7), -.9, 3.1);
  add(new THREE.BoxGeometry(1.8, .7, .7), .9, 3.5);
  group.scale.setScalar(.8 + Math.random() * .7);
  return group;
}

function createRock(color) {
  const mesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(1.5 + Math.random() * 2.5),
    flatMaterial(color),
  );
  mesh.scale.y = .7;
  return mesh;
}

function createDune(color) {
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(16, 10, 6), flatMaterial(color));
  mesh.scale.set(1.6, .35, 1.2);
  return mesh;
}

function placeAlongTrack(count, minDistance, maxDistance, createObject) {
  let placed = 0;
  let attempts = 0;
  while (placed < count && attempts < count * 30) {
    attempts++;
    const i = Math.random() * TRACK_SEGMENTS | 0;
    const tangent = trackTangent(i);
    const side = Math.random() < .5 ? 1 : -1;
    const offset = (TRACK_WIDTH / 2 + minDistance + Math.random() * (maxDistance - minDistance)) * side;
    const x = TRACK_POINTS[i].x + tangent.z * offset;
    const z = TRACK_POINTS[i].z - tangent.x * offset;
    let valid = true;
    for (let j = 0; j < TRACK_SEGMENTS; j += 2) {
      if (Math.hypot(x - TRACK_POINTS[j].x, z - TRACK_POINTS[j].z) < TRACK_WIDTH / 2 + minDistance - 1) {
        valid = false;
        break;
      }
    }
    if (!valid) continue;
    const object = createObject();
    object.position.set(x, 0, z);
    object.rotation.y = Math.random() * 6.28;
    decorations.add(object);
    placed++;
  }
}

function decorateBiome(id) {
  while (decorations.children.length) decorations.remove(decorations.children[0]);
  snow.visible = id === 'snow';
  if (id === 'city') placeAlongTrack(70, 10, 80, () => createBuilding(0));
  if (id === 'neon') placeAlongTrack(75, 10, 80, () => createBuilding(1));
  if (id === 'desert') {
    placeAlongTrack(30, 8, 60, createCactus);
    placeAlongTrack(25, 8, 70, () => createRock(0xa07a4a));
    placeAlongTrack(8, 40, 140, () => createDune(0xd2a35c));
  }
  if (id === 'snow') {
    placeAlongTrack(90, 8, 70, createPine);
    placeAlongTrack(20, 8, 60, () => createRock(0xeef4f8));
    placeAlongTrack(6, 40, 140, () => createDune(0xf2f7fb));
  }
}

/* Falling snow */

const SNOW_COUNT = 500;
const snowGeometry = new THREE.BufferGeometry();
const snowPositions = new Float32Array(SNOW_COUNT * 3);
for (let i = 0; i < SNOW_COUNT; i++) {
  snowPositions[i * 3] = (Math.random() - .5) * 140;
  snowPositions[i * 3 + 1] = Math.random() * 50;
  snowPositions[i * 3 + 2] = (Math.random() - .5) * 140;
}
snowGeometry.setAttribute('position', new THREE.BufferAttribute(snowPositions, 3));
const snow = new THREE.Points(
  snowGeometry,
  new THREE.PointsMaterial({ color: 0xffffff, size: .7, transparent: true, opacity: .85 }),
);
snow.frustumCulled = false;
snow.visible = false;
trackScene.add(snow);

export function applyBiome() {
  const biome = BIOMES[state.bio] || BIOMES.city;
  trackScene.background.set(biome.sky);
  trackScene.fog.color.set(biome.sky);
  ground.material.color.set(biome.ground);
  roadMesh.material.color.set(biome.road);
  edgeMeshA.material.color.set(biome.edge);
  edgeMeshB.material.color.set(biome.edge);
  hemisphereLight.intensity = biome.hemisphere;
  sunLight.intensity = biome.directional;
  const id = BIOMES[state.bio] ? state.bio : 'city';
  cityLandmarks.forEach(mesh => {
    mesh.visible = id === 'city';
  });
  decorateBiome(id);
}

export function updateSnow(dt) {
  if (!snow.visible) return;
  snow.position.set(raceCamera.position.x, 0, raceCamera.position.z);
  const positions = snowGeometry.attributes.position.array;
  for (let i = 0; i < SNOW_COUNT; i++) {
    positions[i * 3 + 1] -= dt * 7;
    if (positions[i * 3 + 1] < 0) positions[i * 3 + 1] = 50;
  }
  snowGeometry.attributes.position.needsUpdate = true;
}

applyBiome();
