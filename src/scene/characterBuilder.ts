import * as THREE from 'three';
import type { StreetMaterialLibrary } from './materials';
import type { CharacterPose } from './characterController';

export interface CharacterRig {
  root: THREE.Group;
  hips: THREE.Group;
  spine: THREE.Group;
  head: THREE.Group;
  leftHip: THREE.Group;
  leftKnee: THREE.Group;
  leftAnkle: THREE.Group;
  rightHip: THREE.Group;
  rightKnee: THREE.Group;
  rightAnkle: THREE.Group;
  leftShoulder: THREE.Group;
  leftElbow: THREE.Group;
  rightShoulder: THREE.Group;
  rightElbow: THREE.Group;
  shadowDisc: THREE.Mesh;
  disposeOwnedResources: () => void;
}

/**
 * Generates a high-contrast 512x512 procedural facial texture (warm natural skin tone,
 * subtle orbital/cheek shading, nose bridge, groomed jawline stubble, and natural lips).
 */
function createRealisticFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Warm natural skin base gradient
  const skinGrad = ctx.createLinearGradient(0, 0, 0, 512);
  skinGrad.addColorStop(0, '#ce9b77');
  skinGrad.addColorStop(0.55, '#c6906b');
  skinGrad.addColorStop(1, '#b6805d');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle warm cheek & cheekbone undertone
  for (const cx of [198, 314]) {
    const blush = ctx.createRadialGradient(cx, 286, 8, cx, 286, 52);
    blush.addColorStop(0, 'rgba(188, 108, 84, 0.25)');
    blush.addColorStop(1, 'rgba(188, 108, 84, 0)');
    ctx.fillStyle = blush;
    ctx.fillRect(cx - 56, 230, 112, 112);
  }

  // Soft orbital eye socket contour shading around UV front center (x = 256 -> +Z)
  for (const ex of [216, 296]) {
    const socket = ctx.createRadialGradient(ex, 248, 6, ex, 248, 34);
    socket.addColorStop(0, 'rgba(92, 56, 40, 0.30)');
    socket.addColorStop(1, 'rgba(92, 56, 40, 0)');
    ctx.fillStyle = socket;
    ctx.fillRect(ex - 38, 210, 76, 76);
  }

  // Groomed short beard & jawline stubble shading around lower face
  const beardGrad = ctx.createRadialGradient(256, 368, 28, 256, 360, 108);
  beardGrad.addColorStop(0, 'rgba(46, 33, 26, 0.36)');
  beardGrad.addColorStop(0.65, 'rgba(46, 33, 26, 0.20)');
  beardGrad.addColorStop(1, 'rgba(46, 33, 26, 0)');
  ctx.fillStyle = beardGrad;
  ctx.fillRect(140, 290, 232, 175);

  // Natural upper-face eyebrows (reinforcing sculpted 3D brow ridges)
  ctx.strokeStyle = '#241a15';
  ctx.lineWidth = 7.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(192, 226);
  ctx.quadraticCurveTo(216, 216, 238, 224);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(274, 224);
  ctx.quadraticCurveTo(296, 216, 320, 226);
  ctx.stroke();

  // Crisp painted eyes beneath sculpted eyelids
  for (const ex of [216, 296]) {
    ctx.fillStyle = '#f2eee8';
    ctx.beginPath();
    ctx.ellipse(ex, 250, 18, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#312016';
    ctx.beginPath();
    ctx.arc(ex, 250, 8.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#100b09';
    ctx.beginPath();
    ctx.arc(ex, 250, 4.2, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex - 2.6, 247.5, 2.0, 0, Math.PI * 2);
    ctx.fill();

    // Upper lash line
    ctx.strokeStyle = '#1f1511';
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(ex, 251, 18, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();
  }

  // Nose bridge highlight + nostrils shadow
  ctx.fillStyle = 'rgba(242, 206, 176, 0.28)';
  ctx.fillRect(250, 240, 12, 54);
  ctx.fillStyle = 'rgba(78, 46, 34, 0.34)';
  ctx.beginPath();
  ctx.ellipse(256, 298, 15, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Natural relaxed lips
  ctx.fillStyle = '#975a4b';
  ctx.beginPath();
  ctx.moveTo(230, 334);
  ctx.quadraticCurveTo(256, 325, 282, 334);
  ctx.quadraticCurveTo(256, 348, 230, 334);
  ctx.fill();
  ctx.strokeStyle = 'rgba(56, 28, 22, 0.55)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(232, 334.5);
  ctx.quadraticCurveTo(256, 338, 280, 334.5);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates a woven linen-cotton fabric micro-texture for the casual overshirt.
 */
function createFabricTexture(baseHex: string, weaveHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillStyle = weaveHex;
  for (let y = 0; y < 128; y += 4) {
    ctx.fillRect(0, y, 128, 1);
  }
  for (let x = 0; x < 128; x += 6) {
    ctx.fillRect(x, 0, 1, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a realistic, anatomically articulated 1.78m pedestrian character (`THREE.Group`)
 * facing local +Z with soles flush at y = 0, layered clothing, sculpted head/face/hair,
 * urban daypack, wristwatch, athletic sneakers, and full kinematic joint hierarchy.
 */
export function buildStreetWalkerCharacter(mats: StreetMaterialLibrary): CharacterRig {
  const ownedTextures: THREE.Texture[] = [];
  const ownedMaterials: THREE.Material[] = [];

  const regTex = <T extends THREE.Texture>(t: T): T => {
    ownedTextures.push(t);
    return t;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    ownedMaterials.push(m);
    return m;
  };

  const faceMap = regTex(createRealisticFaceTexture());
  const shirtMap = regTex(createFabricTexture('#e7e0d4', 'rgba(180,168,148,0.22)'));
  const pantsMap = regTex(createFabricTexture('#2d3a4b', 'rgba(20,28,38,0.22)'));

  const skinMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xc7926d,
      roughness: 0.62,
      metalness: 0.02,
    }),
  );
  const faceMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: faceMap,
      roughness: 0.6,
      metalness: 0.02,
    }),
  );
  const hairMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x221b17,
      roughness: 0.85,
      metalness: 0.04,
    }),
  );
  const scleraMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xf4f1ec,
      roughness: 0.25,
      metalness: 0.02,
    }),
  );
  const irisMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x1e140f,
      roughness: 0.16,
      metalness: 0.08,
    }),
  );
  const lipMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x9b5d4e,
      roughness: 0.58,
      metalness: 0.02,
    }),
  );
  const shirtMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: shirtMap,
      roughness: 0.82,
      metalness: 0.02,
    }),
  );
  const teeMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x3b4859,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );
  const pantsMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: pantsMap,
      roughness: 0.84,
      metalness: 0.03,
    }),
  );
  const leatherMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x3a261a,
      roughness: 0.45,
      metalness: 0.08,
    }),
  );
  const packMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x2a313a,
      roughness: 0.78,
      metalness: 0.06,
    }),
  );
  const shoeUpperMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0x2f3a48,
      roughness: 0.68,
      metalness: 0.06,
    }),
  );
  const shoeSoleMat = regMat(
    new THREE.MeshStandardMaterial({
      color: 0xf1f0eb,
      roughness: 0.56,
      metalness: 0.02,
    }),
  );

  const root = new THREE.Group();
  root.name = 'StreetWalkerCharacter';

  // Grounded radial contact shadow beneath feet (tight footprint matching shoulder span)
  const shadowDisc = new THREE.Mesh(new THREE.PlaneGeometry(0.76, 0.76), mats.contactShadow);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.02;
  root.add(shadowDisc);

  // ================= HIPS / PELVIS (y = 0.94m) =================
  const hips = new THREE.Group();
  hips.name = 'Hips';
  hips.position.set(0, 0.94, 0);
  root.add(hips);

  const pelvisMesh = new THREE.Mesh(
    new THREE.CylinderGeometry(0.152, 0.158, 0.17, 16),
    pantsMat,
  );
  pelvisMesh.scale.set(1.1, 1, 0.78);
  pelvisMesh.position.y = -0.02;
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Leather belt & brushed metal buckle
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.159, 0.159, 0.036, 16), leatherMat);
  belt.scale.set(1.11, 1, 0.8);
  belt.position.y = 0.062;
  hips.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.048, 0.042, 0.018), mats.chromeTrim);
  buckle.position.set(0, 0.062, 0.128);
  hips.add(buckle);

  // ================= SPINE / TORSO / CHEST =================
  const spine = new THREE.Group();
  spine.name = 'Spine';
  spine.position.set(0, 0.075, 0);
  hips.add(spine);

  // Tapered athletic torso (waist to sculpted chest)
  const lowerTorso = new THREE.Mesh(
    new THREE.CylinderGeometry(0.174, 0.15, 0.24, 18),
    shirtMat,
  );
  lowerTorso.scale.set(1.13, 1, 0.76);
  lowerTorso.position.y = 0.12;
  lowerTorso.castShadow = true;
  spine.add(lowerTorso);

  const upperChest = new THREE.Mesh(
    new THREE.CylinderGeometry(0.19, 0.172, 0.25, 18),
    shirtMat,
  );
  upperChest.scale.set(1.17, 1, 0.74);
  upperChest.position.y = 0.34;
  upperChest.castShadow = true;
  spine.add(upperChest);

  // Smooth rounded shoulder yoke / trapezius cap
  const shoulderYoke = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.102, 0.22, 8, 14),
    shirtMat,
  );
  shoulderYoke.rotation.z = Math.PI / 2;
  shoulderYoke.scale.set(1, 0.96, 1.05);
  shoulderYoke.position.set(0, 0.44, 0);
  shoulderYoke.castShadow = true;
  spine.add(shoulderYoke);

  // Subtle curved slate crew-neck tee visible inside open shirt collar
  const innerTee = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.048, 0.12, 12), teeMat);
  innerTee.scale.set(1.1, 1, 0.52);
  innerTee.position.set(0, 0.415, 0.108);
  spine.add(innerTee);

  // Sculpted casual overshirt collar lapels
  const collarLeft = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.08, 6, 8), shirtMat);
  collarLeft.position.set(-0.062, 0.455, 0.092);
  collarLeft.rotation.set(0.24, 0.18, -0.34);
  spine.add(collarLeft);

  const collarRight = new THREE.Mesh(new THREE.CapsuleGeometry(0.02, 0.08, 6, 8), shirtMat);
  collarRight.position.set(0.062, 0.455, 0.092);
  collarRight.rotation.set(0.24, -0.18, 0.34);
  spine.add(collarRight);

  // Center shirt placket
  const placket = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.3, 0.012), shirtMat);
  placket.position.set(0, 0.18, 0.132);
  spine.add(placket);

  // Sleek charcoal urban commuter daypack on back (clean silhouette in Walk mode)
  const packMain = new THREE.Mesh(new THREE.BoxGeometry(0.27, 0.36, 0.125), packMat);
  packMain.position.set(0, 0.27, -0.172);
  packMain.castShadow = true;
  spine.add(packMain);
  const packTop = new THREE.Mesh(new THREE.CapsuleGeometry(0.062, 0.145, 6, 10), packMat);
  packTop.rotation.z = Math.PI / 2;
  packTop.position.set(0, 0.445, -0.168);
  spine.add(packTop);
  const packPocket = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.145, 0.042), mats.darkSteel);
  packPocket.position.set(0, 0.18, -0.24);
  spine.add(packPocket);

  // Contoured ergonomic shoulder straps hugging the upper shoulders cleanly
  for (const sx of [-0.145, 0.145]) {
    const strapArch = new THREE.Mesh(new THREE.CapsuleGeometry(0.016, 0.15, 6, 8), packMat);
    strapArch.rotation.x = Math.PI / 2;
    strapArch.position.set(sx, 0.478, -0.02);
    spine.add(strapArch);
    const strapChest = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.24, 6, 8), packMat);
    strapChest.position.set(sx * 0.94, 0.325, 0.116);
    strapChest.rotation.z = sx < 0 ? 0.06 : -0.06;
    spine.add(strapChest);
  }

  // ================= NECK & SCULPTED HEAD =================
  const head = new THREE.Group();
  head.name = 'Head';
  head.position.set(0, 0.51, 0.005);
  spine.add(head);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.064, 0.105, 14), skinMat);
  neck.position.y = 0.045;
  head.add(neck);

  // Cranium with UV face aligned to +Z (u=0.5 -> +Z after rotateY(-Math.PI/2))
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.112, 24, 18), faceMat);
  skull.scale.set(0.91, 1.12, 1.0);
  skull.rotation.y = -Math.PI / 2;
  skull.position.set(0, 0.19, 0.01);
  skull.castShadow = true;
  head.add(skull);

  // Subtle sculpted chin / jaw definition
  const chin = new THREE.Mesh(new THREE.SphereGeometry(0.056, 12, 10), skinMat);
  chin.scale.set(1.05, 0.72, 0.92);
  chin.position.set(0, 0.102, 0.048);
  head.add(chin);

  // Sculpted 3D eyes (sclera + dark iris) and curved eyebrows for crisp close-up realism
  for (const side of [-1, 1] as const) {
    const eyeWhite = new THREE.Mesh(new THREE.SphereGeometry(0.016, 12, 10), scleraMat);
    eyeWhite.scale.set(1.15, 0.72, 0.55);
    eyeWhite.position.set(side * 0.036, 0.196, 0.106);
    head.add(eyeWhite);

    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.009, 10, 8), irisMat);
    iris.scale.set(1.0, 1.0, 0.65);
    iris.position.set(side * 0.036, 0.196, 0.112);
    head.add(iris);

    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.0048, 0.026, 4, 6), hairMat);
    brow.rotation.z = Math.PI / 2 + side * -0.14;
    brow.position.set(side * 0.037, 0.214, 0.107);
    head.add(brow);
  }

  // Sculpted nose bridge & tip
  const nose = new THREE.Mesh(new THREE.ConeGeometry(0.013, 0.038, 8), skinMat);
  nose.rotation.x = Math.PI / 2 - 0.18;
  nose.position.set(0, 0.172, 0.121);
  head.add(nose);

  // Subtle sculpted natural mouth contour
  const mouth = new THREE.Mesh(new THREE.CapsuleGeometry(0.0052, 0.028, 4, 6), lipMat);
  mouth.rotation.z = Math.PI / 2;
  mouth.scale.set(1, 1, 0.65);
  mouth.position.set(0, 0.138, 0.108);
  head.add(mouth);

  // Left & Right Ears
  for (const ex of [-0.1, 0.1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.021, 10, 8), skinMat);
    ear.scale.set(0.48, 1.18, 0.82);
    ear.position.set(ex, 0.186, -0.002);
    head.add(ear);
  }

  // Realistic groomed short dark hair — tilted cleanly back so forehead, brows & eyes stay 100% open!
  const hairCrown = new THREE.Mesh(
    new THREE.SphereGeometry(0.115, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.47),
    hairMat,
  );
  hairCrown.scale.set(0.95, 1.05, 1.04);
  hairCrown.rotation.x = -0.36;
  hairCrown.position.set(0, 0.212, -0.012);
  hairCrown.castShadow = true;
  head.add(hairCrown);

  // Tapered back-of-head hair
  const hairBack = new THREE.Mesh(
    new THREE.CylinderGeometry(0.102, 0.084, 0.125, 16, 1, false, Math.PI * 0.65, Math.PI * 0.7),
    hairMat,
  );
  hairBack.position.set(0, 0.174, -0.01);
  head.add(hairBack);

  // Subtle sideburn tapers above ears
  for (const sx of [-0.095, 0.095]) {
    const sideburn = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.056, 0.032), hairMat);
    sideburn.position.set(sx, 0.205, 0.016);
    head.add(sideburn);
  }

  // Swept front hairline texture wave sitting cleanly above the forehead
  const hairFrontWave = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.105, 6, 10), hairMat);
  hairFrontWave.rotation.z = Math.PI / 2 + 0.12;
  hairFrontWave.position.set(0.008, 0.284, 0.052);
  head.add(hairFrontWave);

  // ================= ARMS (LEFT & RIGHT) =================
  function buildArm(side: -1 | 1): { shoulder: THREE.Group; elbow: THREE.Group } {
    const shoulder = new THREE.Group();
    shoulder.name = side === -1 ? 'RightUpperArm' : 'LeftUpperArm';
    shoulder.position.set(side * 0.23, 0.435, 0);
    spine.add(shoulder);

    // Rolled casual sleeve upper arm
    const sleeveCap = new THREE.Mesh(new THREE.SphereGeometry(0.06, 12, 10), shirtMat);
    shoulder.add(sleeveCap);
    const upperSleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.049, 0.23, 14), shirtMat);
    upperSleeve.position.y = -0.115;
    upperSleeve.castShadow = true;
    shoulder.add(upperSleeve);
    // Rolled cuff ring
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.053, 0.053, 0.032, 14), shirtMat);
    cuff.position.y = -0.225;
    shoulder.add(cuff);
    // Bare lower bicep into elbow
    const lowerBicep = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.04, 0.075, 12), skinMat);
    lowerBicep.position.y = -0.265;
    shoulder.add(lowerBicep);

    // Elbow joint
    const elbow = new THREE.Group();
    elbow.name = side === -1 ? 'RightLowerArm' : 'LeftLowerArm';
    elbow.position.set(0, -0.295, 0);
    shoulder.add(elbow);

    const elbowJoint = new THREE.Mesh(new THREE.SphereGeometry(0.039, 10, 8), skinMat);
    elbow.add(elbowJoint);

    const forearm = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.031, 0.245, 12), skinMat);
    forearm.position.y = -0.122;
    forearm.castShadow = true;
    elbow.add(forearm);

    // Subtle metallic wristwatch on left wrist (side === +1)
    if (side === 1) {
      const watchBand = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 12), leatherMat);
      watchBand.position.y = -0.225;
      elbow.add(watchBand);
      const watchDial = new THREE.Mesh(new THREE.CylinderGeometry(0.017, 0.017, 0.012, 12), mats.chromeTrim);
      watchDial.rotation.z = Math.PI / 2;
      watchDial.position.set(0.033, -0.225, 0.008);
      elbow.add(watchDial);
    }

    // Sculpted hand (rounded palm + thumb)
    const palm = new THREE.Mesh(new THREE.CapsuleGeometry(0.026, 0.055, 6, 8), skinMat);
    palm.scale.set(0.75, 1.0, 1.18);
    palm.position.set(0, -0.285, 0.005);
    elbow.add(palm);
    const thumb = new THREE.Mesh(new THREE.CapsuleGeometry(0.01, 0.03, 4, 6), skinMat);
    thumb.position.set(-side * 0.016, -0.275, 0.034);
    thumb.rotation.x = 0.45;
    elbow.add(thumb);

    return { shoulder, elbow };
  }

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // ================= LEGS & WALKING SNEAKERS (LEFT & RIGHT) =================
  function buildLeg(side: -1 | 1): { hip: THREE.Group; knee: THREE.Group; ankle: THREE.Group } {
    const hip = new THREE.Group();
    hip.name = side === -1 ? 'RightUpperLeg' : 'LeftUpperLeg';
    hip.position.set(side * 0.1, -0.04, 0);
    hips.add(hip);

    const hipCap = new THREE.Mesh(new THREE.SphereGeometry(0.083, 14, 10), pantsMat);
    hip.add(hipCap);

    // Tapered trouser thigh (length 0.43m)
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.068, 0.43, 14), pantsMat);
    thigh.position.y = -0.215;
    thigh.castShadow = true;
    hip.add(thigh);

    // Knee joint (y = -0.43m from hip -> 0.47m from ground)
    const knee = new THREE.Group();
    knee.name = side === -1 ? 'RightLowerLeg' : 'LeftLowerLeg';
    knee.position.set(0, -0.43, 0);
    hip.add(knee);

    const kneeCap = new THREE.Mesh(new THREE.SphereGeometry(0.066, 12, 10), pantsMat);
    knee.add(kneeCap);

    // Tapered trouser calf (length 0.38m)
    const shin = new THREE.Mesh(new THREE.CylinderGeometry(0.067, 0.052, 0.38, 14), pantsMat);
    shin.position.y = -0.19;
    shin.castShadow = true;
    knee.add(shin);

    // Low-cut athletic sock reveal above sneaker
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.042, 0.05, 12), shoeSoleMat);
    sock.position.y = -0.39;
    knee.add(sock);

    // Ankle joint (y = -0.41m from knee -> 0.06m above soles)
    const ankle = new THREE.Group();
    ankle.name = side === -1 ? 'RightFoot' : 'LeftFoot';
    ankle.position.set(0, -0.41, 0);
    knee.add(ankle);

    // Modern athletic sneaker: cushioned white sole + sculpted navy upper + rounded toe box
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.032, 0.252), shoeSoleMat);
    sole.position.set(0, -0.044, 0.052);
    sole.castShadow = true;
    ankle.add(sole);

    const shoeBody = new THREE.Mesh(new THREE.BoxGeometry(0.088, 0.056, 0.188), shoeUpperMat);
    shoeBody.position.set(0, -0.006, 0.032);
    shoeBody.castShadow = true;
    ankle.add(shoeBody);

    const toeBox = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 10), shoeUpperMat);
    toeBox.scale.set(0.98, 0.65, 1.35);
    toeBox.position.set(0, -0.015, 0.125);
    ankle.add(toeBox);

    return { hip, knee, ankle };
  }

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  const disposeOwnedResources = () => {
    ownedTextures.forEach((t) => t.dispose());
    ownedMaterials.forEach((m) => m.dispose());
  };

  return {
    root,
    hips,
    spine,
    head,
    leftHip: leftLeg.hip,
    leftKnee: leftLeg.knee,
    leftAnkle: leftLeg.ankle,
    rightHip: rightLeg.hip,
    rightKnee: rightLeg.knee,
    rightAnkle: rightLeg.ankle,
    leftShoulder: leftArm.shoulder,
    leftElbow: leftArm.elbow,
    rightShoulder: rightArm.shoulder,
    rightElbow: rightArm.elbow,
    shadowDisc,
    disposeOwnedResources,
  };
}

/**
 * Applies a pure CharacterPose to the articulated CharacterRig with zero allocations.
 */
export function applyCharacterPose(rig: CharacterRig, pose: CharacterPose): void {
  rig.hips.position.y = pose.pelvisY;
  rig.hips.rotation.set(0, pose.pelvisYaw, pose.pelvisRoll);

  rig.spine.rotation.set(pose.spinePitch, pose.spineYaw, 0);
  rig.head.rotation.set(pose.headPitch, pose.headYaw, 0);

  rig.leftHip.rotation.x = pose.leftHipX;
  rig.rightHip.rotation.x = pose.rightHipX;
  rig.leftKnee.rotation.x = pose.leftKneeX;
  rig.rightKnee.rotation.x = pose.rightKneeX;
  rig.leftAnkle.rotation.x = pose.leftAnkleX;
  rig.rightAnkle.rotation.x = pose.rightAnkleX;

  rig.leftShoulder.rotation.set(pose.leftShoulderX, 0, 0.06);
  rig.rightShoulder.rotation.set(pose.rightShoulderX, 0, -0.06);
  rig.leftElbow.rotation.x = pose.leftElbowX;
  rig.rightElbow.rotation.x = pose.rightElbowX;
}
