import * as THREE from 'three';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { SURFACE_Y_INDEX } from '../streets/shared/SurfaceLayering';
import { CHARACTER_LEG_METRICS, type CharacterPose } from './CharacterController';
import type { CharacterGlbRig } from './CharacterGlbLoader';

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
  activeGlbRig: CharacterGlbRig | null;
  setGlbRig: (glbRig: CharacterGlbRig | null, visible: boolean) => void;
  disposeOwnedResources: () => void;
}

/** Deterministic PRNG for organic skin pores, hair strands, and woven fabrics. */
function seededRand(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * 1024x1024 procedural realistic human face texture calibrated to our single continuous
 * sculpted head mesh (rotated -PI/2 around Y so U = 0.5 faces directly forward along +Z).
 *
 * Equirectangular UV reference on the sculpted head:
 * - U = 0.500 -> front center (+Z), U = 0.456 / 0.544 -> right / left eyes (~±16 deg)
 * - V = 0.425 -> eyebrows, V = 0.478 -> eye centers, V = 0.575 -> nose base,
 * - V = 0.648 -> mouth / lips, V = 0.72..0.90 -> chin & jawline
 */
function createRealisticFaceTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(9104);

  // Warm natural olive-tan skin base gradient
  const skinGrad = ctx.createLinearGradient(0, 0, 0, 1024);
  skinGrad.addColorStop(0.0, '#c7926f');
  skinGrad.addColorStop(0.35, '#d19d79');
  skinGrad.addColorStop(0.62, '#c8916d');
  skinGrad.addColorStop(0.85, '#ba8360');
  skinGrad.addColorStop(1.0, '#a87250');
  ctx.fillStyle = skinGrad;
  ctx.fillRect(0, 0, 1024, 1024);

  // Subtle organic skin micro-variation (pores & warmth)
  for (let i = 0; i < 6000; i++) {
    const x = rand() * 1024;
    const y = rand() * 1024;
    const r = 1 + rand() * 2.2;
    ctx.fillStyle = rand() > 0.5 ? 'rgba(250, 218, 192, 0.055)' : 'rgba(116, 68, 44, 0.048)';
    ctx.fillRect(x, y, r, r);
  }

  // Soft natural forehead & nose-bridge highlights
  const browGlow = ctx.createRadialGradient(512, 340, 14, 512, 340, 130);
  browGlow.addColorStop(0, 'rgba(250, 216, 188, 0.22)');
  browGlow.addColorStop(1, 'rgba(250, 216, 188, 0)');
  ctx.fillStyle = browGlow;
  ctx.fillRect(360, 200, 304, 260);

  // Warm subtle cheekbone blush
  for (const cx of [414, 610]) {
    const cheek = ctx.createRadialGradient(cx, 545, 12, cx, 545, 76);
    cheek.addColorStop(0, 'rgba(196, 104, 78, 0.18)');
    cheek.addColorStop(1, 'rgba(196, 104, 78, 0)');
    ctx.fillStyle = cheek;
    ctx.fillRect(cx - 80, 460, 160, 165);
  }

  // Gentle orbital shading around eye sockets
  for (const ex of [464, 560]) {
    const socket = ctx.createRadialGradient(ex, 488, 8, ex, 488, 44);
    socket.addColorStop(0, 'rgba(100, 58, 40, 0.26)');
    socket.addColorStop(0.65, 'rgba(114, 70, 48, 0.11)');
    socket.addColorStop(1, 'rgba(114, 70, 48, 0)');
    ctx.fillStyle = socket;
    ctx.fillRect(ex - 48, 440, 96, 96);
  }

  // Even, cleanly groomed light designer stubble across entire lower jaw, cheeks, chin & mustache
  // (soft translucent stippling — never a solid muddy blotch!)
  const jawShade = ctx.createRadialGradient(512, 760, 36, 512, 748, 185);
  jawShade.addColorStop(0.0, 'rgba(54, 38, 28, 0.28)');
  jawShade.addColorStop(0.62, 'rgba(58, 42, 32, 0.2)');
  jawShade.addColorStop(0.88, 'rgba(66, 48, 36, 0.08)');
  jawShade.addColorStop(1.0, 'rgba(66, 48, 36, 0)');
  ctx.fillStyle = jawShade;
  ctx.fillRect(315, 600, 394, 340);

  // Fine stubble hairs evenly distributed across chin, jawline, and neatly trimmed upper lip
  for (let i = 0; i < 3400; i++) {
    const rx = (rand() - 0.5) * 2; // -1..1
    const ry = rand(); // 0..1
    const bx = 512 + rx * 165;
    const by = 626 + ry * 250;
    const distFromCenterX = Math.abs(bx - 512);
    // Natural beard cheekline curve: lower at cheeks, rises toward sideburns
    const cheekMinY = 625 + Math.max(0, 65 - distFromCenterX * 0.42) * 0.45;
    if (by < cheekMinY && !(distFromCenterX < 46 && by > 622 && by < 652)) continue;
    // Keep clean oval around the lips
    if (distFromCenterX < 42 && by >= 648 && by <= 692) continue;
    // Fade smoothly near edges
    const edgeFade = Math.max(0, 1 - distFromCenterX / 170);
    if (rand() > edgeFade * 0.85) continue;
    ctx.fillStyle = rand() > 0.4 ? 'rgba(32, 23, 18, 0.28)' : 'rgba(62, 46, 36, 0.2)';
    ctx.fillRect(bx, by, 1.8, 2.8);
  }

  // Natural feathered dark eyebrows
  ctx.strokeStyle = '#241913';
  ctx.lineWidth = 10.5;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(426, 444);
  ctx.quadraticCurveTo(464, 428, 495, 440);
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(529, 440);
  ctx.quadraticCurveTo(560, 428, 598, 444);
  ctx.stroke();

  // Crisp realistic almond eyes (proportionately sized & well-spaced)
  for (const ex of [464, 560]) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(ex - 26, 488);
    ctx.quadraticCurveTo(ex, 469, ex + 26, 488);
    ctx.quadraticCurveTo(ex, 502, ex - 26, 488);
    ctx.closePath();
    ctx.clip();

    const scleraGrad = ctx.createLinearGradient(ex, 472, ex, 504);
    scleraGrad.addColorStop(0, '#cfc7bd');
    scleraGrad.addColorStop(0.32, '#f5f1eb');
    scleraGrad.addColorStop(1, '#e6dfd6');
    ctx.fillStyle = scleraGrad;
    ctx.fillRect(ex - 30, 468, 60, 38);

    // Rich dark-brown iris + crisp limbal ring
    ctx.fillStyle = '#1b120d';
    ctx.beginPath();
    ctx.arc(ex, 487, 13.8, 0, Math.PI * 2);
    ctx.fill();

    const irisGrad = ctx.createRadialGradient(ex, 487, 2.5, ex, 487, 12.0);
    irisGrad.addColorStop(0, '#110a07');
    irisGrad.addColorStop(0.55, '#523421');
    irisGrad.addColorStop(1, '#26170f');
    ctx.fillStyle = irisGrad;
    ctx.beginPath();
    ctx.arc(ex, 487, 12.0, 0, Math.PI * 2);
    ctx.fill();

    // Pupil & twin specular catchlights
    ctx.fillStyle = '#080504';
    ctx.beginPath();
    ctx.arc(ex, 487, 5.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
    ctx.beginPath();
    ctx.arc(ex - 3.8, 483.5, 3.0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.beginPath();
    ctx.arc(ex + 4.0, 490.5, 1.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Upper lash line & subtle eyelid crease
    ctx.strokeStyle = '#1b120d';
    ctx.lineWidth = 4.4;
    ctx.beginPath();
    ctx.moveTo(ex - 27, 488);
    ctx.quadraticCurveTo(ex, 468, ex + 27, 488);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(84, 48, 32, 0.48)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(ex - 22, 473);
    ctx.quadraticCurveTo(ex, 460, ex + 22, 473);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(104, 66, 46, 0.28)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(ex - 21, 492);
    ctx.quadraticCurveTo(ex, 503, ex + 21, 492);
    ctx.stroke();
  }

  // Soft nose bridge highlight & subtle nostril shading
  const noseHighlight = ctx.createLinearGradient(504, 486, 520, 586);
  noseHighlight.addColorStop(0, 'rgba(252, 222, 196, 0.24)');
  noseHighlight.addColorStop(1, 'rgba(252, 222, 196, 0.06)');
  ctx.fillStyle = noseHighlight;
  ctx.fillRect(505, 486, 14, 92);

  ctx.fillStyle = 'rgba(72, 40, 28, 0.36)';
  ctx.beginPath();
  ctx.ellipse(500, 594, 8.5, 4.5, 0.22, 0, Math.PI * 2);
  ctx.ellipse(524, 594, 8.5, 4.5, -0.22, 0, Math.PI * 2);
  ctx.fill();

  // Natural sculpted lips with gentle smile line
  ctx.fillStyle = '#995749';
  ctx.beginPath();
  ctx.moveTo(474, 666);
  ctx.quadraticCurveTo(495, 652, 512, 659);
  ctx.quadraticCurveTo(529, 652, 550, 666);
  ctx.quadraticCurveTo(512, 673, 474, 666);
  ctx.fill();

  ctx.fillStyle = '#b06c5b';
  ctx.beginPath();
  ctx.moveTo(478, 666);
  ctx.quadraticCurveTo(512, 688, 546, 666);
  ctx.quadraticCurveTo(512, 673, 478, 666);
  ctx.fill();

  ctx.strokeStyle = 'rgba(56, 28, 22, 0.56)';
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(474, 666);
  ctx.quadraticCurveTo(512, 672, 550, 666);
  ctx.stroke();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/** High-resolution woven cloth/twill texture with cross-thread micro-depth. */
function createWovenFabricTexture(
  baseHex: string,
  threadLight: string,
  threadDark: string,
  seed: number,
  diagonalTwill = false,
  repeatX = 4,
  repeatY = 4,
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(seed);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);

  if (diagonalTwill) {
    ctx.strokeStyle = threadDark;
    ctx.lineWidth = 1.5;
    for (let i = -256; i < 512; i += 6) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i + 256, 256);
      ctx.stroke();
    }
    ctx.strokeStyle = threadLight;
    ctx.lineWidth = 1;
    for (let i = -256; i < 512; i += 12) {
      ctx.beginPath();
      ctx.moveTo(i + 3, 0);
      ctx.lineTo(i + 259, 256);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = threadDark;
    for (let y = 0; y < 256; y += 4) {
      ctx.fillRect(0, y, 256, 1.2);
    }
    ctx.fillStyle = threadLight;
    for (let x = 0; x < 256; x += 5) {
      ctx.fillRect(x, 0, 1.1, 256);
    }
  }

  for (let i = 0; i < 1600; i++) {
    ctx.fillStyle = rand() > 0.5 ? threadLight : threadDark;
    ctx.fillRect(rand() * 256, rand() * 256, 2, 2);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.needsUpdate = true;
  return tex;
}

/** Fine dark hair-strand texture so the sculpted hair reads organically. */
function createHairTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(4419);

  ctx.fillStyle = '#1b1410';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 720; i++) {
    const x = rand() * 256;
    const len = 34 + rand() * 92;
    const y = rand() * 256;
    ctx.strokeStyle = rand() > 0.72 ? 'rgba(78, 58, 44, 0.52)' : 'rgba(14, 10, 8, 0.65)';
    ctx.lineWidth = 1 + rand() * 1.3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + (rand() - 0.5) * 14, y + len * 0.5, x + (rand() - 0.5) * 10, y + len);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a single seamless anatomically sculpted human head mesh (zero separate chin/jaw seams!).
 * UV U=0.5 faces local +X prior to the mesh's -PI/2 Y-rotation (which turns +X into +Z forward).
 */
function createSculptedHeadGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.106, 36, 28);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    // SphereGeometry has U=0.5 along +X; map into semantic (fwd=+X, up=+Y, side=Z)
    const x = pos.getX(i); // front (+X) / back (-X)
    const y = pos.getY(i); // up (+Y) / down (-Y)
    const z = pos.getZ(i); // left/right side
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;

    // Base human oval proportions: narrower across temples, taller cranium-to-chin
    let sx = x * 0.96;
    let sy = y * 1.19;
    let sz = z * 0.87;

    // Taper lower face gracefully into a realistic jawline and softly pointed chin
    if (ny < 0) {
      const jawT = Math.min(1, -ny / 0.92);
      const widthTaper = 1 - jawT * 0.34;
      sz *= widthTaper;
      // Bring chin slightly forward, tuck back-under-jaw cleanly toward neck
      if (nx > 0) {
        sx += Math.pow(nx, 1.5) * Math.sin(jawT * Math.PI) * 0.011;
      } else {
        sx *= 1 - jawT * 0.28;
      }
    }

    // Subtle anatomical cheekbones & gentle orbital socket contour
    const frontMask = Math.max(0, nx);
    const cheekBand = Math.exp(-Math.pow((ny + 0.14) / 0.24, 2));
    const cheekSide = Math.exp(-Math.pow((Math.abs(nz) - 0.56) / 0.26, 2));
    sz += Math.sign(nz) * frontMask * cheekBand * cheekSide * 0.0055;

    // Subtle brow ridge overhang above eyes
    const browBand = Math.exp(-Math.pow((ny - 0.22) / 0.12, 2)) * Math.exp(-Math.pow(nz / 0.52, 2));
    sx += frontMask * browBand * 0.0045;

    // Subtle eye socket depression so painted eyes sit naturally inside the skull
    const eyeBand = Math.exp(-Math.pow((ny - 0.04) / 0.11, 2));
    const eyePair = Math.exp(-Math.pow((Math.abs(nz) - 0.26) / 0.14, 2));
    sx -= frontMask * eyeBand * eyePair * 0.0038;

    // Back of cranium (occiput) fullness
    if (nx < -0.15 && ny > -0.15) {
      sx -= (-nx) * Math.exp(-Math.pow((ny - 0.18) / 0.5, 2)) * 0.008;
    }

    pos.setXYZ(i, sx, sy, sz);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a single continuous sculpted short-fade hairstyle shell hugging the cranium
 * with natural textured top volume and clean tapered sides (zero floating capsule bumps).
 */
function createSculptedHairGeometry(): THREE.BufferGeometry {
  const geo = new THREE.SphereGeometry(0.112, 32, 22, 0, Math.PI * 2, 0, Math.PI * 0.64);
  const pos = geo.attributes.position as THREE.BufferAttribute;

  for (let i = 0; i < pos.count; i++) {
    // Rotate mental axes: here mesh will NOT be rotated Y, so +Z is forward, +Y is up, ±X is side
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const len = Math.hypot(x, y, z) || 1;
    const nx = x / len;
    const ny = y / len;
    const nz = z / len;

    // Match head oval proportions with slightly fuller crown
    let sx = x * 0.915;
    let sy = y * 1.15;
    let sz = z * 0.99;

    // Pull hairline higher in front (clear natural forehead) and lower in back (clean nape fade)
    const frontFactor = Math.max(0, nz);
    const backFactor = Math.max(0, -nz);

    // Push front rim upward so forehead & brows stay completely unobstructed
    const rimMask = Math.max(0, 1 - Math.max(0, ny) / 0.62);
    sy += frontFactor * rimMask * 0.048;
    // Slight natural asymmetric side-part hairline contour
    const partNotch = Math.exp(-Math.pow((nx + 0.36) / 0.22, 2)) * frontFactor * rimMask;
    sy += partNotch * 0.01;

    // Lower back hairline smoothly toward nape
    sy -= backFactor * rimMask * 0.036;

    // Sculpted layered top volume (slightly taller & gently swept forward-right)
    const topMask = Math.max(0, (ny - 0.32) / 0.68);
    const wave = Math.sin(nx * 5.2 + nz * 3.8) * 0.0025 + Math.cos(nx * 8.5 - nz * 4.5) * 0.0018;
    sy += topMask * (0.014 + Math.max(0, nz) * 0.01 + wave);
    sz += topMask * frontFactor * 0.01;

    // Tight short fade along the sides (temples hug close to head)
    const sideFade = Math.abs(nx) * rimMask;
    sx *= 1 - sideFade * 0.045;

    pos.setXYZ(i, sx, sy, sz);
  }

  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a flat ergonomic backpack strap ribbon following a smooth 3D CatmullRomCurve3
 * from backpack top -> over shoulder -> curved chest -> underarm -> backpack lower side.
 */
function createBackpackStrapGeometry(side: -1 | 1): THREE.BufferGeometry {
  const s = side;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(s * 0.088, 0.435, -0.145), // top attachment on pack
    new THREE.Vector3(s * 0.118, 0.466, -0.055), // over rear trapezius
    new THREE.Vector3(s * 0.132, 0.454, 0.045), // crest of collarbone
    new THREE.Vector3(s * 0.142, 0.375, 0.128), // upper chest
    new THREE.Vector3(s * 0.148, 0.255, 0.128), // lower chest
    new THREE.Vector3(s * 0.168, 0.145, 0.055), // wrapping under ribcage
    new THREE.Vector3(s * 0.138, 0.105, -0.075), // side waist strap
    new THREE.Vector3(s * 0.105, 0.115, -0.145), // bottom anchor on pack
  ]);

  const segments = 32;
  const halfWidth = 0.022;
  const thickness = 0.009;
  const frames = curve.computeFrenetFrames(segments, false);
  const positions: number[] = [];
  const indices: number[] = [];

  const profile: readonly [number, number][] = [
    [-halfWidth, -thickness * 0.5],
    [halfWidth, -thickness * 0.5],
    [halfWidth, thickness * 0.5],
    [-halfWidth, thickness * 0.5],
  ];

  const pt = new THREE.Vector3();
  const outNormal = new THREE.Vector3();
  const sideVec = new THREE.Vector3();
  const v = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    curve.getPointAt(t, pt);
    const tangent = frames.tangents[i];
    // Outward normal points away from torso centerline (0, pt.y, 0)
    outNormal.set(pt.x, 0, pt.z);
    if (outNormal.lengthSq() < 1e-4) outNormal.set(s, 0, 0);
    outNormal.normalize();
    // Blend upward normal on top of the shoulder
    if (pt.y > 0.43) {
      outNormal.lerp(new THREE.Vector3(0, 1, 0), 0.72).normalize();
    }
    sideVec.crossVectors(tangent, outNormal).normalize();
    outNormal.crossVectors(sideVec, tangent).normalize();

    for (let k = 0; k < 4; k++) {
      const [pw, ph] = profile[k];
      v.copy(pt).addScaledVector(sideVec, pw).addScaledVector(outNormal, ph);
      positions.push(v.x, v.y, v.z);
    }

    if (i < segments) {
      const row = i * 4;
      const next = (i + 1) * 4;
      for (let k = 0; k < 4; k++) {
        const kn = (k + 1) % 4;
        indices.push(row + k, next + k, next + kn, row + k, next + kn, row + kn);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/** Builds a smooth contoured anatomical segment via LatheGeometry along local Y. */
function createLatheLimb(
  profile: readonly (readonly [number, number])[],
  segments = 18,
  scaleX = 1,
  scaleZ = 1,
): THREE.BufferGeometry {
  const pts = profile.map(([r, y]) => new THREE.Vector2(r, y));
  const geo = new THREE.LatheGeometry(pts, segments);
  if (scaleX !== 1 || scaleZ !== 1) {
    geo.scale(scaleX, 1, scaleZ);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Builds a contoured ergonomic athletic sneaker midsole/outsole aligned with CHARACTER_LEG_METRICS. */
function createSneakerSoleGeometry(
  bottomY: number,
  topY: number,
  width: number,
  heelZ: number,
  toeZ: number,
): THREE.BufferGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(heelZ + 0.012, bottomY);
  shape.lineTo(toeZ - 0.032, bottomY);
  shape.quadraticCurveTo(toeZ, bottomY + 0.002, toeZ + 0.004, topY - 0.006);
  shape.lineTo(toeZ - 0.03, topY);
  shape.quadraticCurveTo((heelZ + toeZ) * 0.45, topY + 0.006, heelZ + 0.004, topY + 0.004);
  shape.quadraticCurveTo(heelZ - 0.008, (bottomY + topY) * 0.5, heelZ + 0.012, bottomY);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: width,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.005,
    bevelSegments: 2,
    curveSegments: 8,
  });
  geo.rotateY(-Math.PI / 2);
  geo.translate(width * 0.5, 0, 0);
  // Compensate bevel expansion so the outsole bottom sits at exact bottomY (flush at y = 0.000)
  geo.computeBoundingBox();
  if (geo.boundingBox) {
    geo.translate(0, bottomY - geo.boundingBox.min.y, 0);
  }
  geo.computeVertexNormals();
  return geo;
}

/** Builds a soft beveled rounded-rectangle commuter backpack shell. */
function createRoundedPackGeometry(w: number, h: number, depth: number, radius: number): THREE.BufferGeometry {
  const hw = w * 0.5;
  const hh = h * 0.5;
  const r = Math.min(radius, hw * 0.6, hh * 0.6);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw * 0.92, hh - r * 1.2);
  shape.quadraticCurveTo(hw * 0.88, hh, hw * 0.55, hh);
  shape.lineTo(-hw * 0.55, hh);
  shape.quadraticCurveTo(-hw * 0.88, hh, -hw * 0.92, hh - r * 1.2);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: 0.022,
    bevelSize: 0.018,
    bevelSegments: 3,
    curveSegments: 8,
  });
  geo.translate(0, 0, -depth * 0.5);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a realistic, anatomically sculpted 1.78m pedestrian character (`THREE.Group`)
 * facing local +Z with rubber sneaker outsoles flush at exact y = 0.000, seamless sculpted
 * head & layered hair, natural sloped shoulders, woven linen overshirt, continuous 3D daypack
 * straps, articulated 5-finger hands with wristwatch, twill chinos, and athletic running sneakers.
 */
export function buildStreetWalkerCharacter(mats: BaseMaterialPalette): CharacterRig {
  const ownedTextures: THREE.Texture[] = [];
  const ownedMaterials: THREE.Material[] = [];
  const ownedGeometries: THREE.BufferGeometry[] = [];

  const regTex = <T extends THREE.Texture>(t: T): T => {
    ownedTextures.push(t);
    return t;
  };
  const regMat = <T extends THREE.Material>(m: T): T => {
    ownedMaterials.push(m);
    return m;
  };
  const regGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    ownedGeometries.push(g);
    return g;
  };

  // High-detail procedural textures
  const faceMap = regTex(createRealisticFaceTexture());
  const hairMap = regTex(createHairTexture());
  const shirtMap = regTex(
    createWovenFabricTexture('#dfd8c9', 'rgba(255,250,242,0.22)', 'rgba(136,124,104,0.18)', 7101, false, 4, 4),
  );
  const pantsMap = regTex(
    createWovenFabricTexture('#283648', 'rgba(72,92,118,0.16)', 'rgba(14,20,30,0.26)', 7202, true, 4, 5),
  );
  const packMap = regTex(
    createWovenFabricTexture('#2c323b', 'rgba(92,102,116,0.18)', 'rgba(12,15,20,0.34)', 7303, false, 5, 5),
  );
  const sneakerMeshMap = regTex(
    createWovenFabricTexture('#303d4d', 'rgba(110,128,150,0.22)', 'rgba(18,24,32,0.3)', 7404, false, 6, 4),
  );

  // Physically calibrated materials
  const skinMat = regMat(new THREE.MeshStandardMaterial({ color: 0xc8926d, roughness: 0.58, metalness: 0.02 }));
  const faceMat = regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: faceMap, roughness: 0.56, metalness: 0.02 }));
  const hairMat = regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: hairMap, roughness: 0.78, metalness: 0.05 }));
  const shirtMat = regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: shirtMap, roughness: 0.84, metalness: 0.02 }));
  const shirtTrimMat = regMat(new THREE.MeshStandardMaterial({ color: 0xd3cab9, roughness: 0.86, metalness: 0.02 }));
  const buttonMat = regMat(new THREE.MeshStandardMaterial({ color: 0xf4efe6, roughness: 0.28, metalness: 0.12 }));
  const teeMat = regMat(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.88, metalness: 0.02 }));
  const pantsMat = regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: pantsMap, roughness: 0.82, metalness: 0.03 }));
  const cuffMat = regMat(new THREE.MeshStandardMaterial({ color: 0x354558, roughness: 0.85, metalness: 0.03 }));
  const leatherMat = regMat(new THREE.MeshStandardMaterial({ color: 0x452b1c, roughness: 0.44, metalness: 0.08 }));
  const packMat = regMat(new THREE.MeshStandardMaterial({ color: 0xffffff, map: packMap, roughness: 0.74, metalness: 0.08 }));
  const packAccentMat = regMat(new THREE.MeshStandardMaterial({ color: 0x1d2229, roughness: 0.65, metalness: 0.12 }));
  const sneakerUpperMat = regMat(
    new THREE.MeshStandardMaterial({ color: 0xffffff, map: sneakerMeshMap, roughness: 0.72, metalness: 0.05 }),
  );
  const sneakerMidsoleMat = regMat(new THREE.MeshStandardMaterial({ color: 0xf2f1ec, roughness: 0.52, metalness: 0.02 }));
  const sneakerOutsoleMat = regMat(new THREE.MeshStandardMaterial({ color: 0x20252b, roughness: 0.86, metalness: 0.04 }));
  const sneakerAccentMat = regMat(new THREE.MeshStandardMaterial({ color: 0xd6cfc0, roughness: 0.58, metalness: 0.04 }));
  const sockMat = regMat(new THREE.MeshStandardMaterial({ color: 0xe6e3dc, roughness: 0.9, metalness: 0.01 }));
  const watchDialMat = regMat(new THREE.MeshStandardMaterial({ color: 0x162231, roughness: 0.18, metalness: 0.35 }));
  const bottleMat = regMat(new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.24, metalness: 0.72 }));

  const root = new THREE.Group();
  root.name = 'StreetWalkerCharacter';

  // Crisp grounded contact shadow hovering cleanly above both asphalt & raised brick sidewalks
  const shadowDisc = new THREE.Mesh(regGeo(new THREE.PlaneGeometry(0.76, 0.76)), mats.contactShadow);
  shadowDisc.rotation.x = -Math.PI / 2;
  shadowDisc.position.y = 0.014;
  shadowDisc.renderOrder = SURFACE_Y_INDEX.ROAD_MARKING + 1;
  root.add(shadowDisc);

  // 1. HIPS / PELVIS
  const hips = new THREE.Group();
  hips.name = 'Hips';
  hips.position.set(0, CHARACTER_LEG_METRICS.BASE_PELVIS_Y, 0);
  root.add(hips);

  const pelvisGeo = regGeo(
    createLatheLimb(
      [
        [0.116, -0.11],
        [0.152, -0.04],
        [0.158, 0.02],
        [0.148, 0.075],
      ],
      20,
      1.1,
      0.78,
    ),
  );
  const pelvisMesh = new THREE.Mesh(pelvisGeo, pantsMat);
  pelvisMesh.castShadow = true;
  pelvisMesh.receiveShadow = true;
  hips.add(pelvisMesh);

  // Leather belt with brushed-metal buckle
  const belt = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.153, 0.155, 0.036, 20)), leatherMat);
  belt.scale.set(1.1, 1, 0.79);
  belt.position.y = 0.056;
  hips.add(belt);
  const buckle = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.044, 0.038, 0.016)), mats.chromeTrim);
  buckle.position.set(0, 0.056, 0.124);
  hips.add(buckle);

  // 2. SPINE / NATURAL SLOPED TORSO / TAILORED LINEN OVERSHIRT
  const spine = new THREE.Group();
  spine.name = 'Spine';
  spine.position.set(0, 0.072, 0);
  hips.add(spine);

  const torsoGeo = regGeo(
    createLatheLimb(
      [
        [0.145, -0.015], // tucked waist hem
        [0.152, 0.085], // lower waist
        [0.162, 0.19], // ribcage
        [0.178, 0.305], // natural chest / pectorals
        [0.184, 0.395], // upper chest
        [0.162, 0.452], // natural curved shoulder slope (no boxy football-pad corners!)
        [0.116, 0.486], // trapezius slope
        [0.068, 0.506], // clean collar opening
      ],
      24,
      1.14,
      0.74,
    ),
  );
  const torsoMesh = new THREE.Mesh(torsoGeo, shirtMat);
  torsoMesh.castShadow = true;
  torsoMesh.receiveShadow = true;
  spine.add(torsoMesh);

  // Subtle dark slate crew-neck undershirt tucked neatly inside the collar V-opening
  const innerTee = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.058, 0.066, 0.072, 18)), teeMat);
  innerTee.scale.set(1.04, 1, 0.92);
  innerTee.position.set(0, 0.484, 0.012);
  spine.add(innerTee);

  // Tailored structured linen collar wrapping smoothly around the neck
  const collarRing = new THREE.Mesh(
    regGeo(new THREE.CylinderGeometry(0.07, 0.078, 0.042, 20, 1, true, Math.PI * 0.25, Math.PI * 1.5)),
    shirtTrimMat,
  );
  collarRing.position.set(0, 0.494, 0.002);
  spine.add(collarRing);

  for (const side of [-1, 1] as const) {
    const lapel = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.054, 0.046, 0.01)), shirtTrimMat);
    lapel.position.set(side * 0.044, 0.456, 0.095);
    lapel.rotation.set(0.36, -side * 0.28, side * 0.38);
    spine.add(lapel);
  }

  // Front button placket curving gently with chest + pearl buttons + stitched left chest pocket
  const placket = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.024, 0.37, 0.01)), shirtTrimMat);
  placket.position.set(0, 0.205, 0.13);
  placket.rotation.x = -0.04;
  spine.add(placket);
  const buttonGeo = regGeo(new THREE.CylinderGeometry(0.0052, 0.0052, 0.005, 10));
  for (let bi = 0; bi < 5; bi++) {
    const by = 0.075 + bi * 0.074;
    const bz = 0.125 + Math.sin(((by - 0.04) / 0.4) * Math.PI) * 0.012;
    const btn = new THREE.Mesh(buttonGeo, buttonMat);
    btn.rotation.x = Math.PI / 2;
    btn.position.set(0, by, bz);
    spine.add(btn);
  }
  const pocket = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.072, 0.08, 0.01)), shirtTrimMat);
  pocket.position.set(0.078, 0.315, 0.126);
  pocket.rotation.y = 0.22;
  spine.add(pocket);

  // 3. ERGONOMIC BEVELED URBAN COMMUTER DAYPACK + CONTINUOUS CURVED SHOULDER STRAPS
  const packShell = new THREE.Mesh(regGeo(createRoundedPackGeometry(0.26, 0.38, 0.11, 0.055)), packMat);
  packShell.position.set(0, 0.27, -0.17);
  packShell.castShadow = true;
  packShell.receiveShadow = true;
  spine.add(packShell);

  const packFrontPocket = new THREE.Mesh(regGeo(createRoundedPackGeometry(0.2, 0.15, 0.034, 0.03)), packAccentMat);
  packFrontPocket.position.set(0, 0.185, -0.236);
  spine.add(packFrontPocket);

  const topZipper = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.17, 0.007, 0.01)), mats.chromeTrim);
  topZipper.position.set(0, 0.422, -0.222);
  spine.add(topZipper);
  const frontZipper = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.16, 0.006, 0.009)), mats.chromeTrim);
  frontZipper.position.set(0, 0.244, -0.26);
  spine.add(frontZipper);

  const packHandle = new THREE.Mesh(regGeo(new THREE.TorusGeometry(0.032, 0.0075, 6, 12, Math.PI)), packAccentMat);
  packHandle.position.set(0, 0.464, -0.162);
  spine.add(packHandle);

  const waterBottle = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.026, 0.026, 0.145, 12)), bottleMat);
  waterBottle.position.set(-0.148, 0.175, -0.17);
  spine.add(waterBottle);
  const bottleCap = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.019, 0.021, 0.022, 10)), packAccentMat);
  bottleCap.position.set(-0.148, 0.256, -0.17);
  spine.add(bottleCap);

  // Seamless continuous 3D straps wrapping from pack top -> over collarbone -> chest -> underarm -> pack base
  for (const side of [-1, 1] as const) {
    const strap = new THREE.Mesh(regGeo(createBackpackStrapGeometry(side)), packAccentMat);
    strap.castShadow = true;
    spine.add(strap);
    const adjuster = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.034, 0.016, 0.012)), mats.chromeTrim);
    adjuster.position.set(side * 0.148, 0.23, 0.132);
    adjuster.rotation.y = side * 0.22;
    spine.add(adjuster);
  }

  // 4. SEAMLESS SCULPTED ANATOMICAL NECK, HEAD, FACE & LAYERED HAIR
  const head = new THREE.Group();
  head.name = 'Head';
  head.position.set(0, 0.502, 0.004);
  spine.add(head);

  const neckGeo = regGeo(
    createLatheLimb(
      [
        [0.064, -0.015],
        [0.053, 0.045],
        [0.052, 0.105],
      ],
      18,
      1.0,
      0.96,
    ),
  );
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.castShadow = true;
  head.add(neck);

  // Single seamless sculpted head mesh carrying the 1024px realistic face texture (U=0.5 faces +Z)
  const skull = new THREE.Mesh(regGeo(createSculptedHeadGeometry()), faceMat);
  skull.rotation.y = -Math.PI / 2;
  skull.position.set(0, 0.194, 0.008);
  skull.castShadow = true;
  head.add(skull);

  // Subtle soft anatomical nose blending into face skin (no sharp cone, no harsh shadow seams)
  const noseBridge = new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.0085, 0.026, 6, 8)), skinMat);
  noseBridge.rotation.x = -0.26;
  noseBridge.position.set(0, 0.186, 0.105);
  head.add(noseBridge);

  const noseTip = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.011, 12, 10)), skinMat);
  noseTip.scale.set(1.06, 0.8, 0.9);
  noseTip.position.set(0, 0.171, 0.113);
  head.add(noseTip);

  for (const nx of [-0.0082, 0.0082]) {
    const nostrilWing = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.0064, 8, 8)), skinMat);
    nostrilWing.position.set(nx, 0.168, 0.107);
    head.add(nostrilWing);
  }

  // Sculpted outer ears tucked cleanly at sides of cranium
  for (const side of [-1, 1] as const) {
    const earOuter = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.02, 12, 10)), skinMat);
    earOuter.scale.set(0.4, 1.24, 0.8);
    earOuter.position.set(side * 0.092, 0.192, -0.002);
    earOuter.rotation.y = side * 0.18;
    head.add(earOuter);
  }

  // Single continuous sculpted short-fade hairstyle (zero floating capsule knobs!)
  const hairShell = new THREE.Mesh(regGeo(createSculptedHairGeometry()), hairMat);
  hairShell.position.set(0, 0.198, 0.004);
  hairShell.castShadow = true;
  head.add(hairShell);

  // Subtle sideburns tapering naturally beside the ears
  for (const sx of [-0.088, 0.088]) {
    const sideburn = new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.007, 0.038, 4, 6)), hairMat);
    sideburn.scale.set(0.55, 1, 1.15);
    sideburn.position.set(sx, 0.202, 0.014);
    head.add(sideburn);
  }

  // 5. NATURAL SLOPED ARMS & ARTICULATED 5-FINGER HANDS
  const upperSleeveGeo = regGeo(
    createLatheLimb(
      [
        [0.048, -0.225],
        [0.048, -0.155],
        [0.052, -0.075],
        [0.055, 0.0],
      ],
      16,
    ),
  );
  const forearmGeo = regGeo(
    createLatheLimb(
      [
        [0.026, -0.242], // slender wrist
        [0.031, -0.165],
        [0.039, -0.072], // natural forearm muscle taper
        [0.037, 0.0],
      ],
      16,
      0.95,
      1.05,
    ),
  );

  function buildArm(side: -1 | 1): { shoulder: THREE.Group; elbow: THREE.Group } {
    const shoulder = new THREE.Group();
    shoulder.name = side === -1 ? 'RightUpperArm' : 'LeftUpperArm';
    // Tucked smoothly into the sloped torso shoulder seam (no boxy protrusion)
    shoulder.position.set(side * 0.204, 0.422, 0);
    spine.add(shoulder);

    const deltoidCap = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.055, 16, 12)), shirtMat);
    deltoidCap.scale.set(0.95, 1.05, 1.0);
    shoulder.add(deltoidCap);

    const upperSleeve = new THREE.Mesh(upperSleeveGeo, shirtMat);
    upperSleeve.castShadow = true;
    shoulder.add(upperSleeve);

    // Rolled linen shirt sleeve cuff
    const cuff = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.052, 0.05, 0.034, 16)), shirtTrimMat);
    cuff.position.y = -0.218;
    shoulder.add(cuff);

    const lowerBicep = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.041, 0.037, 0.076, 14)), skinMat);
    lowerBicep.position.y = -0.26;
    shoulder.add(lowerBicep);

    const elbow = new THREE.Group();
    elbow.name = side === -1 ? 'RightLowerArm' : 'LeftLowerArm';
    elbow.position.set(0, -0.292, 0);
    shoulder.add(elbow);

    elbow.add(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.037, 12, 10)), skinMat));
    const forearm = new THREE.Mesh(forearmGeo, skinMat);
    forearm.castShadow = true;
    elbow.add(forearm);

    // Detailed leather-strap analog wristwatch on left wrist
    if (side === 1) {
      const watchBand = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.03, 0.029, 0.017, 14)), leatherMat);
      watchBand.position.y = -0.222;
      elbow.add(watchBand);
      const watchBezel = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.016, 0.016, 0.008, 16)), mats.chromeTrim);
      watchBezel.rotation.z = Math.PI / 2;
      watchBezel.position.set(0.028, -0.222, 0.007);
      elbow.add(watchBezel);
      const watchFace = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.0128, 0.0128, 0.009, 16)), watchDialMat);
      watchFace.rotation.z = Math.PI / 2;
      watchFace.position.set(0.029, -0.222, 0.007);
      elbow.add(watchFace);
    }

    // Organic sculpted rounded palm + relaxed thumb + 4 gently curled fingers
    const palm = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.034, 12, 10)), skinMat);
    palm.scale.set(0.45, 1.08, 0.92);
    palm.position.set(0, -0.276, 0.004);
    elbow.add(palm);

    const thumb = new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.0078, 0.03, 4, 6)), skinMat);
    thumb.position.set(-side * 0.007, -0.278, 0.034);
    thumb.rotation.set(0.46, 0, -side * 0.25);
    elbow.add(thumb);

    const fingerOffsets = [-0.019, -0.006, 0.007, 0.019];
    const fingerLengths = [0.032, 0.039, 0.037, 0.029];
    for (let fi = 0; fi < 4; fi++) {
      const finger = new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.0058, fingerLengths[fi], 4, 6)), skinMat);
      finger.position.set(-side * 0.006, -0.322 - fingerLengths[fi] * 0.14, fingerOffsets[fi]);
      finger.rotation.z = -side * 0.24;
      elbow.add(finger);
    }

    return { shoulder, elbow };
  }

  const leftArm = buildArm(1);
  const rightArm = buildArm(-1);

  // 6. ANATOMICAL LEGS & SCULPTED RUNNING SNEAKERS (EXACT SOLE FLUSH AT y = 0.000)
  const { HIP_OFFSET_Y, THIGH_LEN, SHIN_LEN, SOLE_BOTTOM_Y, HEEL_Z, TOE_Z } = CHARACTER_LEG_METRICS;

  const thighGeo = regGeo(
    createLatheLimb(
      [
        [0.063, -THIGH_LEN],
        [0.071, -THIGH_LEN * 0.65],
        [0.082, -THIGH_LEN * 0.28],
        [0.087, 0.0],
      ],
      18,
      0.96,
      1.04,
    ),
  );
  const shinGeo = regGeo(
    createLatheLimb(
      [
        [0.045, -0.372],
        [0.055, -0.25],
        [0.066, -0.14],
        [0.063, 0.0],
      ],
      18,
      0.95,
      1.04,
    ),
  );

  const outsoleGeo = regGeo(createSneakerSoleGeometry(SOLE_BOTTOM_Y, SOLE_BOTTOM_Y + 0.011, 0.094, HEEL_Z, TOE_Z));
  const midsoleGeo = regGeo(createSneakerSoleGeometry(SOLE_BOTTOM_Y + 0.009, SOLE_BOTTOM_Y + 0.036, 0.092, HEEL_Z + 0.002, TOE_Z - 0.002));

  function buildLeg(side: -1 | 1): { hip: THREE.Group; knee: THREE.Group; ankle: THREE.Group } {
    const hip = new THREE.Group();
    hip.name = side === -1 ? 'RightUpperLeg' : 'LeftUpperLeg';
    hip.position.set(side * 0.096, HIP_OFFSET_Y, 0);
    hips.add(hip);

    hip.add(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.084, 14, 12)), pantsMat));
    const thigh = new THREE.Mesh(thighGeo, pantsMat);
    thigh.castShadow = true;
    thigh.receiveShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.name = side === -1 ? 'RightLowerLeg' : 'LeftLowerLeg';
    knee.position.set(0, -THIGH_LEN, 0);
    hip.add(knee);

    knee.add(new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.063, 14, 10)), pantsMat));
    const shin = new THREE.Mesh(shinGeo, pantsMat);
    shin.castShadow = true;
    shin.receiveShadow = true;
    knee.add(shin);

    const chinoHem = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.049, 0.048, 0.026, 16)), cuffMat);
    chinoHem.position.y = -0.365;
    knee.add(chinoHem);

    const sock = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.04, 0.038, 0.052, 14)), sockMat);
    sock.position.y = -0.392;
    knee.add(sock);

    const ankle = new THREE.Group();
    ankle.name = side === -1 ? 'RightFoot' : 'LeftFoot';
    ankle.position.set(0, -SHIN_LEN, 0);
    knee.add(ankle);

    const outsole = new THREE.Mesh(outsoleGeo, sneakerOutsoleMat);
    outsole.castShadow = true;
    ankle.add(outsole);

    const midsole = new THREE.Mesh(midsoleGeo, sneakerMidsoleMat);
    midsole.castShadow = true;
    ankle.add(midsole);

    const heelCup = new THREE.Mesh(regGeo(new THREE.CylinderGeometry(0.042, 0.046, 0.058, 14)), sneakerUpperMat);
    heelCup.scale.set(0.98, 1, 1.12);
    heelCup.position.set(0, -0.002, -0.012);
    heelCup.castShadow = true;
    ankle.add(heelCup);

    const midUpper = new THREE.Mesh(regGeo(new THREE.CapsuleGeometry(0.043, 0.095, 8, 12)), sneakerUpperMat);
    midUpper.rotation.x = Math.PI / 2;
    midUpper.scale.set(1.02, 1.0, 0.72);
    midUpper.position.set(0, -0.008, 0.055);
    midUpper.castShadow = true;
    ankle.add(midUpper);

    const toeCap = new THREE.Mesh(regGeo(new THREE.SphereGeometry(0.042, 14, 10)), sneakerUpperMat);
    toeCap.scale.set(1.0, 0.56, 1.24);
    toeCap.position.set(0, -0.016, 0.122);
    ankle.add(toeCap);

    const collarRim = new THREE.Mesh(regGeo(new THREE.TorusGeometry(0.039, 0.008, 6, 14)), sneakerAccentMat);
    collarRim.rotation.x = Math.PI / 2 - 0.14;
    collarRim.position.set(0, 0.025, -0.004);
    ankle.add(collarRim);

    const heelTab = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.018, 0.024, 0.01)), sneakerAccentMat);
    heelTab.position.set(0, 0.028, -0.054);
    heelTab.rotation.x = -0.3;
    ankle.add(heelTab);

    for (const lx of [-0.045, 0.045]) {
      const sideStripe = new THREE.Mesh(regGeo(new THREE.BoxGeometry(0.006, 0.012, 0.088)), sneakerAccentMat);
      sideStripe.position.set(lx, -0.008, 0.045);
      sideStripe.rotation.x = 0.12;
      ankle.add(sideStripe);
    }

    const laceGeo = regGeo(new THREE.BoxGeometry(0.048, 0.005, 0.008));
    for (let li = 0; li < 4; li++) {
      const lace = new THREE.Mesh(laceGeo, sneakerMidsoleMat);
      lace.position.set(0, 0.018 - li * 0.006, 0.038 + li * 0.02);
      lace.rotation.x = 0.28;
      ankle.add(lace);
    }

    return { hip, knee, ankle };
  }

  const leftLeg = buildLeg(1);
  const rightLeg = buildLeg(-1);

  const disposeOwnedResources = () => {
    ownedGeometries.forEach((g) => g.dispose());
    ownedTextures.forEach((t) => t.dispose());
    ownedMaterials.forEach((m) => m.dispose());
  };

  const rig: CharacterRig = {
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
    activeGlbRig: null,
    setGlbRig: (glbRig: CharacterGlbRig | null, visible: boolean) => {
      if (rig.activeGlbRig && rig.activeGlbRig !== glbRig) {
        rig.root.remove(rig.activeGlbRig.root);
      }
      rig.activeGlbRig = glbRig;
      if (glbRig) {
        if (glbRig.root.parent !== rig.root) {
          rig.root.add(glbRig.root);
        }
        glbRig.root.visible = visible;
        hips.visible = !visible;
      } else {
        hips.visible = true;
      }
    },
    disposeOwnedResources,
  };

  return rig;
}

/**
 * Applies a pure CharacterPose to the articulated CharacterRig with zero allocations.
 */
export function applyCharacterPose(rig: CharacterRig, pose: CharacterPose): void {
  if (rig.activeGlbRig && rig.activeGlbRig.root.visible) {
    rig.activeGlbRig.applyPose(pose);
    return;
  }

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

  rig.leftShoulder.rotation.set(pose.leftShoulderX, 0, 0.072);
  rig.rightShoulder.rotation.set(pose.rightShoulderX, 0, -0.072);
  rig.leftElbow.rotation.x = pose.leftElbowX;
  rig.rightElbow.rotation.x = pose.rightElbowX;
}
