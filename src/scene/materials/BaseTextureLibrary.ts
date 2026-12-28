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

  acpPanelBump: THREE.CanvasTexture;
  whiteCompositeGridMap: THREE.CanvasTexture;
  silverCompositeGridMap: THREE.CanvasTexture;
  tealCompositeGridMap: THREE.CanvasTexture;
  tealBalconyGlassMap: THREE.CanvasTexture;
  blueCasementWindowMap: THREE.CanvasTexture;
  greenCasementWindowMap: THREE.CanvasTexture;
  emeraldRibbonGlassMap: THREE.CanvasTexture;
  brownCasementWindowMap: THREE.CanvasTexture;
  sapphireCurtainWallMap: THREE.CanvasTexture;
  weatheredStuccoMap: THREE.CanvasTexture;
  rooftopConcreteMap: THREE.CanvasTexture;
  acCondenserFrontMap: THREE.CanvasTexture;
  rooftopPoolMosaicMap: THREE.CanvasTexture;
  greenBarrelRoofTileMap: THREE.CanvasTexture;
  dubaiLicensePlateMap: THREE.CanvasTexture;
  carGrilleMeshMap: THREE.CanvasTexture;

  rehydrate: () => void;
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

  // 1. Rich Sunlit Dubai Asphalt Road (albedo + bump matching Street 24 reference photos)
  const [asphaltC, asphaltCtx] = makeCanvas(512, 512);
  const [asphaltBumpC, asphaltBumpCtx] = makeCanvas(512, 512);
  asphaltCtx.fillStyle = '#40444a';
  asphaltCtx.fillRect(0, 0, 512, 512);
  asphaltBumpCtx.fillStyle = '#808080';
  asphaltBumpCtx.fillRect(0, 0, 512, 512);

  const tireGrad = asphaltCtx.createLinearGradient(0, 0, 512, 0);
  tireGrad.addColorStop(0.0, 'rgba(182,170,150,0.20)');
  tireGrad.addColorStop(0.14, 'rgba(44,47,52,0.22)');
  tireGrad.addColorStop(0.28, 'rgba(30,33,38,0.28)');
  tireGrad.addColorStop(0.5, 'rgba(84,88,94,0.08)');
  tireGrad.addColorStop(0.72, 'rgba(30,33,38,0.28)');
  tireGrad.addColorStop(0.86, 'rgba(44,47,52,0.22)');
  tireGrad.addColorStop(1.0, 'rgba(182,170,150,0.20)');
  asphaltCtx.fillStyle = tireGrad;
  asphaltCtx.fillRect(0, 0, 512, 512);

  const randAsphalt = seededRand(101);
  const asphaltImg = asphaltCtx.getImageData(0, 0, 512, 512);
  const asphaltBumpImg = asphaltBumpCtx.getImageData(0, 0, 512, 512);
  const asphaltData = asphaltImg.data;
  const asphaltBumpData = asphaltBumpImg.data;
  for (let i = 0; i < 12000; i++) {
    const x = randAsphalt() * 512;
    const y = randAsphalt() * 512;
    const v = (50 + randAsphalt() * 52) | 0;
    blendImageDataRect(asphaltData, 512, 512, x, y, 2, 2, v, v + 1, v + 3, 0.36);
    const b = (84 + randAsphalt() * 88) | 0;
    fillImageDataRect(asphaltBumpData, 512, 512, x, y, 2, 2, b, b, b);
  }
  asphaltCtx.putImageData(asphaltImg, 0, 0);
  asphaltBumpCtx.putImageData(asphaltBumpImg, 0, 0);

  asphaltCtx.fillStyle = 'rgba(236, 232, 218, 0.78)';
  asphaltCtx.fillRect(251, 36, 10, 170);
  asphaltCtx.fillRect(251, 290, 10, 170);

  asphaltCtx.fillStyle = 'rgba(235, 232, 222, 0.44)';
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

  // 5. Multi-Scale Architectural Stucco Plaster Bump Map
  const [stuccoC, stuccoCtx] = makeCanvas(512, 512);
  stuccoCtx.fillStyle = '#808080';
  stuccoCtx.fillRect(0, 0, 512, 512);
  const randStucco = seededRand(404);
  const stuccoImg = stuccoCtx.getImageData(0, 0, 512, 512);
  const stuccoData = stuccoImg.data;
  for (let i = 0; i < 3200; i++) {
    const x = randStucco() * 512;
    const y = randStucco() * 512;
    const v = (114 + randStucco() * 28) | 0;
    blendImageDataRect(stuccoData, 512, 512, x, y, 10, 8, v, v, v, 0.35);
  }
  for (let i = 0; i < 18000; i++) {
    const x = randStucco() * 512;
    const y = randStucco() * 512;
    const v = (100 + randStucco() * 56) | 0;
    fillImageDataRect(stuccoData, 512, 512, x, y, 2, 2, v, v, v);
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

  // 14. Dar Al Sahil Satin Brushed Silver-Grey Metallic ACP Cladding Panel Grid (IMG_20261208_110809 & 110912)
  const [dasC, dasCtx] = makeCanvas(512, 512);
  dasCtx.fillStyle = '#c2c8ce';
  dasCtx.fillRect(0, 0, 512, 512);
  const randDas = seededRand(1408);
  for (let row = 0; row < 10; row++) {
    const py = Math.round((row * 512) / 10);
    const ph = Math.round(((row + 1) * 512) / 10) - py;
    for (let col = 0; col < 5; col++) {
      const px = Math.round((col * 512) / 5);
      const pw = Math.round(((col + 1) * 512) / 5) - px;
      const n = Math.round((randDas() - 0.5) * 10);
      const grad = dasCtx.createLinearGradient(px, py, px, py + ph);
      grad.addColorStop(0, `rgb(${206 + n}, ${211 + n}, ${216 + n})`);
      grad.addColorStop(0.55, `rgb(${195 + n}, ${201 + n}, ${206 + n})`);
      grad.addColorStop(1, `rgb(${184 + n}, ${190 + n}, ${196 + n})`);
      dasCtx.fillStyle = grad;
      dasCtx.fillRect(px + 1, py + 1, pw - 2, ph - 2);
      // Crisp satin aluminum cassette highlight lip & recessed gasket shadow
      dasCtx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      dasCtx.fillRect(px + 2, py + 2, pw - 4, 2);
      dasCtx.fillStyle = 'rgba(38, 44, 52, 0.34)';
      dasCtx.fillRect(px + 2, py + ph - 3, pw - 4, 2);
    }
  }
  // Subtle brushed aluminum micro-sheen
  for (let i = 0; i < 900; i++) {
    const gy = Math.floor(randDas() * 512);
    dasCtx.fillStyle = randDas() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(42,48,56,0.06)';
    dasCtx.fillRect(0, gy, 512, 1);
  }
  dasCtx.strokeStyle = 'rgba(36, 42, 50, 0.88)';
  dasCtx.lineWidth = 3.0;
  for (let col = 0; col <= 5; col++) {
    const x = Math.round((col * 512) / 5);
    dasCtx.beginPath();
    dasCtx.moveTo(x, 0);
    dasCtx.lineTo(x, 512);
    dasCtx.stroke();
  }
  for (let row = 0; row <= 10; row++) {
    const y = Math.round((row * 512) / 10);
    dasCtx.beginPath();
    dasCtx.moveTo(0, y);
    dasCtx.lineTo(512, y);
    dasCtx.stroke();
  }
  const darAlSahilPanelMap = track(finalizeTexture(dasC, true, aniso, 2, 4));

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

  // 25. Al Noor Building 2 White & Cool-Silver Banded Square ACP Tile Panel Grid
  const [tgC, tgCtx] = makeCanvas(512, 512);
  tgCtx.fillStyle = '#d4dbe3';
  tgCtx.fillRect(0, 0, 512, 512);
  const randTg = seededRand(2501);
  for (let row = 0; row < 16; row++) {
    // Alternating crisp white cladding courses and distinct cool silver-grey horizontal spandrel bands (matching IMG_155706)
    const isSilverBand = row % 4 === 1 || row % 4 === 2;
    for (let col = 0; col < 16; col++) {
      const jitter = Math.round((randTg() - 0.5) * 8);
      const px = col * 32;
      const py = row * 32;
      if (isSilverBand) {
        const base = 170 + jitter;
        tgCtx.fillStyle = `rgb(${base}, ${base + 6}, ${base + 13})`;
      } else {
        const base = 240 + jitter;
        tgCtx.fillStyle = `rgb(${base}, ${base + 1}, ${base + 3})`;
      }
      tgCtx.fillRect(px + 1, py + 1, 30, 30);
      // Subtle top sunlit bevel highlight & bottom drip shadow on each composite panel
      tgCtx.fillStyle = 'rgba(255, 255, 255, 0.34)';
      tgCtx.fillRect(px + 1, py + 1, 30, 2);
      tgCtx.fillStyle = 'rgba(54, 66, 80, 0.20)';
      tgCtx.fillRect(px + 1, py + 29, 30, 2);
    }
  }
  tgCtx.strokeStyle = 'rgba(58, 70, 84, 0.64)';
  tgCtx.lineWidth = 2.2;
  for (let i = 0; i <= 512; i += 32) {
    tgCtx.beginPath();
    tgCtx.moveTo(i, 0);
    tgCtx.lineTo(i, 512);
    tgCtx.moveTo(0, i);
    tgCtx.lineTo(512, i);
    tgCtx.stroke();
  }
  const alNoorTileGridMap = track(finalizeTexture(tgC, true, aniso, 3, 10));

  // 26. Gridded Reflective Blue-Slate Glass Drum Conservatory Texture (4x5 White Aluminum Mullions)
  const [cgC, cgCtx] = makeCanvas(512, 512);
  const cgGrad = cgCtx.createLinearGradient(0, 0, 0, 512);
  cgGrad.addColorStop(0.0, '#6a9ab8');
  cgGrad.addColorStop(0.28, '#467491');
  cgGrad.addColorStop(0.62, '#2b4f66');
  cgGrad.addColorStop(1.0, '#1d3647');
  cgCtx.fillStyle = cgGrad;
  cgCtx.fillRect(0, 0, 512, 512);
  // Subtle diagonal sky sheen & interior blind bands per pane
  const randCg = seededRand(2602);
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const px = c * 64;
      const py = r * 64;
      const blindRatio = randCg();
      if (blindRatio > 0.55) {
        cgCtx.fillStyle = 'rgba(220, 232, 240, 0.18)';
        cgCtx.fillRect(px + 5, py + 5, 54, Math.round(22 + (blindRatio - 0.55) * 55));
      } else if (blindRatio < 0.25) {
        cgCtx.fillStyle = 'rgba(14, 28, 38, 0.26)';
        cgCtx.fillRect(px + 5, py + 24, 54, 35);
      }
    }
  }
  const sheenGrad = cgCtx.createLinearGradient(0, 0, 512, 380);
  sheenGrad.addColorStop(0, 'rgba(255,255,255,0.22)');
  sheenGrad.addColorStop(0.45, 'rgba(255,255,255,0.03)');
  sheenGrad.addColorStop(1, 'rgba(255,255,255,0.12)');
  cgCtx.fillStyle = sheenGrad;
  cgCtx.fillRect(0, 0, 512, 512);
  // Crisp extruded white-silver aluminum mullion grid with shadow line
  for (let x = 0; x <= 512; x += 64) {
    cgCtx.fillStyle = 'rgba(18, 32, 44, 0.55)';
    cgCtx.fillRect(x + 3, 0, 4, 512);
    cgCtx.fillStyle = '#e5ecf0';
    cgCtx.fillRect(x - 3, 0, 7, 512);
  }
  for (let y = 0; y <= 512; y += 64) {
    cgCtx.fillStyle = 'rgba(18, 32, 44, 0.55)';
    cgCtx.fillRect(0, y + 3, 512, 4);
    cgCtx.fillStyle = '#e5ecf0';
    cgCtx.fillRect(0, y - 3, 512, 7);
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

  // 28. Dar Al Sahil Satin Warm Golden Champagne-Ochre ACP Panel Grid (IMG_20261208_110809 & 110912)
  const [ocC, ocCtx] = makeCanvas(512, 512);
  ocCtx.fillStyle = '#b79f6a';
  ocCtx.fillRect(0, 0, 512, 512);
  const randOc = seededRand(2808);
  for (let row = 0; row < 12; row++) {
    const py = Math.round((row * 512) / 12);
    const ph = Math.round(((row + 1) * 512) / 12) - py;
    for (let col = 0; col < 6; col++) {
      const px = Math.round((col * 512) / 6);
      const pw = Math.round(((col + 1) * 512) / 6) - px;
      const n = Math.round((randOc() - 0.5) * 10);
      const grad = ocCtx.createLinearGradient(px, py, px, py + ph);
      grad.addColorStop(0, `rgb(${196 + n}, ${172 + Math.round(n * 0.9)}, ${118 + Math.round(n * 0.7)})`);
      grad.addColorStop(0.6, `rgb(${184 + n}, ${160 + Math.round(n * 0.9)}, ${106 + Math.round(n * 0.7)})`);
      grad.addColorStop(1, `rgb(${172 + n}, ${148 + Math.round(n * 0.9)}, ${95 + Math.round(n * 0.7)})`);
      ocCtx.fillStyle = grad;
      ocCtx.fillRect(px + 1, py + 1, pw - 2, ph - 2);
      // Smooth anodized ACP top specular highlight & crisp recessed dark gasket line
      ocCtx.fillStyle = 'rgba(255, 245, 214, 0.24)';
      ocCtx.fillRect(px + 2, py + 2, pw - 4, 2);
      ocCtx.fillStyle = 'rgba(58, 45, 20, 0.34)';
      ocCtx.fillRect(px + 2, py + ph - 3, pw - 4, 2);
    }
  }
  for (let i = 0; i < 800; i++) {
    const gy = Math.floor(randOc() * 512);
    ocCtx.fillStyle = randOc() > 0.5 ? 'rgba(255,244,210,0.04)' : 'rgba(56,42,18,0.05)';
    ocCtx.fillRect(0, gy, 512, 1);
  }
  ocCtx.strokeStyle = 'rgba(54, 42, 20, 0.86)';
  ocCtx.lineWidth = 2.8;
  for (let col = 0; col <= 6; col++) {
    const x = Math.round((col * 512) / 6);
    ocCtx.beginPath();
    ocCtx.moveTo(x, 0);
    ocCtx.lineTo(x, 512);
    ocCtx.stroke();
  }
  for (let row = 0; row <= 12; row++) {
    const y = Math.round((row * 512) / 12);
    ocCtx.beginPath();
    ocCtx.moveTo(0, y);
    ocCtx.lineTo(512, y);
    ocCtx.stroke();
  }
  const darAlSahilOchreGridMap = track(finalizeTexture(ocC, true, aniso, 2.2, 4.0));

  // 29. Dotted Pearl-Grey & Slate-Accent Concrete Promenade Pavers (Al Nahda Community Park, IMG_155706 & IMG_155709)
  const [ppC, ppCtx] = makeCanvas(512, 512);
  ppCtx.fillStyle = '#c7ccd1';
  ppCtx.fillRect(0, 0, 512, 512);
  const randPp = seededRand(2909);
  for (let row = 0; row < 16; row++) {
    for (let col = 0; col < 16; col++) {
      // Rhythmic architectural dark-slate accent squares every 4th paver (shifted on alternate bands)
      const isDarkAccent =
        (row % 4 === 1 && col % 4 === 1) || (row % 4 === 3 && col % 4 === 3);
      const jitter = Math.round((randPp() - 0.5) * 9);
      const base = isDarkAccent ? 136 : (row + col) % 2 === 0 ? 210 : 198;
      const v = base + jitter;
      ppCtx.fillStyle = `rgb(${v}, ${v + 2}, ${v + 5})`;
      ppCtx.fillRect(col * 32 + 1, row * 32 + 1, 30, 30);
    }
  }
  ppCtx.strokeStyle = 'rgba(96, 104, 114, 0.34)';
  ppCtx.lineWidth = 1.6;
  for (let i = 0; i <= 512; i += 32) {
    ppCtx.beginPath();
    ppCtx.moveTo(i, 0);
    ppCtx.lineTo(i, 512);
    ppCtx.moveTo(0, i);
    ppCtx.lineTo(512, i);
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

  // 44. ACP Recessed Joint Bump Map (shared across square aluminum composite panel towers)
  const [acpBC, acpBCtx] = makeCanvas(256, 256);
  acpBCtx.fillStyle = '#d8d8d8';
  acpBCtx.fillRect(0, 0, 256, 256);
  acpBCtx.strokeStyle = '#303030';
  acpBCtx.lineWidth = 3;
  for (let i = 0; i <= 256; i += 32) {
    acpBCtx.beginPath();
    acpBCtx.moveTo(i, 0);
    acpBCtx.lineTo(i, 256);
    acpBCtx.moveTo(0, i);
    acpBCtx.lineTo(256, i);
    acpBCtx.stroke();
  }
  const acpPanelBump = track(finalizeTexture(acpBC, false, aniso, 4, 6));

  // 45. Crisp Off-White Square ACP Composite Cladding Grid (White Stepped Tower & Al Gurg 212)
  const [wcC, wcCtx] = makeCanvas(512, 512);
  wcCtx.fillStyle = '#ecebe6';
  wcCtx.fillRect(0, 0, 512, 512);
  const randWc = seededRand(4501);
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 16; c++) {
      const n = Math.round((randWc() - 0.5) * 7);
      const px = c * 32;
      const py = r * 32;
      wcCtx.fillStyle = `rgb(${238 + n}, ${237 + n}, ${232 + n})`;
      wcCtx.fillRect(px + 1, py + 1, 30, 30);
      wcCtx.fillStyle = 'rgba(255,255,255,0.28)';
      wcCtx.fillRect(px + 1, py + 1, 30, 2);
    }
  }
  wcCtx.strokeStyle = 'rgba(78, 86, 96, 0.58)';
  wcCtx.lineWidth = 2.2;
  for (let i = 0; i <= 512; i += 32) {
    wcCtx.beginPath();
    wcCtx.moveTo(i, 0);
    wcCtx.lineTo(i, 512);
    wcCtx.moveTo(0, i);
    wcCtx.lineTo(512, i);
    wcCtx.stroke();
  }
  const whiteCompositeGridMap = track(finalizeTexture(wcC, true, aniso, 3, 6));

  // 46. Cool Metallic Silver-Grey ACP Composite Panel Grid (Al Noor Podium/Wing & Dar Al Sahil Grey Wing)
  const [scC, scCtx] = makeCanvas(256, 256);
  scCtx.fillStyle = '#b7bec6';
  scCtx.fillRect(0, 0, 256, 256);
  const randSc = seededRand(4602);
  for (let r = 0; r < 8; r++) {
    for (let c = 0; c < 8; c++) {
      const n = Math.round((randSc() - 0.5) * 9);
      scCtx.fillStyle = `rgb(${182 + n}, ${188 + n}, ${196 + n})`;
      scCtx.fillRect(c * 32 + 1, r * 32 + 1, 30, 30);
      scCtx.fillStyle = 'rgba(255,255,255,0.24)';
      scCtx.fillRect(c * 32 + 1, r * 32 + 1, 30, 2);
    }
  }
  scCtx.strokeStyle = 'rgba(64, 74, 86, 0.62)';
  scCtx.lineWidth = 2;
  for (let i = 0; i <= 256; i += 32) {
    scCtx.beginPath();
    scCtx.moveTo(i, 0);
    scCtx.lineTo(i, 256);
    scCtx.moveTo(0, i);
    scCtx.lineTo(256, i);
    scCtx.stroke();
  }
  const silverCompositeGridMap = track(finalizeTexture(scC, true, aniso, 2, 4));

  // 47. Petrol-Teal Metallic ACP Pilaster Panel Grid (Al Noor Building 2 Vertical Bands)
  const [tcC, tcCtx] = makeCanvas(128, 512);
  tcCtx.fillStyle = '#2d6676';
  tcCtx.fillRect(0, 0, 128, 512);
  const randTc = seededRand(4703);
  for (let r = 0; r < 16; r++) {
    for (let c = 0; c < 4; c++) {
      const n = Math.round((randTc() - 0.5) * 9);
      tcCtx.fillStyle = `rgb(${43 + n}, ${101 + n}, ${117 + n})`;
      tcCtx.fillRect(c * 32 + 1, r * 32 + 1, 30, 30);
    }
  }
  tcCtx.strokeStyle = 'rgba(18, 46, 56, 0.62)';
  tcCtx.lineWidth = 2;
  for (let x = 0; x <= 128; x += 32) {
    tcCtx.beginPath();
    tcCtx.moveTo(x, 0);
    tcCtx.lineTo(x, 512);
    tcCtx.stroke();
  }
  for (let y = 0; y <= 512; y += 32) {
    tcCtx.beginPath();
    tcCtx.moveTo(0, y);
    tcCtx.lineTo(128, y);
    tcCtx.stroke();
  }
  const tealCompositeGridMap = track(finalizeTexture(tcC, true, aniso, 1, 6));

  // 48. Translucent Seafoam-Teal Balcony Glass Balustrade with Crisp White Vertical Posts (IMG_155706)
  const [tbC, tbCtx] = makeCanvas(256, 128);
  const tbGrad = tbCtx.createLinearGradient(0, 0, 0, 128);
  tbGrad.addColorStop(0, '#5a9ca8');
  tbGrad.addColorStop(0.45, '#3b7b88');
  tbGrad.addColorStop(1, '#275964');
  tbCtx.fillStyle = tbGrad;
  tbCtx.fillRect(0, 0, 256, 128);
  // Top & bottom powder-coated white aluminum rails + vertical mullions
  tbCtx.fillStyle = '#eef1f4';
  tbCtx.fillRect(0, 0, 256, 13);
  tbCtx.fillRect(0, 117, 256, 11);
  for (let x = 0; x <= 256; x += 51.2) {
    tbCtx.fillStyle = 'rgba(20,44,52,0.38)';
    tbCtx.fillRect(Math.round(x) + 4, 13, 3, 104);
    tbCtx.fillStyle = '#e7edf2';
    tbCtx.fillRect(Math.round(x) - 3, 0, 7, 128);
  }
  const tealBalconyGlassMap = track(finalizeTexture(tbC, true, aniso, 2, 1));

  // Helper to paint multi-pane architectural casement windows with frames, sky gradient & curtain depth
  const makeArchitecturalWindow = (
    topHex: string,
    midHex: string,
    botHex: string,
    frameHex: string,
    curtainRgb: string,
    panesX: number,
    hasTransom: boolean,
    seed: number,
  ): THREE.CanvasTexture => {
    const [wC, wCtx] = makeCanvas(256, 256);
    const g = wCtx.createLinearGradient(0, 0, 0, 256);
    g.addColorStop(0, topHex);
    g.addColorStop(0.5, midHex);
    g.addColorStop(1, botHex);
    wCtx.fillStyle = g;
    wCtx.fillRect(0, 0, 256, 256);

    const rnd = seededRand(seed);
    const paneW = 256 / panesX;
    const topY = hasTransom ? 64 : 12;
    for (let i = 0; i < panesX; i++) {
      const px = i * paneW;
      // Subtle interior curtain/blind variation on left/right edges
      if (rnd() > 0.35) {
        wCtx.fillStyle = curtainRgb;
        const cw = Math.round(paneW * (0.18 + rnd() * 0.2));
        wCtx.fillRect(px + 8, topY + 4, cw, 240 - topY);
        if (rnd() > 0.4) {
          wCtx.fillRect(px + paneW - cw - 8, topY + 4, cw, 240 - topY);
        }
      }
      // Subtle dark interior room depth in lower half
      wCtx.fillStyle = 'rgba(10, 18, 26, 0.24)';
      wCtx.fillRect(px + 8, 148, paneW - 16, 94);
    }

    // Diagonal sky reflection streak
    const refl = wCtx.createLinearGradient(0, 0, 256, 220);
    refl.addColorStop(0, 'rgba(255,255,255,0.22)');
    refl.addColorStop(0.45, 'rgba(255,255,255,0.03)');
    refl.addColorStop(0.7, 'rgba(255,255,255,0.14)');
    refl.addColorStop(1, 'rgba(255,255,255,0.02)');
    wCtx.fillStyle = refl;
    wCtx.fillRect(0, 0, 256, 256);

    // Outer recessed shadow reveal + crisp metallic window frame & mullions
    wCtx.strokeStyle = 'rgba(12, 16, 22, 0.55)';
    wCtx.lineWidth = 14;
    wCtx.strokeRect(3, 3, 250, 250);
    wCtx.strokeStyle = frameHex;
    wCtx.lineWidth = 10;
    wCtx.strokeRect(6, 6, 244, 244);

    for (let i = 1; i < panesX; i++) {
      const mx = Math.round(i * paneW);
      wCtx.fillStyle = 'rgba(12, 16, 22, 0.45)';
      wCtx.fillRect(mx + 3, 10, 3, 236);
      wCtx.fillStyle = frameHex;
      wCtx.fillRect(mx - 4, 8, 8, 240);
    }
    if (hasTransom) {
      wCtx.fillStyle = 'rgba(12, 16, 22, 0.45)';
      wCtx.fillRect(10, 65, 236, 3);
      wCtx.fillStyle = frameHex;
      wCtx.fillRect(8, 58, 240, 8);
    }
    return track(finalizeTexture(wC, true, aniso, 1, 1, true));
  };

  // 49–51. Multi-Pane Blue, Emerald-Green, and Warm Bronze Casement Windows
  const blueCasementWindowMap = makeArchitecturalWindow(
    '#6797ba',
    '#3e698a',
    '#223d54',
    '#cfd6de',
    'rgba(232, 228, 216, 0.24)',
    2,
    true,
    4901,
  );
  const greenCasementWindowMap = makeArchitecturalWindow(
    '#5e8a80',
    '#395c54',
    '#1f3732',
    '#3a3f42',
    'rgba(234, 226, 206, 0.22)',
    2,
    true,
    5002,
  );
  const brownCasementWindowMap = makeArchitecturalWindow(
    '#7c624d',
    '#4f3a2b',
    '#2b1e16',
    '#403026',
    'rgba(238, 224, 198, 0.24)',
    2,
    true,
    5103,
  );

  // 52. Horizontal Deep Blue-Teal Curtain-Wall Ribbon Glass (Dar Al Sahil Upper 4 Floors)
  const [erC, erCtx] = makeCanvas(512, 128);
  const erGrad = erCtx.createLinearGradient(0, 0, 0, 128);
  erGrad.addColorStop(0, '#225864');
  erGrad.addColorStop(0.45, '#123a46');
  erGrad.addColorStop(1, '#09222b');
  erCtx.fillStyle = erGrad;
  erCtx.fillRect(0, 0, 512, 128);
  // Subtle architectural sky sheen sweep across the glazing ribbon
  const erSheen = erCtx.createLinearGradient(0, 0, 512, 128);
  erSheen.addColorStop(0, 'rgba(180, 224, 236, 0.14)');
  erSheen.addColorStop(0.45, 'rgba(140, 200, 214, 0.03)');
  erSheen.addColorStop(0.75, 'rgba(180, 224, 236, 0.11)');
  erSheen.addColorStop(1, 'rgba(120, 184, 198, 0.04)');
  erCtx.fillStyle = erSheen;
  erCtx.fillRect(0, 0, 512, 128);
  const randEr = seededRand(5204);
  const erBays = 16;
  const erBayW = 512 / erBays;
  for (let i = 0; i < erBays; i++) {
    const px = i * erBayW;
    // Faint interior blinds & ceiling strip variations per bay (exact look in Dar Al Sahil photo)
    const blindRoll = randEr();
    if (blindRoll > 0.35) {
      erCtx.fillStyle = blindRoll > 0.72 ? 'rgba(214, 224, 218, 0.24)' : 'rgba(165, 192, 188, 0.15)';
      erCtx.fillRect(px + 3, 12, erBayW - 6, Math.round(24 + randEr() * 52));
    }
    // Crisp dark anodized vertical aluminum mullion + thin specular highlight edge
    erCtx.fillStyle = '#182425';
    erCtx.fillRect(px - 1.5, 0, 3.5, 128);
    erCtx.fillStyle = 'rgba(155, 185, 186, 0.55)';
    erCtx.fillRect(px + 1, 0, 1.2, 128);
  }
  // Top/bottom dark framing channels + subtle upper transom rail
  erCtx.fillStyle = '#192627';
  erCtx.fillRect(0, 0, 512, 8);
  erCtx.fillRect(0, 120, 512, 8);
  erCtx.fillStyle = 'rgba(24, 38, 40, 0.72)';
  erCtx.fillRect(0, 34, 512, 3.5);
  const emeraldRibbonGlassMap = track(finalizeTexture(erC, true, aniso, 2.5, 1));

  // 53. Deep Sapphire Reflective Curtain-Wall Glass Grid (Tiger Tower & Twin Towers Upper Corner Bays)
  const [scwC, scwCtx] = makeCanvas(256, 256);
  const scwGrad = scwCtx.createLinearGradient(0, 0, 0, 256);
  scwGrad.addColorStop(0, '#4f86c6');
  scwGrad.addColorStop(0.45, '#265894');
  scwGrad.addColorStop(1, '#143561');
  scwCtx.fillStyle = scwGrad;
  scwCtx.fillRect(0, 0, 256, 256);
  const scwSheen = scwCtx.createLinearGradient(0, 0, 256, 256);
  scwSheen.addColorStop(0, 'rgba(255,255,255,0.24)');
  scwSheen.addColorStop(0.5, 'rgba(255,255,255,0.03)');
  scwSheen.addColorStop(1, 'rgba(180,220,255,0.16)');
  scwCtx.fillStyle = scwSheen;
  scwCtx.fillRect(0, 0, 256, 256);
  for (let x = 0; x <= 256; x += 64) {
    scwCtx.fillStyle = '#cad5e2';
    scwCtx.fillRect(x - 2, 0, 4, 256);
  }
  for (let y = 0; y <= 256; y += 64) {
    scwCtx.fillStyle = '#cad5e2';
    scwCtx.fillRect(0, y - 2, 256, 4);
  }
  const sapphireCurtainWallMap = track(finalizeTexture(scwC, true, aniso, 2, 3));

  // 54. Neutral Weathered Architectural Stucco Albedo Map (tinted per-material via color)
  const [wsC, wsCtx] = makeCanvas(512, 512);
  wsCtx.fillStyle = '#f6f5f2';
  wsCtx.fillRect(0, 0, 512, 512);
  const randWs = seededRand(5406);
  const wsImg = wsCtx.getImageData(0, 0, 512, 512);
  const wsData = wsImg.data;
  for (let i = 0; i < 4500; i++) {
    const x = randWs() * 512;
    const y = randWs() * 512;
    const v = (232 + randWs() * 22) | 0;
    blendImageDataRect(wsData, 512, 512, x, y, 14, 10, v, v - 1, v - 2, 0.22);
  }
  for (let i = 0; i < 14000; i++) {
    const x = randWs() * 512;
    const y = randWs() * 512;
    const v = (224 + randWs() * 30) | 0;
    blendImageDataRect(wsData, 512, 512, x, y, 2, 2, v, v, v, 0.25);
  }
  wsCtx.putImageData(wsImg, 0, 0);
  // Faint horizontal floor-course control joints & subtle drip shading
  for (let y = 0; y < 512; y += 64) {
    wsCtx.fillStyle = 'rgba(120, 112, 100, 0.11)';
    wsCtx.fillRect(0, y, 512, 2);
    const drip = wsCtx.createLinearGradient(0, y + 2, 0, y + 14);
    drip.addColorStop(0, 'rgba(110, 100, 88, 0.07)');
    drip.addColorStop(1, 'rgba(110, 100, 88, 0)');
    wsCtx.fillStyle = drip;
    wsCtx.fillRect(0, y + 2, 512, 12);
  }
  const weatheredStuccoMap = track(finalizeTexture(wsC, true, aniso, 2, 4));

  // 55. Weathered Dubai Rooftop Waterproofing Concrete Screed (IMG_155712..155728)
  const [rcC, rcCtx] = makeCanvas(512, 512);
  rcCtx.fillStyle = '#aeb3b8';
  rcCtx.fillRect(0, 0, 512, 512);
  const randRc = seededRand(5507);
  const rcImg = rcCtx.getImageData(0, 0, 512, 512);
  const rcData = rcImg.data;
  for (let i = 0; i < 6000; i++) {
    const x = randRc() * 512;
    const y = randRc() * 512;
    const v = (150 + randRc() * 48) | 0;
    blendImageDataRect(rcData, 512, 512, x, y, 8, 8, v, v - 1, v - 3, 0.25);
  }
  rcCtx.putImageData(rcImg, 0, 0);
  rcCtx.strokeStyle = 'rgba(72, 76, 82, 0.42)';
  rcCtx.lineWidth = 2.2;
  for (let i = 0; i <= 512; i += 64) {
    rcCtx.beginPath();
    rcCtx.moveTo(i, 0);
    rcCtx.lineTo(i, 512);
    rcCtx.moveTo(0, i);
    rcCtx.lineTo(512, i);
    rcCtx.stroke();
  }
  const rooftopConcreteMap = track(finalizeTexture(rcC, true, aniso, 3, 3));

  // 56. Split-AC Outdoor Condenser Unit Front Face (Beige Sheet-Metal + Dark Circular Fan Grille)
  const [acC, acCtx] = makeCanvas(128, 96);
  acCtx.fillStyle = '#d7cfc0';
  acCtx.fillRect(0, 0, 128, 96);
  acCtx.strokeStyle = '#8f8779';
  acCtx.lineWidth = 3;
  acCtx.strokeRect(2, 2, 124, 92);
  // Right service panel seam & louvered side vents
  acCtx.fillStyle = '#beb5a4';
  acCtx.fillRect(92, 6, 30, 84);
  acCtx.fillStyle = '#756e62';
  for (let y = 16; y < 76; y += 8) {
    acCtx.fillRect(97, y, 20, 3);
  }
  // Dark circular fan shroud & mesh grille on left
  acCtx.fillStyle = '#1f2328';
  acCtx.beginPath();
  acCtx.arc(48, 48, 33, 0, Math.PI * 2);
  acCtx.fill();
  acCtx.strokeStyle = '#5c626b';
  acCtx.lineWidth = 1.6;
  for (const r of [11, 21, 30]) {
    acCtx.beginPath();
    acCtx.arc(48, 48, r, 0, Math.PI * 2);
    acCtx.stroke();
  }
  for (let a = 0; a < 6; a++) {
    const ang = (a * Math.PI) / 6;
    acCtx.beginPath();
    acCtx.moveTo(48 - Math.cos(ang) * 32, 48 - Math.sin(ang) * 32);
    acCtx.lineTo(48 + Math.cos(ang) * 32, 48 + Math.sin(ang) * 32);
    acCtx.stroke();
  }
  const acCondenserFrontMap = track(finalizeTexture(acC, true, aniso, 1, 1, true));

  // 57. Damas Building Rooftop Swimming Pool Mosaic with Jumping Dolphin Emblem (IMG_155718 & IMG_155721)
  const [plC, plCtx] = makeCanvas(256, 512);
  const plGrad = plCtx.createLinearGradient(0, 0, 256, 512);
  plGrad.addColorStop(0, '#7ab0c7');
  plGrad.addColorStop(0.5, '#8ec0d4');
  plGrad.addColorStop(1, '#6fa6be');
  plCtx.fillStyle = plGrad;
  plCtx.fillRect(0, 0, 256, 512);
  plCtx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  plCtx.lineWidth = 1;
  for (let x = 0; x <= 256; x += 16) {
    plCtx.beginPath();
    plCtx.moveTo(x, 0);
    plCtx.lineTo(x, 512);
    plCtx.stroke();
  }
  for (let y = 0; y <= 512; y += 16) {
    plCtx.beginPath();
    plCtx.moveTo(0, y);
    plCtx.lineTo(256, y);
    plCtx.stroke();
  }
  // Navy mosaic border frame
  plCtx.strokeStyle = '#254e6b';
  plCtx.lineWidth = 8;
  plCtx.strokeRect(14, 14, 228, 484);
  // Stylized dark-navy mosaic dolphin silhouette in center of pool floor
  plCtx.save();
  plCtx.translate(128, 275);
  plCtx.fillStyle = '#1f3f58';
  plCtx.beginPath();
  plCtx.moveTo(-38, 26);
  plCtx.quadraticCurveTo(-18, -32, 34, -22);
  plCtx.quadraticCurveTo(50, -18, 56, -10);
  plCtx.quadraticCurveTo(38, -6, 26, 2);
  plCtx.quadraticCurveTo(4, 8, -22, 34);
  plCtx.lineTo(-36, 46);
  plCtx.lineTo(-28, 30);
  plCtx.lineTo(-46, 32);
  plCtx.closePath();
  plCtx.fill();
  // Dorsal fin
  plCtx.beginPath();
  plCtx.moveTo(-2, -16);
  plCtx.lineTo(8, -36);
  plCtx.lineTo(18, -16);
  plCtx.closePath();
  plCtx.fill();
  plCtx.restore();
  const rooftopPoolMosaicMap = track(finalizeTexture(plC, true, aniso, 1, 1, true));

  // 58. Glazed Emerald-Green Spanish Barrel Roof Tiles (Damas Building Parapet Copings, IMG_155712 & IMG_155718)
  const [gbrC, gbrCtx] = makeCanvas(256, 128);
  gbrCtx.fillStyle = '#18543e';
  gbrCtx.fillRect(0, 0, 256, 128);
  for (let col = 0; col < 16; col++) {
    const x = col * 16;
    const g = gbrCtx.createLinearGradient(x, 0, x + 16, 0);
    g.addColorStop(0, '#0f392a');
    g.addColorStop(0.45, '#2b7a5c');
    g.addColorStop(0.75, '#1e5f47');
    g.addColorStop(1, '#0c2e22');
    gbrCtx.fillStyle = g;
    gbrCtx.fillRect(x, 0, 16, 128);
  }
  gbrCtx.fillStyle = 'rgba(8, 26, 18, 0.38)';
  gbrCtx.fillRect(0, 60, 256, 5);
  gbrCtx.fillRect(0, 122, 256, 6);
  const greenBarrelRoofTileMap = track(finalizeTexture(gbrC, true, aniso, 6, 1));

  // 59. Clean UAE Dubai Plate (crisp white reflective plate with bold DUBAI text, no registration numbers)
  const [lpC, lpCtx] = makeCanvas(256, 64);
  lpCtx.fillStyle = '#181c22';
  lpCtx.fillRect(0, 0, 256, 64);
  lpCtx.fillStyle = '#f4f6f8';
  lpCtx.fillRect(4, 4, 248, 56);
  lpCtx.strokeStyle = '#cbd2da';
  lpCtx.lineWidth = 2;
  lpCtx.strokeRect(7, 7, 242, 50);
  lpCtx.fillStyle = '#0f141c';
  lpCtx.font = '800 34px sans-serif';
  lpCtx.textAlign = 'center';
  lpCtx.textBaseline = 'middle';
  lpCtx.fillText('DUBAI', 128, 34);
  const dubaiLicensePlateMap = track(finalizeTexture(lpC, true, aniso, 1, 1, true));

  // 60. Automotive Hexagonal Honeycomb Intake Grille Mesh
  const [gmC, gmCtx] = makeCanvas(128, 128);
  gmCtx.fillStyle = '#07090c';
  gmCtx.fillRect(0, 0, 128, 128);
  gmCtx.strokeStyle = '#252a32';
  gmCtx.lineWidth = 2.4;
  const hexR = 9;
  const dx = hexR * 1.5;
  const dy = hexR * Math.sqrt(3);
  for (let row = -1; row < 10; row++) {
    for (let col = -1; col < 11; col++) {
      const cx = col * dx;
      const cy = row * dy + (col % 2 === 0 ? 0 : dy * 0.5);
      gmCtx.beginPath();
      for (let k = 0; k < 6; k++) {
        const ang = (k * Math.PI) / 3;
        const px = cx + Math.cos(ang) * (hexR - 1);
        const py = cy + Math.sin(ang) * (hexR - 1);
        if (k === 0) gmCtx.moveTo(px, py);
        else gmCtx.lineTo(px, py);
      }
      gmCtx.closePath();
      gmCtx.stroke();
    }
  }
  const carGrilleMeshMap = track(finalizeTexture(gmC, true, aniso, 4, 2));

  const result: BaseTextureSet = {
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
    acpPanelBump,
    whiteCompositeGridMap,
    silverCompositeGridMap,
    tealCompositeGridMap,
    tealBalconyGlassMap,
    blueCasementWindowMap,
    greenCasementWindowMap,
    emeraldRibbonGlassMap,
    brownCasementWindowMap,
    sapphireCurtainWallMap,
    weatheredStuccoMap,
    rooftopConcreteMap,
    acCondenserFrontMap,
    rooftopPoolMosaicMap,
    greenBarrelRoofTileMap,
    dubaiLicensePlateMap,
    carGrilleMeshMap,
    rehydrate: () => {
      const fresh = createBaseTextures(maxAnisotropy);
      const keys = Object.keys(result) as (keyof BaseTextureSet)[];
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i];
        const target = result[key];
        const source = fresh[key];
        if (
          target &&
          source &&
          typeof target === 'object' &&
          'isTexture' in target &&
          typeof source === 'object' &&
          'isTexture' in source
        ) {
          target.image = source.image;
          target.colorSpace = source.colorSpace;
          target.wrapS = source.wrapS;
          target.wrapT = source.wrapT;
          target.repeat.copy(source.repeat);
          target.anisotropy = source.anisotropy;
          target.needsUpdate = true;
        }
      }
      fresh.dispose();
    },
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
  return result;
}

const ALL_BASE_TEXTURE_KEYS: readonly Exclude<keyof BaseTextureSet, 'rehydrate' | 'dispose'>[] = [
  'asphaltMap',
  'asphaltBump',
  'brickSidewalkMap',
  'brickSidewalkBump',
  'gravelMap',
  'corrugatedMetalMap',
  'corrugatedMetalBump',
  'stuccoBump',
  'mosaicTileMap',
  'teakWoodMap',
  'wireMeshMap',
  'speedSignMap',
  'rtaParkingSignMap',
  'uaeFlagMap',
  'contactShadowMap',
  'alNoorZigzagMarbleMap',
  'darAlSahilPanelMap',
  'mashrabiyaLatticeMap',
  'chevronSignMap',
  'speedBumpSignMap',
  'louverDoorMap',
  'redGreenSailMap',
  'street35SignMap',
  'street24SignMap',
  'deepExcavationSignMap',
  'darkIronLatticeMap',
  'podiumMeshGrilleMap',
  'alNoorTileGridMap',
  'alNoorConservatoryGlassMap',
  'alNoorToLetSignMap',
  'darAlSahilOchreGridMap',
  'parkGreyPaverMap',
  'parkTurquoiseTrackMap',
  'parkSportsFenceMap',
  'parkMulchSoilMap',
  'blackWhiteCurbMap',
  'terracottaRoofTileMap',
  'p526WoodRailingMap',
  'p531BrownStoneMap',
  'jabriGraniteMap',
  'yieldSignMap',
  'street26CommunitySignMap',
  'street25CommunitySignMap',
  'stopSignMap',
  'speed60SignMap',
  'boulevardBillboardMap',
  'acpPanelBump',
  'whiteCompositeGridMap',
  'silverCompositeGridMap',
  'tealCompositeGridMap',
  'tealBalconyGlassMap',
  'blueCasementWindowMap',
  'greenCasementWindowMap',
  'emeraldRibbonGlassMap',
  'brownCasementWindowMap',
  'sapphireCurtainWallMap',
  'weatheredStuccoMap',
  'rooftopConcreteMap',
  'acCondenserFrontMap',
  'rooftopPoolMosaicMap',
  'greenBarrelRoofTileMap',
  'dubaiLicensePlateMap',
  'carGrilleMeshMap',
];

/**
 * Allocates lightweight 2×2 placeholder `CanvasTexture` instances in <0.5 ms so material
 * creation never blocks initial mount at 8%, then paints full-res procedural textures on
 * demand when `rehydrate()` runs in a time-sliced progressive task.
 */
export function createDeferredBaseTextures(maxAnisotropy: number): BaseTextureSet {
  const created: THREE.CanvasTexture[] = [];
  const [stubC, stubCtx] = makeCanvas(2, 2);
  stubCtx.fillStyle = '#d6d3cd';
  stubCtx.fillRect(0, 0, 2, 2);

  const mapRecord = {} as Record<
    Exclude<keyof BaseTextureSet, 'rehydrate' | 'dispose'>,
    THREE.CanvasTexture
  >;

  for (let i = 0; i < ALL_BASE_TEXTURE_KEYS.length; i++) {
    const key = ALL_BASE_TEXTURE_KEYS[i];
    const isBump = key.endsWith('Bump');
    const tex = finalizeTexture(stubC, !isBump, 1, 1, 1, false);
    created.push(tex);
    mapRecord[key] = tex;
  }

  const result: BaseTextureSet = {
    ...mapRecord,
    rehydrate: () => {
      const fresh = createBaseTextures(maxAnisotropy);
      for (let i = 0; i < ALL_BASE_TEXTURE_KEYS.length; i++) {
        const key = ALL_BASE_TEXTURE_KEYS[i];
        const target = result[key];
        const source = fresh[key];
        target.image = source.image;
        target.colorSpace = source.colorSpace;
        target.wrapS = source.wrapS;
        target.wrapT = source.wrapT;
        target.repeat.copy(source.repeat);
        target.anisotropy = source.anisotropy;
        target.needsUpdate = true;
      }
      fresh.dispose();
    },
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };

  return result;
}

/**
 * Lightweight texture set generating ONLY the 3 vehicle-used textures (`contactShadowMap`,
 * `dubaiLicensePlateMap`, `carGrilleMeshMap`) plus a shared 1×1 neutral stub for unused
 * Dubai architectural maps — avoiding 60+ 512×512 Canvas2D drawings in Terrain Worlds.
 */
export function createVehicleOnlyTextures(maxAnisotropy: number): BaseTextureSet {
  const aniso = Math.min(4, Math.max(1, maxAnisotropy));
  const created: THREE.CanvasTexture[] = [];
  const track = (t: THREE.CanvasTexture) => {
    created.push(t);
    return t;
  };

  const [stubC, stubCtx] = makeCanvas(2, 2);
  stubCtx.fillStyle = '#ffffff';
  stubCtx.fillRect(0, 0, 2, 2);
  const stub = track(finalizeTexture(stubC, true, 1, 1, 1, true));

  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  shGrad.addColorStop(0, 'rgba(10, 14, 22, 0.65)');
  shGrad.addColorStop(0.55, 'rgba(10, 14, 22, 0.30)');
  shGrad.addColorStop(1, 'rgba(10, 14, 22, 0.0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = track(finalizeTexture(shC, true, 1, 1, 1, true));

  const [lpC, lpCtx] = makeCanvas(256, 64);
  lpCtx.fillStyle = '#f8fafc';
  lpCtx.fillRect(0, 0, 256, 64);
  lpCtx.strokeStyle = '#11161f';
  lpCtx.lineWidth = 4;
  lpCtx.strokeRect(3, 3, 250, 58);
  lpCtx.fillStyle = '#0f141c';
  lpCtx.font = '800 34px sans-serif';
  lpCtx.textAlign = 'center';
  lpCtx.textBaseline = 'middle';
  lpCtx.fillText('DUBAI', 128, 34);
  const dubaiLicensePlateMap = track(finalizeTexture(lpC, true, aniso, 1, 1, true));

  const [gmC, gmCtx] = makeCanvas(64, 64);
  gmCtx.fillStyle = '#07090c';
  gmCtx.fillRect(0, 0, 64, 64);
  gmCtx.strokeStyle = '#252a32';
  gmCtx.lineWidth = 2;
  for (let i = 0; i < 64; i += 8) {
    gmCtx.strokeRect(i, 0, 8, 64);
    gmCtx.strokeRect(0, i, 64, 8);
  }
  const carGrilleMeshMap = track(finalizeTexture(gmC, true, aniso, 4, 2));

  return {
    asphaltMap: stub,
    asphaltBump: stub,
    brickSidewalkMap: stub,
    brickSidewalkBump: stub,
    gravelMap: stub,
    corrugatedMetalMap: stub,
    corrugatedMetalBump: stub,
    stuccoBump: stub,
    mosaicTileMap: stub,
    teakWoodMap: stub,
    wireMeshMap: stub,
    speedSignMap: stub,
    rtaParkingSignMap: stub,
    uaeFlagMap: stub,
    contactShadowMap,
    alNoorZigzagMarbleMap: stub,
    darAlSahilPanelMap: stub,
    mashrabiyaLatticeMap: stub,
    chevronSignMap: stub,
    speedBumpSignMap: stub,
    louverDoorMap: stub,
    redGreenSailMap: stub,
    street35SignMap: stub,
    street24SignMap: stub,
    deepExcavationSignMap: stub,
    darkIronLatticeMap: stub,
    podiumMeshGrilleMap: stub,
    alNoorTileGridMap: stub,
    alNoorConservatoryGlassMap: stub,
    alNoorToLetSignMap: stub,
    darAlSahilOchreGridMap: stub,
    parkGreyPaverMap: stub,
    parkTurquoiseTrackMap: stub,
    parkSportsFenceMap: stub,
    parkMulchSoilMap: stub,
    blackWhiteCurbMap: stub,
    terracottaRoofTileMap: stub,
    p526WoodRailingMap: stub,
    p531BrownStoneMap: stub,
    jabriGraniteMap: stub,
    yieldSignMap: stub,
    street26CommunitySignMap: stub,
    street25CommunitySignMap: stub,
    stopSignMap: stub,
    speed60SignMap: stub,
    boulevardBillboardMap: stub,
    acpPanelBump: stub,
    whiteCompositeGridMap: stub,
    silverCompositeGridMap: stub,
    tealCompositeGridMap: stub,
    tealBalconyGlassMap: stub,
    blueCasementWindowMap: stub,
    greenCasementWindowMap: stub,
    emeraldRibbonGlassMap: stub,
    brownCasementWindowMap: stub,
    sapphireCurtainWallMap: stub,
    weatheredStuccoMap: stub,
    rooftopConcreteMap: stub,
    acCondenserFrontMap: stub,
    rooftopPoolMosaicMap: stub,
    greenBarrelRoofTileMap: stub,
    dubaiLicensePlateMap,
    carGrilleMeshMap,
    rehydrate: () => {
      const fresh = createVehicleOnlyTextures(maxAnisotropy);
      stub.image = fresh.asphaltMap.image;
      stub.needsUpdate = true;
      contactShadowMap.image = fresh.contactShadowMap.image;
      contactShadowMap.needsUpdate = true;
      dubaiLicensePlateMap.image = fresh.dubaiLicensePlateMap.image;
      dubaiLicensePlateMap.needsUpdate = true;
      carGrilleMeshMap.image = fresh.carGrilleMeshMap.image;
      carGrilleMeshMap.needsUpdate = true;
      fresh.dispose();
    },
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
