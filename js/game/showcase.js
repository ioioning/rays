/* Showroom renderer, studio lighting, garage camera and car thumbnails */

import { BLANK_IMAGE, GARAGE_IDLE_ROTATE_DELAY } from '../config/app.js';
import { $, app, hexColor } from '../core/utils.js';
import { state } from '../core/state.js';
import { CAR_IDS, CAR_SPECS } from '../data/cars.js';
import { buildDetailedCar, CAR_DIMENSIONS, createCarMaterials, LOOK, MODEL_FRAMING } from './cars/index.js';
import { buildLowPolyCar } from './cars/lowPoly.js';

/* Main WebGL renderer and cameras */
export const renderer = new THREE.WebGLRenderer({ canvas: $('#gl'), alpha: true, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

export const raceCamera = new THREE.PerspectiveCamera(45, 1, .1, 500);
const showCamera = new THREE.PerspectiveCamera(34, 1, .1, 80);

export function resizeRenderer() {
  const width = app.clientWidth;
  const height = app.clientHeight;
  renderer.setSize(width, height, false);
  raceCamera.aspect = width / height;
  raceCamera.updateProjectionMatrix();
  showCamera.aspect = width / height;
  showCamera.updateProjectionMatrix();
}

addEventListener('resize', resizeRenderer);
resizeRenderer();

/* Showroom: detailed cars in a studio. The camera orbits only the platform in the garage. */
const showScene = new THREE.Scene();
const showMaterials = createCarMaterials();
const showModels = {};
let detail = false;
let controls = null;
let studio = null;
let fallbackCar = null;
let currentShowModel = null;
let idleTimer;
let thumbs = {};

const SHOW_ELEVATION = 1.2818;
const VIEW_DIRECTION = new THREE.Vector3(.66, .285, .695).normalize();

/* Studio environment: dark room with three softboxes for reflections */
function makeStudioEnvironment(targetRenderer) {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 512;
    const ctx = canvas.getContext('2d');
    const sky = ctx.createLinearGradient(0, 0, 0, 512);
    sky.addColorStop(0, '#a6b2c6');
    sky.addColorStop(.36, '#48505f');
    sky.addColorStop(.52, '#171b23');
    sky.addColorStop(1, '#050608');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, 1024, 512);
    ctx.filter = 'blur(16px)';
    ctx.fillStyle = 'rgba(255,247,235,.98)';
    ctx.fillRect(270, 34, 470, 58);
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.fillRect(74, 140, 76, 190);
    ctx.fillStyle = 'rgba(144,188,255,.9)';
    ctx.fillRect(856, 128, 60, 210);
    ctx.fillStyle = 'rgba(255,142,84,.6)';
    ctx.fillRect(500, 264, 240, 26);
    ctx.filter = 'none';
    const texture = new THREE.CanvasTexture(canvas);
    texture.mapping = THREE.EquirectangularReflectionMapping;
    texture.encoding = THREE.sRGBEncoding;
    const generator = new THREE.PMREMGenerator(targetRenderer);
    const env = generator.fromEquirectangular(texture).texture;
    texture.dispose();
    generator.dispose();
    return env;
  } catch (e) {
    return null;
  }
}

function buildStudio(scene, targetRenderer) {
  scene.environment = makeStudioEnvironment(targetRenderer);
  // Transparent floor receives only the shadow, so the selected garage background stays visible
  const floor = new THREE.Mesh(
    new THREE.CircleGeometry(38, 72),
    new THREE.ShadowMaterial({ opacity: .4 }),
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  const disc = new THREE.Mesh(
    new THREE.CylinderGeometry(2.72, 2.80, .085, 96),
    new THREE.MeshStandardMaterial({ color: 0x10141b, metalness: .6, roughness: .42, envMapIntensity: .24 }),
  );
  disc.position.y = .0425;
  disc.receiveShadow = true;
  scene.add(disc);

  const ringMaterial = new THREE.MeshBasicMaterial({
    color: '#e2451f',
    transparent: true,
    opacity: .9,
    toneMapped: false,
  });
  const ring = new THREE.Mesh(new THREE.RingGeometry(2.725, 2.752, 128), ringMaterial);
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = .087;
  scene.add(ring);

  const outerRing = new THREE.Mesh(
    new THREE.RingGeometry(3.28, 3.295, 128),
    new THREE.MeshBasicMaterial({ color: 0xaab6c9, transparent: true, opacity: .16, toneMapped: false }),
  );
  outerRing.rotation.x = -Math.PI / 2;
  outerRing.position.y = .012;
  scene.add(outerRing);

  const lightScale = LOOK.light;
  const keyLight = new THREE.DirectionalLight(0xfff2e2, 2.9 * lightScale);
  keyLight.position.set(5.5, 8.5, 6);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  Object.assign(keyLight.shadow.camera, { near: 1, far: 28, left: -5, right: 5, top: 5, bottom: -5 });
  keyLight.shadow.bias = -.0005;
  keyLight.shadow.normalBias = .035;
  keyLight.shadow.radius = 3;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x86b6ff, 2.2 * lightScale);
  rimLight.position.set(-7, 4.5, -6);
  scene.add(rimLight);

  const fillLight = new THREE.DirectionalLight(0xffffff, .65 * lightScale);
  fillLight.position.set(-4, 2.5, 6);
  scene.add(fillLight);

  scene.add(new THREE.HemisphereLight(0xb9c9e6, 0x0a0b0e, .35 * lightScale));
  return { ringMaterial };
}

function addStudioDecal(scene) {
  try {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = 'rgba(255,255,255,.9)';
    ctx.font = 'italic 800 100px "Saira Extra Condensed",Impact,sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('RACERS', 256, 68);
    const texture = new THREE.CanvasTexture(canvas);
    texture.encoding = THREE.sRGBEncoding;
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(2.7, .675),
      new THREE.MeshBasicMaterial({
        map: texture,
        transparent: true,
        opacity: .6,
        toneMapped: false,
        depthWrite: false,
      }),
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(0, .093, 2.05);
    const group = new THREE.Group();
    group.rotation.y = Math.atan2(VIEW_DIRECTION.x, VIEW_DIRECTION.z);
    group.add(mesh);
    scene.add(group);
  } catch (e) {
    /* decal is optional */
  }
}

function getShowModel(model) {
  if (!showModels[model]) {
    const built = buildDetailedCar(model, showMaterials);
    built.group.position.y = CAR_DIMENSIONS.stageY;
    built.group.visible = false;
    showScene.add(built.group);
    showModels[model] = built;
  }
  return showModels[model];
}

try {
  renderer.shadowMap.enabled = true;
  studio = buildStudio(showScene, renderer);
  addStudioDecal(showScene);
  controls = new THREE.OrbitControls(showCamera, renderer.domElement);
  Object.assign(controls, {
    enableDamping: true,
    dampingFactor: .075,
    enablePan: false,
    enableZoom: false,
    rotateSpeed: .8,
    minPolarAngle: SHOW_ELEVATION,
    maxPolarAngle: SHOW_ELEVATION,
    autoRotateSpeed: .95,
    enabled: false,
  });
  controls.addEventListener('start', () => {
    controls.autoRotate = false;
    clearTimeout(idleTimer);
  });
  controls.addEventListener('end', () => {
    clearTimeout(idleTimer);
    idleTimer = setTimeout(() => {
      if ($('#garage').classList.contains('on') || $('#upgrade').classList.contains('on')) {
        controls.autoRotate = true;
      }
    }, GARAGE_IDLE_ROTATE_DELAY);
  });
  getShowModel(CAR_SPECS[state.sel].model);
  detail = true;
} catch (e) {
  detail = false;
  controls = null;
  showScene.add(new THREE.HemisphereLight(0xaabbff, 0x221133, 1.1));
  const fallbackLight = new THREE.DirectionalLight(0xffffff, 1.1);
  fallbackLight.position.set(5, 9, 6);
  showScene.add(fallbackLight);
}

export function isDetailedShowcase() {
  return detail;
}

export function setOrbitEnabled(enabled) {
  if (controls) controls.enabled = enabled;
}

export function setShow() {
  const spec = CAR_SPECS[state.sel];
  if (detail) {
    Object.keys(showModels).forEach(key => {
      showModels[key].group.visible = false;
    });
    const current = getShowModel(spec.model);
    current.group.visible = true;
    currentShowModel = current;
    showMaterials.paint.color.set(hexColor(spec.body)).convertSRGBToLinear();
    studio.ringMaterial.color.set(hexColor(spec.acc)).convertSRGBToLinear();
    showMaterials.caliper.color.set(hexColor(spec.acc)).convertSRGBToLinear();
    (current.spoiler || []).forEach(part => {
      part.visible = Boolean(spec.sp);
    });
  } else {
    if (fallbackCar) showScene.remove(fallbackCar);
    fallbackCar = buildLowPolyCar(state.sel);
    showScene.add(fallbackCar);
  }
}

function fitForModel(model) {
  const framing = MODEL_FRAMING[model];
  const halfFov = THREE.MathUtils.degToRad(showCamera.fov / 2);
  const halfWidth = Math.atan(Math.tan(halfFov) * showCamera.aspect);
  return Math.min(
    16,
    Math.max(7.2, Math.max(framing.fw / Math.tan(halfWidth), framing.fh / Math.tan(halfFov))),
  );
}

export function showView(screen) {
  const garage = screen === 'garage' || screen === 'upgrade';
  const upgrade = screen === 'upgrade';
  const model = CAR_SPECS[state.sel].model;
  const framing = MODEL_FRAMING[model];
  if (controls) {
    const target = new THREE.Vector3(0, upgrade ? framing.y - 2.3 : garage ? framing.y + .8 : framing.y + .5, 0);
    const distance = fitForModel(model) * (garage ? 1 : .82);
    controls.target.copy(target);
    showCamera.position.copy(target).addScaledVector(VIEW_DIRECTION, distance);
    controls.autoRotate = garage;
    if (garage && currentShowModel) currentShowModel.group.rotation.y = 0;
    controls.update();
  } else {
    showCamera.position.set(7, 2.8, 8);
    showCamera.lookAt(0, garage ? 1.1 : 2.1, 0);
  }
}

export function look(studioLook) {
  const toneMapping = studioLook ? THREE.ACESFilmicToneMapping : THREE.NoToneMapping;
  const encoding = studioLook ? THREE.sRGBEncoding : THREE.LinearEncoding;
  if (renderer.toneMapping !== toneMapping || renderer.outputEncoding !== encoding) {
    renderer.toneMapping = toneMapping;
    renderer.outputEncoding = encoding;
    renderer.toneMappingExposure = LOOK.exposure;
  }
}

/* Race car: the same detailed model with its own materials for linear game rendering; +Z forward */
const raceCars = {};
export function raceCar(carId) {
  if (!raceCars[carId]) {
    const spec = CAR_SPECS[carId];
    const materials = createCarMaterials();
    if (showScene.environment) {
      Object.keys(materials).forEach(key => {
        if (materials[key].isMeshStandardMaterial) materials[key].envMap = showScene.environment;
      });
    }
    materials.paint.color.set(hexColor(spec.body));
    materials.caliper.color.set(hexColor(spec.acc));
    const built = buildDetailedCar(spec.model, materials);
    (built.spoiler || []).forEach(part => {
      part.visible = Boolean(spec.sp);
    });
    built.group.rotation.y = -Math.PI / 2;
    const holder = new THREE.Group();
    holder.add(built.group);
    holder.userData.wheels = built.wheels;
    raceCars[carId] = holder;
  }
  return raceCars[carId];
}

/* Car pictures for Cars and Market, rendered once with the same renderer after startup */
const thumbModels = {};
export function getThumb(carId) {
  return thumbs[carId] || BLANK_IMAGE;
}

export function makeThumbnails(onDone) {
  if (!detail) return;
  try {
    const scene = new THREE.Scene();
    scene.environment = showScene.environment;
    const lightScale = LOOK.light;
    const keyLight = new THREE.DirectionalLight(0xfff2e2, 2.9 * lightScale);
    keyLight.position.set(5.5, 8.5, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x86b6ff, 2.2 * lightScale);
    rimLight.position.set(-7, 4.5, -6);
    scene.add(rimLight);
    scene.add(new THREE.HemisphereLight(0xb9c9e6, 0x0a0b0e, .5 * lightScale));

    const camera = new THREE.PerspectiveCamera(30, 360 / 220, .1, 60);
    const materials = createCarMaterials();
    const pixelRatio = renderer.getPixelRatio();
    const direction = new THREE.Vector3(.78, .24, .58).normalize();

    renderer.setPixelRatio(1);
    renderer.setSize(360, 220, false);
    look(true);
    CAR_IDS.forEach(carId => {
      const spec = CAR_SPECS[carId];
      const model = spec.model;
      if (!thumbModels[model]) {
        thumbModels[model] = buildDetailedCar(model, materials);
        scene.add(thumbModels[model].group);
      }
      Object.keys(thumbModels).forEach(key => {
        thumbModels[key].group.visible = key === model;
      });
      const current = thumbModels[model];
      const framing = MODEL_FRAMING[model];
      materials.paint.color.set(hexColor(spec.body)).convertSRGBToLinear();
      materials.caliper.color.set(hexColor(spec.acc)).convertSRGBToLinear();
      (current.spoiler || []).forEach(part => {
        part.visible = Boolean(spec.sp);
      });
      camera.position.set(0, framing.y - .1, 0).addScaledVector(direction, 7.4);
      camera.lookAt(0, framing.y - .05, 0);
      renderer.render(scene, camera);
      thumbs[carId] = renderer.domElement.toDataURL('image/png');
    });
    renderer.setPixelRatio(pixelRatio);
    resizeRenderer();
  } catch (e) {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    resizeRenderer();
  }
  if (onDone) onDone();
}

export function renderShowcaseFrame(dt) {
  look(detail);
  const garage = $('#garage').classList.contains('on') || $('#upgrade').classList.contains('on');
  if (detail) {
    if (!garage && currentShowModel) currentShowModel.group.rotation.y += dt * .5;
  } else if (fallbackCar) {
    fallbackCar.rotation.y += dt * .6;
  }
  if (controls) controls.update();
  renderer.render(showScene, showCamera);
}
