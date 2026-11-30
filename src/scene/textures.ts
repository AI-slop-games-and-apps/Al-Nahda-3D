import * as THREE from 'three';

export interface ProceduralTextureSet {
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
  palmValleySignMap: THREE.CanvasTexture;
  trioSignMap: THREE.CanvasTexture;
  speedSignMap: THREE.CanvasTexture;
  rtaParkingSignMap: THREE.CanvasTexture;
  uaeFlagMap: THREE.CanvasTexture;
  contactShadowMap: THREE.CanvasTexture;

  // Street 2 specific architectural textures
  alNoorSignEnMap: THREE.CanvasTexture;
  alNoorSignArMap: THREE.CanvasTexture;
  alNoorZigzagMarbleMap: THREE.CanvasTexture;
  darAlSahilPanelMap: THREE.CanvasTexture;
  darAlSahilSignMap: THREE.CanvasTexture;
  kallosKodakSignMap: THREE.CanvasTexture;
  mashrabiyaLatticeMap: THREE.CanvasTexture;
  carmelSchoolSignMap: THREE.CanvasTexture;
  chevronSignMap: THREE.CanvasTexture;
  speedBumpSignMap: THREE.CanvasTexture;
  louverDoorMap: THREE.CanvasTexture;
  redGreenSailMap: THREE.CanvasTexture;
  street35SignMap: THREE.CanvasTexture;

  // Street 24 West (Damas -> Mashrabiya -> C-Corner -> 19A St) textures
  gentsSalonSignMap: THREE.CanvasTexture;
  groceryGreenSignMap: THREE.CanvasTexture;
  aigenTravelsSignMap: THREE.CanvasTexture;
  smartCutSignMap: THREE.CanvasTexture;
  alBateelBannerMap: THREE.CanvasTexture;
  street24SignMap: THREE.CanvasTexture;
  adibSignMap: THREE.CanvasTexture;
  deepExcavationSignMap: THREE.CanvasTexture;
  darkIronLatticeMap: THREE.CanvasTexture;
  podiumMeshGrilleMap: THREE.CanvasTexture;
  alNoorTileGridMap: THREE.CanvasTexture;
  alNoorConservatoryGlassMap: THREE.CanvasTexture;
  alNoorToLetSignMap: THREE.CanvasTexture;
  darAlSahilOchreGridMap: THREE.CanvasTexture;
  briteMedicalSignMap: THREE.CanvasTexture;

  // Al Nahda Community Park textures
  parkGreyPaverMap: THREE.CanvasTexture;
  parkTurquoiseTrackMap: THREE.CanvasTexture;
  parkSportsFenceMap: THREE.CanvasTexture;
  parkMulchSoilMap: THREE.CanvasTexture;

  // Street 31 (Behind Hilly Tower: P527 -> P526 -> P531 -> Hassani 16 -> P557 -> Ahmad N2 -> Star Residence)
  blackWhiteCurbMap: THREE.CanvasTexture;
  terracottaRoofTileMap: THREE.CanvasTexture;
  p526WoodRailingMap: THREE.CanvasTexture;
  p531BrownStoneMap: THREE.CanvasTexture;
  novoPharmacySignMap: THREE.CanvasTexture;
  starResToLetBannerMap: THREE.CanvasTexture;
  alWadiSignMap: THREE.CanvasTexture;
  jabriGraniteMap: THREE.CanvasTexture;
  jabriToLetSignMap: THREE.CanvasTexture;
  alWadiToLetSignMap: THREE.CanvasTexture;
  yieldSignMap: THREE.CanvasTexture;

  // 19A St Divided Boulevard signage & landmarks
  nahdaGardensSignMap: THREE.CanvasTexture;
  alMadinaSupermarketSignMap: THREE.CanvasTexture;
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

export function createProceduralTextures(maxAnisotropy: number): ProceduralTextureSet {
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
  for (let i = 0; i < 9000; i++) {
    const x = randAsphalt() * 512;
    const y = randAsphalt() * 512;
    const v = Math.floor(72 + randAsphalt() * 56);
    asphaltCtx.fillStyle = `rgba(${v},${v},${v - 2},0.34)`;
    asphaltCtx.fillRect(x, y, 2, 2);
    const b = Math.floor(90 + randAsphalt() * 80);
    asphaltBumpCtx.fillStyle = `rgb(${b},${b},${b})`;
    asphaltBumpCtx.fillRect(x, y, 2, 2);
  }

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
  for (let i = 0; i < 6000; i++) {
    const x = randGrav() * 256;
    const y = randGrav() * 256;
    const tone = randGrav();
    gravCtx.fillStyle = tone > 0.65 ? '#dfd3ba' : tone > 0.3 ? '#b7a588' : '#9c8c72';
    gravCtx.fillRect(x, y, 2.2, 2.2);
  }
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
  for (let i = 0; i < 6500; i++) {
    const x = randStucco() * 256;
    const y = randStucco() * 256;
    const v = Math.floor(108 + randStucco() * 44);
    stuccoCtx.fillStyle = `rgb(${v},${v},${v})`;
    stuccoCtx.fillRect(x, y, 2, 2);
  }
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

  // 7. Warm Teak Wood Slats (Palm Valley)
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

  // 8. Expanded Metal Wire Mesh (Palm Valley)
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

  // 9. Palm Valley Restaurant Fascia Sign
  const [pvC, pvCtx] = makeCanvas(1024, 192);
  pvCtx.fillStyle = '#3f2c22';
  pvCtx.fillRect(0, 0, 1024, 192);
  pvCtx.fillStyle = '#261812';
  for (let y = 0; y < 192; y += 24) pvCtx.fillRect(0, y, 1024, 4);
  pvCtx.strokeStyle = '#d6b05c';
  pvCtx.lineWidth = 7;
  pvCtx.beginPath();
  pvCtx.arc(512, 96, 46, 0, Math.PI * 2);
  pvCtx.stroke();
  pvCtx.fillStyle = '#d6b05c';
  pvCtx.fillRect(507, 88, 10, 48);
  for (let f = -3; f <= 3; f++) {
    pvCtx.save();
    pvCtx.translate(512, 86);
    pvCtx.rotate(f * 0.38);
    pvCtx.fillRect(-3, -34, 6, 34);
    pvCtx.restore();
  }
  pvCtx.fillStyle = '#e0bc66';
  pvCtx.font = '700 66px serif';
  pvCtx.textAlign = 'center';
  pvCtx.textBaseline = 'middle';
  pvCtx.fillText('وادي', 675, 100);
  pvCtx.fillText('النخيل', 330, 100);
  const palmValleySignMap = track(finalizeTexture(pvC, true, aniso, 1, 1, true));

  // 10. Trio 2 Metallic Arabic Signage
  const [trioC, trioCtx] = makeCanvas(512, 128);
  trioCtx.fillStyle = '#8b9199';
  trioCtx.fillRect(0, 0, 512, 128);
  trioCtx.strokeStyle = '#60666e';
  trioCtx.lineWidth = 4;
  for (let x = 0; x < 512; x += 64) {
    trioCtx.beginPath();
    trioCtx.moveTo(x, 0);
    trioCtx.lineTo(x, 128);
    trioCtx.stroke();
  }
  trioCtx.fillStyle = '#dfe4ea';
  trioCtx.font = '700 64px serif';
  trioCtx.textAlign = 'center';
  trioCtx.textBaseline = 'middle';
  trioCtx.fillText('ذا تريو ٢', 256, 68);
  const trioSignMap = track(finalizeTexture(trioC, true, aniso, 1, 1, true));

  // 11. Dubai "20 / خفف السرعة / Reduce Speed"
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

  // 12. Dubai RTA Blue Paid Parking Sign ("P 241C")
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

  // 13. UAE Flag Texture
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

  // 14. Soft Radial Contact Shadow Disc
  const [shC, shCtx] = makeCanvas(128, 128);
  const shGrad = shCtx.createRadialGradient(64, 64, 10, 64, 64, 62);
  shGrad.addColorStop(0, 'rgba(10, 14, 22, 0.65)');
  shGrad.addColorStop(0.55, 'rgba(10, 14, 22, 0.30)');
  shGrad.addColorStop(1, 'rgba(10, 14, 22, 0.0)');
  shCtx.fillStyle = shGrad;
  shCtx.fillRect(0, 0, 128, 128);
  const contactShadowMap = track(finalizeTexture(shC, true, 1, 1, 1, true));

  // ================= STREET 2 ARCHITECTURAL TEXTURES =================

  // 15. Al Noor Building 2 English & Arabic Canopy Signs
  const [anEnC, anEnCtx] = makeCanvas(512, 128);
  anEnCtx.fillStyle = '#e8ebef';
  anEnCtx.fillRect(0, 0, 512, 128);
  anEnCtx.fillStyle = '#2c3440';
  anEnCtx.font = '700 44px sans-serif';
  anEnCtx.textAlign = 'center';
  anEnCtx.textBaseline = 'middle';
  anEnCtx.fillText('AL NOOR BUILDING 2', 256, 68);
  const alNoorSignEnMap = track(finalizeTexture(anEnC, true, aniso, 1, 1, true));

  const [anArC, anArCtx] = makeCanvas(512, 128);
  anArCtx.fillStyle = '#e8ebef';
  anArCtx.fillRect(0, 0, 512, 128);
  anArCtx.fillStyle = '#2c3440';
  anArCtx.font = '700 58px serif';
  anArCtx.textAlign = 'center';
  anArCtx.textBaseline = 'middle';
  anArCtx.fillText('بناية النور ٢', 256, 66);
  const alNoorSignArMap = track(finalizeTexture(anArC, true, aniso, 1, 1, true));

  // 16. Al Noor Building 2 Signature Ochre-Gold & Black Jagged Zigzag Marble Lobby Wall!
  const [zigC, zigCtx] = makeCanvas(512, 256);
  zigCtx.fillStyle = '#d39d4e';
  zigCtx.fillRect(0, 0, 512, 256);
  // Subtle marble veins in ochre top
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
  // Bold jagged black/gold marble mountain zigzag along lower half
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
  // Golden speckles in dark marble base
  for (let i = 0; i < 500; i++) {
    zigCtx.fillStyle = 'rgba(218,170,92,0.38)';
    zigCtx.fillRect(randZig() * 512, 130 + randZig() * 126, 3, 2);
  }
  const alNoorZigzagMarbleMap = track(finalizeTexture(zigC, true, aniso, 1, 1, true));

  // 17. Dar Al Sahil Champagne-Gold Gridded Aluminum Podium Cladding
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

  // 18. Dar Al Sahil Bilingual Red-Rose Podium Signage ("DAR AL SAHIL / دار الساحل")
  const [dasSignC, dasSignCtx] = makeCanvas(512, 192);
  dasSignCtx.fillStyle = '#e1d4b5';
  dasSignCtx.fillRect(0, 0, 512, 192);
  dasSignCtx.strokeStyle = '#a8997c';
  dasSignCtx.lineWidth = 3;
  dasSignCtx.strokeRect(4, 4, 504, 184);
  dasSignCtx.fillStyle = '#a85b62';
  dasSignCtx.font = '700 44px sans-serif';
  dasSignCtx.textAlign = 'left';
  dasSignCtx.textBaseline = 'middle';
  dasSignCtx.fillText('DAR', 36, 62);
  dasSignCtx.fillText('AL SAHIL', 36, 126);
  dasSignCtx.font = '700 50px serif';
  dasSignCtx.textAlign = 'right';
  dasSignCtx.fillText('دار الساحل', 476, 98);
  const darAlSahilSignMap = track(finalizeTexture(dasSignC, true, aniso, 1, 1, true));

  // 19. Kallos Studio / Kodak Express Retail Storefront Fascia
  const [kalC, kalCtx] = makeCanvas(1024, 192);
  // Left half: Kodak bright yellow with red lettering
  kalCtx.fillStyle = '#f3cc28';
  kalCtx.fillRect(0, 0, 420, 192);
  kalCtx.fillStyle = '#d12622';
  kalCtx.font = '800 76px sans-serif';
  kalCtx.textAlign = 'center';
  kalCtx.textBaseline = 'middle';
  kalCtx.fillText('Kodak', 210, 82);
  kalCtx.fillStyle = '#1f2328';
  kalCtx.font = '600 30px sans-serif';
  kalCtx.fillText('express  Digital Solutions', 210, 144);
  // Right half: Kallos Studio dark charcoal with warm gold/white lettering
  kalCtx.fillStyle = '#232426';
  kalCtx.fillRect(420, 0, 604, 192);
  kalCtx.fillStyle = '#e5b852';
  kalCtx.font = '700 62px sans-serif';
  kalCtx.fillText('KALLOS', 630, 88);
  kalCtx.fillStyle = '#f4f6f8';
  kalCtx.font = '700 56px sans-serif';
  kalCtx.fillText('STUDIO', 880, 88);
  kalCtx.fillStyle = '#c8cdd4';
  kalCtx.font = '500 24px sans-serif';
  kalCtx.fillText('PHOTOGRAPHY & PRINTING SERVICES', 722, 148);
  const kallosKodakSignMap = track(finalizeTexture(kalC, true, aniso, 1, 1, true));

  // 20. White Geometric Mashrabiya Lattice Vents (Kallos Studio podium wall)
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

  // 21. Dubai Carmel School Blue Signboard
  const [carC, carCtx] = makeCanvas(512, 160);
  carCtx.fillStyle = '#f5f7fa';
  carCtx.fillRect(0, 0, 512, 160);
  carCtx.strokeStyle = '#1b5399';
  carCtx.lineWidth = 10;
  carCtx.strokeRect(8, 8, 496, 144);
  carCtx.fillStyle = '#1b5399';
  carCtx.font = '700 34px sans-serif';
  carCtx.textAlign = 'center';
  carCtx.textBaseline = 'middle';
  carCtx.fillText('DUBAI CARMEL SCHOOL', 256, 62);
  carCtx.font = '700 34px serif';
  carCtx.fillText('مدرسة دبي كرمل', 256, 114);
  const carmelSchoolSignMap = track(finalizeTexture(carC, true, aniso, 1, 1, true));

  // 22. Red & White Road Chevron Sign (Street 24 open lot)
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

  // 23. Triangular Speed Bump Warning Sign (East Street beside White Blue-Spine Tower)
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
  // Speed bump silhouette
  bumpCtx.fillStyle = '#181a1c';
  bumpCtx.fillRect(62, 184, 132, 14);
  bumpCtx.beginPath();
  bumpCtx.arc(128, 186, 32, Math.PI, 0);
  bumpCtx.fill();
  const speedBumpSignMap = track(finalizeTexture(bumpC, true, aniso, 1, 1, true));

  // 24. White Electrical Substation Louver Doors (White Stepped Tower & White Blue-Spine Tower)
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

  // 25. Red & Green Striped School Courtyard Tensile Canopy (Dubai Carmel School, photos 13-27-49 to 13-27-59)
  const [rgC, rgCtx] = makeCanvas(256, 256);
  const stripeH = 32;
  for (let y = 0; y < 256; y += stripeH) {
    rgCtx.fillStyle = (y / stripeH) % 2 === 0 ? '#b82422' : '#1b6d3c';
    rgCtx.fillRect(0, y, 256, stripeH);
    rgCtx.fillStyle = 'rgba(0,0,0,0.08)';
    rgCtx.fillRect(0, y + stripeH - 3, 256, 3);
  }
  const redGreenSailMap = track(finalizeTexture(rgC, true, aniso, 2, 2));

  // 26. Bilingual Dubai Street Name Signpost ("شارع 35 / Street 35 · شارع 26 / Street 26")
  const [st35C, st35Ctx] = makeCanvas(512, 192);
  st35Ctx.fillStyle = '#f3f5f8';
  st35Ctx.fillRect(0, 0, 512, 192);
  st35Ctx.strokeStyle = '#1e293b';
  st35Ctx.lineWidth = 8;
  st35Ctx.strokeRect(6, 6, 500, 180);
  // Top blue Dubai municipality header bar
  st35Ctx.fillStyle = '#15549a';
  st35Ctx.fillRect(10, 10, 492, 34);
  st35Ctx.fillStyle = '#ffffff';
  st35Ctx.font = 'bold 20px sans-serif';
  st35Ctx.textAlign = 'center';
  st35Ctx.fillText('AL NAHDA SECOND  ·  النهدة الثانية', 256, 34);
  // Main Street 35 / Street 26 bilingual text
  st35Ctx.fillStyle = '#111827';
  st35Ctx.font = 'bold 46px sans-serif';
  st35Ctx.fillText('35  شارع  |  Street 35', 256, 106);
  st35Ctx.fillStyle = '#334155';
  st35Ctx.font = 'bold 30px sans-serif';
  st35Ctx.fillText('26  شارع  ·  Street 26  ·  241C', 256, 158);
  const street35SignMap = track(finalizeTexture(st35C, true, aniso, 1, 1, true));

  // 27. "GENTS SALON | MOBILE & COMPUTERS" black/blue retail fascia (Photos 12 & 14)
  const [gsC, gsCtx] = makeCanvas(512, 128);
  gsCtx.fillStyle = '#14171c';
  gsCtx.fillRect(0, 0, 256, 128);
  gsCtx.strokeStyle = '#d4d8df';
  gsCtx.lineWidth = 4;
  gsCtx.strokeRect(6, 6, 244, 116);
  gsCtx.fillStyle = '#ffffff';
  gsCtx.font = 'bold 34px sans-serif';
  gsCtx.textAlign = 'center';
  gsCtx.fillText('GENTS SALON', 128, 66);
  gsCtx.fillStyle = '#9ca3af';
  gsCtx.font = 'bold 17px sans-serif';
  gsCtx.fillText('صالون حلاقة رجالي', 128, 102);
  // Right half: Mobile & Computers
  gsCtx.fillStyle = '#10243d';
  gsCtx.fillRect(256, 0, 256, 128);
  gsCtx.strokeStyle = '#38bdf8';
  gsCtx.lineWidth = 4;
  gsCtx.strokeRect(262, 6, 244, 116);
  gsCtx.fillStyle = '#f8fafc';
  gsCtx.font = 'bold 26px sans-serif';
  gsCtx.fillText('MOBILE &', 384, 56);
  gsCtx.fillStyle = '#38bdf8';
  gsCtx.font = 'bold 28px sans-serif';
  gsCtx.fillText('COMPUTERS', 384, 96);
  const gentsSalonSignMap = track(finalizeTexture(gsC, true, aniso, 1, 1, true));

  // 28. "بقالة / GROCERY" vibrant green shop fascia with circular 'G' emblem (Photo 13)
  const [grC, grCtx] = makeCanvas(512, 160);
  grCtx.fillStyle = '#1f8a42';
  grCtx.fillRect(0, 0, 512, 160);
  grCtx.fillStyle = '#ffffff';
  grCtx.fillRect(0, 128, 512, 32);
  // Circular green/red G Grocery emblem on left
  grCtx.fillStyle = '#ffffff';
  grCtx.beginPath();
  grCtx.arc(92, 80, 52, 0, Math.PI * 2);
  grCtx.fill();
  grCtx.strokeStyle = '#15803d';
  grCtx.lineWidth = 10;
  grCtx.beginPath();
  grCtx.arc(92, 80, 42, 0, Math.PI * 2);
  grCtx.stroke();
  grCtx.fillStyle = '#dc2626';
  grCtx.font = 'bold 46px sans-serif';
  grCtx.textAlign = 'center';
  grCtx.fillText('G', 92, 95);
  // Bold Arabic + English GROCERY lettering
  grCtx.fillStyle = '#ffffff';
  grCtx.font = 'bold 44px sans-serif';
  grCtx.fillText('بقالة  GROCERY', 320, 74);
  grCtx.fillStyle = '#dcfce7';
  grCtx.font = 'bold 22px sans-serif';
  grCtx.fillText('FRESH MART · AL NAHDA 2', 320, 112);
  const groceryGreenSignMap = track(finalizeTexture(grC, true, aniso, 1, 1, true));

  // 29. "ياسمين | AIGEN TRAVELS L.L.C · STUDIO · TYPING" purple & red retail strip (Photo 15)
  const [aiC, aiCtx] = makeCanvas(512, 128);
  // Left purple Yasmin tailoring sign
  aiCtx.fillStyle = '#4c1d52';
  aiCtx.fillRect(0, 0, 160, 128);
  aiCtx.fillStyle = '#f5d0fe';
  aiCtx.font = 'bold 34px sans-serif';
  aiCtx.textAlign = 'center';
  aiCtx.fillText('ياسمين', 80, 62);
  aiCtx.fillStyle = '#ffffff';
  aiCtx.font = 'bold 16px sans-serif';
  aiCtx.fillText('LADIES TAILORING', 80, 98);
  // Right vibrant red Aigen Travels & Studio Typing sign
  aiCtx.fillStyle = '#c81e1e';
  aiCtx.fillRect(160, 0, 352, 128);
  aiCtx.strokeStyle = '#fef08a';
  aiCtx.lineWidth = 4;
  aiCtx.strokeRect(166, 6, 340, 116);
  aiCtx.fillStyle = '#ffffff';
  aiCtx.font = 'bold 31px sans-serif';
  aiCtx.fillText('AIGEN TRAVELS L.L.C', 336, 56);
  aiCtx.fillStyle = '#fde047';
  aiCtx.font = 'bold 24px sans-serif';
  aiCtx.fillText('STUDIO   ·   TYPING', 336, 98);
  const aigenTravelsSignMap = track(finalizeTexture(aiC, true, aniso, 1, 1, true));

  // 30. "SMART CUT GENTS SALOON" West Corner Drum fascia (Photo 11)
  const [scC, scCtx] = makeCanvas(512, 128);
  scCtx.fillStyle = '#252930';
  scCtx.fillRect(0, 0, 512, 128);
  scCtx.strokeStyle = '#9ca3af';
  scCtx.lineWidth = 5;
  scCtx.strokeRect(6, 6, 500, 116);
  scCtx.fillStyle = '#ffffff';
  scCtx.font = 'bold 46px sans-serif';
  scCtx.textAlign = 'center';
  scCtx.fillText('SMART CUT', 256, 64);
  scCtx.fillStyle = '#d1d5db';
  scCtx.font = 'bold 26px sans-serif';
  scCtx.fillText('GENTS SALOON', 256, 104);
  const smartCutSignMap = track(finalizeTexture(scC, true, aniso, 1, 1, true));

  // 31. "Al Bateel Real Estate" green rooftop banner on Damas Building (Photos 7 & 10)
  const [abC, abCtx] = makeCanvas(512, 128);
  abCtx.fillStyle = '#1f7a3e';
  abCtx.fillRect(0, 0, 512, 128);
  abCtx.strokeStyle = '#ffffff';
  abCtx.lineWidth = 6;
  abCtx.strokeRect(6, 6, 500, 116);
  abCtx.fillStyle = '#ffffff';
  abCtx.font = 'bold 30px sans-serif';
  abCtx.textAlign = 'center';
  abCtx.fillText('Al Bateel Real Estate LLC', 256, 52);
  abCtx.fillStyle = '#fef08a';
  abCtx.font = 'bold 32px monospace';
  abCtx.fillText('056-6743944 · 056-8011263', 256, 100);
  const alBateelBannerMap = track(finalizeTexture(abC, true, aniso, 1, 1, true));

  // 32. Bilingual Dubai Street 24 Signpost ("شارع 24 / Street 24 · النهدة 2 · 241", Photo 12)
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

  // 33. "ADIB · مصرف أبوظبي الإسلامي" navy bank fascia (NW corner at 19A St)
  const [adibC, adibCtx] = makeCanvas(512, 128);
  adibCtx.fillStyle = '#0c4a8a';
  adibCtx.fillRect(0, 0, 512, 128);
  adibCtx.fillStyle = '#38bdf8';
  adibCtx.fillRect(0, 112, 512, 16);
  adibCtx.fillStyle = '#ffffff';
  adibCtx.font = 'bold 46px sans-serif';
  adibCtx.textAlign = 'center';
  adibCtx.fillText('ADIB  مصرف أبوظبي الإسلامي', 256, 76);
  const adibSignMap = track(finalizeTexture(adibC, true, aniso, 1, 1, true));

  // 34. Yellow "حفريات عميقة / Deep Excavation" sign at Damas corner (Photo 10)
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

  // 35. Dark Bronze-Charcoal Ornamental X-Lattice Balcony Railing (Street 24 North Twin Podium Towers, Photos 1-4)
  const [diC, diCtx] = makeCanvas(256, 128);
  diCtx.fillStyle = '#d8cbb7'; // subtle recessed wall tone seen behind open iron lattice
  diCtx.fillRect(0, 0, 256, 128);
  diCtx.strokeStyle = '#252629';
  diCtx.lineWidth = 7;
  diCtx.strokeRect(4, 6, 248, 116);
  // Vertical pickets + diagonal diamond/X ornament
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

  // 36. White/Cream Perforated Metal Parking Podium Ventilation Grille (Street 24 North Twin Towers podium, Photos 1-4)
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

  // 37. Warm Off-White / Pale Ivory Square Composite Tile Panel Grid (Al Noor Building 2, White Stepped Tower, Twin Towers)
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

  // 38. Gridded Blue-Teal Glass Drum Conservatory Texture (Al Noor Building 2 upper-floor curved glass bay)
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

  // 39. "TO LET" White Leasing Sign on Al Noor Building 2 Facade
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

  // 40. Warm Golden-Ochre / Mustard-Sandstone Panel Grid Stucco (Al Noor East Neighbor & Dar Al Sahil)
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

  // 41. "BRITE MEDICAL CARE" White-Blue Clinic Sign on Peach Terracotta Residence
  const [bmC, bmCtx] = makeCanvas(384, 96);
  bmCtx.fillStyle = '#f8fafc';
  bmCtx.fillRect(0, 0, 384, 96);
  bmCtx.strokeStyle = '#1e40af';
  bmCtx.lineWidth = 6;
  bmCtx.strokeRect(4, 4, 376, 88);
  bmCtx.fillStyle = '#1e3a8a';
  bmCtx.font = 'bold 34px sans-serif';
  bmCtx.textAlign = 'center';
  bmCtx.fillText('BRITE MEDICAL CARE', 192, 60);
  const briteMedicalSignMap = track(finalizeTexture(bmC, true, aniso, 1, 1, true));

  // 42. Light-Grey Checkerboard Concrete Promenade Pavers (Al Nahda Community Park)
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

  // 43. Turquoise-Cyan EPDM Jogging & Cycling Track with White Center Line & Directional Chevrons
  const [ptC, ptCtx] = makeCanvas(256, 256);
  ptCtx.fillStyle = '#38a6b8';
  ptCtx.fillRect(0, 0, 256, 256);
  // Subtle rubber granule speckle
  for (let i = 0; i < 900; i++) {
    const x = (i * 59) % 256;
    const y = (i * 97) % 256;
    ptCtx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.08)' : 'rgba(18,74,86,0.10)';
    ptCtx.fillRect(x, y, 2, 2);
  }
  // Crisp outer white border trim + thin white center divider line
  ptCtx.fillStyle = '#eef8fa';
  ptCtx.fillRect(6, 0, 8, 256);
  ptCtx.fillRect(242, 0, 8, 256);
  ptCtx.fillRect(125, 0, 6, 256);
  // Repeating white directional chevron arrows (>>>>) in right lane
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

  // 44. Dark-Teal Chain-Link Sports Court Fence Mesh (alpha cutout)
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
  // Horizontal structural mesh wire
  pfCtx.lineWidth = 2.5;
  for (let y = 0; y <= 128; y += 64) {
    pfCtx.beginPath();
    pfCtx.moveTo(0, y);
    pfCtx.lineTo(128, y);
    pfCtx.stroke();
  }
  const parkSportsFenceMap = track(finalizeTexture(pfC, true, aniso, 8, 2));

  // 45. Warm Landscaped Garden Mulch / Planting Bed Earth Texture
  const [pm2C, pm2Ctx] = makeCanvas(256, 256);
  pm2Ctx.fillStyle = '#9c7e58';
  pm2Ctx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2400; i++) {
    const x = (i * 73) % 256;
    const y = (i * 131) % 256;
    const w = 2 + (i % 4);
    const h = 2 + ((i * 3) % 3);
    pm2Ctx.fillStyle =
      i % 4 === 0
        ? '#7b5f3d'
        : i % 4 === 1
          ? '#b4946c'
          : i % 4 === 2
            ? '#647642'
            : '#8c6f4b';
    pm2Ctx.fillRect(x, y, w, h);
  }
  const parkMulchSoilMap = track(finalizeTexture(pm2C, true, aniso, 0.25, 0.25));

  // 46. Iconic Dubai Alternating Black-and-White Painted Curbstone (Street 31 — Photos 16-10-10 to 16-10-43)
  const [bwcC, bwcCtx] = makeCanvas(256, 64);
  bwcCtx.fillStyle = '#ece9e2';
  bwcCtx.fillRect(0, 0, 128, 64);
  bwcCtx.fillStyle = '#25272b';
  bwcCtx.fillRect(128, 0, 128, 64);
  // Subtle roadside grime & concrete joint seam
  bwcCtx.fillStyle = 'rgba(0,0,0,0.16)';
  bwcCtx.fillRect(126, 0, 4, 64);
  bwcCtx.fillRect(0, 50, 256, 14);
  const blackWhiteCurbMap = track(finalizeTexture(bwcC, true, aniso, 1, 1));

  // 47. Warm Red-Clay Andalusian Terracotta Barrel Roof Tiles (Al Wasl P526 — Photos 16-09-52 & 16-10-00)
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

  // 48. Warm Terracotta-Brown Ornamental Geometric Balcony Railing (Al Wasl P526 — Photos 16-09-52 & 16-10-00)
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

  // 49. Warm Grooved Terracotta-Brown Stone Podium Cladding (Al Nahda Building P531 — Photos 16-10-10 & 16-10-14)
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

  // 50. "novo · NAHDA SAHARA PHARMACY L.L.C" Corner Fascia (Photo 18-41-54 — crisp white board, plum 'novo' logo, navy subtitle!)
  const [npC, npCtx] = makeCanvas(512, 144);
  npCtx.fillStyle = '#f8f9fb';
  npCtx.fillRect(0, 0, 512, 144);
  npCtx.strokeStyle = '#cbd5e1';
  npCtx.lineWidth = 4;
  npCtx.strokeRect(2, 2, 508, 140);
  // Coral-plum circular emblem left of "novo"
  npCtx.strokeStyle = '#a83c5c';
  npCtx.lineWidth = 10;
  npCtx.beginPath();
  npCtx.arc(106, 54, 24, 0, Math.PI * 2);
  npCtx.stroke();
  npCtx.fillStyle = '#d95b5b';
  npCtx.beginPath();
  npCtx.arc(106, 54, 10, 0, Math.PI * 2);
  npCtx.fill();
  // Bold plum lowercase "novo"
  npCtx.fillStyle = '#73294d';
  npCtx.font = '900 72px sans-serif';
  npCtx.textAlign = 'left';
  npCtx.textBaseline = 'middle';
  npCtx.fillText('novo', 148, 54);
  // Deep navy bottom strip with "NAHDA SAHARA PHARMACY L.L.C"
  npCtx.fillStyle = '#1d2f5e';
  npCtx.fillRect(14, 96, 484, 38);
  npCtx.fillStyle = '#ffffff';
  npCtx.font = '700 24px sans-serif';
  npCtx.textAlign = 'center';
  npCtx.fillText('NAHDA SAHARA PHARMACY L.L.C', 256, 116);
  const novoPharmacySignMap = track(finalizeTexture(npC, true, aniso, 1, 1, true));

  // 51. Star Residence "TO LET" Ground Retail Leasing Banner (Photos 16-10-59 & 16-11-07)
  const [srC, srCtx] = makeCanvas(384, 112);
  srCtx.fillStyle = '#f3f1eb';
  srCtx.fillRect(0, 0, 384, 112);
  srCtx.strokeStyle = '#334155';
  srCtx.lineWidth = 6;
  srCtx.strokeRect(5, 5, 374, 102);
  srCtx.fillStyle = '#1e293b';
  srCtx.font = '700 22px sans-serif';
  srCtx.textAlign = 'center';
  srCtx.fillText('FAMILY BUILDING DIRECT FROM OWNER', 192, 32);
  srCtx.fillStyle = '#0f172a';
  srCtx.font = '800 28px monospace';
  srCtx.fillText('052 935 7182 · 050 703 4965', 192, 74);
  const starResToLetBannerMap = track(finalizeTexture(srC, true, aniso, 1, 1, true));

  // 52. "AL WADI RESIDENCE · الوادي ريزيدينس" Raised Dark-Bronze Fascia Signage (Photos 18-41-15 & 18-41-20)
  const [awC, awCtx] = makeCanvas(512, 112);
  awCtx.fillStyle = '#c8987b';
  awCtx.fillRect(0, 0, 512, 112);
  awCtx.strokeStyle = 'rgba(92, 62, 44, 0.35)';
  awCtx.lineWidth = 3;
  awCtx.strokeRect(3, 3, 506, 106);
  awCtx.fillStyle = '#241f1c';
  awCtx.font = '800 32px sans-serif';
  awCtx.textAlign = 'center';
  awCtx.textBaseline = 'middle';
  awCtx.fillText('AL WADI RESIDENCE   الوادي ريزيدينس', 256, 58);
  const alWadiSignMap = track(finalizeTexture(awC, true, aniso, 1, 1, true));

  // 53. Rich Speckled Brown-Gold & Charcoal Banded Polished Granite (Mohammad Omar Al Jabri Building — Photo 18-41-07)
  const [jgC, jgCtx] = makeCanvas(256, 256);
  jgCtx.fillStyle = '#92724e';
  jgCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 3200; i++) {
    const x = (i * 67) % 256;
    const y = (i * 113) % 256;
    jgCtx.fillStyle =
      i % 4 === 0
        ? 'rgba(42, 32, 24, 0.55)'
        : i % 4 === 1
          ? 'rgba(205, 178, 134, 0.45)'
          : i % 4 === 2
            ? 'rgba(116, 86, 54, 0.5)'
            : 'rgba(68, 52, 36, 0.42)';
    jgCtx.fillRect(x, y, 3, 2);
  }
  // Signature dark charcoal-black horizontal architectural stone trim bands!
  jgCtx.fillStyle = '#25211e';
  jgCtx.fillRect(0, 32, 256, 28);
  jgCtx.fillRect(0, 152, 256, 28);
  const jabriGraniteMap = track(finalizeTexture(jgC, true, aniso, 3, 1));

  // 54. Mohammad Omar Al Jabri White Vertical "TO LET 1, 2, 3 BHK FLAT" Banner (Photo 18-40-56)
  const [jtC, jtCtx] = makeCanvas(192, 256);
  jtCtx.fillStyle = '#f5f4ef';
  jtCtx.fillRect(0, 0, 192, 256);
  jtCtx.strokeStyle = '#94a3b8';
  jtCtx.lineWidth = 4;
  jtCtx.strokeRect(4, 4, 184, 248);
  jtCtx.fillStyle = '#1e293b';
  jtCtx.font = '800 22px sans-serif';
  jtCtx.textAlign = 'center';
  jtCtx.fillText('TO LET', 96, 36);
  jtCtx.font = '700 18px sans-serif';
  jtCtx.fillText('1, 2, 3 BHK FLAT', 96, 66);
  jtCtx.fillStyle = '#b91c1c';
  jtCtx.font = '800 22px monospace';
  jtCtx.fillText('054 444 15 53', 96, 126);
  jtCtx.fillText('04 255 56 66', 96, 162);
  jtCtx.fillStyle = '#1e3a8a';
  jtCtx.font = '700 18px sans-serif';
  jtCtx.fillText('DIRECT FROM', 96, 206);
  jtCtx.fillText('OWNER', 96, 232);
  const jabriToLetSignMap = track(finalizeTexture(jtC, true, aniso, 1, 1, true));

  // 55. Al Wadi Residence Red-on-White "TO LET للايجار" Wall Notice (Photo 18-41-20)
  const [awtC, awtCtx] = makeCanvas(192, 160);
  awtCtx.fillStyle = '#f8f6f2';
  awtCtx.fillRect(0, 0, 192, 160);
  awtCtx.fillStyle = '#b91c1c';
  awtCtx.font = '800 24px sans-serif';
  awtCtx.textAlign = 'center';
  awtCtx.fillText('TO LET  للايجار', 96, 36);
  awtCtx.font = '800 24px monospace';
  awtCtx.fillText('04-283 8358', 96, 84);
  awtCtx.fillText('050 6785053', 96, 126);
  const alWadiToLetSignMap = track(finalizeTexture(awtC, true, aniso, 1, 1, true));

  // 56. Dubai Inverted Triangular Yield / Give Way Sign (Street 31 / Street 26 corner — Photo 18-41-57)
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

  // 57. "Nahda Gardens RESTAURANT · 24 HOURS OPEN · مطعم حدائق النهدة" Corner Fascia (Photo 19-25-22!)
  const [ngC, ngCtx] = makeCanvas(512, 128);
  ngCtx.fillStyle = '#edece6';
  ngCtx.fillRect(0, 0, 512, 128);
  // Crisp crimson-red top & bottom framing accent stripes
  ngCtx.fillStyle = '#991b1b';
  ngCtx.fillRect(0, 0, 512, 16);
  ngCtx.fillRect(0, 112, 512, 16);
  // Left bold crimson "24 HOURS OPEN" badge
  ngCtx.fillStyle = '#b91c1c';
  ngCtx.fillRect(8, 20, 102, 88);
  ngCtx.fillStyle = '#fde047';
  ngCtx.font = '900 36px sans-serif';
  ngCtx.textAlign = 'center';
  ngCtx.fillText('24', 59, 56);
  ngCtx.fillStyle = '#ffffff';
  ngCtx.font = '800 13px sans-serif';
  ngCtx.fillText('HOURS OPEN', 59, 88);
  // Center English brand title in deep crimson + bold dark subtitle
  ngCtx.fillStyle = '#991b1b';
  ngCtx.font = '900 40px sans-serif';
  ngCtx.textAlign = 'left';
  ngCtx.fillText('Nahda Gardens', 120, 62);
  ngCtx.fillStyle = '#0f172a';
  ngCtx.font = '900 20px sans-serif';
  ngCtx.fillText('RESTAURANT  ·  مطعم حدائق النهدة', 122, 98);
  const nahdaGardensSignMap = track(finalizeTexture(ngC, true, aniso, 1, 1, true));

  // 58. "AL MADINA supermarket · أسواق المدينة سوبرماركت" Purple-and-White Fascia (15 19A St — Photos 19-24-40 & 19-24-51!)
  const [amC, amCtx] = makeCanvas(512, 128);
  amCtx.fillStyle = '#2d1c4d';
  amCtx.fillRect(0, 0, 512, 128);
  amCtx.fillStyle = '#6d28d9';
  amCtx.fillRect(0, 0, 512, 16);
  amCtx.fillStyle = '#eab308';
  amCtx.fillRect(0, 112, 512, 16);
  amCtx.fillStyle = '#ffffff';
  amCtx.font = '900 42px sans-serif';
  amCtx.textAlign = 'center';
  amCtx.fillText('AL MADINA', 175, 64);
  amCtx.fillStyle = '#fde047';
  amCtx.font = '700 22px sans-serif';
  amCtx.fillText('SUPERMARKET  ·  15 19A St', 175, 98);
  amCtx.fillStyle = '#f8fafc';
  amCtx.font = '800 30px sans-serif';
  amCtx.fillText('أسواق المدينة', 410, 62);
  amCtx.fillStyle = '#cbd5e1';
  amCtx.font = '700 20px sans-serif';
  amCtx.fillText('سوبرماركت', 410, 96);
  const alMadinaSupermarketSignMap = track(finalizeTexture(amC, true, aniso, 1, 1, true));

  // 59. Dubai Red Octagonal Bilingual "قف / STOP" Sign (Nahda Gardens Corner — Photo 19-25-22!)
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

  // 60. Dubai Circular Red-Border "60" Speed Limit Sign (19A St Boulevard Median — Photos 19-24-22 & 19-24-31!)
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

  // 61. 19A St Median Roadside Advertising Billboard Poster (Warm Coral/Gold Lifestyle Graphic — Photo 19-24-31!)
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
    palmValleySignMap,
    trioSignMap,
    speedSignMap,
    rtaParkingSignMap,
    uaeFlagMap,
    contactShadowMap,
    alNoorSignEnMap,
    alNoorSignArMap,
    alNoorZigzagMarbleMap,
    darAlSahilPanelMap,
    darAlSahilSignMap,
    kallosKodakSignMap,
    mashrabiyaLatticeMap,
    carmelSchoolSignMap,
    chevronSignMap,
    speedBumpSignMap,
    louverDoorMap,
    redGreenSailMap,
    street35SignMap,
    gentsSalonSignMap,
    groceryGreenSignMap,
    aigenTravelsSignMap,
    smartCutSignMap,
    alBateelBannerMap,
    street24SignMap,
    adibSignMap,
    deepExcavationSignMap,
    darkIronLatticeMap,
    podiumMeshGrilleMap,
    alNoorTileGridMap,
    alNoorConservatoryGlassMap,
    alNoorToLetSignMap,
    darAlSahilOchreGridMap,
    briteMedicalSignMap,
    parkGreyPaverMap,
    parkTurquoiseTrackMap,
    parkSportsFenceMap,
    parkMulchSoilMap,
    blackWhiteCurbMap,
    terracottaRoofTileMap,
    p526WoodRailingMap,
    p531BrownStoneMap,
    novoPharmacySignMap,
    starResToLetBannerMap,
    alWadiSignMap,
    jabriGraniteMap,
    jabriToLetSignMap,
    alWadiToLetSignMap,
    yieldSignMap,
    nahdaGardensSignMap,
    alMadinaSupermarketSignMap,
    stopSignMap,
    speed60SignMap,
    boulevardBillboardMap,
    dispose: () => {
      created.forEach((t) => t.dispose());
    },
  };
}
