import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';

export interface BinHuraizStyleSpec {
  readonly signKeyPrefix: string;
  readonly width: number;
  readonly depth: number;
  readonly buildingTitle: string;
  readonly titleSubline?: string;
  readonly arabicSubtitle?: string;
  readonly lobbyNumber: string;
  /** Large black-and-white FOR RENT banner mounted on ground stone wall (Al Nahda Residency) */
  readonly forRentBannerPhone?: string;
  /** Small white rectangular building/for-rent plaque beside lobby steps (Bin Huraiz 2 & 3) */
  readonly smallPlaqueLines?: readonly string[];
  readonly palette: 'slate_grey' | 'warm_sandstone';
  /** Lobby planter layout: twin conical planters (Bin Huraiz 3), single north planter (Bin Huraiz 2), or bollards only */
  readonly lobbyPlanters: 'twin_conical' | 'single_north' | 'bollards_only';
  /** Whether to place the blue-and-white RTA Paid Parking Zone 241C post on the south sidewalk (Bin Huraiz 3) */
  readonly hasRtaParkingPost?: boolean;
  /** Length of the low stone boundary wall & arched tensile parking shade extending North (-Z) into the side gap */
  readonly northCourtyardSpan: number;
  /** Length of the low stone boundary wall & arched tensile parking shade extending South (+Z) into the side gap */
  readonly southCourtyardSpan: number;
}

/**
 * Shared architectural constants for the 6-story (G+5) sister buildings along 19A St West
 * (Bin Huraiz 3, Bin Huraiz 2, and Al Nahda Residency).
 */
const GROUND_H = 4.35;
const UPPER_FLOORS = 5;
const FLOOR_H = 3.08;
const BODY_TOP_Y = GROUND_H + UPPER_FLOORS * FLOOR_H; // 19.75 m
const PARAPET_H = 1.05;
const PENTHOUSE_H = 2.65;

/**
 * Builds a right-handed extruded curved balcony slab bowing outward toward +X (East / 19A St).
 * Local origin: back face at x = 0, bottom face at y = 0, centered on z = 0.
 */
function createCurvedBalconySlabGeometry(
  spanZ: number,
  baseDepthX: number,
  bowOutX: number,
  thicknessY: number,
): THREE.BufferGeometry {
  const halfSpan = spanZ / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-halfSpan, 0);
  shape.lineTo(-halfSpan, baseDepthX);
  shape.quadraticCurveTo(0, baseDepthX + 2 * bowOutX, halfSpan, baseDepthX);
  shape.lineTo(halfSpan, 0);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thicknessY,
    bevelEnabled: false,
    curveSegments: 12,
  });
  // Map (shapeX=z, shapeY=x, extrudeZ=y) -> (+x=shapeY, +y=extrudeZ, +z=shapeX), det = +1
  geo.rotateX(-Math.PI / 2);
  geo.rotateY(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a smooth curved railing ribbon following the exact quadratic Bezier front edge
 * of `createCurvedBalconySlabGeometry`, facing +X with clean UVs along the arc.
 */
function createCurvedRailingRibbonGeometry(
  spanZ: number,
  baseDepthX: number,
  bowOutX: number,
  heightY: number,
  segments = 12,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = (t - 0.5) * spanZ;
    const x = baseDepthX + 4 * bowOutX * t * (1 - t);
    positions.push(x, 0, z);
    uvs.push(t, 0);
    positions.push(x, heightY, z);
    uvs.push(t, 1);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, c, b, b, c, d);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds an arched tensile parking-shade canopy fabric barrel-vault spanning along X (depth)
 * and arching smoothly across Z (width), resting at y = 0 at its outer Z edges.
 */
function createArchedTensileSailGeometry(
  lengthX: number,
  spanZ: number,
  archRiseY: number,
  segments = 10,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const hx = lengthX / 2;

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const z = (t - 0.5) * spanZ;
    const y = Math.sin(t * Math.PI) * archRiseY;
    positions.push(-hx, y, z);
    uvs.push(0, t);
    positions.push(hx, y, z);
    uvs.push(1, t);
  }

  for (let i = 0; i < segments; i++) {
    const a = i * 2;
    const b = a + 1;
    const c = a + 2;
    const d = a + 3;
    indices.push(a, b, c, b, d, c);
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Abstract OOP base class for the three 6-story (G+5) sister residential buildings along the
 * south-west stretch of 19A Street (Dec 2025 Street View accurate):
 *   - Bin Huraiz 3 (Lobby 30 — freshly renovated two-tone slate grey & crisp off-white, dark grey ledger stone)
 *   - Bin Huraiz 2 (Lobby 32 — matching two-tone slate grey & crisp off-white, dark grey ledger stone)
 *   - Al Nahda Residency (Lobby 34 — warm golden-ochre stucco, split-face tan travertine stone)
 *
 * Architectural layout (facing West / East +X street facade, South +Z on left, North -Z on right):
 *   - Ground floor: South solid stone wall with direct-mounted 3D black lettering & FOR RENT signage,
 *     center raised 3-step gold-gridded glass lobby + sidelight + number plaque, and North wide open
 *     recessed under-building parking garage with twin orange-red/white boom barriers.
 *   - Upper 5 floors (7 symmetrical bays):
 *       Bay 1 & 7: Outer corner balconies (straight L1–L3, curved outward L4–L5 + curved roof brow)
 *       Bay 2 & 6: Proud projecting shaft piers rising above roof cornice with small recessed square windows
 *       Bay 3 & 5: Floor 1 gold 3×3 mullioned windows + Floors 2–5 tall 4×12 blue-grey gridded curtain walls
 *       Bay 4: Central wide balcony bay with central privacy fin (straight L1–L2, curved outward L3–L5 + curved brow)
 *   - Side courtyards: Stone boundary walls with arched white tensile parking shade canopies.
 */
export abstract class BinHuraizBaseBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  protected abstract readonly styleSpec: BinHuraizStyleSpec;

  static computeTotalHeight(): number {
    return Number((BODY_TOP_Y + PENTHOUSE_H).toFixed(2));
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    buildBinHuraizStyleFacade(group, ctx, this.styleSpec);
  }
}

export function buildBinHuraizStyleFacade(
  group: THREE.Group,
  ctx: SceneBuildContext,
  spec: BinHuraizStyleSpec,
): void {
  const mats = ctx.materials;
  const W = spec.width;
  const D = spec.depth;
  const hw = W / 2;
  const hd = D / 2;
  const isWarm = spec.palette === 'warm_sandstone';
  const s = hd / 11.0; // Proportional Z-scale factor across D = 21.12 .. 22.62 m
  const eastX = hw - 0.45; // Primary East (+X) street-facing wall plane
  const coreRecessX = eastX - 0.96; // Recessed interior wall plane inside balconies

  const addBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    shadow = true,
    rotY = 0,
  ) => {
    const mesh = new THREE.Mesh(ctx.geometries.box(w, h, d), mat);
    mesh.position.set(x, y, z);
    if (rotY !== 0) mesh.rotation.y = rotY;
    mesh.castShadow = shadow;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  const addPlane = (
    w: number,
    h: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    rotY = 0,
  ) => {
    const mesh = new THREE.Mesh(ctx.geometries.plane(w, h), mat);
    mesh.position.set(x, y, z);
    if (rotY !== 0) mesh.rotation.y = rotY;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // ==================== BUILDING-OWNED PROCEDURAL MATERIALS ====================
  // 1. Stacked grey ledger-stone (Bin Huraiz 2 & 3) or warm split-face tan travertine (Al Nahda Residency)
  const stoneCladMat = ctx.signage.getOrCreate(
    isWarm ? 'bin_huraiz_v2_warm_travertine_stone' : 'bin_huraiz_v2_dark_grey_ledger_stone',
    {
      width: 256,
      height: 256,
      repeatX: 6,
      repeatY: 2.2,
      roughness: 0.88,
      metalness: 0.03,
      draw: (c, w, h) => {
        if (isWarm) {
          c.fillStyle = '#8b7454';
          c.fillRect(0, 0, w, h);
          const rows = 9;
          const rh = h / rows;
          const shades = ['#cfb58b', '#c2a579', '#d7c099', '#b6996e', '#c9ae83'];
          for (let r = 0; r < rows; r++) {
            let x = (r % 2) * -28;
            let idx = r * 7;
            while (x < w) {
              const bw = 54 + ((idx * 23) % 42);
              c.fillStyle = shades[idx % shades.length];
              c.fillRect(x + 1.5, r * rh + 1.5, bw - 3, rh - 3);
              // Subtle split-face highlight & bottom shadow edge
              c.fillStyle = 'rgba(255,248,232,0.16)';
              c.fillRect(x + 2, r * rh + 2, bw - 4, 3);
              c.fillStyle = 'rgba(62,46,28,0.18)';
              c.fillRect(x + 2, (r + 1) * rh - 4, bw - 4, 2.5);
              x += bw;
              idx++;
            }
          }
        } else {
          // Tightly coursed narrow split-face grey ledger stone (Dec 2025 Bin Huraiz 2 & 3)
          c.fillStyle = '#3c4046';
          c.fillRect(0, 0, w, h);
          const rows = 20;
          const rh = h / rows;
          const shades = ['#72777d', '#5c6167', '#898e94', '#666b71', '#979ca1', '#51565c'];
          for (let r = 0; r < rows; r++) {
            let x = ((r * 19) % 37) - 37;
            let idx = r * 11;
            while (x < w) {
              const bw = 26 + ((idx * 13) % 34);
              c.fillStyle = shades[idx % shades.length];
              c.fillRect(x + 1, r * rh + 1, bw - 2, rh - 1.6);
              c.fillStyle = 'rgba(255,255,255,0.12)';
              c.fillRect(x + 1, r * rh + 1, bw - 2, 1.5);
              x += bw;
              idx++;
            }
          }
        }
      },
    },
  );

  // 2. Two-tone upper stucco palette (Dec 2025 slate grey + off-white vs warm golden-ochre + cream)
  const accentWallMat = ctx.signage.getOrCreate(
    isWarm ? 'bin_huraiz_v2_warm_ochre_main' : 'bin_huraiz_v2_slate_grey_accent',
    {
      width: 128,
      height: 128,
      repeatX: 4,
      repeatY: 4,
      roughness: 0.88,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = isWarm ? '#c9ad72' : '#80858c';
        c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 4) {
          for (let x = 0; x < w; x += 4) {
            const v = ((x * 37 + y * 53) % 15) - 7;
            c.fillStyle = v > 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.03)';
            c.fillRect(x, y, 4, 4);
          }
        }
      },
    },
  );

  const lightWallMat = ctx.signage.getOrCreate(
    isWarm ? 'bin_huraiz_v2_warm_ochre_light' : 'bin_huraiz_v2_crisp_off_white',
    {
      width: 128,
      height: 128,
      repeatX: 4,
      repeatY: 4,
      roughness: 0.84,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = isWarm ? '#d7be88' : '#dde0e4';
        c.fillRect(0, 0, w, h);
        for (let y = 0; y < h; y += 4) {
          for (let x = 0; x < w; x += 4) {
            const v = ((x * 29 + y * 41) % 11) - 5;
            c.fillStyle = v > 0 ? 'rgba(255,255,255,0.028)' : 'rgba(0,0,0,0.028)';
            c.fillRect(x, y, 4, 4);
          }
        }
      },
    },
  );

  const recessWallMat = ctx.signage.getOrCreate(
    isWarm ? 'bin_huraiz_v2_warm_recess' : 'bin_huraiz_v2_grey_recess',
    {
      width: 64,
      height: 64,
      roughness: 0.9,
      metalness: 0.02,
      draw: (c, w, h) => {
        c.fillStyle = isWarm ? '#bea165' : '#9ca1a8';
        c.fillRect(0, 0, w, h);
      },
    },
  );

  // 3. Direct-mounted 3D dark charcoal lettering on stone wall (alpha cutout so real stone shows behind!)
  const titleLetteringMat = ctx.signage.getOrCreate(`${spec.signKeyPrefix}_v2_stone_letters`, {
    width: 640,
    height: 192,
    transparent: true,
    alphaTest: 0.35,
    roughness: 0.45,
    metalness: 0.25,
    emissiveColor: 0x333333,
    dayEmissiveIntensity: 0,
    nightEmissiveIntensity: 0.35,
    draw: (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      const drawStandoffText = (text: string, font: string, y: number) => {
        c.font = font;
        c.fillStyle = 'rgba(15, 17, 20, 0.55)';
        c.fillText(text, w / 2 + 3, y + 4);
        c.fillStyle = '#181a1f';
        c.fillText(text, w / 2, y);
      };
      if (spec.arabicSubtitle) {
        drawStandoffText(spec.arabicSubtitle, '900 48px sans-serif', 58);
        drawStandoffText(spec.buildingTitle, '900 44px sans-serif', 132);
      } else if (spec.titleSubline) {
        drawStandoffText(spec.buildingTitle, '900 66px sans-serif', 66);
        drawStandoffText(spec.titleSubline, '900 72px sans-serif', 142);
      } else {
        drawStandoffText(spec.buildingTitle, '900 62px sans-serif', h / 2);
      }
    },
  });

  // 4. Tall 4×12 dark blue-grey reflective gridded stairwell curtain-wall glass (Floors 2–5)
  const tallCurtainGlassMat = ctx.signage.getOrCreate('bin_huraiz_v2_tall_curtain_glass', {
    width: 256,
    height: 768,
    roughness: 0.12,
    metalness: 0.46,
    emissiveColor: 0x9ec5e8,
    dayEmissiveIntensity: 0,
    nightEmissiveIntensity: 0.26,
    draw: (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#2a4259');
      grad.addColorStop(0.32, '#41617d');
      grad.addColorStop(0.68, '#284057');
      grad.addColorStop(1, '#1d3042');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);

      // Floor slab spandrel darker bands across 4 stories
      const floorCount = 4;
      const fh = h / floorCount;
      for (let f = 0; f < floorCount; f++) {
        c.fillStyle = 'rgba(14, 24, 36, 0.35)';
        c.fillRect(0, f * fh + fh * 0.78, w, fh * 0.22);
      }

      // Crisp 4 columns × 16 horizontal rows aluminum mullion grid
      c.strokeStyle = '#9aa8b5';
      c.lineWidth = 4;
      for (let col = 1; col < 4; col++) {
        const x = (w / 4) * col;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      c.lineWidth = 3;
      for (let row = 1; row < 16; row++) {
        const y = (h / 16) * row;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }

      // Outer anodized dark-bronze perimeter frame
      c.strokeStyle = '#3b4652';
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
    },
  });

  // 5. Champagne-gold horizontal bar balcony railing (alpha cutout, crisp thin bars)
  const goldRailMat = ctx.signage.getOrCreate('bin_huraiz_v2_gold_horizontal_rail', {
    width: 256,
    height: 96,
    transparent: true,
    alphaTest: 0.38,
    side: THREE.DoubleSide,
    roughness: 0.32,
    metalness: 0.62,
    draw: (c, w, h) => {
      c.clearRect(0, 0, w, h);
      c.fillStyle = '#c9ab72';
      // Top handrail & bottom rail
      c.fillRect(0, 0, w, 9);
      c.fillRect(0, h - 7, w, 7);
      // 4 crisp horizontal champagne-gold bars
      for (const y of [21, 39, 57, 74]) {
        c.fillRect(0, y, w, 5);
      }
      // Subtle vertical stanchion posts
      for (const x of [0, 64, 128, 192, w - 7]) {
        c.fillRect(x, 0, 7, h);
      }
    },
  });

  // 6. Gold-framed 3×3 mullioned square window (Floor 1 & side elevations)
  const mullionedWinMat = ctx.signage.getOrCreate('bin_huraiz_v2_gold_3x3_window', {
    width: 192,
    height: 192,
    roughness: 0.14,
    metalness: 0.38,
    emissiveColor: 0xffe4b5,
    dayEmissiveIntensity: 0,
    nightEmissiveIntensity: 0.38,
    draw: (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#3a5368');
      grad.addColorStop(0.5, '#5b768c');
      grad.addColorStop(1, '#26394a');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // Warm interior curtain hints
      c.fillStyle = 'rgba(235, 224, 202, 0.25)';
      c.fillRect(14, 14, w * 0.42, h - 28);
      // Champagne-gold outer frame & 3×3 muntins
      c.strokeStyle = '#c5a468';
      c.lineWidth = 11;
      c.strokeRect(5.5, 5.5, w - 11, h - 11);
      c.lineWidth = 5;
      for (let i = 1; i < 3; i++) {
        c.beginPath();
        c.moveTo((w / 3) * i, 0);
        c.lineTo((w / 3) * i, h);
        c.moveTo(0, (h / 3) * i);
        c.lineTo(w, (h / 3) * i);
        c.stroke();
      }
    },
  });

  // 7. Gold-framed double sliding balcony door
  const balconyDoorMat = ctx.signage.getOrCreate('bin_huraiz_v2_balcony_door', {
    width: 256,
    height: 256,
    roughness: 0.16,
    metalness: 0.35,
    emissiveColor: 0xffe2ad,
    dayEmissiveIntensity: 0,
    nightEmissiveIntensity: 0.42,
    draw: (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, w, h);
      grad.addColorStop(0, '#23303d');
      grad.addColorStop(0.55, '#3b4e61');
      grad.addColorStop(1, '#1a242e');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // Subtle interior drape sheen
      c.fillStyle = 'rgba(230, 212, 178, 0.2)';
      c.fillRect(16, 16, w * 0.34, h - 32);
      // Champagne-gold frame + sliding center stile + upper transom
      c.strokeStyle = '#c5a468';
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.lineWidth = 7;
      c.beginPath();
      c.moveTo(w / 2, 0);
      c.lineTo(w / 2, h);
      c.moveTo(0, h * 0.24);
      c.lineTo(w, h * 0.24);
      c.stroke();
    },
  });

  // 8. Recessed small square shaft pier window (with gold frame & dark vent/exhaust louver)
  const shaftWinMat = ctx.signage.getOrCreate('bin_huraiz_v2_shaft_small_win', {
    width: 128,
    height: 128,
    roughness: 0.28,
    metalness: 0.3,
    draw: (c, w, h) => {
      c.fillStyle = '#2b2621';
      c.fillRect(0, 0, w, h);
      c.fillStyle = '#474038';
      c.fillRect(16, 16, w - 32, h * 0.42);
      c.strokeStyle = '#bda06a';
      c.lineWidth = 10;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.lineWidth = 5;
      c.beginPath();
      c.moveTo(0, h * 0.54);
      c.lineTo(w, h * 0.54);
      c.stroke();
    },
  });

  // 9. Gridded gold-framed main lobby glass door & sidelight
  const lobbyDoorMat = ctx.signage.getOrCreate('bin_huraiz_v2_lobby_grid_door', {
    width: 320,
    height: 320,
    roughness: 0.14,
    metalness: 0.42,
    emissiveColor: 0xfff0cc,
    dayEmissiveIntensity: 0.04,
    nightEmissiveIntensity: 0.72,
    draw: (c, w, h) => {
      const grad = c.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#3a3428');
      grad.addColorStop(0.45, '#594e3a');
      grad.addColorStop(1, '#262119');
      c.fillStyle = grad;
      c.fillRect(0, 0, w, h);
      // Warm interior lobby glow band
      c.fillStyle = 'rgba(255, 240, 200, 0.22)';
      c.fillRect(28, 34, w - 56, h * 0.52);
      // 4 columns × 6 rows champagne-gold mullions
      c.strokeStyle = '#cbb07a';
      c.lineWidth = 8;
      for (let i = 1; i < 4; i++) {
        const x = (w / 4) * i;
        c.beginPath();
        c.moveTo(x, 0);
        c.lineTo(x, h);
        c.stroke();
      }
      c.lineWidth = 6;
      for (let j = 1; j < 6; j++) {
        const y = (h / 6) * j;
        c.beginPath();
        c.moveTo(0, y);
        c.lineTo(w, y);
        c.stroke();
      }
      c.lineWidth = 14;
      c.strokeRect(7, 7, w - 14, h - 14);
      // Double door chrome push handles
      c.fillStyle = '#e5e7eb';
      c.fillRect(w / 2 - 14, h * 0.58, 6, 36);
      c.fillRect(w / 2 + 8, h * 0.58, 6, 36);
    },
  });

  // 10. Small lobby street number plaque ("30", "32", "34")
  const numPlaqueMat = ctx.signage.getOrCreate(`${spec.signKeyPrefix}_v2_num_plaque`, {
    width: 128,
    height: 128,
    emissiveColor: 0xffffff,
    nightEmissiveIntensity: 0.45,
    draw: (c, w, h) => {
      c.fillStyle = '#f8fafc';
      c.fillRect(0, 0, w, h);
      c.strokeStyle = '#94a3b8';
      c.lineWidth = 8;
      c.strokeRect(5, 5, w - 10, h - 10);
      c.fillStyle = '#1e293b';
      c.font = '900 62px sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(spec.lobbyNumber, w / 2, h / 2 + 2);
    },
  });

  const goldAccentMat = mats.darAlSahilPanel;

  // ==================== MAIN BUILDING MASSING & STRUCTURAL CORE ====================
  // Ground floor back core (west of the recessed 9 m open North parking bay)
  const garageDepth = 9.0;
  const westGroundW = W - garageDepth - 0.5;
  addBox(westGroundW, GROUND_H, D - 0.35, stoneCladMat, -hw + 0.3 + westGroundW / 2, GROUND_H / 2, 0);

  // Ground floor South solid wing extending all the way to the East (+X) street face (z from +2.3*s to +hd)
  const southGroundStartZ = 2.3 * s;
  const southGroundEndZ = hd - 0.16;
  const southGroundSpanZ = southGroundEndZ - southGroundStartZ;
  const southGroundCenterZ = (southGroundStartZ + southGroundEndZ) / 2;
  addBox(
    garageDepth + 0.25,
    GROUND_H,
    southGroundSpanZ,
    stoneCladMat,
    eastX - (garageDepth + 0.25) / 2 + 0.08,
    GROUND_H / 2,
    southGroundCenterZ,
  );

  // Ground floor Center lobby enclosure block (recessed 0.55 m behind eastX so doors sit inside stone reveal)
  const lobbyStartZ = -2.85 * s;
  const lobbyEndZ = 2.3 * s;
  const lobbySpanZ = lobbyEndZ - lobbyStartZ;
  const lobbyCenterZ = (lobbyStartZ + lobbyEndZ) / 2;
  addBox(
    garageDepth - 0.45,
    GROUND_H,
    lobbySpanZ,
    stoneCladMat,
    eastX - 0.52 - (garageDepth - 0.45) / 2,
    GROUND_H / 2,
    lobbyCenterZ,
  );
  // Top lintel & flanking stone returns framing the recessed lobby entrance
  addBox(0.75, 0.72, lobbySpanZ + 0.2, stoneCladMat, eastX - 0.26, GROUND_H - 0.36, lobbyCenterZ);

  // Ground floor North OPEN recessed under-building parking garage (z from -hd + 0.16 to -2.85*s)
  const garageStartZ = -hd + 0.16;
  const garageEndZ = -2.85 * s;
  const garageSpanZ = garageEndZ - garageStartZ;
  const garageCenterZ = (garageStartZ + garageEndZ) / 2;
  // Dark interior ceiling & recessed parking deck floor
  addBox(garageDepth, 0.65, garageSpanZ, mats.darkSteel, eastX - garageDepth / 2, GROUND_H - 0.32, garageCenterZ, false);
  addBox(garageDepth + 0.5, 0.08, garageSpanZ - 0.2, mats.asphalt, eastX - garageDepth / 2 + 0.2, 0.04, garageCenterZ, false);
  // Recessed garage dark back wall
  addBox(0.3, GROUND_H - 0.5, garageSpanZ, mats.darkSteel, eastX - garageDepth + 0.15, (GROUND_H - 0.5) / 2, garageCenterZ, false);
  // Outer North-East corner stone pier & interior north structural columns
  addBox(1.15, GROUND_H, 0.72, stoneCladMat, eastX - 0.48, GROUND_H / 2, garageStartZ + 0.36);
  addBox(0.65, GROUND_H, 0.68, stoneCladMat, eastX - 0.28, GROUND_H / 2, garageEndZ - 0.18);
  for (const colX of [eastX - 3.6, eastX - 6.8]) {
    addBox(0.55, GROUND_H - 0.5, 0.55, mats.compoundWallConcrete, colX, (GROUND_H - 0.5) / 2, garageStartZ + 0.38, false);
    addBox(0.55, GROUND_H - 0.5, 0.55, mats.compoundWallConcrete, colX, (GROUND_H - 0.5) / 2, garageEndZ - 0.3, false);
  }
  // Overhead garage concrete beam & subtle fluorescent ceiling strips
  addBox(0.45, 0.42, garageSpanZ, stoneCladMat, eastX - 0.12, GROUND_H - 0.21, garageCenterZ);
  for (const lx of [eastX - 2.6, eastX - 5.8]) {
    addBox(0.18, 0.08, garageSpanZ - 2.0, mats.alNoorWhiteCladding, lx, GROUND_H - 0.68, garageCenterZ, false);
  }
  // Twin orange-red & white striped boom barriers at garage threshold (outer actuator pedestals + meeting arms)
  const barrierX = eastX + 0.08;
  const southPedZ = garageEndZ - 0.72;
  const northPedZ = garageStartZ + 0.96;
  const armLen = Math.max(2.1, (garageSpanZ - 2.2) / 2);
  for (const [pedZ, dir] of [
    [southPedZ, -1],
    [northPedZ, 1],
  ] as const) {
    addBox(0.28, 1.02, 0.28, mats.barrierRed, barrierX, 0.51, pedZ, false);
    addBox(0.32, 0.1, 0.32, mats.darkSteel, barrierX, 1.04, pedZ, false);
    const armCenterZ = pedZ + dir * (armLen / 2 + 0.14);
    addBox(0.06, 0.08, armLen, mats.barrierWhite, barrierX, 0.88, armCenterZ, false);
    for (let k = 0; k < 3; k++) {
      const stripeZ = pedZ + dir * (0.48 + k * (armLen / 3.2));
      addBox(0.075, 0.09, 0.26, mats.barrierRed, barrierX, 0.88, stripeZ, false);
    }
  }
  // Two parked cars tucked cleanly inside the shaded garage bay
  for (const [cx, cz, variant] of [
    [eastX - 5.4, garageStartZ + 1.85, 'sedan_charcoal'],
    [eastX - 5.1, garageEndZ - 1.85, 'sedan_silver'],
  ] as const) {
    const car = ctx.vehicles.createVehicle(variant);
    car.position.set(cx, 0.08, cz);
    car.rotation.y = Math.PI / 2;
    group.add(car);
  }

  // Upper 5-story recessed structural core (set back to coreRecessX so front balconies have true 3D depth)
  const upperCoreW = W - 1.45;
  const upperCoreCenterX = -hw + 0.45 + upperCoreW / 2;
  addBox(
    upperCoreW,
    BODY_TOP_Y - GROUND_H,
    D - 0.52,
    accentWallMat,
    upperCoreCenterX,
    GROUND_H + (BODY_TOP_Y - GROUND_H) / 2,
    0,
  );

  // Horizontal transfer fascia beam separating Ground stone podium from Floor 1
  addBox(W + 0.12, 0.36, D + 0.12, accentWallMat, 0.08, GROUND_H + 0.14, 0);

  // Roofline parapet, coping, rooftop floor & stepped mechanical penthouse
  addBox(W - 0.45, PARAPET_H, D - 0.28, lightWallMat, -0.05, BODY_TOP_Y + PARAPET_H / 2, 0);
  addBox(W - 0.15, 0.22, D + 0.04, lightWallMat, -0.05, BODY_TOP_Y + PARAPET_H + 0.08, 0);
  addBox(W - 2.2, 0.16, D - 1.8, mats.rooftopConcrete, -0.2, BODY_TOP_Y + 0.08, 0, false);
  // Stepped rooftop mechanical headhouse (visible peeking over the center roofline in Dec 2025 photos)
  addBox(12.5, 1.85, 8.8, lightWallMat, 3.2, BODY_TOP_Y + 0.92, 0);
  addBox(8.6, 0.85, 6.0, lightWallMat, 4.0, BODY_TOP_Y + 2.22, 0);
  addBox(8.9, 0.14, 6.3, accentWallMat, 4.0, BODY_TOP_Y + 2.68, 0, false);

  // ==================== EAST (+X) GROUND-FLOOR LOBBY, SIGNAGE & STREET LIFE ====================
  // Raised 3-step entrance stair (x from eastX - 0.45 to eastX + 0.95)
  const stepSpanZ = 4.35 * s;
  const stepCenterZ = 0.25 * s;
  for (let st = 0; st < 3; st++) {
    const stepH = 0.17;
    const stepDepth = 1.48 - st * 0.36;
    addBox(
      stepDepth,
      stepH,
      stepSpanZ,
      isWarm ? mats.fillerSandstone : mats.jabriGranite,
      eastX - 0.48 + stepDepth / 2,
      st * stepH + stepH / 2,
      stepCenterZ,
      false,
    );
  }
  // Main champagne-gold gridded double glass lobby door (sits on top of 3rd step at y = 0.51)
  const mainDoorZ = 0.45 * s;
  const mainDoorW = 3.15 * s;
  addPlane(mainDoorW, 3.18, lobbyDoorMat, eastX - 0.46, 0.51 + 1.59, mainDoorZ, Math.PI / 2);
  // Stone pier between main door and sidelight bearing street number plaque ("30", "32", "34")
  const pierZ = -1.48 * s;
  addBox(0.58, 3.65, 0.72 * s, stoneCladMat, eastX - 0.22, 1.82, pierZ);
  addPlane(0.46, 0.46, numPlaqueMat, eastX + 0.1, 1.72, pierZ, Math.PI / 2);
  // Tall narrow gridded sidelight window on North (-Z) side of lobby pier
  const sideLightZ = -2.26 * s;
  addPlane(0.86 * s, 3.18, lobbyDoorMat, eastX - 0.42, 0.51 + 1.59, sideLightZ, Math.PI / 2);

  // Lobby planters & curb bollards per building
  const addConicalPlanter = (x: number, z: number) => {
    const pot = new THREE.Mesh(ctx.geometries.cylinder(0.24, 0.16, 0.68, 12), mats.alNoorWhiteCladding);
    pot.position.set(x, 0.34, z);
    pot.castShadow = true;
    pot.receiveShadow = true;
    group.add(pot);
    const shrub = new THREE.Mesh(ctx.geometries.sphere(0.28, 10, 8), mats.treeFoliage);
    shrub.position.set(x, 0.84, z);
    shrub.castShadow = true;
    group.add(shrub);
  };
  if (spec.lobbyPlanters === 'twin_conical') {
    addConicalPlanter(eastX + 0.68, stepCenterZ + stepSpanZ / 2 + 0.38);
    addConicalPlanter(eastX + 0.68, stepCenterZ - stepSpanZ / 2 - 0.32);
  } else if (spec.lobbyPlanters === 'single_north') {
    addConicalPlanter(eastX + 0.65, stepCenterZ - stepSpanZ / 2 - 0.28);
    for (const bz of [stepCenterZ + 1.5, stepCenterZ + 2.85, stepCenterZ + 4.15]) {
      const bollard = new THREE.Mesh(
        ctx.geometries.cylinder(0.11, 0.12, 0.62, 10),
        mats.fillerSandstone,
      );
      bollard.position.set(eastX + 1.45, 0.31, bz);
      bollard.castShadow = true;
      group.add(bollard);
    }
  } else {
    for (const bz of [stepCenterZ + 1.4, stepCenterZ + 2.8, stepCenterZ + 4.2]) {
      const bollard = new THREE.Mesh(
        ctx.geometries.cylinder(0.11, 0.12, 0.62, 10),
        mats.fillerSandstone,
      );
      bollard.position.set(eastX + 1.45, 0.31, bz);
      bollard.castShadow = true;
      group.add(bollard);
    }
  }

  // Direct-mounted 3D dark charcoal building lettering on South (+Z) stacked-stone wall
  addPlane(4.9 * s, 1.48, titleLetteringMat, eastX + 0.12, 2.75, 6.25 * s, Math.PI / 2);

  // Large white-bordered black FOR RENT banner directly on South ground stone wall (Al Nahda Residency)
  if (spec.forRentBannerPhone) {
    const rentMat = ctx.signage.getOrCreate(`${spec.signKeyPrefix}_v2_for_rent_banner`, {
      width: 384,
      height: 176,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.55,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#18181b';
        c.fillRect(10, 10, w - 20, h - 20);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '800 30px sans-serif';
        c.fillText('للإيجار', w / 2, 42);
        c.font = '800 28px sans-serif';
        c.fillText('FOR RENT', w / 2, 82);
        c.font = '900 44px sans-serif';
        c.fillText(spec.forRentBannerPhone!, w / 2, 134);
      },
    });
    addPlane(2.45 * s, 1.12, rentMat, eastX + 0.12, 1.52, 3.85 * s, Math.PI / 2);
  }

  // Small white rectangular plaque beside lobby steps (Bin Huraiz 2 & 3)
  if (spec.smallPlaqueLines && spec.smallPlaqueLines.length > 0) {
    const plaqueMat = ctx.signage.getOrCreate(`${spec.signKeyPrefix}_v2_small_plaque`, {
      width: 256,
      height: 144,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.45,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#64748b';
        c.lineWidth = 6;
        c.strokeRect(4, 4, w - 8, h - 8);
        c.fillStyle = '#0f172a';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const lines = spec.smallPlaqueLines!;
        lines.forEach((line, i) => {
          c.font = i === 0 ? '900 28px sans-serif' : '700 22px sans-serif';
          c.fillText(line, w / 2, (h / (lines.length + 1)) * (i + 1));
        });
      },
    });
    addPlane(1.18, 0.66, plaqueMat, eastX + 0.12, 1.48, 3.35 * s, Math.PI / 2);
  }

  // Optional RTA Paid Parking Zone 241C post on south sidewalk (Bin Huraiz 3)
  if (spec.hasRtaParkingPost) {
    const rtaPost = ctx.furniture.createRtaParkingPost();
    rtaPost.position.set(eastX + 1.25, 0.02, 7.1 * s);
    rtaPost.rotation.y = Math.PI / 2;
    group.add(rtaPost);
  }

  // ==================== EAST (+X) 7-BAY UPPER FACADE (LEVELS 1–5 + ROOF CROWN) ====================
  // Shared curved geometries (tracked in GeometryPool for automatic disposal)
  const centerSpanZ = 5.65 * s;
  const centerSlabBaseDepth = 1.22;
  const centerBow = 0.68;
  const centerCurvedSlabGeo = ctx.geometries.trackUnique(
    createCurvedBalconySlabGeometry(centerSpanZ, centerSlabBaseDepth, centerBow, 0.28),
  );
  const centerCurvedRailGeo = ctx.geometries.trackUnique(
    createCurvedRailingRibbonGeometry(centerSpanZ - 0.16, centerSlabBaseDepth - 0.08, centerBow, 1.02, 14),
  );

  const outerSpanZ = 3.22 * s;
  const outerSlabBaseDepth = 1.18;
  const outerBow = 0.46;
  const outerCurvedSlabGeo = ctx.geometries.trackUnique(
    createCurvedBalconySlabGeometry(outerSpanZ, outerSlabBaseDepth, outerBow, 0.26),
  );
  const outerCurvedRailGeo = ctx.geometries.trackUnique(
    createCurvedRailingRibbonGeometry(outerSpanZ - 0.14, outerSlabBaseDepth - 0.08, outerBow, 1.02, 10),
  );

  // --- BAYS 2 & 6: TWIN PROUD PROJECTING VERTICAL SHAFT PIERS (z = ±6.45 * s) ---
  const pierSpanZ = 2.22 * s;
  for (const side of [-1, 1] as const) {
    const pz = side * 6.45 * s;
    // Floor 1 segment: medium slate grey (on Bin Huraiz 2 & 3) / warm ochre, projecting to eastX + 0.34
    const f1Depth = eastX + 0.34 - coreRecessX;
    addBox(f1Depth, FLOOR_H, pierSpanZ, accentWallMat, coreRecessX + f1Depth / 2, GROUND_H + FLOOR_H / 2, pz);

    // Floors 2–5 + rooftop pier cap (rising 1.10 m above main roof parapet!): crisp off-white, projecting to eastX + 0.64!
    const upperPierBottomY = GROUND_H + FLOOR_H;
    const upperPierTopY = BODY_TOP_Y + PARAPET_H + 1.05;
    const upperPierH = upperPierTopY - upperPierBottomY;
    const upperPierDepth = eastX + 0.64 - coreRecessX;
    addBox(
      upperPierDepth,
      upperPierH,
      pierSpanZ,
      lightWallMat,
      coreRecessX + upperPierDepth / 2,
      upperPierBottomY + upperPierH / 2,
      pz,
    );
    // Crisp pier cap coping
    addBox(upperPierDepth + 0.12, 0.16, pierSpanZ + 0.12, lightWallMat, coreRecessX + upperPierDepth / 2, upperPierTopY + 0.08, pz, false);

    // Stacked small recessed square shaft windows on all 5 floors (f = 0..4)
    for (let f = 0; f < UPPER_FLOORS; f++) {
      const fy = GROUND_H + f * FLOOR_H + FLOOR_H * 0.54;
      const winFaceX = f === 0 ? eastX + 0.35 : eastX + 0.65;
      addPlane(0.72, 0.72, shaftWinMat, winFaceX, fy, pz, Math.PI / 2);
      // Small shadow reveal sill
      addBox(0.14, 0.08, 0.82, f === 0 ? accentWallMat : lightWallMat, winFaceX - 0.02, fy - 0.39, pz, false);
    }
  }

  // --- BAYS 3 & 5: TWIN VERTICAL CURTAIN-WALL BAYS (z = ±4.10 * s) ---
  const cwBaySpanZ = 2.52 * s;
  const cwDepth = eastX + 0.16 - coreRecessX;
  for (const side of [-1, 1] as const) {
    const cz = side * 4.1 * s;
    // Full-height medium slate grey (or warm ochre) surround wall from Floor 1 to Roof Parapet
    const surroundH = BODY_TOP_Y + PARAPET_H - GROUND_H;
    addBox(cwDepth, surroundH, cwBaySpanZ, accentWallMat, coreRecessX + cwDepth / 2, GROUND_H + surroundH / 2, cz);

    // Floor 1: Square gold-framed 3×3 mullioned window
    const f1Y = GROUND_H + FLOOR_H * 0.54;
    addPlane(1.88 * s, 1.82, mullionedWinMat, eastX + 0.18, f1Y, cz, Math.PI / 2);
    addBox(0.18, 0.12, 2.02 * s, lightWallMat, eastX + 0.18, f1Y - 0.96, cz, false);

    // Floors 2–5: Continuous 4-story tall reflective slate-blue 4×12 gridded curtain-wall glass strip!
    const cwBottomY = GROUND_H + FLOOR_H + 0.16;
    const cwHeight = 4 * FLOOR_H - 0.28;
    addPlane(1.94 * s, cwHeight, tallCurtainGlassMat, eastX + 0.19, cwBottomY + cwHeight / 2, cz, Math.PI / 2);
    // Subtle vertical champagne-gold side trim strips framing curtain glass
    for (const tz of [-0.98 * s, 0.98 * s]) {
      addBox(0.08, cwHeight, 0.07, goldAccentMat, eastX + 0.18, cwBottomY + cwHeight / 2, cz + tz, false);
    }
  }

  // --- BAY 4: CENTRAL WIDE BALCONY BAY (z = 0, directly above Main Lobby) ---
  for (let f = 0; f < UPPER_FLOORS; f++) {
    const slabY = GROUND_H + f * FLOOR_H;
    const isCurved = f >= 2; // Floors 1 & 2 straight; Floors 3, 4, 5 curved outward!

    // Recessed interior back wall panel
    addPlane(centerSpanZ - 0.1, FLOOR_H - 0.2, recessWallMat, coreRecessX + 0.02, slabY + FLOOR_H / 2, 0, Math.PI / 2);

    // Twin symmetrical gold-framed sliding balcony doors flanking central privacy fin
    for (const dz of [-1.42 * s, 1.42 * s]) {
      addPlane(2.18 * s, 2.28, balconyDoorMat, coreRecessX + 0.05, slabY + 1.28, dz, Math.PI / 2);
    }

    // Central projecting privacy divider fin (splits central balcony into twin left/right alcoves)
    addBox(0.98, FLOOR_H - 0.24, 0.22, lightWallMat, coreRecessX + 0.49, slabY + FLOOR_H / 2, 0, false);

    // Floor slab + champagne-gold horizontal bar railing
    if (isCurved) {
      const slab = new THREE.Mesh(centerCurvedSlabGeo, lightWallMat);
      slab.position.set(coreRecessX, slabY, 0);
      slab.castShadow = true;
      slab.receiveShadow = true;
      group.add(slab);

      const rail = new THREE.Mesh(centerCurvedRailGeo, goldRailMat);
      rail.position.set(coreRecessX, slabY + 0.26, 0);
      group.add(rail);
    } else {
      addBox(
        centerSlabBaseDepth,
        0.28,
        centerSpanZ,
        lightWallMat,
        coreRecessX + centerSlabBaseDepth / 2,
        slabY + 0.14,
        0,
        false,
      );
      addPlane(
        centerSpanZ - 0.16,
        1.02,
        goldRailMat,
        coreRecessX + centerSlabBaseDepth - 0.06,
        slabY + 0.26 + 0.51,
        0,
        Math.PI / 2,
      );
    }
  }
  // Curved cantilevered roof eyebrow canopy directly above Level 5 central curved balcony
  const centerBrow = new THREE.Mesh(centerCurvedSlabGeo, lightWallMat);
  centerBrow.position.set(coreRecessX, BODY_TOP_Y, 0);
  centerBrow.castShadow = true;
  centerBrow.receiveShadow = true;
  group.add(centerBrow);

  // --- BAYS 1 & 7: OUTER NORTH & SOUTH CORNER BALCONY BAYS (z = ±9.18 * s) ---
  for (const side of [-1, 1] as const) {
    const bz = side * 9.18 * s;
    const outerEdgeZ = side * (hd - 0.28);

    // Outer corner structural return pier wall on Floors 1–5
    const cornerWallH = BODY_TOP_Y - GROUND_H;
    addBox(
      1.08,
      cornerWallH,
      0.34,
      accentWallMat,
      coreRecessX + 0.54,
      GROUND_H + cornerWallH / 2,
      outerEdgeZ,
    );

    for (let f = 0; f < UPPER_FLOORS; f++) {
      const slabY = GROUND_H + f * FLOOR_H;
      const isCurved = f >= 3; // Floors 1–3 straight; Floors 4–5 curved outward (matching Photos 2 & 3!)
      const slabMat = f === 0 && !isWarm ? accentWallMat : lightWallMat;

      // Recessed balcony door & back wall
      addPlane(
        outerSpanZ - 0.2,
        FLOOR_H - 0.2,
        f === 0 ? accentWallMat : recessWallMat,
        coreRecessX + 0.02,
        slabY + FLOOR_H / 2,
        bz,
        Math.PI / 2,
      );
      addPlane(2.15 * s, 2.26, balconyDoorMat, coreRecessX + 0.05, slabY + 1.26, bz, Math.PI / 2);

      if (isCurved) {
        const slab = new THREE.Mesh(outerCurvedSlabGeo, lightWallMat);
        slab.position.set(coreRecessX, slabY, bz);
        slab.castShadow = true;
        slab.receiveShadow = true;
        group.add(slab);

        const rail = new THREE.Mesh(outerCurvedRailGeo, goldRailMat);
        rail.position.set(coreRecessX, slabY + 0.24, bz);
        group.add(rail);
      } else {
        addBox(
          outerSlabBaseDepth,
          0.26,
          outerSpanZ,
          slabMat,
          coreRecessX + outerSlabBaseDepth / 2,
          slabY + 0.13,
          bz,
          false,
        );
        addPlane(
          outerSpanZ - 0.14,
          1.02,
          goldRailMat,
          coreRecessX + outerSlabBaseDepth - 0.06,
          slabY + 0.24 + 0.51,
          bz,
          Math.PI / 2,
        );
      }
    }
    // Curved cantilevered roof brow above Level 5 outer corner balcony
    const outerBrow = new THREE.Mesh(outerCurvedSlabGeo, lightWallMat);
    outerBrow.position.set(coreRecessX, BODY_TOP_Y, bz);
    outerBrow.castShadow = true;
    outerBrow.receiveShadow = true;
    group.add(outerBrow);
  }

  // ==================== NORTH (-Z) & SOUTH (+Z) LONG SIDE ELEVATIONS ====================
  // Photo-accurate side walls (Photos 1, 3, 5): solid front section with stacked windows + mid-rear side balconies + roof rafter fins
  const sideBalconyXs = [-18.2, -10.8, -3.4, 4.0];
  const sideFrontWinXs = [12.5, 16.2, 20.0];
  for (const zDir of [-1, 1] as const) {
    const zFace = zDir * (hd - 0.26);
    const faceRotY = zDir > 0 ? 0 : Math.PI;

    for (let f = 0; f < UPPER_FLOORS; f++) {
      const slabY = GROUND_H + f * FLOOR_H;
      const fy = slabY + FLOOR_H * 0.52;

      // Front ~11 m solid side wall section with stacked gold-framed 3×3 & small windows
      for (let i = 0; i < sideFrontWinXs.length; i++) {
        const wx = sideFrontWinXs[i];
        if (i === 1) {
          addPlane(0.88, 0.88, shaftWinMat, wx, fy + 0.12, zFace + zDir * 0.05, faceRotY);
        } else {
          addPlane(1.78, 1.72, mullionedWinMat, wx, fy + 0.04, zFace + zDir * 0.05, faceRotY);
          addBox(1.92, 0.12, 0.2, lightWallMat, wx, fy - 0.86, zFace + zDir * 0.06, false);
        }
      }

      // Mid-rear side recessed/projecting balcony bays along the narrow courtyard alley
      for (const bx of sideBalconyXs) {
        addBox(5.2, 0.22, 0.72, lightWallMat, bx, slabY + 0.11, zFace + zDir * 0.34, false);
        addPlane(4.95, 0.96, goldRailMat, bx, slabY + 0.22 + 0.48, zFace + zDir * 0.66, faceRotY);
        addPlane(2.6, 2.15, balconyDoorMat, bx, slabY + 1.24, zFace + zDir * 0.05, faceRotY);
        addBox(0.28, FLOOR_H - 0.22, 0.66, lightWallMat, bx - 2.6, slabY + FLOOR_H / 2, zFace + zDir * 0.32, false);
      }
    }

    // Crisp horizontal projecting roof-edge rafter/pergola fins along top cornice (visible in Photo 3!)
    for (let rx = -21.0; rx <= 20.5; rx += 2.6) {
      addBox(0.18, 0.16, 0.82, accentWallMat, rx, BODY_TOP_Y + PARAPET_H - 0.18, zFace + zDir * 0.38, false);
    }
  }

  // ==================== WEST (-X) REAR ELEVATION ====================
  const westX = -hw + 0.44;
  for (let f = 0; f < UPPER_FLOORS; f++) {
    const fy = GROUND_H + f * FLOOR_H + FLOOR_H * 0.52;
    for (const wz of [-7.0, -2.4, 2.4, 7.0]) {
      addPlane(1.9, 1.72, mullionedWinMat, westX - 0.05, fy, wz, -Math.PI / 2);
      addBox(0.2, 0.12, 2.05, lightWallMat, westX - 0.06, fy - 0.9, wz, false);
    }
  }

  // ==================== COURTYARD STONE BOUNDARY WALLS & ARCHED TENSILE SHADES ====================
  const buildCourtyardEdge = (side: -1 | 1, span: number) => {
    if (span <= 0.5) return;
    const wallCenterZ = side * (hd + span / 2);
    const wallH = 2.38;

    // Stacked stone courtyard boundary wall aligned flush with East street facade
    addBox(0.46, wallH, span, stoneCladMat, eastX - 0.06, wallH / 2, wallCenterZ);
    addBox(0.54, 0.18, span + 0.04, lightWallMat, eastX - 0.06, wallH + 0.08, wallCenterZ, false);

    // Arched white tensile fabric parking shade canopies behind the stone wall (2 bays deep along X)
    const sailSpanZ = Math.min(span - 0.3, 4.4);
    const sailCenterZ = side * (hd + 0.15 + sailSpanZ / 2);
    const sailLenX = 5.4;
    const archRise = 0.72;
    const sailGeo = ctx.geometries.trackUnique(
      createArchedTensileSailGeometry(sailLenX, sailSpanZ, archRise, 10),
    );

    for (const cx of [eastX - 3.6, eastX - 10.2]) {
      // Curved off-white tensile fabric barrel-vault roof
      const sail = new THREE.Mesh(sailGeo, mats.mosqueTensileSail);
      sail.position.set(cx, 2.68, sailCenterZ);
      sail.castShadow = true;
      sail.receiveShadow = true;
      group.add(sail);

      // Front white steel bow-truss ridge & horizontal tie beam (visible rising above courtyard wall in Photos 1–6!)
      const frontX = cx + sailLenX / 2 - 0.08;
      addBox(0.1, 0.1, sailSpanZ, mats.alNoorWhiteCladding, frontX, 2.68, sailCenterZ, false);
      // White vertical center king-post & twin angled truss struts on top of arch
      addBox(0.08, archRise + 0.32, 0.08, mats.alNoorWhiteCladding, frontX, 2.68 + (archRise + 0.32) / 2, sailCenterZ, false);
      for (const strutDir of [-1, 1] as const) {
        const strutLen = Math.hypot(sailSpanZ * 0.48, archRise + 0.25);
        const strut = addBox(
          0.07,
          0.07,
          strutLen,
          mats.alNoorWhiteCladding,
          frontX,
          2.68 + (archRise + 0.25) / 2,
          sailCenterZ + strutDir * (sailSpanZ * 0.24),
          false,
        );
        strut.rotation.x = strutDir * Math.atan2(archRise + 0.25, sailSpanZ * 0.48);
      }

      // Steel vertical support columns along building edge
      for (const px of [cx - sailLenX * 0.42, cx + sailLenX * 0.42]) {
        addBox(0.14, 2.7, 0.14, mats.darkSteel, px, 1.35, side * (hd + 0.22), false);
      }
    }
  };

  buildCourtyardEdge(-1, spec.northCourtyardSpan);
  buildCourtyardEdge(1, spec.southCourtyardSpan);
}
