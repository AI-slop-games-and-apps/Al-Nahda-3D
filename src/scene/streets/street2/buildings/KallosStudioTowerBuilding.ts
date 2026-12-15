import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/** World placement & architectural dimensional constants for Al Hawai Twin Towers (Node-safe for unit tests). */
export const AL_HAWAI_WORLD = {
  position: { x: 181, y: 0, z: 45 },
  rotationY: 0,
} as const;

export const AL_HAWAI_PLAN = {
  podiumWidth: 56.0, // World X = 153..209 along north side of Street 26
  podiumDepth: 19.6, // World Z = 35.2..54.8
  podiumHeight: 5.25,
  towerCentersX: [-15.2, 15.2] as const, // Tower A (West) & Tower B (East)
  towerWidth: 24.4,
  towerDepth: 17.6,
  coreWidth: 21.4, // Recessed 1.50m on West/East for deep twin side balcony alcoves
  coreDepth: 15.2, // Recessed 1.20m on South/North for narrow front/rear balcony alcoves
  centralBayWidth: 7.8,
  centralBayFrontZ: 9.35, // Projects +0.55m proud of the 8.80m cream corner piers
  floors: 12,
  floorHeight: 3.1,
  sideBalconyReachX: 12.95, // 0.75m overhang beyond the 12.20m cream side piers
  frontBalconyReachZ: 9.75, // 0.95m overhang beyond the 8.80m cream corner piers
  porticoHalfWidth: 4.2,
  porticoFrontZ: 11.6,
  porticoHeight: 6.45,
} as const;

/** Computes the exact open-sky horizontal clearances between Tower A and Tower B. */
export function getAlHawaiCourtyardClearance(): {
  pierGapM: number;
  balconyGapM: number;
  totalHeightM: number;
} {
  const halfSpan = AL_HAWAI_PLAN.towerCentersX[1];
  const pierGapM = 2 * (halfSpan - AL_HAWAI_PLAN.towerWidth / 2);
  const balconyGapM = 2 * (halfSpan - AL_HAWAI_PLAN.sideBalconyReachX);
  const totalHeightM =
    AL_HAWAI_PLAN.podiumHeight + AL_HAWAI_PLAN.floors * AL_HAWAI_PLAN.floorHeight + 2.4;
  return { pierGapM, balconyGapM, totalHeightM };
}

/** Converts local building coordinates (x, z) to world coordinates. */
export function alHawaiLocalToWorld(lx: number, lz: number): { x: number; z: number } {
  return {
    x: AL_HAWAI_WORLD.position.x + lx,
    z: AL_HAWAI_WORLD.position.z + lz,
  };
}

/** Deterministic pseudo-random helper for realistic per-floor apartment night lighting. */
function hashRoom(towerIdx: number, floor: number, bay: number): number {
  const n = Math.sin((towerIdx + 1) * 127.1 + (floor + 1) * 311.7 + (bay + 1) * 74.7) * 43758.5453;
  return n - Math.floor(n);
}

/**
 * Al Hawai Twin Towers (Block B) — North side of straight Street 26 between East Street (Dubai Carmel School) and RTA Paid Parking / Amman St.
 * Architectural fidelity matching reference photographs:
 * - Twin 12-story stepped classical residential towers separated by a 6.0m open-sky central courtyard above the lobby portal.
 * - Two-tone warm classical Dubai palette: creamy-ivory grooved corner piers (#f0e9da), soft blush-peach / dusty rose-tan central bay & balcony moldings (#e2bfb0), reflective muted sage-teal glazing (#35605e) with crisp white mullions, and ornate white crisscross X-diamond filigree metal balustrades.
 * - South & North elevations: projecting blush-peach central panoramic 4-pane window bay crowned by a stepped classical pediment + rooftop rail, flanked by narrow recessed ornate X-lattice balcony stacks and solid cream corner piers with 2-pane window stacks.
 * - Outer West/East & Inner Courtyard opposing elevations: twin wide 12-story recessed balcony columns separated by a narrow cream center pier, with stepped blush-peach slab fascias, ornate white X-diamond metal railings, lush mid-floor potted plants, and subtle balcony AC condensers.
 * - Shared horizontally-grooved warm caramel-sandstone podium topped by a smooth cantilevered cream cornice & lush green podium roof hedges.
 * - Ground storefronts (left-to-right): Kodak Express / KALLOS PHOTOGRAPHIC STUDIO (with twin hanging blade signs, photo collage banner, STUDIO/CV TYPING entrance & white perforated Arabesque vent grilles on West flank) -> white louvered shutters -> Al Zahed Pharmaceutical & Medical Equipment L.L.C. -> monumental 3D arched sandstone AL HAWAI TWIN TOWERS / برج الحواي التوأم lobby portal -> 24/7 NEW West [W] Zone SUPERMARKET wrapping onto the East corner with UAE flag.
 */
export class KallosStudioTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'kallos_studio_tower',
    name: 'Al Hawai Twin Towers (Kallos · Al Zahed · New West Zone)',
    godotSlug: 'kallos_studio_tower',
    street: 'street2',
    category: 'building',
    summary:
      'Twin 12-story stepped classical cream & blush-peach residential towers (Al Hawai Twin Towers) with panoramic 4-pane sage-teal bays, ornate white X-diamond metal balconies, grooved sandstone podium, Kodak/Kallos Studio corner, Al Zahed Pharmaceuticals, monumental arched AL HAWAI TWIN TOWERS portal, and 24/7 New West Zone Supermarket.',
    position: { ...AL_HAWAI_WORLD.position },
    rotationY: AL_HAWAI_WORLD.rotationY,
    bounds: { x: 58, y: 45, z: 20 },
    focusCamera: { x: 224, y: 24.0, z: 79 },
    focusTarget: { x: 181, y: 18.5, z: 45 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // ==================== 1. PROCEDURAL ARCHITECTURAL & SIGNAGE MATERIALS ====================

    // 1A. Warm Creamy-Ivory Grooved Tower Stucco (corner piers, central side piers, roof cornice)
    const creamPlasterMat = ctx.signage.getOrCreate('al_hawai_cream_plaster', {
      width: 512,
      height: 512,
      roughness: 0.78,
      metalness: 0.02,
      repeatX: 2,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f3ecde';
        c.fillRect(0, 0, cw, ch);
        // Subtle warm mineral stucco texture
        for (let i = 0; i < 1600; i++) {
          const x = (i * 197) % cw;
          const y = (i * 353) % ch;
          c.fillStyle = i % 2 === 0 ? 'rgba(255,253,247,0.22)' : 'rgba(196,181,158,0.16)';
          c.fillRect(x, y, 4, 3);
        }
        // Subtle classical horizontal rustication grooves
        for (let y = 0; y < ch; y += 64) {
          c.fillStyle = 'rgba(174,158,136,0.28)';
          c.fillRect(0, y, cw, 3);
          c.fillStyle = 'rgba(255,252,246,0.35)';
          c.fillRect(0, y + 3, cw, 2);
        }
      },
    });

    // 1B. Soft Blush-Peach / Dusty Rose-Tan Architectural Stucco (central panoramic bay, recessed alcoves, balcony slabs)
    const blushPeachMat = ctx.signage.getOrCreate('al_hawai_blush_peach_stucco', {
      width: 512,
      height: 512,
      roughness: 0.74,
      metalness: 0.03,
      repeatX: 2,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d6ab98';
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 1600; i++) {
          const x = (i * 223) % cw;
          const y = (i * 401) % ch;
          c.fillStyle = i % 2 === 0 ? 'rgba(246,222,210,0.22)' : 'rgba(162,116,96,0.18)';
          c.fillRect(x, y, 4, 3);
        }
        for (let y = 0; y < ch; y += 64) {
          c.fillStyle = 'rgba(148,105,88,0.26)';
          c.fillRect(0, y, cw, 3);
          c.fillStyle = 'rgba(248,228,218,0.28)';
          c.fillRect(0, y + 3, cw, 2);
        }
      },
    });

    // 1C. Warm Dusty-Tan Molded Balcony Lip / Shadow Trim
    const peachTrimMat = ctx.signage.getOrCreate('al_hawai_peach_trim', {
      width: 256,
      height: 256,
      roughness: 0.72,
      metalness: 0.03,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#e3c2b2');
        g.addColorStop(0.45, '#c49885');
        g.addColorStop(1, '#a37966');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
      },
    });

    // 1D. Smooth Cantilevered Warm-Cream Podium Cornice
    const podiumCreamMat = ctx.signage.getOrCreate('al_hawai_podium_cream', {
      width: 256,
      height: 256,
      roughness: 0.58,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, 0, ch);
        g.addColorStop(0, '#f1eadc');
        g.addColorStop(0.72, '#e2d7c5');
        g.addColorStop(1, '#c9bca7');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
      },
    });

    // Helper for horizontally-grooved warm dark-mocha / umber travertine stone blocks (Dec 2025 Street View match)
    const drawMochaStoneCourses = (c: CanvasRenderingContext2D, cw: number, ch: number) => {
      c.fillStyle = '#866e54';
      c.fillRect(0, 0, cw, ch);
      const rows = 9;
      const rowH = ch / rows;
      const shades = [
        '#8c7459',
        '#80694f',
        '#91795e',
        '#7c664d',
        '#8a7257',
        '#78624a',
        '#8e765b',
        '#836c52',
        '#7e684e',
      ];
      for (let r = 0; r < rows; r++) {
        const y0 = r * rowH;
        const rowGrad = c.createLinearGradient(0, y0, 0, y0 + rowH);
        rowGrad.addColorStop(0, shades[(r + 2) % shades.length]);
        rowGrad.addColorStop(0.5, shades[r % shades.length]);
        rowGrad.addColorStop(1, shades[(r + 5) % shades.length]);
        c.fillStyle = rowGrad;
        c.fillRect(0, y0, cw, rowH);

        // Natural honed travertine stone striations & mineral grain
        for (let i = 0; i < 64; i++) {
          c.fillStyle =
            i % 3 === 0
              ? 'rgba(214, 194, 168, 0.11)'
              : i % 3 === 1
                ? 'rgba(68, 52, 36, 0.13)'
                : 'rgba(154, 128, 98, 0.10)';
          const sx = (i * 47 + r * 37) % cw;
          const sy = y0 + 5 + ((i * 17 + r * 11) % Math.max(8, rowH - 10));
          const sw = 18 + ((i * 13) % 44);
          c.fillRect(sx, sy, sw, 2.5);
        }

        // Crisp deeply-recessed horizontal architectural stone reveal groove + warm lower lip highlight
        c.fillStyle = '#483827';
        c.fillRect(0, y0, cw, 5.5);
        c.fillStyle = 'rgba(218, 198, 172, 0.34)';
        c.fillRect(0, y0 + 5.5, cw, 2);

        // Staggered ashlar vertical stone block joints
        const jx1 = ((r % 2) * 192 + 96) % cw;
        const jx2 = (jx1 + Math.floor(cw * 0.5)) % cw;
        c.fillStyle = 'rgba(66, 50, 34, 0.36)';
        c.fillRect(jx1, y0, 3, rowH);
        c.fillRect(jx2, y0, 3, rowH);
        c.fillStyle = 'rgba(210, 190, 162, 0.16)';
        c.fillRect(jx1 + 3, y0, 1.5, rowH);
        c.fillRect(jx2 + 3, y0, 1.5, rowH);
      }
      // Subtle grounded plinth weathering near sidewalk
      const baseGrad = c.createLinearGradient(0, ch * 0.86, 0, ch);
      baseGrad.addColorStop(0, 'rgba(42, 32, 22, 0)');
      baseGrad.addColorStop(1, 'rgba(42, 32, 22, 0.28)');
      c.fillStyle = baseGrad;
      c.fillRect(0, ch * 0.86, cw, ch * 0.14);
    };

    // 1E. Horizontally-Grooved Warm Mocha-Umber Stone Podium Cladding (wide walls)
    const sandstonePodiumMat = ctx.signage.getOrCreate('al_hawai_sandstone_podium', {
      width: 512,
      height: 512,
      roughness: 0.82,
      metalness: 0.03,
      repeatX: 10,
      repeatY: 1,
      draw: drawMochaStoneCourses,
    });

    // 1E-b. Unstretched Grooved Mocha-Umber Stone for 3D Pilasters, Columns & Connector Wing
    const sandstonePilasterMat = ctx.signage.getOrCreate('al_hawai_sandstone_pilaster', {
      width: 256,
      height: 512,
      roughness: 0.82,
      metalness: 0.03,
      repeatX: 1,
      repeatY: 1,
      draw: drawMochaStoneCourses,
    });

    // 1E-c. Polished Espresso-Chocolate Veined Marble for Arched Entrance Portico Frame & Columns
    const darkMarblePorticoMat = ctx.signage.getOrCreate('al_hawai_portico_dark_marble', {
      width: 256,
      height: 256,
      roughness: 0.32,
      metalness: 0.14,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#5d3e31');
        g.addColorStop(0.5, '#4b3126');
        g.addColorStop(1, '#583b2e');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Subtle warm caramel & espresso marble veining
        c.strokeStyle = 'rgba(168, 132, 108, 0.16)';
        c.lineWidth = 2;
        for (let i = 0; i < 14; i++) {
          c.beginPath();
          c.moveTo((i * 39) % cw, 0);
          c.bezierCurveTo(
            (i * 53 + 40) % cw,
            ch * 0.35,
            (i * 29 + 90) % cw,
            ch * 0.68,
            (i * 61 + 20) % cw,
            ch,
          );
          c.stroke();
        }
        c.strokeStyle = 'rgba(28, 16, 11, 0.22)';
        c.lineWidth = 1.5;
        for (let y = 32; y < ch; y += 64) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    // 1F. Ornate White Crisscross X-Diamond Filigree Metal Balcony Balustrade (alphaTest cutout — zero sorting glitches!)
    const xFiligreeRailingMat = ctx.signage.getOrCreate('al_hawai_x_filigree_railing', {
      width: 512,
      height: 192,
      roughness: 0.34,
      metalness: 0.32,
      side: THREE.DoubleSide,
      alphaTest: 0.42,
      draw: (c, cw, ch) => {
        c.clearRect(0, 0, cw, ch);
        const topY = 16;
        const botY = ch - 18;
        const midTop = topY + 22;
        const midBot = botY - 14;
        const panelCount = 6;
        const stepX = cw / panelCount;

        // Top & bottom powder-coated warm-white metal horizontal bars
        c.fillStyle = '#f2ede3';
        c.fillRect(0, 4, cw, 14);
        c.fillRect(0, midTop - 4, cw, 8);
        c.fillRect(0, midBot - 4, cw, 8);
        c.fillRect(0, botY, cw, 12);

        // Subtle warm underside shadow on horizontal bars for crisp 3D read
        c.fillStyle = '#c8bfb2';
        c.fillRect(0, 16, cw, 3);
        c.fillRect(0, midTop + 3, cw, 2);
        c.fillRect(0, botY + 10, cw, 3);

        // Top frieze mini-rings between upper twin bars
        c.strokeStyle = '#efeae0';
        c.lineWidth = 4;
        for (let i = 0; i < panelCount * 2; i++) {
          const cx = (i + 0.5) * (stepX / 2);
          c.beginPath();
          c.arc(cx, (topY + midTop) / 2, 7, 0, Math.PI * 2);
          c.stroke();
        }

        // Main crisscross X-diamond wrought-iron lattice inside each bay
        for (let i = 0; i < panelCount; i++) {
          const x0 = i * stepX;
          const x1 = x0 + stepX;
          const xm = (x0 + x1) / 2;
          const ym = (midTop + midBot) / 2;

          // Vertical baluster post separating bays
          c.fillStyle = '#ece6db';
          c.fillRect(x0 - 4, 12, 8, botY - 8);

          // Bold outer X diagonals
          c.strokeStyle = '#f3eee5';
          c.lineWidth = 7;
          c.beginPath();
          c.moveTo(x0 + 4, midTop);
          c.lineTo(x1 - 4, midBot);
          c.moveTo(x1 - 4, midTop);
          c.lineTo(x0 + 4, midBot);
          c.stroke();

          // Inner inscribed diamond + delicate center rosette ring
          c.lineWidth = 5;
          c.beginPath();
          c.moveTo(xm, midTop + 4);
          c.lineTo(x1 - 6, ym);
          c.lineTo(xm, midBot - 4);
          c.lineTo(x0 + 6, ym);
          c.closePath();
          c.stroke();

          c.lineWidth = 4;
          c.beginPath();
          c.arc(xm, ym, 13, 0, Math.PI * 2);
          c.stroke();

          // Secondary thin diagonal accent lines
          c.strokeStyle = '#e5ded2';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(xm, midTop);
          c.lineTo(xm, midBot);
          c.stroke();
        }
        // Closing right vertical post
        c.fillStyle = '#ece6db';
        c.fillRect(cw - 5, 12, 5, botY - 8);
      },
    });

    // 1G. White Perforated Arabesque / Geometric Podium Vent Grille (West flank under Kallos in 112515)
    const arabesqueVentMat = ctx.signage.getOrCreate('al_hawai_arabesque_vent', {
      width: 256,
      height: 256,
      roughness: 0.55,
      metalness: 0.15,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1f2326';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#ece8df';
        c.lineWidth = 10;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        const cols = 6;
        const rows = 6;
        const cellW = (cw - 24) / cols;
        const cellH = (ch - 24) / rows;
        c.strokeStyle = '#e6e1d6';
        c.lineWidth = 5;
        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const x = 12 + col * cellW;
            const y = 12 + r * cellH;
            c.strokeRect(x + 2, y + 2, cellW - 4, cellH - 4);
            c.beginPath();
            c.moveTo(x + cellW / 2, y + 2);
            c.lineTo(x + cellW - 2, y + cellH / 2);
            c.lineTo(x + cellW / 2, y + cellH - 2);
            c.lineTo(x + 2, y + cellH / 2);
            c.closePath();
            c.stroke();
          }
        }
      },
    });

    // 1H. Reflective Muted Sage-Teal Architectural Windows (4-Pane Central Panoramic, 2-Pane Corner Pier, Sliding Balcony Doors)
    const drawTealWindowCanvas = (
      c: CanvasRenderingContext2D,
      cw: number,
      ch: number,
      panes: number,
      isDoor: boolean,
      litMode: 'day' | 'emissive',
      litFraction: number,
    ) => {
      if (litMode === 'emissive') {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
      } else {
        // Crisp white aluminum outer frame
        c.fillStyle = '#ece9e1';
        c.fillRect(0, 0, cw, ch);
      }

      const border = isDoor ? 14 : 12;
      const innerW = cw - border * 2;
      const innerH = ch - border * 2;
      const mullionW = isDoor ? 10 : 8;
      const paneW = (innerW - mullionW * (panes - 1)) / panes;

      for (let p = 0; p < panes; p++) {
        const px = border + p * (paneW + mullionW);
        const py = border;
        if (litMode === 'day') {
          const grad = c.createLinearGradient(px, py, px, py + innerH);
          if (isDoor) {
            grad.addColorStop(0, '#2a4d4e');
            grad.addColorStop(0.45, '#3b6766');
            grad.addColorStop(1, '#1f3b3d');
          } else {
            grad.addColorStop(0, '#447471');
            grad.addColorStop(0.38, '#588c87');
            grad.addColorStop(0.62, '#345e5c');
            grad.addColorStop(1, '#264948');
          }
          c.fillStyle = grad;
          c.fillRect(px, py, paneW, innerH);

          // Soft diagonal sky reflection sheen
          c.fillStyle = 'rgba(215, 240, 238, 0.14)';
          c.beginPath();
          c.moveTo(px + paneW * 0.1, py);
          c.lineTo(px + paneW * 0.55, py);
          c.lineTo(px + paneW * 0.2, py + innerH);
          c.lineTo(px, py + innerH);
          c.closePath();
          c.fill();

          // Subtle interior drape / curtain depth on upper portion
          c.fillStyle = 'rgba(22, 42, 43, 0.25)';
          c.fillRect(px, py, paneW, innerH * 0.22);

          // Subtle horizontal transom bar for 4-pane & 2-pane windows
          if (!isDoor) {
            c.fillStyle = '#e5e2da';
            c.fillRect(px, py + innerH * 0.24, paneW, 5);
          }
        } else if (litFraction > 0) {
          const warmTone = litFraction > 0.72 ? '#ffd996' : '#f7c170';
          const grad = c.createLinearGradient(px, py, px, py + innerH);
          grad.addColorStop(0, warmTone);
          grad.addColorStop(0.75, '#d49448');
          grad.addColorStop(1, '#7a5125');
          c.fillStyle = grad;
          c.fillRect(px + 2, py + 2, paneW - 4, innerH - 4);
        }
      }

      if (litMode === 'day') {
        // Inner dark shadow gasket around frame
        c.strokeStyle = 'rgba(42, 56, 56, 0.45)';
        c.lineWidth = 3;
        c.strokeRect(border - 1, border - 1, innerW + 2, innerH + 2);
      }
    };

    const window4PaneLitMat = ctx.signage.getOrCreate('al_hawai_win4_lit', {
      width: 512,
      height: 192,
      roughness: 0.16,
      metalness: 0.35,
      emissiveColor: 0xffd28a,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.92,
      draw: (c, w, h) => drawTealWindowCanvas(c, w, h, 4, false, 'day', 0.85),
      drawEmissive: (c, w, h) => drawTealWindowCanvas(c, w, h, 4, false, 'emissive', 0.85),
    });

    const window4PaneDimMat = ctx.signage.getOrCreate('al_hawai_win4_dim', {
      width: 512,
      height: 192,
      roughness: 0.16,
      metalness: 0.35,
      emissiveColor: 0x6ea3a8,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.12,
      draw: (c, w, h) => drawTealWindowCanvas(c, w, h, 4, false, 'day', 0),
      drawEmissive: (c, w, h) => drawTealWindowCanvas(c, w, h, 4, false, 'emissive', 0.35),
    });

    const window2PaneLitMat = ctx.signage.getOrCreate('al_hawai_win2_lit', {
      width: 256,
      height: 256,
      roughness: 0.16,
      metalness: 0.35,
      emissiveColor: 0xffcf84,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.88,
      draw: (c, w, h) => drawTealWindowCanvas(c, w, h, 2, false, 'day', 0.8),
      drawEmissive: (c, w, h) => drawTealWindowCanvas(c, w, h, 2, false, 'emissive', 0.8),
    });

    const window2PaneDimMat = ctx.signage.getOrCreate('al_hawai_win2_dim', {
      width: 256,
      height: 256,
      roughness: 0.16,
      metalness: 0.35,
      emissiveColor: 0x5c8b90,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.1,
      draw: (c, w, h) => drawTealWindowCanvas(c, w, h, 2, false, 'day', 0),
      drawEmissive: (c, w, h) => drawTealWindowCanvas(c, w, h, 2, false, 'emissive', 0.3),
    });

    const balconyDoorLitMat = ctx.signage.getOrCreate('al_hawai_balc_door_lit', {
      width: 384,
      height: 256,
      roughness: 0.2,
      metalness: 0.28,
      emissiveColor: 0xffd082,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.86,
      draw: (c, w, h) => drawTealWindowCanvas(c, w, h, 3, true, 'day', 0.78),
      drawEmissive: (c, w, h) => drawTealWindowCanvas(c, w, h, 3, true, 'emissive', 0.78),
    });

    const balconyDoorDimMat = ctx.signage.getOrCreate('al_hawai_balc_door_dim', {
      width: 384,
      height: 256,
      roughness: 0.2,
      metalness: 0.28,
      emissiveColor: 0x4f787d,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.08,
      draw: (c, w, h) => drawTealWindowCanvas(c, w, h, 3, true, 'day', 0),
      drawEmissive: (c, w, h) => drawTealWindowCanvas(c, w, h, 3, true, 'emissive', 0.25),
    });

    // 1I. Storefront Signage (Kodak/Kallos + Blade Signs + Kallos Window Collage, Al Zahed, AL HAWAI TWIN TOWERS Arch, New West Zone Supermarket + Posters, UAE Flag)
    const kallosKodakSignMat = ctx.signage.getOrCreate('al_hawai_kallos_kodak_fascia', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.08,
      emissiveColor: 0xfff0c2,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        // Left Kodak Express bright golden-yellow panel
        c.fillStyle = '#f2c827';
        c.fillRect(0, 0, 340, ch);
        c.fillStyle = '#d32420';
        c.font = '900 72px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Kodak', 170, 74);
        c.fillStyle = '#7f1d1d';
        c.font = 'italic 700 32px sans-serif';
        c.fillText('express', 102, 134);
        c.fillStyle = '#e53935';
        c.fillRect(166, 118, 162, 32);
        c.fillStyle = '#ffffff';
        c.font = '700 18px sans-serif';
        c.fillText('Digital Solutions', 247, 135);

        // Right dark charcoal KALLOS PHOTOGRAPHIC STUDIO panel
        c.fillStyle = '#323539';
        c.fillRect(340, 0, cw - 340, ch);
        // Subtle warm golden bottom accent bar
        c.fillStyle = '#e7bd4b';
        c.fillRect(340, ch - 12, cw - 340, 12);

        // Red-and-white circular KS emblem
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.arc(392, 92, 36, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#d93829';
        c.lineWidth = 6;
        c.stroke();
        c.fillStyle = '#d93829';
        c.font = '900 34px sans-serif';
        c.fillText('KS', 392, 95);

        // KALLOS PHOTOGRAPHIC STUDIO + Arabic + Phone
        c.textAlign = 'left';
        c.fillStyle = '#f0a643';
        c.font = '800 54px sans-serif';
        c.fillText('KALLOS', 442, 74);
        c.fillStyle = '#e5e7eb';
        c.font = '700 22px sans-serif';
        c.fillText('PHOTOGRAPHIC', 666, 62);
        c.fillStyle = '#ffffff';
        c.font = '800 56px sans-serif';
        c.fillText('STUDIO', 664, 114);
        c.fillStyle = '#d1d5db';
        c.font = '600 24px sans-serif';
        c.fillText('+971 55 511 8004', 444, 136);
        c.fillStyle = '#f8fafc';
        c.font = '700 22px serif';
        c.textAlign = 'right';
        c.fillText('كالوس للتصوير الفوتوغرافي', cw - 20, 40);
      },
    });

    const kallosBladeSignMat = ctx.signage.getOrCreate('al_hawai_kallos_blade_sign', {
      width: 256,
      height: 192,
      roughness: 0.32,
      metalness: 0.1,
      side: THREE.DoubleSide,
      emissiveColor: 0xfff0b8,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f3cc28';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#2d3136';
        c.fillRect(cw * 0.56, 0, cw * 0.44, ch);
        c.fillStyle = '#d32420';
        c.font = '900 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Kodak', cw * 0.28, ch * 0.38);
        c.fillStyle = '#1f2328';
        c.font = '700 20px sans-serif';
        c.fillText('express', cw * 0.28, ch * 0.64);
        c.fillStyle = '#f4b448';
        c.font = '900 28px sans-serif';
        c.fillText('KALLOS', cw * 0.78, ch * 0.36);
        c.fillStyle = '#ffffff';
        c.font = '800 24px sans-serif';
        c.fillText('STUDIO', cw * 0.78, ch * 0.64);
      },
    });

    const kallosStorefrontMat = ctx.signage.getOrCreate('al_hawai_kallos_storefront', {
      width: 1024,
      height: 320,
      roughness: 0.26,
      metalness: 0.18,
      emissiveColor: 0xffe9c2,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        // Dark aluminum shopfront frame
        c.fillStyle = '#1d2024';
        c.fillRect(0, 0, cw, ch);

        // Left collage banner: "Everything in photography under one roof · KALLOS STUDIO"
        c.fillStyle = '#2a2e33';
        c.fillRect(14, 14, 520, ch - 28);
        // Camera lens graphic + colorful photo tiles
        const tileColors = ['#c9a15c', '#5b7c8d', '#a65e4e', '#4c7566', '#d6b47a', '#7c6588'];
        for (let i = 0; i < 6; i++) {
          const tx = 148 + (i % 3) * 122;
          const ty = 26 + Math.floor(i / 3) * 102;
          c.fillStyle = tileColors[i];
          c.fillRect(tx, ty, 112, 92);
          c.strokeStyle = '#ffffff';
          c.lineWidth = 3;
          c.strokeRect(tx, ty, 112, 92);
        }
        // Camera lens circle on left
        c.fillStyle = '#111418';
        c.beginPath();
        c.arc(80, 126, 52, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#6b7280';
        c.lineWidth = 7;
        c.stroke();
        c.fillStyle = '#284a5e';
        c.beginPath();
        c.arc(80, 126, 26, 0, Math.PI * 2);
        c.fill();

        // Bottom caption strip
        c.fillStyle = '#15181c';
        c.fillRect(14, ch - 72, 520, 58);
        c.fillStyle = '#f8fafc';
        c.font = '700 22px sans-serif';
        c.textAlign = 'left';
        c.fillText('Everything in photography under one roof', 28, ch - 36);
        c.fillStyle = '#f0a643';
        c.font = '900 24px sans-serif';
        c.textAlign = 'right';
        c.fillText('KALLOS STUDIO', 522, ch - 36);

        // Right dark glazed STUDIO entrance + CV TYPING panel
        c.fillStyle = '#14191e';
        c.fillRect(552, 14, 240, ch - 28);
        c.fillStyle = '#c9a64c';
        c.font = '800 44px serif';
        c.textAlign = 'center';
        c.fillText('STUDIO', 672, 68);
        c.fillStyle = '#dc2626';
        c.fillRect(638, 124, 68, 28);
        c.fillStyle = '#ffffff';
        c.font = '800 18px sans-serif';
        c.fillText('OPEN', 672, 144);
        // Subtle warm doorway glow
        c.fillStyle = 'rgba(255, 224, 166, 0.24)';
        c.fillRect(584, 166, 176, 134);

        // Far right CV TYPING & services poster
        c.fillStyle = '#1e252b';
        c.fillRect(804, 14, cw - 818, ch - 28);
        c.fillStyle = '#f2c827';
        c.font = '800 28px sans-serif';
        c.fillText('CV TYPING', 908, 66);
        c.fillStyle = '#e2e8f0';
        c.font = '600 18px sans-serif';
        c.fillText('PASSPORT PHOTOS', 908, 114);
        c.fillText('PRINTING & FRAMES', 908, 146);
        c.fillText('VIDEOGRAPHY', 908, 178);
        c.fillStyle = '#d97706';
        c.fillRect(822, 206, 172, 80);
      },
    });

    const alZahedMat = ctx.signage.getOrCreate('al_hawai_al_zahed_sign', {
      width: 640,
      height: 160,
      roughness: 0.34,
      metalness: 0.08,
      emissiveColor: 0xfff5f5,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5f7fa';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#94a3b8';
        c.lineWidth = 6;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.strokeStyle = '#1e3a8a';
        c.lineWidth = 3;
        c.strokeRect(12, 12, cw - 24, ch - 24);
        // Red Arabic heading + blue English subheading matching 14-44-41
        c.fillStyle = '#991b1b';
        c.font = '800 38px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('شركة الزاهد للأدوية والمعدات الطبية ذ.م.م', cw / 2, 58);
        c.fillStyle = '#1e3a8a';
        c.font = '800 22px sans-serif';
        c.fillText('Al Zahed Pharmaceutical & Medical Equipment L.L.C.', cw / 2, 114);
      },
    });

    const alHawaiEntablatureMat = ctx.signage.getOrCreate('al_hawai_arch_entablature', {
      width: 1024,
      height: 320,
      roughness: 0.56,
      metalness: 0.12,
      emissiveColor: 0xffd28e,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.62,
      draw: (c, cw, ch) => {
        // Dark espresso-chocolate brown marble outer frame (exact match to Dec 2025 Street View)
        const frameGrad = c.createLinearGradient(0, 0, 0, ch);
        frameGrad.addColorStop(0, '#604134');
        frameGrad.addColorStop(0.5, '#4d3227');
        frameGrad.addColorStop(1, '#583a2d');
        c.fillStyle = frameGrad;
        c.fillRect(0, 0, cw, ch);

        // Warm sandy-taupe textured stone inset panel curving gently above the arch
        const insetGrad = c.createLinearGradient(0, 38, 0, ch - 26);
        insetGrad.addColorStop(0, '#aa967b');
        insetGrad.addColorStop(0.55, '#9d896f');
        insetGrad.addColorStop(1, '#8c7860');
        c.fillStyle = insetGrad;
        c.beginPath();
        c.moveTo(34, 34);
        c.lineTo(cw - 34, 34);
        c.lineTo(cw - 34, ch - 30);
        c.quadraticCurveTo(cw * 0.5, ch - 118, 34, ch - 30);
        c.closePath();
        c.fill();

        // Fine stone stipple grain inside inset panel
        for (let i = 0; i < 320; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(235, 220, 198, 0.10)' : 'rgba(65, 48, 34, 0.10)';
          c.fillRect((i * 73) % (cw - 80) + 40, (i * 29) % (ch - 90) + 40, 14, 3);
        }

        // Crisp dark marble arch rim trim along the lower curve
        c.strokeStyle = '#3f271e';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(34, ch - 30);
        c.quadraticCurveTo(cw * 0.5, ch - 118, cw - 34, ch - 30);
        c.stroke();

        // Helper to draw curved raised crimson-red 3D lettering along a gentle arc
        const drawArchedText = (
          text: string,
          font: string,
          radius: number,
          centerY: number,
          arcSpread: number,
          color: string,
          shadowColor: string,
        ) => {
          c.font = font;
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          const chars = Array.from(text);
          const n = chars.length;
          for (let i = 0; i < n; i++) {
            const u = n === 1 ? 0 : (i / (n - 1)) - 0.5;
            const ang = u * arcSpread;
            const cx = cw * 0.5 + Math.sin(ang) * radius;
            const cy = centerY - Math.cos(ang) * radius;
            c.save();
            c.translate(cx, cy);
            c.rotate(ang);
            c.fillStyle = shadowColor;
            c.fillText(chars[i], 4, 5);
            c.fillStyle = color;
            c.fillText(chars[i], 0, 0);
            c.strokeStyle = 'rgba(245, 190, 185, 0.25)';
            c.lineWidth = 1;
            c.strokeText(chars[i], 0, 0);
            c.restore();
          }
        };

        // Top line: Bold raised crimson-red Arabic "الحواي توين تاورز"
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 72px serif';
        c.fillStyle = 'rgba(54, 14, 16, 0.72)';
        c.fillText('الحواي توين تاورز', cw * 0.5 + 4, 110 + 5);
        c.fillStyle = '#9c242b';
        c.fillText('الحواي توين تاورز', cw * 0.5, 110);
        c.strokeStyle = 'rgba(240, 178, 175, 0.25)';
        c.lineWidth = 1.2;
        c.strokeText('الحواي توين تاورز', cw * 0.5, 110);

        // Bottom line: Curved bold raised crimson-red English "AL HAWAI TWIN TOWERS"
        drawArchedText(
          'AL HAWAI TWIN TOWERS',
          '900 54px sans-serif',
          1060,
          1254,
          0.62,
          '#a1232b',
          'rgba(52, 12, 14, 0.75)',
        );
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#ff9888';
        c.font = '900 72px serif';
        c.fillText('الحواي توين تاورز', cw * 0.5, 110);
        c.font = '900 52px sans-serif';
        c.fillText('AL HAWAI TWIN TOWERS', cw * 0.5, 200);
      },
    });

    // Helper: West Zone clean off-white metallic fascia base with crisp crimson top stripe + bottom trim
    const drawWestZoneFasciaBase = (c: CanvasRenderingContext2D, cw: number, ch: number, rightRedCap = false) => {
      const bg = c.createLinearGradient(0, 0, 0, ch);
      bg.addColorStop(0, '#eef0f3');
      bg.addColorStop(0.65, '#e2e5ea');
      bg.addColorStop(1, '#cfd4dc');
      c.fillStyle = bg;
      c.fillRect(0, 0, cw, ch);
      // Signature top crimson pinstripe + subtle metallic reveal line
      c.fillStyle = '#c41e22';
      c.fillRect(0, 0, cw, 18);
      c.fillStyle = '#991b1b';
      c.fillRect(0, 18, cw, 4);
      // Subtle bottom dark-bronze trim bar
      c.fillStyle = '#475569';
      c.fillRect(0, ch - 8, cw, 8);
      if (rightRedCap) {
        c.fillStyle = '#c41e22';
        c.fillRect(cw - 16, 0, 16, ch);
      }
    };

    const drawWestZoneWLogo = (c: CanvasRenderingContext2D, cx: number, cy: number, r: number) => {
      c.save();
      c.fillStyle = 'rgba(0,0,0,0.18)';
      c.beginPath();
      c.arc(cx + 3, cy + 4, r, 0, Math.PI * 2);
      c.fill();

      c.fillStyle = '#ffffff';
      c.beginPath();
      c.arc(cx, cy, r, 0, Math.PI * 2);
      c.fill();

      c.strokeStyle = '#4ea52d';
      c.lineWidth = r * 0.19;
      c.stroke();

      c.fillStyle = '#b91c1c';
      c.font = `900 ${Math.round(r * 1.15)}px sans-serif`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('W', cx, cy - r * 0.04);

      c.fillStyle = '#5a1e1e';
      c.font = `700 ${Math.round(r * 0.28)}px sans-serif`;
      c.fillText('Group', cx, cy + r * 0.56);
      c.restore();
    };

    // South (+Z) fascia: NEW West Zone SUPERMARKET [W] المنطقة الغربية سوبرماركت (matches Street View Dec 2025)
    const westZoneSouthFasciaMat = ctx.signage.getOrCreate('al_hawai_wz_fascia_south', {
      width: 1536,
      height: 168,
      roughness: 0.28,
      metalness: 0.08,
      emissiveColor: 0xfff8f5,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        drawWestZoneFasciaBase(c, cw, ch);
        c.textBaseline = 'middle';

        c.fillStyle = '#b91c1c';
        c.font = '800 28px sans-serif';
        c.textAlign = 'left';
        c.fillText('NEW', 34, 64);

        c.font = '900 74px sans-serif';
        c.fillStyle = 'rgba(0,0,0,0.18)';
        c.fillText('West Zone', 110, 96);
        c.fillStyle = '#b91c1c';
        c.fillText('West Zone', 106, 92);

        c.font = '900 54px sans-serif';
        c.fillStyle = 'rgba(0,0,0,0.16)';
        c.fillText('SUPERMARKET', 494, 96);
        c.fillStyle = '#4ea52d';
        c.fillText('SUPERMARKET', 490, 92);

        drawWestZoneWLogo(c, 928, 92, 48);

        c.font = '900 66px serif';
        c.textAlign = 'left';
        c.fillStyle = '#b91c1c';
        c.fillText('المنطقة الغربية', 998, 90);
        c.fillStyle = '#4ea52d';
        c.fillText('سوبرماركت', 1298, 90);
      },
    });

    // Beveled 45° SE Corner fascia: 24 Hrs OPEN | NEW We [W] Zone (matches image_718028bf.png!)
    const westZoneCornerFasciaMat = ctx.signage.getOrCreate('al_hawai_wz_fascia_corner', {
      width: 768,
      height: 168,
      roughness: 0.28,
      metalness: 0.08,
      emissiveColor: 0xfff8f5,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        drawWestZoneFasciaBase(c, cw, ch);
        c.textBaseline = 'middle';
        // Red 24 Hrs OPEN left badge
        c.fillStyle = '#b91c1c';
        c.font = '900 56px sans-serif';
        c.textAlign = 'center';
        c.fillText('24', 58, 74);
        c.font = '800 20px sans-serif';
        c.fillText('Hrs OPEN', 58, 124);

        c.fillStyle = '#b91c1c';
        c.font = '800 22px sans-serif';
        c.textAlign = 'left';
        c.fillText('NEW', 124, 68);
        c.font = '900 76px sans-serif';
        c.fillText('We', 182, 92);

        drawWestZoneWLogo(c, 392, 90, 52);

        c.fillStyle = '#b91c1c';
        c.font = '900 76px sans-serif';
        c.textAlign = 'left';
        c.fillText('Zone', 476, 92);
      },
    });

    // East (+X) fascia along Amman Service Rd: NEW West Zone SUPERMARKET [W] سوبرماركت المنطقة الغربية
    const westZoneEastFasciaMat = ctx.signage.getOrCreate('al_hawai_wz_fascia_east', {
      width: 1536,
      height: 168,
      roughness: 0.28,
      metalness: 0.08,
      emissiveColor: 0xfff8f5,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        drawWestZoneFasciaBase(c, cw, ch);
        c.textBaseline = 'middle';
        c.fillStyle = '#b91c1c';
        c.font = '800 28px sans-serif';
        c.textAlign = 'left';
        c.fillText('NEW', 30, 64);

        c.font = '900 72px sans-serif';
        c.fillText('West Zone', 104, 92);

        c.fillStyle = '#4ea52d';
        c.font = '900 52px sans-serif';
        c.fillText('SUPERMARKET', 488, 92);

        drawWestZoneWLogo(c, 924, 92, 48);

        c.font = '900 64px serif';
        c.fillStyle = '#b91c1c';
        c.fillText('المنطقة الغربية', 996, 90);
        c.fillStyle = '#4ea52d';
        c.fillText('سوبرماركت', 1296, 90);
      },
    });

    // North-East 1-story extended connector fascia abutting Kalyan (exact match to image_bd5c7f4c.png!)
    const westZoneConnectorFasciaMat = ctx.signage.getOrCreate('al_hawai_wz_fascia_connector', {
      width: 768,
      height: 168,
      roughness: 0.28,
      metalness: 0.08,
      emissiveColor: 0xfff8f5,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        drawWestZoneFasciaBase(c, cw, ch, true);
        c.textBaseline = 'middle';
        c.textAlign = 'center';
        c.font = '900 66px serif';
        c.fillStyle = 'rgba(0,0,0,0.16)';
        c.fillText('المنطقة الغربية', cw * 0.26 + 3, 94);
        c.fillStyle = '#a8232d';
        c.fillText('المنطقة الغربية', cw * 0.26, 90);

        c.fillStyle = 'rgba(0,0,0,0.16)';
        c.fillText('سوبرماركت', cw * 0.72 + 3, 94);
        c.fillStyle = '#54a92d';
        c.fillText('سوبرماركت', cw * 0.72, 90);
      },
    });

    // Distinct high-detail West Zone storefront poster & glass bay textures (separated by real 3D stone pilasters)
    const wzBayAlRawabiMilkMat = ctx.signage.getOrCreate('al_hawai_wz_bay_rawabi_milk', {
      width: 512,
      height: 384,
      roughness: 0.22,
      metalness: 0.14,
      emissiveColor: 0xdbeafe,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.62,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, cw, ch);
        bg.addColorStop(0, '#0f285e');
        bg.addColorStop(0.55, '#173c8a');
        bg.addColorStop(1, '#0d224f');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        // Header slogan + Al Rawabi crest
        c.fillStyle = '#ffffff';
        c.font = '700 32px sans-serif';
        c.textAlign = 'left';
        c.fillText('made to make', 28, 62);
        c.font = '900 44px sans-serif';
        c.fillText('you smile', 28, 108);
        c.fillStyle = '#93c5fd';
        c.font = '800 24px sans-serif';
        c.textAlign = 'right';
        c.fillText('AL RAWABI', cw - 28, 68);
        // Stylized milk jugs row
        const bottles = [
          { x: 110, w: 68, h: 170, cap: '#dc2626', label: '#2563eb' },
          { x: 204, w: 86, h: 200, cap: '#16a34a', label: '#0284c7' },
          { x: 318, w: 94, h: 218, cap: '#2563eb', label: '#1d4ed8' },
          { x: 424, w: 64, h: 162, cap: '#e11d48', label: '#0369a1' },
        ];
        for (const b of bottles) {
          c.fillStyle = '#f1f5f9';
          c.fillRect(b.x - b.w / 2, ch - b.h, b.w, b.h - 14);
          c.fillRect(b.x - 16, ch - b.h - 24, 32, 26);
          c.fillStyle = b.cap;
          c.fillRect(b.x - 18, ch - b.h - 34, 36, 12);
          c.fillStyle = b.label;
          c.fillRect(b.x - b.w / 2 + 6, ch - b.h * 0.56, b.w - 12, b.h * 0.34);
        }
        c.strokeStyle = '#334155';
        c.lineWidth = 10;
        c.strokeRect(5, 5, cw - 10, ch - 10);
      },
    });

    const wzBayCitrusJuiceMat = ctx.signage.getOrCreate('al_hawai_wz_bay_citrus', {
      width: 512,
      height: 384,
      roughness: 0.22,
      metalness: 0.14,
      emissiveColor: 0xecfccb,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.62,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, cw, ch);
        bg.addColorStop(0, '#84cc16');
        bg.addColorStop(0.55, '#a3e635');
        bg.addColorStop(1, '#65a30d');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e3a8a';
        c.fillRect(cw - 148, 22, 124, 48);
        c.fillStyle = '#ffffff';
        c.font = '800 20px sans-serif';
        c.textAlign = 'center';
        c.fillText('AL RAWABI', cw - 86, 52);
        // Golden citrus juice bottle
        c.fillStyle = '#facc15';
        c.fillRect(cw * 0.42, 118, 92, 240);
        c.fillStyle = '#fde047';
        c.fillRect(cw * 0.44, 148, 66, 90);
        c.fillStyle = '#15803d';
        c.fillRect(cw * 0.45, 96, 48, 22);
        c.fillStyle = '#ffffff';
        c.font = '900 32px sans-serif';
        c.textAlign = 'left';
        c.fillText('100% FRESH', 28, 96);
        c.font = '800 26px sans-serif';
        c.fillText('NATURAL JUICE', 28, 134);
        c.strokeStyle = '#334155';
        c.lineWidth = 10;
        c.strokeRect(5, 5, cw - 10, ch - 10);
      },
    });

    const wzBayBakerzMat = ctx.signage.getOrCreate('al_hawai_wz_bay_bakerz', {
      width: 512,
      height: 384,
      roughness: 0.22,
      metalness: 0.14,
      emissiveColor: 0xdbeafe,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.64,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, cw, ch);
        bg.addColorStop(0, '#1e3a8a');
        bg.addColorStop(0.5, '#2563eb');
        bg.addColorStop(1, '#1d4ed8');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ffffff';
        c.textAlign = 'left';
        c.font = '900 32px sans-serif';
        c.fillText('FRESHLY BAKED', 26, 98);
        c.fillText('FOR YOU', 26, 138);
        c.fillStyle = '#f8fafc';
        c.fillRect(26, 196, 128, 62);
        c.fillStyle = '#1e3a8a';
        c.font = '900 28px sans-serif';
        c.textAlign = 'center';
        c.fillText('BAKERZ', 90, 236);
        // Warm golden bread loaves
        const loaves = [242, 330, 418];
        for (const lx of loaves) {
          c.fillStyle = '#d97706';
          c.fillRect(lx - 36, 140, 72, 210);
          c.fillStyle = '#f59e0b';
          c.fillRect(lx - 28, 152, 56, 78);
          c.fillStyle = '#ffffff';
          c.fillRect(lx - 32, 238, 64, 44);
        }
        c.fillStyle = '#e0f2fe';
        c.font = '800 20px sans-serif';
        c.textAlign = 'right';
        c.fillText('HOME MADE IN THE UAE', cw - 24, 46);
        c.strokeStyle = '#334155';
        c.lineWidth = 10;
        c.strokeRect(5, 5, cw - 10, ch - 10);
      },
    });

    const wzBayHappyInsideMat = ctx.signage.getOrCreate('al_hawai_wz_bay_happy_inside', {
      width: 512,
      height: 384,
      roughness: 0.22,
      metalness: 0.14,
      emissiveColor: 0xfee2e2,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.64,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, cw, ch);
        bg.addColorStop(0, '#e5534b');
        bg.addColorStop(0.55, '#dc433b');
        bg.addColorStop(1, '#c6362f');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.font = '900 44px sans-serif';
        c.fillText('HAPPY', cw * 0.36, 134);
        c.fillText('INSIDE', cw * 0.36, 182);
        c.fillStyle = '#fef08a';
        c.font = '800 32px sans-serif';
        c.fillText('FRESHEST', cw * 0.36, 234);
        c.fillText('OUTSIDE', cw * 0.36, 270);
        // Fruit juice bottles on right
        c.fillStyle = '#f59e0b';
        c.fillRect(cw * 0.66, 118, 72, 224);
        c.fillStyle = '#22c55e';
        c.fillRect(cw * 0.80, 152, 62, 190);
        c.strokeStyle = '#334155';
        c.lineWidth = 10;
        c.strokeRect(5, 5, cw - 10, ch - 10);
      },
    });

    // Beveled SE corner lime-green WELCOME glass sliding doorway (exact match to image_718028bf.png!)
    const wzBayWelcomeDoorMat = ctx.signage.getOrCreate('al_hawai_wz_bay_welcome_door', {
      width: 768,
      height: 384,
      roughness: 0.2,
      metalness: 0.18,
      emissiveColor: 0xeaffdf,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#6db33f';
        c.fillRect(0, 0, cw, ch);
        // Left family grocery panel
        c.fillStyle = '#d6d3cb';
        c.fillRect(14, 14, 154, ch - 28);
        c.fillStyle = '#64748b';
        c.fillRect(36, 116, 110, 234);
        // Center bright green WELCOME header + recessed warm-lit open sliding glass doors
        c.fillStyle = '#79be43';
        c.fillRect(178, 14, 384, 108);
        c.fillStyle = '#ecfccb';
        c.font = '700 24px serif';
        c.textAlign = 'center';
        c.fillText('مرحباً بكم', 370, 48);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.fillText('WELCOME', 370, 92);

        const doorBg = c.createLinearGradient(0, 128, 0, ch);
        doorBg.addColorStop(0, '#fde68a');
        doorBg.addColorStop(0.45, '#475569');
        doorBg.addColorStop(1, '#1e293b');
        c.fillStyle = doorBg;
        c.fillRect(216, 128, 250, ch - 134);
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 6;
        c.strokeRect(216, 128, 250, ch - 134);

        // OPEN 24/7 vertical glass side panel
        c.fillStyle = '#f8fafc';
        c.fillRect(474, 212, 86, ch - 222);
        c.fillStyle = '#b91c1c';
        c.font = '900 26px sans-serif';
        c.fillText('OPEN', 517, 268);
        c.font = '900 34px sans-serif';
        c.fillText('24/7', 517, 308);

        // Right green DOWNLOAD & ORDER FROM OUR APP panel
        c.fillStyle = '#65a30d';
        c.fillRect(574, 14, cw - 588, ch - 28);
        c.fillStyle = '#ffffff';
        c.font = '800 20px sans-serif';
        c.fillText('DOWNLOAD & ORDER', 664, 58);
        c.fillText('FROM OUR APP', 664, 86);
        c.fillStyle = '#f8fafc';
        c.fillRect(614, 152, 100, 178);
        c.strokeStyle = '#334155';
        c.lineWidth = 8;
        c.strokeRect(4, 4, cw - 8, ch - 8);
      },
    });

    // Bright lime-green OPEN 24/7 [W] GROUP bay (exact match to image_bd5c7f4c.png next to Kalyan!)
    const wzBayOpen247Mat = ctx.signage.getOrCreate('al_hawai_wz_bay_open247', {
      width: 384,
      height: 384,
      roughness: 0.22,
      metalness: 0.14,
      emissiveColor: 0xd9f99d,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, 0, ch);
        bg.addColorStop(0, '#72bf38');
        bg.addColorStop(1, '#55a624');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);

        // White rounded card inside green panel
        c.fillStyle = '#f8fafc';
        c.fillRect(62, 46, cw - 124, ch - 82);

        // Circular green-ringed [W] emblem
        drawWestZoneWLogo(c, cw * 0.5, 132, 46);

        // Bold crimson OPEN 24/7 text
        c.fillStyle = '#c41e22';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '900 58px sans-serif';
        c.fillText('OPEN', cw * 0.5, 234);
        c.font = '900 66px sans-serif';
        c.fillText('24/7', cw * 0.5, 298);

        // Crisp aluminum window frame
        c.strokeStyle = '#475569';
        c.lineWidth = 10;
        c.strokeRect(5, 5, cw - 10, ch - 10);
      },
    });

    const uaeFlagMat = ctx.signage.getOrCreate('al_hawai_uae_flag', {
      width: 256,
      height: 128,
      side: THREE.DoubleSide,
      draw: (c, cw, ch) => {
        c.fillStyle = '#00732f';
        c.fillRect(64, 0, cw - 64, ch / 3);
        c.fillStyle = '#ffffff';
        c.fillRect(64, ch / 3, cw - 64, ch / 3);
        c.fillStyle = '#000000';
        c.fillRect(64, (2 * ch) / 3, cw - 64, ch / 3);
        c.fillStyle = '#ff0000';
        c.fillRect(0, 0, 64, ch);
      },
    });

    // ==================== 2. SHARED GROOVED SANDSTONE PODIUM & OVERHANGING CREAM CORNICE ====================
    const w = AL_HAWAI_PLAN.podiumWidth;
    const d = AL_HAWAI_PLAN.podiumDepth;
    const hw = w / 2;
    const hd = d / 2;
    const podiumH = AL_HAWAI_PLAN.podiumHeight;

    // Main grooved sandstone podium volume
    this.addBox(ctx, group, w, podiumH - 0.85, d, sandstonePodiumMat, 0, (podiumH - 0.85) / 2, 0);
    // Crisp smooth cantilevered cream podium cornice + upper stepped molding lip (matching 112515, 14-43-57, 14-44-41)
    this.addBox(ctx, group, w + 1.15, 0.88, d + 1.15, podiumCreamMat, 0, podiumH - 0.44, 0);
    this.addBox(ctx, group, w + 1.48, 0.22, d + 1.48, podiumCreamMat, 0, podiumH - 0.04, 0);
    // Subtle dark soffit shadow line under the cantilevered cornice
    this.addBox(ctx, group, w + 0.72, 0.08, d + 0.72, peachTrimMat, 0, podiumH - 0.91, 0, false);

    // Lush organic rounded podium-roof hedges peeking softly over the smooth cream cornice (14-43-57 & 14-44-41)
    const hedgeSpans: [number, number][] = [
      [-26.2, -20.2],
      [-18.8, -11.6],
      [-10.0, -4.4],
      [-2.8, 2.8],
      [4.4, 10.0],
      [11.6, 18.8],
      [20.2, 26.2],
    ];
    hedgeSpans.forEach(([x0, x1], spanIdx) => {
      const len = x1 - x0;
      const count = Math.max(4, Math.round(len / 0.85));
      for (let s = 0; s < count; s++) {
        const u = (s + 0.5) / count;
        const bx = x0 + u * len;
        const rad = 0.42 + ((s * 3 + spanIdx) % 3) * 0.08;
        const bz = hd - 0.18 + ((s % 2) * 0.16 - 0.08);
        const by = podiumH + rad * 0.62;
        this.addSphere(
          ctx,
          group,
          rad,
          (s + spanIdx) % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
          bx,
          by,
          bz,
          8,
          6,
          false,
        );
      }
    });

    // ==================== 2A. WEST CORNER: KODAK EXPRESS / KALLOS PHOTOGRAPHIC STUDIO ====================
    // West (-X) face: twin white perforated Arabesque vent grilles (North half) + Kallos storefront (South half)
    this.addPlane(ctx, group, 2.6, 2.35, arabesqueVentMat, -hw - 0.04, 1.85, -6.2, -Math.PI / 2);
    this.addPlane(ctx, group, 2.6, 2.35, arabesqueVentMat, -hw - 0.04, 1.85, -2.9, -Math.PI / 2);

    // Kallos Studio photo-collage window & glazed STUDIO / CV TYPING entrance on West (-X) face
    this.addPlane(ctx, group, 10.6, 3.15, kallosStorefrontMat, -hw - 0.05, 1.78, 4.1, -Math.PI / 2);
    // Utility electrical cabinet positioned between Arabesque vents and Kallos studio window (exact detail from 112515)
    this.addBox(ctx, group, 0.72, 1.52, 1.18, mats.alNoorSlateBand, -hw - 0.4, 0.76, -1.05);

    // Main illuminated Kodak Express / KALLOS PHOTOGRAPHIC STUDIO fascia wrapping SW corner
    this.addBox(ctx, group, 0.38, 1.24, 11.4, mats.palmBlackSteel, -hw - 0.26, 4.02, 4.1);
    this.addPlane(ctx, group, 11.2, 1.16, kallosKodakSignMat, -hw - 0.48, 4.02, 4.1, -Math.PI / 2);
    // South-West wrap onto Street 26
    this.addBox(ctx, group, 7.8, 1.24, 0.38, mats.palmBlackSteel, -hw + 3.9, 4.02, hd + 0.28);
    this.addPlane(ctx, group, 7.6, 1.16, kallosKodakSignMat, -hw + 3.9, 4.02, hd + 0.5, 0);
    // Twin perpendicular hanging yellow/charcoal Kodak/Kallos blade signs at both ends of West fascia (112515)
    this.addPlane(ctx, group, 1.35, 1.02, kallosBladeSignMat, -hw - 1.15, 4.02, -1.65, 0);
    this.addPlane(ctx, group, 1.35, 1.02, kallosBladeSignMat, -hw - 1.15, 4.02, 9.85, 0);

    // ==================== 2B. SOUTH-WEST PODIUM: LOUVERED SHUTTERS & AL ZAHED PHARMACEUTICAL ====================
    // White louvered service doors/shutters along sandstone wall (112515 & 14-44-41)
    for (const lx of [-18.4, -15.0, -11.6]) {
      this.addBox(ctx, group, 2.45, 3.1, 0.18, mats.louverDoor, lx, 1.62, hd + 0.06, false);
    }
    // Glazed Al Zahed Pharmaceutical storefront + crisp white-framed bilingual cornice plaque (14-44-41)
    this.addBox(ctx, group, 4.2, 3.35, 0.36, mats.trioDarkGranite, -7.2, 1.72, hd - 0.04, false);
    this.addBox(ctx, group, 3.7, 2.95, 0.16, mats.trioBlueGlass, -7.2, 1.66, hd + 0.12, false);
    this.addBox(ctx, group, 6.2, 1.04, 0.16, mats.alNoorWhiteCladding, -7.3, podiumH - 0.46, hd + 0.62, false);
    this.addPlane(ctx, group, 6.0, 0.96, alZahedMat, -7.3, podiumH - 0.46, hd + 0.72, 0);

    // ==================== 2C. MONUMENTAL 3D ARCHED MARBLE PORTICO ("AL HAWAI TWIN TOWERS") ====================
    const pHW = AL_HAWAI_PLAN.porticoHalfWidth; // 4.2m
    const archWallH = 6.0;
    const archOpenHW = 2.9;
    const archSpringY = 2.92;
    const archCrownY = 3.72;
    const porticoDepth = 2.05; // z = 9.6 .. 11.65

    // True 3D ExtrudeGeometry segmental archway framed in polished espresso-chocolate marble (image_9952ddc3.png)
    const archShape = new THREE.Shape();
    archShape.moveTo(-pHW, 0);
    archShape.lineTo(-archOpenHW, 0);
    archShape.lineTo(-archOpenHW, archSpringY);
    archShape.quadraticCurveTo(0, archCrownY + 0.65, archOpenHW, archSpringY);
    archShape.lineTo(archOpenHW, 0);
    archShape.lineTo(pHW, 0);
    archShape.lineTo(pHW, archWallH);
    archShape.lineTo(-pHW, archWallH);
    archShape.closePath();

    const archGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(archShape, {
        depth: porticoDepth,
        curveSegments: 22,
        bevelEnabled: true,
        bevelThickness: 0.05,
        bevelSize: 0.04,
        bevelSegments: 2,
      }),
    );
    const archMesh = new THREE.Mesh(archGeo, darkMarblePorticoMat);
    archMesh.position.set(0, 0, hd - 0.2);
    archMesh.castShadow = true;
    archMesh.receiveShadow = true;
    group.add(archMesh);

    // Grooved mocha-stone flanking piers tucked immediately behind the marble portico edges
    this.addBox(ctx, group, 1.32, podiumH - 0.6, 0.95, sandstonePilasterMat, -pHW - 0.52, (podiumH - 0.6) / 2, hd + 0.16);
    this.addBox(ctx, group, 1.32, podiumH - 0.6, 0.95, sandstonePilasterMat, pHW + 0.52, (podiumH - 0.6) / 2, hd + 0.16);

    // Twin fluted dark-chocolate marble columns flanking the inner archway opening (image_9952ddc3.png)
    for (const colSign of [-1, 1] as const) {
      const colX = colSign * (archOpenHW - 0.22);
      this.addCylinder(ctx, group, 0.24, 0.27, 3.05, darkMarblePorticoMat, colX, 1.56, hd + 1.18, 14);
      this.addBox(ctx, group, 0.66, 0.26, 0.66, darkMarblePorticoMat, colX, 0.13, hd + 1.18, false);
      this.addBox(ctx, group, 0.62, 0.22, 0.62, darkMarblePorticoMat, colX, 3.12, hd + 1.18, false);
      // Secondary inner vestibule column
      this.addCylinder(ctx, group, 0.22, 0.25, 3.05, darkMarblePorticoMat, colX, 1.56, hd + 0.42, 14);
    }

    // Stepped warm-beige molded classical cornice cap crowning the dark-brown marble portal
    this.addBox(ctx, group, pHW * 2 + 0.52, 0.3, porticoDepth + 0.44, darkMarblePorticoMat, 0, archWallH + 0.15, hd + 0.82);
    this.addBox(ctx, group, pHW * 2 + 0.88, 0.28, porticoDepth + 0.72, podiumCreamMat, 0, archWallH + 0.42, hd + 0.84);
    this.addBox(ctx, group, pHW * 2 + 1.05, 0.14, porticoDepth + 0.86, podiumCreamMat, 0, archWallH + 0.62, hd + 0.86);

    // Deeply shadowed central lobby vestibule behind the archway (dark marble interior + granite steps + arched glass doors)
    this.addBox(ctx, group, archOpenHW * 2 + 0.08, 3.85, 0.14, mats.palmBlackSteel, 0, 1.92, hd + 0.06, false);
    this.addBox(ctx, group, 0.14, 3.3, 1.82, darkMarblePorticoMat, -archOpenHW + 0.06, 1.65, hd + 0.88, false);
    this.addBox(ctx, group, 0.14, 3.3, 1.82, darkMarblePorticoMat, archOpenHW - 0.06, 1.65, hd + 0.88, false);
    this.addBox(ctx, group, 3.1, 2.75, 0.12, mats.trioBlueGlass, 0, 1.62, hd + 0.18, false);
    // Silver vertical mullions across recessed lobby glass entrance
    for (const mx of [-1.45, -0.52, 0.52, 1.45]) {
      this.addBox(ctx, group, 0.07, 2.78, 0.16, mats.trioAluminum, mx, 1.62, hd + 0.2, false);
    }
    // Warm recessed lobby ceiling downlight glow
    this.addBox(ctx, group, 3.8, 0.08, 0.85, mats.palmInteriorGlow, 0, 3.52, hd + 0.78, false);
    // Three clean stepped granite entry treads
    this.addBox(ctx, group, 5.7, 0.14, 1.62, mats.trioDarkGranite, 0, 0.07, hd + 0.96, false);
    this.addBox(ctx, group, 5.5, 0.14, 1.18, mats.alNoorSlateBand, 0, 0.21, hd + 0.72, false);
    this.addBox(ctx, group, 5.3, 0.14, 0.78, mats.trioDarkGranite, 0, 0.35, hd + 0.48, false);

    // Dark-marble-framed sandy-taupe entablature with curved raised crimson "الحواي توين تاورز / AL HAWAI TWIN TOWERS"
    this.addPlane(ctx, group, 8.26, 2.52, alHawaiEntablatureMat, 0, 4.74, hd + porticoDepth - 0.08, 0);

    // ==================== 2D. SOUTH-EAST, BEVELED CORNER & EAST: 24/7 NEW WEST ZONE SUPERMARKET ====================
    // Projecting perpendicular "24 Hrs OPEN" red-and-white blade sign right beside the marble portico (image_9952ddc3.png)
    const wz24BladeMat = ctx.signage.getOrCreate('al_hawai_wz_24_blade', {
      width: 256,
      height: 256,
      roughness: 0.3,
      metalness: 0.06,
      side: THREE.DoubleSide,
      emissiveColor: 0xffe4e4,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#c41e22';
        c.lineWidth = 14;
        c.strokeRect(7, 7, cw - 14, ch - 14);
        c.fillStyle = '#c41e22';
        c.font = '900 120px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('24', cw / 2, ch * 0.42);
        c.fillStyle = '#991b1b';
        c.font = '900 36px sans-serif';
        c.fillText('Hrs OPEN', cw / 2, ch * 0.78);
      },
    });
    this.addPlane(ctx, group, 1.32, 1.24, wz24BladeMat, 4.82, podiumH - 0.38, hd + 1.32, Math.PI / 2);

    // 2D-1. South-East (+Z) West Zone Fascia & 3D Mocha-Stone Pilastered Poster Bays (x = 5.0 .. 26.6)
    this.addPlane(ctx, group, 22.0, 1.12, westZoneSouthFasciaMat, 15.8, podiumH - 0.48, hd + 0.62, 0);
    const southBays: Array<{ x0: number; x1: number; mat: THREE.Material }> = [
      { x0: 5.5, x1: 10.1, mat: wzBayAlRawabiMilkMat },
      { x0: 10.8, x1: 15.3, mat: wzBayCitrusJuiceMat },
      { x0: 16.0, x1: 20.5, mat: wzBayBakerzMat },
      { x0: 21.2, x1: 25.9, mat: wzBayAlRawabiMilkMat },
    ];
    for (const bay of southBays) {
      const bx = (bay.x0 + bay.x1) * 0.5;
      const bw = bay.x1 - bay.x0;
      this.addBox(ctx, group, bw + 0.16, 3.68, 0.22, mats.trioDarkGranite, bx, 1.88, hd - 0.02, false);
      this.addPlane(ctx, group, bw, 3.46, bay.mat, bx, 1.86, hd + 0.12, 0);
    }
    // Real 3D grooved mocha-stone pilasters separating every South-East poster bay
    for (const px of [5.15, 10.45, 15.65, 20.85, 26.25]) {
      this.addBox(ctx, group, 0.74, podiumH - 0.86, 0.42, sandstonePilasterMat, px, (podiumH - 0.86) * 0.5, hd + 0.12);
    }

    // 2D-2. Projected 1-Story East West Zone Podium Wing (lx = 30.2, ~2.94m east of upper tower shaft, extending straight north to Kalyan seam at lz = -12.90!)
    // Matches Dec 2025 Street View (image_718028bf.png & image_bd5c7f4c.png): West Zone's ground-floor podium projects past Al Hawai's East balconies
    // and runs dead-straight & coplanar right into Kalyan Jewellers with zero inward kink or gap!
    const eastWallX = 30.2;
    const eastSeamZ = -12.9;
    const eastStartZ = 7.2;
    const eastSpanZ = eastStartZ - eastSeamZ; // 20.1 local
    const eastMidZ = (eastStartZ + eastSeamZ) * 0.5;
    const eastExtDepthX = eastWallX - (hw - 0.4); // 2.6 local overlap cleanly into main podium
    const eastExtCenterX = eastWallX - eastExtDepthX * 0.5;

    // Solid 1-story grooved mocha-stone East podium projection + overhanging cream cornice
    this.addBox(ctx, group, eastExtDepthX, podiumH - 0.85, eastSpanZ, sandstonePilasterMat, eastExtCenterX, (podiumH - 0.85) * 0.5, eastMidZ);
    this.addBox(ctx, group, eastExtDepthX + 0.56, 0.88, eastSpanZ + 0.2, podiumCreamMat, eastExtCenterX + 0.26, podiumH - 0.44, eastMidZ);
    this.addBox(ctx, group, eastExtDepthX + 0.72, 0.22, eastSpanZ + 0.3, podiumCreamMat, eastExtCenterX + 0.34, podiumH - 0.04, eastMidZ);

    // Solid rear 1-story fill behind the North extension (z = -9.6 .. -12.9, x = 20.5 .. 30.2) so zero gap appears from aerial/side angles
    const northBackW = eastWallX - 20.5;
    const northBackD = -eastSeamZ - 9.4; // 3.5 local
    this.addBox(ctx, group, northBackW, podiumH - 0.85, northBackD, sandstonePilasterMat, 20.5 + northBackW * 0.5, (podiumH - 0.85) * 0.5, -9.4 - northBackD * 0.5);
    this.addBox(ctx, group, northBackW + 0.4, 0.88, northBackD + 0.2, podiumCreamMat, 20.5 + northBackW * 0.5 + 0.2, podiumH - 0.44, -9.4 - northBackD * 0.5);

    // 2D-3. Beveled 45° South-East Corner Entrance ("NEW We [W] Zone" + Lime-Green WELCOME Door + Taupe Canopy + UAE Flag)
    const cornerGroup = new THREE.Group();
    cornerGroup.position.set(eastWallX - 1.55, 0, hd - 1.55);
    cornerGroup.rotation.y = Math.PI / 4; // Local +Z points toward SE street intersection!
    this.addBox(ctx, cornerGroup, 5.2, podiumH - 0.86, 3.0, sandstonePilasterMat, 0, (podiumH - 0.86) * 0.5, 0.22);
    this.addBox(ctx, cornerGroup, 6.0, 0.96, 3.7, podiumCreamMat, 0, podiumH - 0.44, 0.58);
    this.addBox(ctx, cornerGroup, 6.2, 0.2, 3.9, podiumCreamMat, 0, podiumH - 0.04, 0.64);
    // Corner fascia: 24 Hrs OPEN | NEW We [W] Zone
    this.addPlane(ctx, cornerGroup, 5.9, 1.12, westZoneCornerFasciaMat, 0, podiumH - 0.48, 2.46, 0);
    // Lime-green WELCOME glass sliding doorway framed by corner stone pilasters
    this.addPlane(ctx, cornerGroup, 4.35, 3.5, wzBayWelcomeDoorMat, 0, 1.82, 1.76, 0);
    this.addBox(ctx, cornerGroup, 0.58, podiumH - 0.86, 0.36, sandstonePilasterMat, -2.42, (podiumH - 0.86) * 0.5, 1.74);
    this.addBox(ctx, cornerGroup, 0.58, podiumH - 0.86, 0.36, sandstonePilasterMat, 2.42, (podiumH - 0.86) * 0.5, 1.74);
    // Warm taupe cantilevered entrance fabric awning right over the WELCOME doorway (image_718028bf.png)
    this.addBox(ctx, cornerGroup, 2.75, 0.14, 0.9, peachTrimMat, -0.05, 2.58, 2.16, false);
    this.addBox(ctx, cornerGroup, 2.75, 0.24, 0.08, peachTrimMat, -0.05, 2.46, 2.58, false);
    // UAE Flag mounted on angled pole above the corner fascia (exact detail from image_718028bf.png!)
    const flagPole = new THREE.Group();
    flagPole.position.set(1.15, podiumH + 0.1, 1.82);
    flagPole.rotation.x = 0.34;
    this.addCylinder(ctx, flagPole, 0.04, 0.05, 2.8, mats.trioAluminum, 0, 1.4, 0, 8, false);
    this.addPlane(ctx, flagPole, 1.45, 0.78, uaeFlagMat, 0.72, 2.35, 0, 0);
    cornerGroup.add(flagPole);
    group.add(cornerGroup);

    // 2D-4. Continuous East (+X) West Zone Storefront along Amman Service Rd (z = +6.6 .. -12.90, flush into Kalyan!)
    // Main East fascia (z = +6.8 .. -7.2) + North connector Arabic fascia with red vertical end-cap right at z = -12.90!
    this.addPlane(ctx, group, 14.2, 1.12, westZoneEastFasciaMat, eastWallX + 0.56, podiumH - 0.48, -0.3, Math.PI / 2);
    this.addPlane(ctx, group, 5.7, 1.12, westZoneConnectorFasciaMat, eastWallX + 0.56, podiumH - 0.48, -10.05, Math.PI / 2);
    // Crisp 3D crimson vertical end-cap molding right at z = -12.90 touching Kalyan Jewellers (image_bd5c7f4c.png!)
    this.addBox(ctx, group, 0.64, 1.16, 0.12, mats.barrierRed, eastWallX + 0.28, podiumH - 0.48, eastSeamZ + 0.06, false);

    // Five distinct high-detail West Zone East bays separated by real 3D grooved mocha-stone pilasters (including twin OPEN 24/7 [W] bays beside Kalyan!)
    const eastBays: Array<{ z0: number; z1: number; mat: THREE.Material }> = [
      { z0: 3.1, z1: 6.3, mat: wzBayBakerzMat },
      { z0: -0.7, z1: 2.5, mat: wzBayHappyInsideMat },
      { z0: -4.5, z1: -1.3, mat: wzBayAlRawabiMilkMat },
      { z0: -8.3, z1: -5.1, mat: wzBayOpen247Mat },
      { z0: -12.45, z1: -8.95, mat: wzBayOpen247Mat },
    ];
    for (const bay of eastBays) {
      const bz = (bay.z0 + bay.z1) * 0.5;
      const bw = bay.z1 - bay.z0;
      this.addBox(ctx, group, 0.22, 3.68, bw + 0.16, mats.trioDarkGranite, eastWallX - 0.02, 1.88, bz, false);
      this.addPlane(ctx, group, bw, 3.46, bay.mat, eastWallX + 0.12, 1.86, bz, Math.PI / 2);
    }
    for (const pz of [6.65, 2.8, -1.0, -4.8, -8.62, -12.72]) {
      this.addBox(ctx, group, 0.42, podiumH - 0.86, 0.66, sandstonePilasterMat, eastWallX + 0.12, (podiumH - 0.86) * 0.5, pz);
    }

    // ==================== 3. TWIN 12-STORY STEPPED CLASSICAL RESIDENTIAL TOWERS ====================
    const tw = AL_HAWAI_PLAN.towerWidth; // 24.4
    const td = AL_HAWAI_PLAN.towerDepth; // 17.6
    const coreW = AL_HAWAI_PLAN.coreWidth; // 21.4
    const coreD = AL_HAWAI_PLAN.coreDepth; // 15.2
    const floors = AL_HAWAI_PLAN.floors; // 12
    const fH = AL_HAWAI_PLAN.floorHeight; // 3.10
    const towerH = floors * fH; // 37.20
    const roofBaseY = podiumH + towerH; // 42.45

    AL_HAWAI_PLAN.towerCentersX.forEach((tx, towerIdx) => {
      // 3A. Recessed Blush-Peach Inner Core Shaft (forms warm blush-peach balcony alcove walls on all 4 sides)
      this.addBox(ctx, group, coreW, towerH, coreD, blushPeachMat, tx, podiumH + towerH / 2, 0);

      // 3B. Four Solid Creamy-Ivory Corner Piers (flush to tx ± 12.2, z = ±8.8)
      const pierW = 4.4;
      const pierD = 3.6;
      const pierOffX = tw / 2 - pierW / 2; // 10.0
      const pierOffZ = td / 2 - pierD / 2; // 7.0
      for (const sx of [-1, 1]) {
        for (const sz of [-1, 1]) {
          this.addBox(
            ctx,
            group,
            pierW,
            towerH,
            pierD,
            creamPlasterMat,
            tx + sx * pierOffX,
            podiumH + towerH / 2,
            sz * pierOffZ,
          );
        }
        // Central narrow creamy-ivory side pier dividing each West/East flank into TWO wide balcony columns
        this.addBox(
          ctx,
          group,
          2.0,
          towerH,
          1.8,
          creamPlasterMat,
          tx + sx * (tw / 2 - 1.0),
          podiumH + towerH / 2,
          0,
        );
      }

      // 3C. Central Projecting Blush-Peach Panoramic Bay (South +Z & North -Z, rising into stepped pediment crown)
      const bayW = AL_HAWAI_PLAN.centralBayWidth; // 7.8
      const bayFrontZ = AL_HAWAI_PLAN.centralBayFrontZ; // 9.35
      const bayDepth = bayFrontZ - coreD / 2; // 1.75
      const bayCenterZ = coreD / 2 + bayDepth / 2; // 8.475
      const bayCrownExtra = 0.92;

      for (const sz of [1, -1]) {
        this.addBox(
          ctx,
          group,
          bayW,
          towerH + bayCrownExtra,
          bayDepth,
          blushPeachMat,
          tx,
          podiumH + (towerH + bayCrownExtra) / 2,
          sz * bayCenterZ,
        );
        // Twin slender vertical relief pilasters framing the central blush-peach bay (14-43-57 & 112515)
        for (const px of [-3.68, 3.68]) {
          this.addBox(
            ctx,
            group,
            0.34,
            towerH + bayCrownExtra,
            0.16,
            creamPlasterMat,
            tx + px,
            podiumH + (towerH + bayCrownExtra) / 2,
            sz * (bayFrontZ + 0.04),
            false,
          );
        }
        // Stepped classical pediment cornice crowning the central panoramic bay
        this.addBox(
          ctx,
          group,
          bayW + 0.65,
          0.32,
          bayDepth + 0.42,
          creamPlasterMat,
          tx,
          roofBaseY + bayCrownExtra + 0.16,
          sz * (bayCenterZ + 0.12),
        );
        this.addBox(
          ctx,
          group,
          bayW + 0.25,
          0.22,
          bayDepth + 0.18,
          peachTrimMat,
          tx,
          roofBaseY + bayCrownExtra - 0.12,
          sz * (bayCenterZ + 0.04),
          false,
        );
      }

      // 3D. Per-Floor Windows, Stepped Blush-Peach Molded Balcony Slabs, Ornate White X-Diamond Railings & Greenery
      for (let i = 0; i < floors; i++) {
        const floorY = podiumH + i * fH;
        const winCenterY = floorY + fH * 0.56;
        const doorCenterY = floorY + 1.32;

        // Subtle horizontal floor stringcourse band on central blush-peach bay
        for (const sz of [1, -1]) {
          this.addBox(
            ctx,
            group,
            bayW + 0.18,
            0.16,
            0.12,
            peachTrimMat,
            tx,
            floorY + 0.12,
            sz * (bayFrontZ + 0.04),
            false,
          );

          // 4-Pane Panoramic Sage-Teal Ribbon Window on central projecting bay (proud by +0.05m)
          const litCenter = hashRoom(towerIdx, i, sz > 0 ? 1 : 2) > 0.42;
          this.addPlane(
            ctx,
            group,
            5.95,
            1.88,
            litCenter ? window4PaneLitMat : window4PaneDimMat,
            tx,
            winCenterY,
            sz * (bayFrontZ + 0.05),
            sz > 0 ? 0 : Math.PI,
          );

          // Twin 2-Pane Rectangular Sage-Teal Windows on outer Creamy-Ivory Corner Piers (proud by +0.05m)
          for (const sx of [-1, 1]) {
            const litPier = hashRoom(towerIdx, i, sx * 7 + sz * 3) > 0.5;
            this.addPlane(
              ctx,
              group,
              2.15,
              1.72,
              litPier ? window2PaneLitMat : window2PaneDimMat,
              tx + sx * pierOffX,
              winCenterY,
              sz * (td / 2 + 0.05),
              sz > 0 ? 0 : Math.PI,
            );
          }

          // Twin Narrow Flanking Recessed Balconies on South +Z & North -Z (between central bay & corner piers)
          for (const sx of [-1, 1]) {
            const bx = tx + sx * 5.85;
            const bWidth = 3.84;
            const recessZ = coreD / 2; // 7.60
            const reachZ = AL_HAWAI_PLAN.frontBalconyReachZ; // 9.75
            const slabDepth = reachZ - recessZ; // 2.15
            const slabCenterZ = (recessZ + reachZ) / 2;

            // Recessed dark sage-teal sliding balcony door (proud of recessed wall 7.60 by +0.05m)
            const litDoor = hashRoom(towerIdx, i, sx * 11 + sz * 5) > 0.48;
            this.addPlane(
              ctx,
              group,
              2.82,
              2.32,
              litDoor ? balconyDoorLitMat : balconyDoorDimMat,
              bx,
              doorCenterY,
              sz * (recessZ + 0.05),
              sz > 0 ? 0 : Math.PI,
            );

            // 3-Tier Stepped Molded Blush-Peach Balcony Slab Fascia (14-43-57 & 112515)
            this.addBox(ctx, group, bWidth, 0.2, slabDepth, blushPeachMat, bx, floorY + 0.14, sz * slabCenterZ, false);
            this.addBox(
              ctx,
              group,
              bWidth + 0.12,
              0.12,
              slabDepth + 0.1,
              creamPlasterMat,
              bx,
              floorY + 0.27,
              sz * (slabCenterZ + 0.03),
              false,
            );
            this.addBox(
              ctx,
              group,
              bWidth - 0.16,
              0.11,
              slabDepth - 0.14,
              peachTrimMat,
              bx,
              floorY + 0.01,
              sz * (slabCenterZ - 0.04),
              false,
            );

            // Ornate White Crisscross X-Diamond Filigree Metal Railing (front + short outer side return + top bar)
            const railY = floorY + 0.82;
            const railH = 0.98;
            this.addPlane(
              ctx,
              group,
              bWidth,
              railH,
              xFiligreeRailingMat,
              bx,
              railY,
              sz * (reachZ - 0.02),
              sz > 0 ? 0 : Math.PI,
            );
            // Crisp 3D top handrail
            this.addBox(
              ctx,
              group,
              bWidth + 0.08,
              0.06,
              0.08,
              podiumCreamMat,
              bx,
              floorY + 1.32,
              sz * (reachZ - 0.02),
              false,
            );
            // Short side returns closing the overhang from corner pier (8.80) out to reachZ (9.75)
            const overhangD = reachZ - td / 2;
            const overhangMidZ = td / 2 + overhangD / 2;
            for (const endDir of [-1, 1]) {
              const rx = bx + endDir * (bWidth / 2 - 0.03);
              this.addPlane(
                ctx,
                group,
                overhangD,
                railH,
                xFiligreeRailingMat,
                rx,
                railY,
                sz * overhangMidZ,
                endDir * (Math.PI / 2),
              );
              this.addBox(
                ctx,
                group,
                0.06,
                0.06,
                overhangD,
                podiumCreamMat,
                rx,
                floorY + 1.32,
                sz * overhangMidZ,
                false,
              );
            }
          }
        }

        // 3E. Outer West/East & Inner Courtyard Twin Wide Stacked Balcony Columns (112515, 14-44-41, 14-45-28)
        for (const side of [-1, 1]) {
          const recessX = tx + side * (coreW / 2); // ±10.70 from tx
          const reachX = tx + side * AL_HAWAI_PLAN.sideBalconyReachX; // ±12.95 from tx
          const slabDepth = Math.abs(reachX - recessX); // 2.25
          const slabCenterX = (recessX + reachX) / 2;

          for (const bz of [-3.05, 3.05]) {
            const bLen = 4.26;
            // Recessed 3-panel sliding balcony door (proud of recessed wall by +0.05m)
            const litSide = hashRoom(towerIdx, i, side * 13 + (bz > 0 ? 4 : 9)) > 0.45;
            this.addPlane(
              ctx,
              group,
              3.42,
              2.32,
              litSide ? balconyDoorLitMat : balconyDoorDimMat,
              recessX + side * 0.05,
              doorCenterY,
              bz,
              side > 0 ? Math.PI / 2 : -Math.PI / 2,
            );

            // 3-Tier Stepped Molded Blush-Peach Balcony Slab Fascia
            this.addBox(ctx, group, slabDepth, 0.2, bLen, blushPeachMat, slabCenterX, floorY + 0.14, bz, false);
            this.addBox(
              ctx,
              group,
              slabDepth + 0.1,
              0.12,
              bLen + 0.12,
              creamPlasterMat,
              slabCenterX + side * 0.03,
              floorY + 0.27,
              bz,
              false,
            );
            this.addBox(
              ctx,
              group,
              slabDepth - 0.14,
              0.11,
              bLen - 0.16,
              peachTrimMat,
              slabCenterX - side * 0.04,
              floorY + 0.01,
              bz,
              false,
            );

            // Ornate White Crisscross X-Diamond Filigree Metal Railing
            const railY = floorY + 0.82;
            const railH = 0.98;
            this.addPlane(
              ctx,
              group,
              bLen,
              railH,
              xFiligreeRailingMat,
              reachX - side * 0.02,
              railY,
              bz,
              side > 0 ? Math.PI / 2 : -Math.PI / 2,
            );
            this.addBox(
              ctx,
              group,
              0.08,
              0.06,
              bLen + 0.08,
              podiumCreamMat,
              reachX - side * 0.02,
              floorY + 1.32,
              bz,
              false,
            );

            // Short side returns closing overhang from side piers (±12.20) to reachX (±12.95)
            const sideOverhang = AL_HAWAI_PLAN.sideBalconyReachX - tw / 2;
            const sideOverhangMidX = tx + side * (tw / 2 + sideOverhang / 2);
            for (const endDir of [-1, 1]) {
              const rz = bz + endDir * (bLen / 2 - 0.03);
              this.addPlane(
                ctx,
                group,
                sideOverhang,
                railH,
                xFiligreeRailingMat,
                sideOverhangMidX,
                railY,
                rz,
                endDir > 0 ? 0 : Math.PI,
              );
              this.addBox(
                ctx,
                group,
                sideOverhang,
                0.06,
                0.06,
                podiumCreamMat,
                sideOverhangMidX,
                floorY + 1.32,
                rz,
                false,
              );
            }

            // Lush Potted Balcony Plants matching reference photos:
            // - East flank of Tower B Floors 5 & 6 (14-45-28)
            // - Inner Courtyard flanks Floors 4 & 5 (14-44-41)
            // - West flank of Tower A Floor 5 (112515)
            const isEastGarden = towerIdx === 1 && side === 1 && (i === 5 || i === 6) && bz > 0;
            const isInnerGarden =
              ((towerIdx === 1 && side === -1) || (towerIdx === 0 && side === 1)) && (i === 3 || i === 4);
            const isWestGarden = towerIdx === 0 && side === -1 && i === 5 && bz < 0;
            if (isEastGarden || isInnerGarden || isWestGarden) {
              const bushCount = isEastGarden ? 4 : 3;
              for (let b = 0; b < bushCount; b++) {
                const bu = (b + 0.5) / bushCount - 0.5;
                this.addBox(
                  ctx,
                  group,
                  0.68,
                  0.78 + (b % 2) * 0.26,
                  0.92,
                  b % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
                  reachX - side * 0.44,
                  floorY + 0.72 + (b % 2) * 0.12,
                  bz + bu * 3.1,
                  false,
                );
              }
            }

            // Subtle white AC outdoor condenser tucked on select balconies (authentic Dubai detail seen in 112515 & 14-44-41)
            if ((i === 2 || i === 7) && ((towerIdx + i) % 2 === 0) && bz > 0) {
              this.addBox(
                ctx,
                group,
                0.42,
                0.62,
                0.76,
                podiumCreamMat,
                recessX + side * 0.34,
                floorY + 0.65,
                bz + 1.55,
                false,
              );
            }
          }
        }
      }

      // 3F. Multi-Tiered Stepped Classical Roof Cornice, Rooftop Safety Rail & Penthouse
      // Blush-peach upper frieze band
      this.addBox(ctx, group, tw + 0.26, 0.36, td + 0.26, peachTrimMat, tx, roofBaseY + 0.18, 0, false);
      // Overhanging molded cream cornice crown
      this.addBox(ctx, group, tw + 0.82, 0.42, td + 0.82, creamPlasterMat, tx, roofBaseY + 0.56, 0);
      this.addBox(ctx, group, tw + 0.36, 0.34, td + 0.36, creamPlasterMat, tx, roofBaseY + 0.92, 0, false);

      // Slim white rooftop safety rail along perimeter (visible at skyline in 112515 & 14-43-57)
      this.addBox(ctx, group, tw - 0.4, 0.08, 0.08, podiumCreamMat, tx, roofBaseY + 1.48, td / 2 - 0.2, false);
      this.addBox(ctx, group, tw - 0.4, 0.08, 0.08, podiumCreamMat, tx, roofBaseY + 1.48, -td / 2 + 0.2, false);
      this.addBox(ctx, group, 0.08, 0.08, td - 0.4, podiumCreamMat, tx - tw / 2 + 0.2, roofBaseY + 1.48, 0, false);
      this.addBox(ctx, group, 0.08, 0.08, td - 0.4, podiumCreamMat, tx + tw / 2 - 0.2, roofBaseY + 1.48, 0, false);

      // Recessed cream mechanical penthouse
      this.addBox(ctx, group, 9.6, 1.75, 7.6, creamPlasterMat, tx, roofBaseY + 1.55, 0);
      this.addBox(ctx, group, 9.9, 0.22, 7.9, peachTrimMat, tx, roofBaseY + 2.48, 0, false);
    });

    // ==================== 4. UAE FLAG ON SE CORNER BALCONY ABOVE NEW WEST ZONE (14-45-28) ====================
    this.addCylinder(ctx, group, 0.04, 0.04, 3.2, mats.chromeTrim, hw - 1.1, podiumH + 2.35, hd + 0.45, 8, false);
    const flag = this.addPlane(ctx, group, 2.25, 1.15, uaeFlagMat, hw - 0.05, podiumH + 3.05, hd + 0.45, 0.38);
    flag.castShadow = false;
  }
}
