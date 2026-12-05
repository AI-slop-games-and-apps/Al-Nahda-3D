import * as THREE from 'three';

/**
 * Shared architectural, road, park, and Dubai municipal traffic textures.
 *
 * Building-specific shop fascias and landmark banners do NOT belong here —
 * each BaseBuilding subclass owns its own signage via `ctx.signage`.
 */
export interface BaseTextureSet {
  asphaltMap: THREE.CanvasTexture;
  asphaltBump: THREE.CanvasTexture;
  brickSidewalkMap: THREE.CanvasTexture;
  brickSidewalkBump: THREE.CanvasTexture;
  gravelMap: THREE.CanvasTexture;
  corrugatedMetalMap: THREE.CanvasTexture;
  corrugatedMetalBump: THREE.CanvasTexture;
  stuccoBump: THREE.CanvasTexture;
  mosaicTileMap: THREE.CanvasTexture;
  teakWoodMap: THREE.CanvasTexture;
  wireMeshMap: THREE.CanvasTexture;
  speedSignMap: THREE.CanvasTexture;
  rtaParkingSignMap: THREE.CanvasTexture;
  uaeFlagMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;

  alNoorZigzagMarbleMap: THREE.CanvasTexture;
  darAlSahilPanelMap: THREE.CanvasTexture;
  mashrabiyaLatticeMap: THREE.CanvasTexture;
  chevronSignMap: THREE.CanvasTexture;
  speedBumpSignMap: THREE.CanvasTexture;
  louverDoorMap: THREE.CanvasTexture;
  redGreenSailMap: THREE.CanvasTexture;
  street35SignMap: THREE.CanvasTexture;

  street24SignMap: THREE.CanvasTexture;
  deepExcavationSignMap: THREE.CanvasTexture;
  darkIronLatticeMap: THREE.CanvasTexture;
  podiumMeshGrilleMap: THREE.CanvasTexture;
  alNoorTileGridMap: THREE.CanvasTexture;
  alNoorConservatoryGlassMap: THREE.CanvasTexture;
  alNoorToLetSignMap: THREE.CanvasTexture;
  darAlSahilOchreGridMap: THREE.CanvasTexture;

  parkGreyPaverMap: THREE.CanvasTexture;
  parkTurquoiseTrackMap: THREE.CanvasTexture;
  parkSportsFenceMap: THREE.CanvasTexture;
  parkMulchSoilMap: THREE.CanvasTexture;

  blackWhiteCurbMap: THREE.CanvasTexture;
  terracottaRoofTileMap: THREE.CanvasTexture;
  p526WoodRailingMap: THREE.CanvasTexture;
  p531BrownStoneMap: THREE.CanvasTexture;
  jabriGraniteMap: THREE.CanvasTexture;
  yieldSignMap: THREE.CanvasTexture;

  street26CommunitySignMap: THREE.CanvasTexture;
  street25CommunitySignMap: THREE.CanvasTexture;
  stopSignMap: THREE.CanvasTexture;
  speed60SignMap: THREE.CanvasTexture;
  boulevardBillboardMap: THREE.CanvasTexture;

  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(
  canvas: HTMLCanvasElement,
  isColor: boolean,
  anisotropy: number,
  repeatX = 1,
  repeatY = 1,
  clamp = false,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.wrapS = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.wrapT = clamp ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = anisotropy;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function fillImageDataRect(
  data: Uint8ClampedArray,
  canvasW: number,
  canvasH: number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  r: number,
  g: number,
  b: number,
): void {
  const sx = Math.max(0, x0 | 0);
  const sy = Math.max(0, y0 | 0);
  const ex = Math.min(canvasW, (x0 + w) | 0);
  const ey = Math.min(canvasH, (y0 + h) | 0);
  for (let py = sy; py < ey; py++) {
    let idx = (py * canvasW + sx) * 4;
    for (let px = sx; px < ex; px++) {
      data[idx] = r;
      data[idx + 1] = g;
      data[idx + 2] = b;
      data[idx + 3] = 255;
      idx += 4;
    }
  }
}

function blendImageDataRect(
  data: Uint8ClampedArray,
  canvasW: number,
  canvasH: number,
  x0: number,
  y0: number,
  w: number,
  h: number,
  r: number,
  g: number,
  b: number,
  alpha: number,
): void {
  const sx = Math.max(0, x0 | 0);
  const sy = Math.max(0, y0 | 0);
  const ex = Math.min(canvasW, (x0 + w) | 0);
  const ey = Math.min(canvasH, (y0 + h) | 0);
  const inv = 1 - alpha;
  for (let py = sy; py < ey; py++) {
    let idx = (py * canvasW + sx) * 4;
    for (let px = sx; px < ex; px++) {
      data[idx] = (r * alpha + data[idx] * inv + 0.5) | 0;
      data[idx + 1] = (g * alpha + data[idx + 1] * inv + 0.5) | 0;
      data[idx + 2] = (b * alpha + data[idx + 2] * inv + 0.5) | 0;
      data[idx + 3] = 255;
      idx += 4;
    }
  }
}

export function createBaseTextures(maxAnisotropy: number): BaseTextureSet {
  const aniso = Math.min(8, Math.max(1, maxAnisotropy));
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  // 1. Sun-bleached Dubai Asphalt Road (albedo + bump)
  const [asphaltC, asphaltCtx] = makeCanvas(512, 512);
  const [asphaltBumpC, asphaltBumpCtx] = makeCanvas(512, 512);
  asphaltCtx.fillStyle = '#5c5f63';
  asphaltCtx.fillRect(0, 0, 512, 512);
  asphaltBumpCtx.fillStyle = '#808080';
  asphaltBumpCtx.fillRect(0, 0, 512, 512);

  const tireGrad = asphaltCtx.createLinearGradient(0, 0, 512, 0);
  tireGrad.addColorStop(0.0, 'rgba(190,178,158,0.22)');
  tireGrad.addColorStop(0.14, 'rgba(55,58,62,0.16)');
  tireGrad.addColorStop(0.28, 'rgba(42,45,48,0.22)');
  tireGrad.addColorStop(0.5, 'rgba(110,112,114,0.06)');
  tireGrad.addColorStop(0.72, 'rgba(42,45,48,0.22)');
  tireGrad.addColorStop(0.86, 'rgba(55,58,62,0.16)');
  tireGrad.addColorStop(1.0, 'rgba(190,178,158,0.22)');
  asphaltCtx.fillStyle = tireGrad;
  asphaltCtx.fillRect(0, 0, 512, 512);

  const randAsphalt = seededRand(101);
  const asphaltImg = asphaltCtx.getImageData(0, 0, 512, 512);
  const asphaltBumpImg = asphaltBumpCtx.getImageData(0, 0, 512, 512);
  const asphaltData = asphaltImg.data;
  const asphaltBumpData = asphaltBumpImg.data;
  for (let i = 0; i < 9000; i++) {
    const x = randAsphalt() * 512;
    const y = randAsphalt() * 512;
    const v = (72 + randAsphalt() * 56) | 0;
    blendImageDataRect(asphaltData, 512, 512, x, y, 2, 2, v, v, v - 2, 0.34);
    const b = (90 + randAsphalt() * 80) | 0;
    fillImageDataRect(asphaltBumpData, 512, 512, x, y, 2, 2, b, b, b);
  }
  asphaltCtx.putImageData(asphaltImg, 0, 0);
  asphaltBumpCtx.putImageData(asphaltBumpImg, 0, 0);

  asphaltCtx.fillStyle = 'rgba(232, 224, 198, 0.72)';
  asphaltCtx.fillRect(251, 36, 10, 170);
  asphaltCtx.fillRect(251, 290, 10, 170);

  asphaltCtx.fillStyle = 'rgba(235, 232, 222, 0.45)';
  asphaltCtx.fillRect(18, 0, 6, 512);
  asphaltCtx.fillRect(488, 0, 6, 512);

  const asphaltMap = track(finalizeTexture(asphaltC, true, aniso, 1, 14));
  const asphaltBump = track(finalizeTexture(asphaltBumpC, false, aniso, 1, 14));

  // 2. Dubai Red-Terracotta & Grey Interlocking Brick Sidewalk
  const [brickC, brickCtx] = makeCanvas(256, 256);
  const [brickBumpC, brickBumpCtx] = makeCanvas(256, 256);
  brickCtx.fillStyle = '#7f6960';
  brickCtx.fillRect(0, 0, 256, 256);
  brickBumpCtx.fillStyle = '#383838';
  brickBumpCtx.fillRect(0, 0, 256, 256);

  const randBrick = seededRand(202);
  const rows = 16;
  const cols = 8;
  const bw = 256 / cols;
  const bh = 256 / rows;
  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (bw / 2);
    for (let c = -1; c <= cols; c++) {
      const bx = c * bw + offset;
      const by = r * bh;
      const isWarm = (r + c) % 5 !== 0;
      const jitter = (randBrick() - 0.5) * 16;
      const rr = Math.min(255, Math.max(0, (isWarm ? 172 : 158) + jitter));
      const gg = Math.min(255, Math.max(0, (isWarm ? 122 : 144) + jitter));
      const bb = Math.min(255, Math.max(0, (isWarm ? 108 : 136) + jitter));
      brickCtx.fillStyle = `rgb(${rr | 0},${gg | 0},${bb | 0})`;
      brickCtx.fillRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);

      brickBumpCtx.fillStyle = '#d4d4d4';
      brickBumpCtx.fillRect(bx + 2, by + 2, bw - 4, bh - 4);
    }
  }
  const brickSidewalkMap = track(finalizeTexture(brickC, true, aniso, 2, 22));
  const brickSidewalkBump = track(finalizeTexture(brickBumpC, false, aniso, 2, 22));

  // 3. Sandy Construction Gravel Yard
  const [gravC, gravCtx] = makeCanvas(256, 256);
  gravCtx.fillStyle = '#c8b89b';
  gravCtx.fillRect(0, 0, 256, 256);
  const randGrav = seededRand(303);
  const gravImg = gravCtx.getImageData(0, 0, 256, 256);
  const gravData = gravImg.data;
  for (let i = 0; i < 6000; i++) {
    const x = randGrav() * 256;
    const y = randGrav() * 256;
    const tone = randGrav();
    if (tone > 0.65) {
      fillImageDataRect(gravData, 256, 256, x, y, 2, 2, 223, 211, 186);
    } else if (tone > 0.3) {
      fillImageDataRect(gravData, 256, 256, x, y, 2, 2, 183, 165, 136);
    } else {
      fillImageDataRect(gravData, 256, 256, x, y, 2, 2, 156, 140, 114);
    }
  }
  gravCtx.putImageData(gravImg, 0, 0);
  const gravelMap = track(finalizeTexture(gravC, true, aniso, 8, 12));

  // 4. Corrugated Galvanized Construction Hoarding Fence
  const [corrC, corrCtx] = makeCanvas(256, 256);
  const [corrBumpC, corrBumpCtx] = makeCanvas(256, 256);
  for (let x = 0; x < 256; x++) {
    const wave = Math.sin((x / 256) * Math.PI * 2 * 16);
    const lum = Math.round(174 + wave * 24);
    corrCtx.fillStyle = `rgb(${lum},${lum - 2},${lum - 7})`;
    corrCtx.fillRect(x, 0, 1, 256);
    const b = Math.round(128 + wave * 90);
    corrBumpCtx.fillStyle = `rgb(${b},${b},${b})`;
    corrBumpCtx.fillRect(x, 0, 1, 256);
  }
  const dustGrad = corrCtx.createLinearGradient(0, 180, 0, 256);
  dustGrad.addColorStop(0, 'rgba(190,174,146,0)');
  dustGrad.addColorStop(1, 'rgba(190,174,146,0.45)');
  corrCtx.fillStyle = dustGrad;
  corrCtx.fillRect(0, 180, 256, 76);

  const corrugatedMetalMap = track(finalizeTexture(corrC, true, aniso, 12, 1));
  const corrugatedMetalBump = track(finalizeTexture(corrBumpC, false, aniso, 12, 1));

  // 5. Fine Architectural Stucco Bump Map
  const [stuccoC, stuccoCtx] = makeCanvas(256, 256);
  stuccoCtx.fillStyle = '#808080';
  stuccoCtx.fillRect(0, 0, 256, 256);
  const randStucco = seededRand(404);
  const stuccoImg = stuccoCtx.getImageData(0, 0, 256, 256);
  const stuccoData = stuccoImg.data;
  for (let i = 0; i < 6500; i++) {
    const x = randStucco() * 256;
    const y = randStucco() * 256;
    const v = (108 + randStucco() * 44) | 0;
    fillImageDataRect(stuccoData, 256, 256, x, y, 2, 2, v, v, v);
  }
  stuccoCtx.putImageData(stuccoImg, 0, 0);
  const stuccoBump = track(finalizeTexture(stuccoC, false, aniso, 4, 8));

  // 6. Ornate Islamic Mosaic Strip (Jawaher Tower)
  const [mosC, mosCtx] = makeCanvas(256, 512);
  mosCtx.fillStyle = '#d9ccb2';
  mosCtx.fillRect(0, 0, 256, 512);
  mosCtx.strokeStyle = '#335378';
  mosCtx.lineWidth = 10;
  mosCtx.strokeRect(12, 8, 232, 496);
  mosCtx.strokeStyle = '#b98d44';
  mosCtx.lineWidth = 4;
  mosCtx.strokeRect(24, 16, 208, 480);

  for (let row = 0; row < 4; row++) {
    const cy = 64 + row * 128;
    const cx = 128;
    mosCtx.fillStyle = '#24466e';
    mosCtx.beginPath();
    mosCtx.moveTo(cx, cy - 50);
    mosCtx.lineTo(cx + 68, cy);
    mosCtx.lineTo(cx, cy + 50);
    mosCtx.lineTo(cx - 68, cy);
    mosCtx.closePath();
    mosCtx.fill();
    mosCtx.fillStyle = '#2d7d76';
    mosCtx.beginPath();
    mosCtx.arc(cx, cy, 34, 0, Math.PI * 2);
    mosCtx.fill();
    mosCtx.fillStyle = '#d4a64a';
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      mosCtx.beginPath();
      mosCtx.moveTo(cx, cy);
      mosCtx.lineTo(cx + Math.cos(a - 0.2) * 18, cy + Math.sin(a - 0.2) * 18);
      mosCtx.lineTo(cx + Math.cos(a) * 32, cy + Math.sin(a) * 32);
      mosCtx.lineTo(cx + Math.cos(a + 0.2) * 18, cy + Math.sin(a + 0.2) * 18);
      mosCtx.closePath();
      mosCtx.fill();
    }
    mosCtx.fillStyle = '#f5eedc';
    mosCtx.beginPath();
    mosCtx.arc(cx, cy, 10, 0, Math.PI * 2);
    mosCtx.fill();
  }
  const mosaicTileMap = track(finalizeTexture(mosC, true, aniso, 1, 5));

  // 7. Warm Teak Wood Slats
  const [teakC, teakCtx] = makeCanvas(256, 256);
  teakCtx.fillStyle = '#7e3e1f';
  teakCtx.fillRect(0, 0, 256, 256);
  const randTeak = seededRand(505);
  for (let i = 0; i < 8; i++) {
    const x = i * 32;
    const tone = Math.round((randTeak() - 0.5) * 26);
    teakCtx.fillStyle = `rgb(${138 + tone},${68 + Math.round(tone * 0.5)},${35 + Math.round(tone * 0.3)})`;
    teakCtx.fillRect(x + 2, 0, 28, 256);
    teakCtx.fillStyle = '#3c1b0d';
    teakCtx.fillRect(x, 0, 2, 256);
  }
  const teakWoodMap = track(finalizeTexture(teakC, true, aniso, 2, 1));

  // 8. Expanded Metal Wire Mesh
  const [meshC, meshCtx] = makeCanvas(128, 128);
  meshCtx.fillStyle = '#25292e';
  meshCtx.fillRect(0, 0, 128, 128);
  meshCtx.strokeStyle = '#9aa3ad';
  meshCtx.lineWidth = 2;
  for (let i = -128; i < 256; i += 14) {
    meshCtx.beginPath();
    meshCtx.moveTo(i, 0);
    meshCtx.lineTo(i + 128, 128);
    meshCtx.stroke();
    meshCtx.beginPath();
    meshCtx.moveTo(i + 128, 0);
    meshCtx.lineTo(i, 128);
    meshCtx.stroke();
  }
  const wireMeshMap = track(finalizeTexture(meshC, true, aniso, 3, 2));

  // 9. Dubai "20 / خفف السرعة / Reduce Speed"
  const [spdC, spdCtx] = makeCanvas(256, 320);
  spdCtx.fillStyle = '#d9ef33';
  spdCtx.fillRect(0, 0, 256, 320);
  spdCtx.strokeStyle = '#1d221c';
  spdCtx.lineWidth = 8;
  spdCtx.strokeRect(8, 8, 240, 304);
  spdCtx.fillStyle = '#e7f558';
  spdCtx.beginPath();
  spdCtx.arc(128, 92, 62, 0, Math.PI * 2);
  spdCtx.fill();
  spdCtx.strokeStyle = '#d12626';
  spdCtx.lineWidth = 14;
  spdCtx.stroke();
  spdCtx.fillStyle = '#141715';
  spdCtx.font = '700 62px sans-serif';
  spdCtx.textAlign = 'center';
  spdCtx.textBaseline = 'middle';
  spdCtx.fillText('20', 128, 96);
  spdCtx.font = '700 34px serif';
  spdCtx.fillText('خفف السرعة', 128, 206);
  spdCtx.font = '700 28px sans-serif';
  spdCtx.fillText('Reduce Speed', 128, 260);
  const speedSignMap = track(finalizeTexture(spdC, true, aniso, 1, 1, true));

  // 10. Dubai RTA Blue Paid Parking Sign ("P 241C")
  const [rtaC, rtaCtx] = makeCanvas(160, 240);
  rtaCtx.fillStyle = '#f3f5f7';
  rtaCtx.fillRect(0, 0, 160, 240);
  rtaCtx.fillStyle = '#185499';
  rtaCtx.fillRect(10, 10, 140, 130);
  rtaCtx.fillStyle = '#ffffff';
  rtaCtx.font = '700 92px sans-serif';
  rtaCtx.textAlign = 'center';
  rtaCtx.textBaseline = 'middle';
  rtaCtx.fillText('P', 80, 78);
  rtaCtx.fillStyle = '#d96926';
  rtaCtx.fillRect(10, 148, 140, 28);
  rtaCtx.fillStyle = '#1f2937';
  rtaCtx.font = '700 24px sans-serif';
  rtaCtx.fillText('241C', 80, 206);
  const rtaParkingSignMap = track(finalizeTexture(rtaC, true, aniso, 1, 1, true));

  // 11. UAE Flag Texture
  const [flagC, flagCtx] = makeCanvas(256, 128);
  flagCtx.fillStyle = '#00732f';
  flagCtx.fillRect(64, 0, 192, 43);
  flagCtx.fillStyle = '#ffffff';
  flagCtx.fillRect(64, 43, 192, 42);
  flagCtx.fillStyle = '#111111';
  flagCtx.fillRect(64, 85, 192, 43);
  flagCtx.fillStyle = '#ce1126';
  flagCtx.fillRect(0, 0, 64, 128);
  const uaeFlagMap = track(finalizeTexture(flagC, true, aniso, 1, 1, true));

  // 12. Soft Radial Contact Shadow Disc
  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  shGrad.addColorStop(0, 'rgba(10, 14, 22, 0.65)');
  shGrad.addColorStop(0.55, 'rgba(10, 14, 22, 0.30)');
  shGrad.addColorStop(1, 'rgba(10, 14, 22, 0.0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = track(finalizeTexture(shC, true, 1, 1, 1, true));

  // 13. Ochre-Gold & Black Jagged Zigzag Marble Lobby Wall
  const [zigC, zigCtx] = makeCanvas(512, 256);
  zigCtx.fillStyle = '#d39d4e';
  zigCtx.fillRect(0, 0, 512, 256);
  const randZig = seededRand(612);
  for (let i = 0; i < 60; i++) {
    zigCtx.strokeStyle = 'rgba(255,232,175,0.22)';
    zigCtx.lineWidth = 2;
    zigCtx.beginPath();
    const x0 = randZig() * 512;
    zigCtx.moveTo(x0, 0);
    zigCtx.lineTo(x0 + (randZig() - 0.5) * 90, 170);
    zigCtx.stroke();
  }
  zigCtx.fillStyle = '#1b1713';
  zigCtx.beginPath();
  zigCtx.moveTo(0, 256);
  zigCtx.lineTo(0, 172);
  const teeth = 8;
  const stepW = 512 / teeth;
  for (let i = 0; i < teeth; i++) {
    zigCtx.lineTo(i * stepW + stepW * 0.5, 118);
    zigCtx.lineTo((i + 1) * stepW, 172);
  }
  zigCtx.lineTo(512, 256);
  zigCtx.closePath();
  zigCtx.fill();
  for (let i = 0; i < 500; i++) {
    zigCtx.fillStyle = 'rgba(218,170,92,0.38)';
    zigCtx.fillRect(randZig() * 512, 130 + randZig() * 126, 3, 2);
  }
  const alNoorZigzagMarbleMap = track(finalizeTexture(zigC, true, aniso, 1, 1, true));

  // 14. Champagne-Gold Gridded Aluminum Podium Cladding
  const [dasC, dasCtx] = makeCanvas(256, 256);
  dasCtx.fillStyle = '#dfd2b2';
  dasCtx.fillRect(0, 0, 256, 256);
  dasCtx.strokeStyle = '#9c8e72';
  dasCtx.lineWidth = 3;
  for (let x = 0; x <= 256; x += 64) {
    dasCtx.beginPath();
    dasCtx.moveTo(x, 0);
    dasCtx.lineTo(x, 256);
    dasCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 64) {
    dasCtx.beginPath();
    dasCtx.moveTo(0, y);
    dasCtx.lineTo(256, y);
    dasCtx.stroke();
  }
  const darAlSahilPanelMap = track(finalizeTexture(dasC, true, aniso, 4, 2));

  // 15. White Geometric Mashrabiya Lattice Vents
  const [mashC, mashCtx] = makeCanvas(256, 128);
  mashCtx.fillStyle = '#2f2720';
  mashCtx.fillRect(0, 0, 256, 128);
  mashCtx.strokeStyle = '#ece5d8';
  mashCtx.lineWidth = 4;
  for (let x = 0; x <= 256; x += 24) {
    for (let y = 0; y <= 128; y += 24) {
      mashCtx.strokeRect(x + 3, y + 3, 18, 18);
      mashCtx.beginPath();
      mashCtx.moveTo(x + 12, y);
      mashCtx.lineTo(x + 24, y + 12);
      mashCtx.lineTo(x + 12, y + 24);
      mashCtx.lineTo(x, y + 12);
      mashCtx.closePath();
      mashCtx.stroke();
    }
  }
  const mashrabiyaLatticeMap = track(finalizeTexture(mashC, true, aniso, 3, 1));

  // 16. Red & White Road Chevron Sign
  const [chevC, chevCtx] = makeCanvas(512, 128);
  chevCtx.fillStyle = '#f4f4f2';
  chevCtx.fillRect(0, 0, 512, 128);
  chevCtx.fillStyle = '#d93829';
  for (let i = 0; i < 6; i++) {
    const x = i * 86 + 12;
    chevCtx.beginPath();
    chevCtx.moveTo(x + 42, 0);
    chevCtx.lineTo(x + 74, 0);
    chevCtx.lineTo(x + 34, 64);
    chevCtx.lineTo(x + 74, 128);
    chevCtx.lineTo(x + 42, 128);
    chevCtx.lineTo(x + 2, 64);
    chevCtx.closePath();
    chevCtx.fill();
  }
  const chevronSignMap = track(finalizeTexture(chevC, true, aniso, 1, 1, true));

  // 17. Triangular Speed Bump Warning Sign
  const [bumpC, bumpCtx] = makeCanvas(256, 256);
  bumpCtx.fillStyle = '#f4f4f2';
  bumpCtx.fillRect(0, 0, 256, 256);
  bumpCtx.strokeStyle = '#d62828';
  bumpCtx.lineWidth = 22;
  bumpCtx.beginPath();
  bumpCtx.moveTo(128, 22);
  bumpCtx.lineTo(234, 228);
  bumpCtx.lineTo(22, 228);
  bumpCtx.closePath();
  bumpCtx.stroke();
  bumpCtx.fillStyle = '#181a1c';
  bumpCtx.fillRect(62, 184, 132, 14);
  bumpCtx.beginPath();
  bumpCtx.arc(128, 186, 32, Math.PI, 0);
  bumpCtx.fill();
  const speedBumpSignMap = track(finalizeTexture(bumpC, true, aniso, 1, 1, true));

  // 18. White Electrical Substation Louver Doors
  const [louvC, louvCtx] = makeCanvas(256, 256);
  louvCtx.fillStyle = '#e7e8ea';
  louvCtx.fillRect(0, 0, 256, 256);
  louvCtx.strokeStyle = '#9aa0a8';
  louvCtx.lineWidth = 4;
  louvCtx.strokeRect(4, 4, 248, 248);
  louvCtx.fillStyle = '#b4b9c0';
  for (let y = 16; y < 244; y += 12) {
    louvCtx.fillRect(14, y, 228, 5);
  }
  louvCtx.strokeStyle = '#6f757d';
  louvCtx.lineWidth = 5;
  louvCtx.beginPath();
  louvCtx.moveTo(128, 4);
  louvCtx.lineTo(128, 252);
  louvCtx.stroke();
  const louverDoorMap = track(finalizeTexture(louvC, true, aniso, 2, 1));

  // 19. Red & Green Striped School Courtyard Tensile Canopy
  const [rgC, rgCtx] = makeCanvas(256, 256);
  const stripeH = 32;
  for (let y = 0; y < 256; y += stripeH) {
    rgCtx.fillStyle = (y / stripeH) % 2 === 0 ? '#b82422' : '#1b6d3c';
    rgCtx.fillRect(0, y, 256, stripeH);
    rgCtx.fillStyle = 'rgba(0,0,0,0.08)';
    rgCtx.fillRect(0, y + stripeH - 3, 256, 3);
  }
  const redGreenSailMap = track(finalizeTexture(rgC, true, aniso, 2, 2));

  // 20. Bilingual Dubai Street 35 Signpost
  const [st35C, st35Ctx] = makeCanvas(512, 192);
  st35Ctx.fillStyle = '#f3f5f8';
  st35Ctx.fillRect(0, 0, 512, 192);
  st35Ctx.strokeStyle = '#1e293b';
  st35Ctx.lineWidth = 8;
  st35Ctx.strokeRect(6, 6, 500, 180);
  st35Ctx.fillStyle = '#15549a';
  st35Ctx.fillRect(10, 10, 492, 34);
  st35Ctx.fillStyle = '#ffffff';
  st35Ctx.font = 'bold 20px sans-serif';
  st35Ctx.textAlign = 'center';
  st35Ctx.fillText('AL NAHDA SECOND  ·  النهدة الثانية', 256, 34);
  st35Ctx.fillStyle = '#111827';
  st35Ctx.font = 'bold 46px sans-serif';
  st35Ctx.fillText('35  شارع  |  Street 35', 256, 106);
  st35Ctx.fillStyle = '#334155';
  st35Ctx.font = 'bold 30px sans-serif';
  st35Ctx.fillText('26  شارع  ·  Street 26  ·  241C', 256, 158);
  const street35SignMap = track(finalizeTexture(st35C, true, aniso, 1, 1, true));

  // 21. Bilingual Dubai Street 24 Signpost
  const [st24C, st24Ctx] = makeCanvas(512, 192);
  st24Ctx.fillStyle = '#f3f5f8';
  st24Ctx.fillRect(0, 0, 512, 192);
  st24Ctx.strokeStyle = '#1e293b';
  st24Ctx.lineWidth = 8;
  st24Ctx.strokeRect(6, 6, 500, 180);
  st24Ctx.fillStyle = '#15549a';
  st24Ctx.fillRect(10, 10, 492, 34);
  st24Ctx.fillStyle = '#ffffff';
  st24Ctx.font = 'bold 20px sans-serif';
  st24Ctx.textAlign = 'center';
  st24Ctx.fillText('AL NAHDA 2  ·  النهدة 2', 256, 34);
  st24Ctx.fillStyle = '#111827';
  st24Ctx.font = 'bold 50px sans-serif';
  st24Ctx.fillText('24  شارع  |  Street 24', 256, 108);
  st24Ctx.fillStyle = '#334155';
  st24Ctx.font = 'bold 28px sans-serif';
  st24Ctx.fillText('19A St Junction  ·  241', 256, 158);
  const street24SignMap = track(finalizeTexture(st24C, true, aniso, 1, 1, true));

  // 22. Yellow "Deep Excavation" Sign
  const [deC, deCtx] = makeCanvas(256, 160);
  deCtx.fillStyle = '#facc15';
  deCtx.fillRect(0, 0, 256, 160);
  deCtx.strokeStyle = '#111827';
  deCtx.lineWidth = 8;
  deCtx.strokeRect(8, 8, 240, 144);
  deCtx.fillStyle = '#111827';
  deCtx.font = 'bold 34px sans-serif';
  deCtx.textAlign = 'center';
  deCtx.fillText('حفريات عميقة', 128, 68);
  deCtx.font = 'bold 26px sans-serif';
  deCtx.fillText('Deep Excavation', 128, 118);
  const deepExcavationSignMap = track(finalizeTexture(deC, true, aniso, 1, 1, true));

  // 23. Dark Bronze-Charcoal Ornamental X-Lattice Balcony Railing
  const [diC, diCtx] = makeCanvas(256, 128);
  diCtx.fillStyle = '#d8cbb7';
  diCtx.fillRect(0, 0, 256, 128);
  diCtx.strokeStyle = '#252629';
  diCtx.lineWidth = 7;
  diCtx.strokeRect(4, 6, 248, 116);
  for (let x = 0; x <= 256; x += 32) {
    diCtx.lineWidth = 5;
    diCtx.beginPath();
    diCtx.moveTo(x, 6);
    diCtx.lineTo(x, 122);
    diCtx.stroke();
    if (x < 256) {
      diCtx.lineWidth = 4;
      diCtx.beginPath();
      diCtx.moveTo(x, 16);
      diCtx.lineTo(x + 32, 112);
      diCtx.moveTo(x + 32, 16);
      diCtx.lineTo(x, 112);
      diCtx.stroke();
    }
  }
  diCtx.lineWidth = 8;
  diCtx.beginPath();
  diCtx.moveTo(0, 12);
  diCtx.lineTo(256, 12);
  diCtx.moveTo(0, 116);
  diCtx.lineTo(256, 116);
  diCtx.stroke();
  const darkIronLatticeMap = track(finalizeTexture(diC, true, aniso, 4, 1));

  // 24. Perforated Metal Parking Podium Ventilation Grille
  const [pmC, pmCtx] = makeCanvas(128, 128);
  pmCtx.fillStyle = '#ddd3c2';
  pmCtx.fillRect(0, 0, 128, 128);
  pmCtx.fillStyle = '#5a554c';
  for (let y = 8; y < 124; y += 12) {
    for (let x = 8; x < 124; x += 12) {
      pmCtx.fillRect(x, y, 6, 6);
    }
  }
  pmCtx.strokeStyle = '#ede6da';
  pmCtx.lineWidth = 8;
  pmCtx.strokeRect(4, 4, 120, 120);
  const podiumMeshGrilleMap = track(finalizeTexture(pmC, true, aniso, 2, 1));

  // 25. Warm Off-White / Pale Ivory Square Composite Tile Panel Grid
  const [tgC, tgCtx] = makeCanvas(256, 256);
  tgCtx.fillStyle = '#ece8df';
  tgCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const shade = ((row * 7 + col * 13) % 5) - 2;
      const v = 234 + shade * 2;
      tgCtx.fillStyle = `rgb(${v}, ${v - 4}, ${v - 11})`;
      tgCtx.fillRect(col * 32 + 1, row * 32 + 1, 30, 30);
    }
  }
  tgCtx.strokeStyle = 'rgba(120, 114, 104, 0.34)';
  tgCtx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    tgCtx.beginPath();
    tgCtx.moveTo(i, 0);
    tgCtx.lineTo(i, 256);
    tgCtx.moveTo(0, i);
    tgCtx.lineTo(256, i);
    tgCtx.stroke();
  }
  const alNoorTileGridMap = track(finalizeTexture(tgC, true, aniso, 4, 6));

  // 26. Gridded Blue-Teal Glass Drum Conservatory Texture
  const [cgC, cgCtx] = makeCanvas(256, 256);
  const cgGrad = cgCtx.createLinearGradient(0, 0, 0, 256);
  cgGrad.addColorStop(0, '#3e6274');
  cgGrad.addColorStop(0.5, '#2b4a59');
  cgGrad.addColorStop(1, '#1e3642');
  cgCtx.fillStyle = cgGrad;
  cgCtx.fillRect(0, 0, 256, 256);
  cgCtx.strokeStyle = '#d4dce0';
  cgCtx.lineWidth = 5;
  for (let x = 0; x <= 256; x += 32) {
    cgCtx.beginPath();
    cgCtx.moveTo(x, 0);
    cgCtx.lineTo(x, 256);
    cgCtx.stroke();
  }
  for (let y = 0; y <= 256; y += 42) {
    cgCtx.beginPath();
    cgCtx.moveTo(0, y);
    cgCtx.lineTo(256, y);
    cgCtx.stroke();
  }
  const alNoorConservatoryGlassMap = track(finalizeTexture(cgC, true, aniso, 2, 1));

  // 27. Shared Dubai "TO LET" Leasing Plaque
  const [tlC, tlCtx] = makeCanvas(256, 128);
  tlCtx.fillStyle = '#f8f6f0';
  tlCtx.fillRect(0, 0, 256, 128);
  tlCtx.strokeStyle = '#475569';
  tlCtx.lineWidth = 5;
  tlCtx.strokeRect(5, 5, 246, 118);
  tlCtx.fillStyle = '#1e293b';
  tlCtx.font = 'bold 46px sans-serif';
  tlCtx.textAlign = 'center';
  tlCtx.fillText('TO LET', 128, 66);
  tlCtx.fillStyle = '#475569';
  tlCtx.font = 'bold 20px monospace';
  tlCtx.fillText('056-7888785 · 04-266', 128, 104);
  const alNoorToLetSignMap = track(finalizeTexture(tlC, true, aniso, 1, 1, true));

  // 28. Warm Golden-Ochre Panel Grid Stucco
  const [ocC, ocCtx] = makeCanvas(256, 256);
  ocCtx.fillStyle = '#d3bf8a';
  ocCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const n = ((row * 11 + col * 5) % 5) - 2;
      ocCtx.fillStyle = `rgb(${211 + n * 3}, ${191 + n * 3}, ${138 + n * 2})`;
      ocCtx.fillRect(col * 32 + 1, row * 32 + 1, 30, 30);
    }
  }
  ocCtx.strokeStyle = 'rgba(130, 110, 68, 0.28)';
  ocCtx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    ocCtx.beginPath();
    ocCtx.moveTo(i, 0);
    ocCtx.lineTo(i, 256);
    ocCtx.moveTo(0, i);
    ocCtx.lineTo(256, i);
    ocCtx.stroke();
  }
  const darAlSahilOchreGridMap = track(finalizeTexture(ocC, true, aniso, 3, 5));

  // 29. Light-Grey Checkerboard Concrete Promenade Pavers (Al Nahda Community Park)
  const [ppC, ppCtx] = makeCanvas(256, 256);
  ppCtx.fillStyle = '#c8ccce';
  ppCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const isLight = (row + col) % 2 === 0;
      const jitter = ((row * 13 + col * 7) % 5) - 2;
      const base = isLight ? 214 : 186;
      const v = base + jitter * 2;
      ppCtx.fillStyle = `rgb(${v}, ${v + 1}, ${v + 2})`;
      ppCtx.fillRect(col * 32 + 1, row * 32 + 1, 30, 30);
    }
  }
  ppCtx.strokeStyle = 'rgba(110, 118, 124, 0.28)';
  ppCtx.lineWidth = 1.5;
  for (let i = 0; i <= 256; i += 32) {
    ppCtx.beginPath();
    ppCtx.moveTo(i, 0);
    ppCtx.lineTo(i, 256);
    ppCtx.moveTo(0, i);
    ppCtx.lineTo(256, i);
    ppCtx.stroke();
  }
  const parkGreyPaverMap = track(finalizeTexture(ppC, true, aniso, 0.28, 0.28));

  // 30. Turquoise-Cyan EPDM Jogging & Cycling Track
  const [ptC, ptCtx] = makeCanvas(256, 256);
  ptCtx.fillStyle = '#38a6b8';
  ptCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const x = (i * 59) % 256;
    const y = (i * 97) % 256;
    ptCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(18,74,86,0.10)';
    ptCtx.fillRect(x, y, 2, 2);
  }
  ptCtx.fillStyle = '#eef8fa';
  ptCtx.fillRect(6, 0, 8, 256);
  ptCtx.fillRect(242, 0, 8, 256);
  ptCtx.fillRect(125, 0, 6, 256);
  ptCtx.fillStyle = '#f2fbfc';
  for (let cy = 32; cy < 256; cy += 64) {
    for (let k = 0; k < 3; k++) {
      const yy = cy + k * 14;
      ptCtx.beginPath();
      ptCtx.moveTo(166, yy + 10);
      ptCtx.lineTo(186, yy);
      ptCtx.lineTo(206, yy + 10);
      ptCtx.lineTo(199, yy + 14);
      ptCtx.lineTo(186, yy + 7);
      ptCtx.lineTo(173, yy + 14);
      ptCtx.closePath();
      ptCtx.fill();
    }
  }
  const parkTurquoiseTrackMap = track(finalizeTexture(ptC, true, aniso, 1, 16));

  // 31. Dark-Teal Chain-Link Sports Court Fence Mesh
  const [pfC, pfCtx] = makeCanvas(128, 128);
  pfCtx.clearRect(0, 0, 128, 128);
  pfCtx.strokeStyle = '#2b6b64';
  pfCtx.lineWidth = 3.2;
  for (let i = -128; i <= 256; i += 16) {
    pfCtx.beginPath();
    pfCtx.moveTo(i, 0);
    pfCtx.lineTo(i + 128, 128);
    pfCtx.moveTo(i + 128, 0);
    pfCtx.lineTo(i, 128);
    pfCtx.stroke();
  }
  pfCtx.lineWidth = 2.5;
  for (let y = 0; y <= 128; y += 64) {
    pfCtx.beginPath();
    pfCtx.moveTo(0, y);
    pfCtx.lineTo(128, y);
    pfCtx.stroke();
  }
  const parkSportsFenceMap = track(finalizeTexture(pfC, true, aniso, 8, 2));

  // 32. Warm Landscaped Garden Mulch / Planting Bed Earth Texture
  const [pm2C, pm2Ctx] = makeCanvas(256, 256);
  pm2Ctx.fillStyle = '#9c7e58';
  pm2Ctx.fillRect(0, 0, 256, 256);
  const pm2Img = pm2Ctx.getImageData(0, 0, 256, 256);
  const pm2Data = pm2Img.data;
  const mulchPalette: ReadonlyArray<readonly [number, number, number]> = [
    [123, 95, 61],
    [180, 148, 108],
    [100, 118, 66],
    [140, 111, 75],
  ];
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 131) % 256;
    const w = 2 + (i % 4);
    const h = 2 + ((i * 3) % 3);
    const [r, g, b] = mulchPalette[i & 3];
    fillImageDataRect(pm2Data, 256, 256, x, y, w, h, r, g, b);
  }
  pm2Ctx.putImageData(pm2Img, 0, 0);
  const parkMulchSoilMap = track(finalizeTexture(pm2C, true, aniso, 0.25, 0.25));

  // 33. Dubai Alternating Black-and-White Painted Curbstone
  const [bwcC, bwcCtx] = makeCanvas(256, 64);
  bwcCtx.fillStyle = '#ece9e2';
  bwcCtx.fillRect(0, 0, 128, 64);
  bwcCtx.fillStyle = '#25272b';
  bwcCtx.fillRect(128, 0, 128, 64);
  bwcCtx.fillStyle = 'rgba(0,0,0,0.16)';
  bwcCtx.fillRect(126, 0, 4, 64);
  bwcCtx.fillRect(0, 50, 256, 14);
  const blackWhiteCurbMap = track(finalizeTexture(bwcC, true, aniso, 1, 1));

  // 34. Warm Red-Clay Andalusian Terracotta Barrel Roof Tiles
  const [trtC, trtCtx] = makeCanvas(256, 256);
  trtCtx.fillStyle = '#b45c44';
  trtCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    for (let col = 0; col < 8; col++) {
      const x = col * 32;
      const tileGrad = trtCtx.createLinearGradient(x, y, x + 32, y);
      tileGrad.addColorStop(0, '#8d3f2c');
      tileGrad.addColorStop(0.45, '#cc7359');
      tileGrad.addColorStop(1, '#7a3322');
      trtCtx.fillStyle = tileGrad;
      trtCtx.fillRect(x + 1, y + 1, 30, 29);
    }
    trtCtx.fillStyle = 'rgba(50, 20, 14, 0.35)';
    trtCtx.fillRect(0, y + 29, 256, 3);
  }
  const terracottaRoofTileMap = track(finalizeTexture(trtC, true, aniso, 4, 1));

  // 35. Warm Terracotta-Brown Ornamental Geometric Balcony Railing
  const [p526rC, p526rCtx] = makeCanvas(256, 128);
  p526rCtx.fillStyle = '#3b2b23';
  p526rCtx.fillRect(0, 0, 256, 128);
  p526rCtx.strokeStyle = '#a85a3a';
  p526rCtx.lineWidth = 8;
  p526rCtx.strokeRect(4, 6, 248, 116);
  for (let x = 0; x < 256; x += 32) {
    p526rCtx.lineWidth = 5;
    p526rCtx.strokeRect(x + 3, 12, 26, 104);
    p526rCtx.beginPath();
    p526rCtx.moveTo(x + 3, 12);
    p526rCtx.lineTo(x + 29, 116);
    p526rCtx.moveTo(x + 29, 12);
    p526rCtx.lineTo(x + 3, 116);
    p526rCtx.stroke();
  }
  const p526WoodRailingMap = track(finalizeTexture(p526rC, true, aniso, 3, 1));

  // 36. Warm Grooved Terracotta-Brown Stone Podium Cladding
  const [p531sC, p531sCtx] = makeCanvas(256, 256);
  p531sCtx.fillStyle = '#9c785c';
  p531sCtx.fillRect(0, 0, 256, 256);
  for (let row = 0; row < 8; row++) {
    const y = row * 32;
    for (let col = 0; col < 4; col++) {
      const x = col * 64 + (row % 2) * 32;
      const shade = ((row * 7 + col * 11) % 5) - 2;
      p531sCtx.fillStyle = `rgb(${156 + shade * 5}, ${120 + shade * 4}, ${92 + shade * 3})`;
      p531sCtx.fillRect(x % 256, y + 2, 62, 28);
    }
    p531sCtx.fillStyle = 'rgba(72, 52, 38, 0.45)';
    p531sCtx.fillRect(0, y, 256, 3);
  }
  const p531BrownStoneMap = track(finalizeTexture(p531sC, true, aniso, 4, 2));

  // 37. Speckled Brown-Gold & Charcoal Banded Polished Granite
  const [jgC, jgCtx] = makeCanvas(256, 256);
  jgCtx.fillStyle = '#92724e';
  jgCtx.fillRect(0, 0, 256, 256);
  const jgImg = jgCtx.getImageData(0, 0, 256, 256);
  const jgData = jgImg.data;
  const granitePalette: ReadonlyArray<readonly [number, number, number, number]> = [
    [42, 32, 24, 0.55],
    [205, 178, 134, 0.45],
    [116, 86, 54, 0.5],
    [68, 52, 36, 0.42],
  ];
  for (let i = 0; i < 3200; i++) {
    const x = (i * 67) % 256;
    const y = (i * 113) % 256;
    const [r, g, b, a] = granitePalette[i & 3];
    blendImageDataRect(jgData, 256, 256, x, y, 3, 2, r, g, b, a);
  }
  jgCtx.putImageData(jgImg, 0, 0);
  jgCtx.fillStyle = '#25211e';
  jgCtx.fillRect(0, 32, 256, 28);
  jgCtx.fillRect(0, 152, 256, 28);
  const jabriGraniteMap = track(finalizeTexture(jgC, true, aniso, 3, 1));

  // 38. Dubai Inverted Triangular Yield / Give Way Sign
  const [ysC, ysCtx] = makeCanvas(128, 128);
  ysCtx.clearRect(0, 0, 128, 128);
  ysCtx.beginPath();
  ysCtx.moveTo(8, 12);
  ysCtx.lineTo(120, 12);
  ysCtx.lineTo(64, 118);
  ysCtx.closePath();
  ysCtx.fillStyle = '#f8fafc';
  ysCtx.fill();
  ysCtx.lineWidth = 14;
  ysCtx.strokeStyle = '#dc2626';
  ysCtx.stroke();
  const yieldSignMap = track(finalizeTexture(ysC, true, aniso, 1, 1, true));

  // 39. Dubai Bilingual White Street Sign ("شارع 26 Street | المنطقة 241 COMMUNITY")
  const [s26C, s26Ctx] = makeCanvas(256, 96);
  s26Ctx.fillStyle = '#f8fafc';
  s26Ctx.fillRect(0, 0, 256, 96);
  s26Ctx.lineWidth = 6;
  s26Ctx.strokeStyle = '#0f172a';
  s26Ctx.strokeRect(4, 4, 248, 88);
  s26Ctx.fillStyle = '#0f172a';
  s26Ctx.fillRect(156, 6, 4, 84);
  s26Ctx.font = '700 22px sans-serif';
  s26Ctx.textAlign = 'left';
  s26Ctx.fillText('شارع', 16, 38);
  s26Ctx.font = '700 18px sans-serif';
  s26Ctx.fillText('Street', 16, 72);
  s26Ctx.font = '900 44px sans-serif';
  s26Ctx.textAlign = 'center';
  s26Ctx.fillText('26', 118, 66);
  s26Ctx.font = '700 16px sans-serif';
  s26Ctx.fillText('المنطقة', 206, 30);
  s26Ctx.font = '700 12px sans-serif';
  s26Ctx.fillText('COMMUNITY', 206, 48);
  s26Ctx.font = '900 28px sans-serif';
  s26Ctx.fillText('241', 206, 80);
  const street26CommunitySignMap = track(finalizeTexture(s26C, true, aniso, 1, 1, true));

  // 40. Dubai Bilingual White Street Sign ("شارع 25 Street | المنطقة 241 COMMUNITY")
  const [s25C, s25Ctx] = makeCanvas(256, 96);
  s25Ctx.fillStyle = '#f8fafc';
  s25Ctx.fillRect(0, 0, 256, 96);
  s25Ctx.lineWidth = 6;
  s25Ctx.strokeStyle = '#0f172a';
  s25Ctx.strokeRect(4, 4, 248, 88);
  s25Ctx.fillStyle = '#0f172a';
  s25Ctx.fillRect(156, 6, 4, 84);
  s25Ctx.font = '700 22px sans-serif';
  s25Ctx.textAlign = 'left';
  s25Ctx.fillText('شارع', 16, 38);
  s25Ctx.font = '700 18px sans-serif';
  s25Ctx.fillText('Street', 16, 72);
  s25Ctx.font = '900 44px sans-serif';
  s25Ctx.textAlign = 'center';
  s25Ctx.fillText('25', 118, 66);
  s25Ctx.font = '700 16px sans-serif';
  s25Ctx.fillText('المنطقة', 206, 30);
  s25Ctx.font = '700 12px sans-serif';
  s25Ctx.fillText('COMMUNITY', 206, 48);
  s25Ctx.font = '900 28px sans-serif';
  s25Ctx.fillText('241', 206, 80);
  const street25CommunitySignMap = track(finalizeTexture(s25C, true, aniso, 1, 1, true));

  // 41. Dubai Red Octagonal Bilingual "قف / STOP" Sign
  const [stC, stCtx] = makeCanvas(128, 128);
  stCtx.clearRect(0, 0, 128, 128);
  const rOct = 58;
  stCtx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + Math.PI / 8;
    const ox = 64 + Math.cos(a) * rOct;
    const oy = 64 + Math.sin(a) * rOct;
    if (i === 0) stCtx.moveTo(ox, oy);
    else stCtx.lineTo(ox, oy);
  }
  stCtx.closePath();
  stCtx.fillStyle = '#dc2626';
  stCtx.fill();
  stCtx.lineWidth = 7;
  stCtx.strokeStyle = '#f8fafc';
  stCtx.stroke();
  stCtx.fillStyle = '#ffffff';
  stCtx.textAlign = 'center';
  stCtx.font = '900 28px sans-serif';
  stCtx.fillText('قف', 64, 54);
  stCtx.font = '900 26px sans-serif';
  stCtx.fillText('STOP', 64, 88);
  const stopSignMap = track(finalizeTexture(stC, true, aniso, 1, 1, true));

  // 42. Dubai Circular Red-Border "60" Speed Limit Sign
  const [s60C, s60Ctx] = makeCanvas(128, 128);
  s60Ctx.clearRect(0, 0, 128, 128);
  s60Ctx.beginPath();
  s60Ctx.arc(64, 64, 56, 0, Math.PI * 2);
  s60Ctx.fillStyle = '#f8fafc';
  s60Ctx.fill();
  s60Ctx.lineWidth = 14;
  s60Ctx.strokeStyle = '#dc2626';
  s60Ctx.stroke();
  s60Ctx.fillStyle = '#111827';
  s60Ctx.font = '900 54px sans-serif';
  s60Ctx.textAlign = 'center';
  s60Ctx.textBaseline = 'middle';
  s60Ctx.fillText('60', 64, 66);
  const speed60SignMap = track(finalizeTexture(s60C, true, aniso, 1, 1, true));

  // 43. 19A St Median Roadside Advertising Billboard Poster
  const [bbC, bbCtx] = makeCanvas(192, 256);
  const bbGrad = bbCtx.createLinearGradient(0, 0, 0, 256);
  bbGrad.addColorStop(0, '#c2410c');
  bbGrad.addColorStop(0.55, '#ea580c');
  bbGrad.addColorStop(1, '#7c2d12');
  bbCtx.fillStyle = bbGrad;
  bbCtx.fillRect(0, 0, 192, 256);
  bbCtx.fillStyle = '#fef3c7';
  bbCtx.beginPath();
  bbCtx.arc(96, 118, 54, 0, Math.PI * 2);
  bbCtx.fill();
  bbCtx.fillStyle = '#b45309';
  bbCtx.beginPath();
  bbCtx.arc(96, 118, 38, 0, Math.PI * 2);
  bbCtx.fill();
  bbCtx.fillStyle = '#ffffff';
  bbCtx.font = '900 22px sans-serif';
  bbCtx.textAlign = 'center';
  bbCtx.fillText('AL NAHDA 2', 96, 38);
  bbCtx.fillStyle = '#fde68a';
  bbCtx.font = '800 18px sans-serif';
  bbCtx.fillText('FRESH DAILY', 96, 206);
  bbCtx.fillStyle = '#ffffff';
  bbCtx.font = '700 14px sans-serif';
  bbCtx.fillText('19A ST · DUBAI', 96, 234);
  const boulevardBillboardMap = track(finalizeTexture(bbC, true, aniso, 1, 1, true));

  return {
    asphaltMap,
    asphaltBump,
    brickSidewalkMap,
    brickSidewalkBump,
    gravelMap,
    corrugatedMetalMap,
    corrugatedMetalBump,
    stuccoBump,
    mosaicTileMap,
    teakWoodMap,
    wireMeshMap,
    speedSignMap,
    rtaParkingSignMap,
    uaeFlagMap,
    contactShadowMap,
    alNoorZigzagMarbleMap,
    darAlSahilPanelMap,
    mashrabiyaLatticeMap,
    chevronSignMap,
    speedBumpSignMap,
    louverDoorMap,
    redGreenSailMap,
    street35SignMap,
    street24SignMap,
    deepExcavationSignMap,
    darkIronLatticeMap,
    podiumMeshGrilleMap,
    alNoorTileGridMap,
    alNoorConservatoryGlassMap,
    alNoorToLetSignMap,
    darAlSahilOchreGridMap,
    parkGreyPaverMap,
    parkTurquoiseTrackMap,
    parkSportsFenceMap,
    parkMulchSoilMap,
    blackWhiteCurbMap,
    terracottaRoofTileMap,
    p526WoodRailingMap,
    p531BrownStoneMap,
    jabriGraniteMap,
    yieldSignMap,
    street26CommunitySignMap,
    street25CommunitySignMap,
    stopSignMap,
    speed60SignMap,
    boulevardBillboardMap,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
