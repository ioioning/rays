/* Shared material library and dimensions for the detailed 3D cars */

export const LOOK = {
  exposure: 1.1,
  light: 1 / Math.PI,
};

/*
 * Camera framing data per model.
 * r128 uses the old light scale, so light intensities are divided by PI.
 */
export const MODEL_FRAMING = {
  aurelia: { y: .86, fw: 2.8, fh: 2.95 },
  fulmine: { y: .72, fw: 2.9, fh: 2.55 },
  volt: { y: .88, fw: 2.85, fh: 3.02 },
};

export const CAR_DIMENSIONS = {
  bodyDepth: 1.62,
  bodyBevel: .085,
  bodyThickness: .10,
  cabinDepth: 1.36,
  cabinBevel: .06,
  cabinThickness: .085,
  wheel: { radius: .37, tube: .105, arch: .50, x: 1.43, y: .37, z: .80 },
  stageY: .085,
};

export function createCarMaterials() {
  return {
    paint: new THREE.MeshPhysicalMaterial({
      color: '#e2451f',
      metalness: .58,
      roughness: .25,
      clearcoat: 1,
      clearcoatRoughness: .06,
      envMapIntensity: 1.15,
    }),
    trim: new THREE.MeshStandardMaterial({
      color: 0x0a0b0e,
      metalness: .35,
      roughness: .55,
    }),
    gloss: new THREE.MeshPhysicalMaterial({
      color: 0x05080d,
      metalness: .2,
      roughness: .085,
      clearcoat: 1,
      clearcoatRoughness: .03,
      envMapIntensity: 1,
      side: THREE.DoubleSide,
    }),
    chrome: new THREE.MeshStandardMaterial({
      color: 0xe3e8f0,
      metalness: 1,
      roughness: .14,
      envMapIntensity: 1.3,
    }),
    rim: new THREE.MeshStandardMaterial({
      color: 0xd4d9e2,
      metalness: 1,
      roughness: .22,
      envMapIntensity: 1.2,
    }),
    darkMetal: new THREE.MeshStandardMaterial({
      color: 0x242830,
      metalness: .85,
      roughness: .36,
    }),
    brake: new THREE.MeshStandardMaterial({
      color: 0x50545d,
      metalness: .9,
      roughness: .32,
    }),
    caliper: new THREE.MeshStandardMaterial({
      color: 0xe23a1e,
      metalness: .3,
      roughness: .42,
    }),
    rubber: new THREE.MeshStandardMaterial({
      color: 0x0b0c0e,
      metalness: .02,
      roughness: .86,
    }),
    chassis: new THREE.MeshStandardMaterial({
      color: 0x050608,
      metalness: .1,
      roughness: .95,
    }),
    headlight: new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfff1d6,
      emissiveIntensity: 1.9,
      roughness: .15,
    }),
    taillight: new THREE.MeshStandardMaterial({
      color: 0x4c0504,
      emissive: 0xff1a0c,
      emissiveIntensity: 1,
      roughness: .2,
      toneMapped: false,
    }),
    mirror: new THREE.MeshStandardMaterial({
      color: 0x9db2c8,
      metalness: 1,
      roughness: .05,
    }),
    seam: new THREE.LineBasicMaterial({
      color: 0x101216,
      transparent: true,
      opacity: .55,
    }),
  };
}
