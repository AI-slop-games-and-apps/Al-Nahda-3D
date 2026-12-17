import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Street 24 Mashrabiya Low-Rise Residence (Al Nahda Building P527, immediately West of Damas Building).
 *
 * Built natively at 1:1 true real-world meters on its verified OSM rectangular parcel (44.88m x 30.22m)
 * at the SE corner of Street 24 & Street 31:
 * - G + 2 stories (12.6m total height) in warm sandy-champagne stucco with crisp off-white horizontal
 *   floor fascia bands
 * - Ground-floor podium recessed on the verified OSM footprint with carved white geometric Arabesque
 *   arched Mashrabiya lattice screens, recessed dark-granite entrance lobby with twin polished-chrome
 *   columns & steps/ramp, blue address plaque "8", green "Assembly Point" plaque, arched ground
 *   security-grille windows, DEWA SS 5354 slatted substation doors, and Street 31 covered-parking portal
 * - Cantilevered upper 2 stories overhanging ~1.05m outward over both Street 24 (North) and Street 31
 *   (West) sidewalks, featuring tall 2-story framed green-glass vertical window piers, gleaming vertical
 *   polished-chrome balcony columns, green-tinted glass balconies with crisp white X-braced railings and
 *   vertical X-grid privacy dividers, plus matching rooftop X-braced glass parapet balustrade
 * - Iconic 45-degree NW chamfered corner turret with two stacked circular porthole/oculus windows
 *   above the white arched utility bay & sidewalk utility box with green-and-white striped bollards.
 */
export class MashrabiyaResidenceBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street24_mashrabiya_residence',
    name: 'Street 24 Mashrabiya Residence',
    godotSlug: 'street24_mashrabiya_residence',
    street: 'street24',
    category: 'building',
    summary:
      'True 1:1 G+2 warm champagne-cream Arabesque residence immediately West of Damas Building with recessed OSM ground podium, carved white Mashrabiya arch grilles, cantilevered upper overhang, chrome entrance/balcony columns, white X-braced green-glass balconies, and twin NW circular porthole turret.',
    position: { x: -46.73, y: 0, z: -83.44 },
    rotationY: 5.9537,
    bounds: { x: 44.88, y: 12.8, z: 30.22 },
    focusCamera: { x: -34, y: 9.5, z: -122 },
    focusTarget: { x: -47, y: 5.8, z: -83 },
  };

  /** Adds a tall 2-story framed vertical green-glass window pier (3 rows x 2 cols of panes) on local +Z. */
  private addTallWindowPier(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    zFront: number,
    pierW: number,
    pierD: number,
    yBase = 4.1,
    yTop = 12.15,
  ): void {
    const mats = ctx.materials;
    const h = yTop - yBase;
    const yMid = (yBase + yTop) * 0.5;
    const winW = Math.min(pierW - 1.15, 2.35);
    const winH = 5.15;
    const winY = 8.15;

    // Main projecting champagne-stucco pier massing
    this.addBox(ctx, parent, pierW, h, pierD, mats.alGurgCreamStucco, x, yMid, zFront - pierD * 0.5);
    // Crisp off-white horizontal plaster accent bands wrapping the pier (photos 5, 10, 12, 16, 17)
    this.addBox(ctx, parent, pierW + 0.08, 1.35, pierD + 0.08, mats.damasIvoryStucco, x, yBase + 0.68, zFront - pierD * 0.5, false);
    this.addBox(ctx, parent, pierW + 0.08, 0.72, pierD + 0.08, mats.damasIvoryStucco, x, 8.95, zFront - pierD * 0.5, false);

    // Chunky raised cream stone architrave molding around the 2-story window
    this.addBox(ctx, parent, winW + 0.48, winH + 0.48, 0.16, mats.damasIvoryStucco, x, winY, zFront + 0.06, false);
    // Green-tinted reflective window glass
    this.addBox(ctx, parent, winW, winH, 0.1, mats.damasWindowGreen, x, winY, zFront + 0.12, false);
    // White outer frame + 2-col x 3-row mullions
    const m = 0.08;
    this.addBox(ctx, parent, winW, m, 0.14, mats.alNoorWhiteCladding, x, winY + winH / 2 - m / 2, zFront + 0.14, false);
    this.addBox(ctx, parent, winW, m, 0.14, mats.alNoorWhiteCladding, x, winY - winH / 2 + m / 2, zFront + 0.14, false);
    this.addBox(ctx, parent, m, winH, 0.14, mats.alNoorWhiteCladding, x - winW / 2 + m / 2, winY, zFront + 0.14, false);
    this.addBox(ctx, parent, m, winH, 0.14, mats.alNoorWhiteCladding, x + winW / 2 - m / 2, winY, zFront + 0.14, false);
    this.addBox(ctx, parent, m, winH, 0.14, mats.alNoorWhiteCladding, x, winY, zFront + 0.14, false);
    for (const ty of [winY - winH * 0.22, winY + winH * 0.22]) {
      this.addBox(ctx, parent, winW, m, 0.14, mats.alNoorWhiteCladding, x, ty, zFront + 0.14, false);
    }
  }

  /**
   * Builds a recessed 2-story cantilevered balcony bay (Floor 1 & Floor 2 + rooftop X-braced glass balustrade)
   * facing local +Z, overhanging out to `zFront` above the ground podium.
   */
  private addUpperBalconyBay(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    xCenter: number,
    bayW: number,
    zFront: number,
    xBalustradeMat: THREE.Material,
    xDividerMat: THREE.Material,
    opts?: {
      chromeLeft?: boolean;
      chromeRight?: boolean;
      dividerOffsets?: readonly number[];
      acCondenser?: boolean;
    },
  ): void {
    const mats = ctx.materials;
    const recessD = 1.65;

    for (let f = 0; f < 2; f++) {
      const yFloor = 4.1 + f * 3.55;
      // Solid off-white cantilevered lower spandrel beam + slab soffit
      this.addBox(ctx, parent, bayW + 0.06, 0.92, recessD + 0.08, mats.damasIvoryStucco, xCenter, yFloor + 0.46, zFront - recessD * 0.5);
      // Shaded recessed balcony rear wall + sliding green glass balcony doors
      this.addBox(ctx, parent, bayW - 0.1, 2.55, 0.16, mats.trioDarkGranite, xCenter, yFloor + 2.18, zFront - recessD + 0.06, false);
      this.addBox(ctx, parent, bayW - 0.5, 2.15, 0.1, mats.damasWindowGreen, xCenter, yFloor + 2.02, zFront - recessD + 0.15, false);
      // White vertical sliding-door mullions
      const panels = Math.max(2, Math.round(bayW / 2.2));
      for (let p = 1; p < panels; p++) {
        const mx = xCenter - bayW * 0.5 + (bayW * p) / panels;
        this.addBox(ctx, parent, 0.06, 2.15, 0.12, mats.alNoorWhiteCladding, mx, yFloor + 2.02, zFront - recessD + 0.17, false);
      }

      // Crisp green-glass + white X-braced balcony railing along outer edge (photos 5, 10, 12, 15)
      this.addPlane(ctx, parent, bayW - 0.08, 0.88, xBalustradeMat, xCenter, yFloor + 1.34, zFront - 0.03);
      // White handrail top bar
      this.addBox(ctx, parent, bayW + 0.02, 0.07, 0.09, mats.alNoorWhiteCladding, xCenter, yFloor + 1.78, zFront - 0.03, false);

      // Full-height vertical white geometric X-grid privacy dividers (photos 5, 10, 12, 15, 16)
      const divs = opts?.dividerOffsets ?? [0];
      for (const dx of divs) {
        this.addPlane(ctx, parent, 1.05, 2.58, xDividerMat, xCenter + dx, yFloor + 2.2, zFront - 0.08);
      }

      // Optional wall-mounted split-AC outdoor condenser tucked in balcony corner (photo 12)
      if (opts?.acCondenser) {
        this.addBox(ctx, parent, 0.78, 0.58, 0.36, mats.acCondenserUnit, xCenter - bayW * 0.36, yFloor + 2.45, zFront - 0.65, false);
      }
    }

    // Top slab / roof edge fascia above floor 2 + continuous green-glass & white X-braced rooftop balustrade
    const roofTopY = 11.2;
    this.addBox(ctx, parent, bayW + 0.08, 0.62, recessD + 0.08, mats.alGurgCreamStucco, xCenter, roofTopY + 0.31, zFront - recessD * 0.5);
    this.addPlane(ctx, parent, bayW - 0.08, 0.86, xBalustradeMat, xCenter, roofTopY + 1.05, zFront - 0.06);
    this.addBox(ctx, parent, bayW + 0.02, 0.07, 0.09, mats.alNoorWhiteCladding, xCenter, roofTopY + 1.48, zFront - 0.06, false);

    // Gleaming tall vertical polished-chrome columns flanking entrance/corner balconies (photos 5 & 15)
    if (opts?.chromeLeft) {
      this.addCylinder(ctx, parent, 0.24, 0.24, 7.1, mats.chromeTrim, xCenter - bayW * 0.5 + 0.38, 7.65, zFront - 0.32, 14);
      for (const ry of [4.25, 4.42, 10.95, 11.12]) {
        this.addCylinder(ctx, parent, 0.3, 0.3, 0.09, mats.chromeTrim, xCenter - bayW * 0.5 + 0.38, ry, zFront - 0.32, 14, false);
      }
    }
    if (opts?.chromeRight) {
      this.addCylinder(ctx, parent, 0.24, 0.24, 7.1, mats.chromeTrim, xCenter + bayW * 0.5 - 0.38, 7.65, zFront - 0.32, 14);
      for (const ry of [4.25, 4.42, 10.95, 11.12]) {
        this.addCylinder(ctx, parent, 0.3, 0.3, 0.09, mats.chromeTrim, xCenter + bayW * 0.5 - 0.38, ry, zFront - 0.32, 14, false);
      }
    }
  }

  /** Adds a ground-floor arched carved white Arabesque Mashrabiya lattice screen panel on local +Z. */
  private addArchedMashrabiyaPanel(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    zFace: number,
    width: number,
    height: number,
    mashrabiyaArchMat: THREE.Material,
  ): void {
    this.addPlane(ctx, parent, width, height, mashrabiyaArchMat, x, 0.45 + height * 0.5, zFace + 0.04);
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // =========================================================================
    // 1. CUSTOM BUILDING-OWNED ARCHITECTURAL CANVAS2D TEXTURES
    // =========================================================================

    // Carved off-white Arabesque star-and-hexagon arched Mashrabiya grille (photos 10, 12, 15, 16, 17)
    const mashrabiyaArchMat = ctx.signage.getOrCreate('mashrabiya_carved_arch_screen_v2', {
      width: 384,
      height: 448,
      alphaTest: 0.42,
      roughness: 0.72,
      metalness: 0.04,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        // Pointed-segmental arch silhouette matching photos 10, 12, 15, 16
        c.save();
        c.beginPath();
        c.moveTo(14, h - 10);
        c.lineTo(w - 14, h - 10);
        c.lineTo(w - 14, h * 0.36);
        c.quadraticCurveTo(w - 14, h * 0.08, w * 0.5, 12);
        c.quadraticCurveTo(14, h * 0.08, 14, h * 0.36);
        c.closePath();
        c.clip();

        // Dark recessed interior shadow behind perforated concrete filigree
        c.fillStyle = '#3c3832';
        c.fillRect(0, 0, w, h);

        // Dense carved warm-cream 8-point Islamic geometric star lattice
        c.strokeStyle = '#efe6d5';
        c.fillStyle = '#efe6d5';
        const step = 34;
        c.lineWidth = 4.5;
        for (let gy = -step; gy <= h + step; gy += step) {
          for (let gx = -step; gx <= w + step; gx += step) {
            const cx = gx + step * 0.5;
            const cy = gy + step * 0.5;
            const r = step * 0.42;
            // Rotated overlapping squares forming 8-point Arabesque star rosette
            c.strokeRect(cx - r * 0.68, cy - r * 0.68, r * 1.36, r * 1.36);
            c.save();
            c.translate(cx, cy);
            c.rotate(Math.PI / 4);
            c.strokeRect(-r * 0.68, -r * 0.68, r * 1.36, r * 1.36);
            c.restore();
            // Small center boss dot
            c.beginPath();
            c.arc(cx, cy, 2.8, 0, Math.PI * 2);
            c.fill();
          }
        }
        c.restore();

        // Crisp recessed cream stone arch frame outline
        c.strokeStyle = '#e7dcc8';
        c.lineWidth = 14;
        c.beginPath();
        c.moveTo(14, h - 10);
        c.lineTo(w - 14, h - 10);
        c.lineTo(w - 14, h * 0.36);
        c.quadraticCurveTo(w - 14, h * 0.08, w * 0.5, 12);
        c.quadraticCurveTo(14, h * 0.08, 14, h * 0.36);
        c.closePath();
        c.stroke();
      },
    });

    // Green-tinted glass railing panels crossed by crisp white X-braced mullions (photos 5, 10, 12, 15)
    const xBalustradeMat = ctx.signage.getOrCreate('mashrabiya_green_glass_x_balustrade', {
      width: 512,
      height: 128,
      side: THREE.DoubleSide,
      roughness: 0.24,
      metalness: 0.25,
      draw: (c, w, h) => {
        // Reflective sage-green tempered glass backdrop
        const grad = c.createLinearGradient(0, 0, 0, h);
        grad.addColorStop(0, '#5a8a78');
        grad.addColorStop(0.5, '#3b6456');
        grad.addColorStop(1, '#26443a');
        c.fillStyle = grad;
        c.fillRect(0, 0, w, h);

        // Crisp white outer rails & repeating |X|X|X| lattice bays
        c.fillStyle = '#f8fafc';
        c.strokeStyle = '#f8fafc';
        c.fillRect(0, 0, w, 10);
        c.fillRect(0, h - 10, w, 10);

        const cells = 8;
        const cw = w / cells;
        c.lineWidth = 7;
        for (let i = 0; i < cells; i++) {
          const x0 = i * cw;
          c.fillRect(x0 - 3, 0, 6, h);
          c.beginPath();
          c.moveTo(x0 + 4, 8);
          c.lineTo(x0 + cw - 4, h - 8);
          c.moveTo(x0 + cw - 4, 8);
          c.lineTo(x0 + 4, h - 8);
          c.stroke();
        }
        c.fillRect(w - 6, 0, 6, h);
      },
    });

    // Full-height open white geometric X-grid balcony privacy divider screen (photos 10, 12, 15, 16)
    const xDividerMat = ctx.signage.getOrCreate('mashrabiya_white_x_divider', {
      width: 192,
      height: 512,
      alphaTest: 0.42,
      side: THREE.DoubleSide,
      roughness: 0.35,
      metalness: 0.2,
      draw: (c, w, h) => {
        c.clearRect(0, 0, w, h);
        c.strokeStyle = '#f8fafc';
        c.fillStyle = '#f8fafc';
        // Outer white steel frame
        c.lineWidth = 12;
        c.strokeRect(6, 6, w - 12, h - 12);
        // 2 columns x 5 rows of X-cross lattice squares
        const cols = 2;
        const rows = 5;
        const cw = (w - 16) / cols;
        const rh = (h - 16) / rows;
        c.lineWidth = 8;
        for (let r = 0; r < rows; r++) {
          for (let col = 0; col < cols; col++) {
            const x0 = 8 + col * cw;
            const y0 = 8 + r * rh;
            c.strokeRect(x0, y0, cw, rh);
            c.beginPath();
            c.moveTo(x0, y0);
            c.lineTo(x0 + cw, y0 + rh);
            c.moveTo(x0 + cw, y0);
            c.lineTo(x0, y0 + rh);
            c.stroke();
          }
        }
      },
    });

    // Green "Assembly Point / نقطة التجمع" plaque at NE corner (photo 16)
    const assemblySignMat = ctx.signage.getOrCreate('mashrabiya_assembly_point', {
      width: 128,
      height: 160,
      draw: (c, w, h) => {
        c.fillStyle = '#15803d';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.font = 'bold 28px sans-serif';
        c.fillText('↘ ↙', w / 2, 46);
        c.fillText('↗ ↖', w / 2, 82);
        c.font = 'bold 17px sans-serif';
        c.fillText('Assembly', w / 2, 118);
        c.fillText('Point', w / 2, 140);
      },
    });

    // Blue address plaque "8" next to main lobby entrance (photo 10)
    const address8Mat = ctx.signage.getOrCreate('mashrabiya_address_8', {
      width: 128,
      height: 128,
      draw: (c) => {
        c.fillStyle = '#1e3a5f';
        c.fillRect(0, 0, 128, 128);
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 6;
        c.strokeRect(8, 8, 112, 112);
        c.fillStyle = '#ffffff';
        c.font = 'bold 72px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('8', 64, 68);
      },
    });

    // =========================================================================
    // 2. TRUE 1:1 OSM GROUND PODIUM & CANTILEVERED UPPER 2-STORY MASSING
    //    Verified OSM footprint: 44.88m (X) x 30.22m (Z).
    //    Ground podium (y = 0..4.1m) sits recessed inside OSM footprint with 4.6m NW chamfer.
    //    Upper 2 stories (y = 4.1..11.6m) overhang ~1.05m outward on Street 24 (-Z) & Street 31 (-X)!
    // =========================================================================
    const gx0 = -22.2;
    const gx1 = 22.2;
    const gz0 = -14.9;
    const gz1 = 14.9;
    const nwCut = 4.6;
    const podH = 4.1;
    const upperH = 7.4; // y = 4.1 .. 11.5m (2 full residential stories)
    const roofY = podH + upperH; // 11.5m

    // Ground podium core (NW chamfered prism at exact OSM footprint)
    this.addChamferedNWPrism(ctx, group, gx0, gx1, gz0, gz1, nwCut, 0, podH, mats.damasIvoryStucco, true);

    // Subtle ground-floor base plinth + mid-height horizontal white dado stripe (photos 5, 10, 16)
    this.addChamferedNWPrism(ctx, group, gx0 - 0.06, gx1 + 0.06, gz0 - 0.06, gz1 + 0.06, nwCut, 0, 0.42, mats.fillerLimestone, false);

    // Upper 2-story recessed core (shifted slightly inward on Street 24 & Street 31 where cantilevered balconies/piers overhang)
    const ux0 = gx0 - 0.25;
    const ux1 = gx1;
    const uz0 = gz0 - 0.25;
    const uz1 = gz1;
    this.addChamferedNWPrism(ctx, group, ux0, ux1, uz0, uz1, nwCut + 0.2, podH, upperH, mats.alGurgCreamStucco, true);

    // =========================================================================
    // 3. NORTH (STREET 24, -Z) FACADE — rotated so local +Z points North (-Z world)
    //    In northGroup: local X = -worldX (left-to-right viewing from Street 24 = East -> West!),
    //    so local x = -22.2 is East corner (beside Damas) and local x = +17.6 is NW chamfer start!
    // =========================================================================
    const northGroup = new THREE.Group();
    northGroup.rotation.y = Math.PI;
    group.add(northGroup);

    const nPodZ = -gz0; // +14.9 (ground wall face)
    const nOverhangZ = nPodZ + 1.05; // +15.95 (cantilevered upper 2 stories extending over sidewalk!)

    // A. Ground Floor along Street 24 (walking East -> West: x = -22.2 .. +17.6)
    // NE 3 carved white arched Mashrabiya screens + green Assembly Point sign (photo 16)
    this.addPlane(ctx, northGroup, 0.56, 0.7, assemblySignMat, -21.45, 2.35, nPodZ + 0.05);
    for (const mx of [-19.4, -16.4, -13.4]) {
      this.addArchedMashrabiyaPanel(ctx, northGroup, mx, nPodZ, 2.35, 2.85, mashrabiyaArchMat);
    }
    // 2 arched Mashrabiya screens east of the main entrance + blue address plaque "8" (photo 10)
    for (const mx of [-8.8, -5.8]) {
      this.addArchedMashrabiyaPanel(ctx, northGroup, mx, nPodZ, 2.35, 2.85, mashrabiyaArchMat);
    }
    this.addPlane(ctx, northGroup, 0.36, 0.36, address8Mat, -4.15, 2.45, nPodZ + 0.05);

    // GRAND RECESSED DARK-GRANITE MAIN ENTRANCE LOBBY with twin polished chrome columns & steps (photos 5 & 10)
    const entX = -0.3;
    this.addBox(ctx, northGroup, 7.2, 3.95, 2.2, mats.trioDarkGranite, entX, 1.98, nPodZ - 0.95, false);
    this.addBox(ctx, northGroup, 5.4, 3.05, 0.14, mats.damasWindowGreen, entX, 1.85, nPodZ - 1.55, false);
    for (const dx of [-1.8, -0.6, 0.6, 1.8]) {
      this.addBox(ctx, northGroup, 0.08, 3.05, 0.16, mats.chromeTrim, entX + dx, 1.85, nPodZ - 1.48, false);
    }
    // Granite entry steps & stainless ramp handrail
    this.addBox(ctx, northGroup, 5.8, 0.22, 1.15, mats.curbstone, entX, 0.11, nPodZ - 0.15, false);
    this.addBox(ctx, northGroup, 5.4, 0.22, 0.85, mats.curbstone, entX, 0.33, nPodZ - 0.38, false);
    this.addBox(ctx, northGroup, 0.07, 0.92, 1.45, mats.chromeTrim, entX - 2.6, 0.68, nPodZ - 0.35, false);
    // Twin gleaming polished-chrome fluted/ringed entrance columns
    for (const cx of [entX - 2.55, entX + 2.55]) {
      this.addCylinder(ctx, northGroup, 0.22, 0.24, 3.55, mats.chromeTrim, cx, 2.1, nPodZ - 0.22, 14);
      for (const ry of [0.52, 0.66, 3.68, 3.82]) {
        this.addCylinder(ctx, northGroup, 0.29, 0.29, 0.09, mats.chromeTrim, cx, ry, nPodZ - 0.22, 14, false);
      }
    }

    // West of entrance: 2 arched ground windows with white security grilles (photo 5)
    this.addBox(ctx, northGroup, 2.9, 1.45, 0.18, mats.damasWindowGreen, 5.6, 2.25, nPodZ + 0.04, false);
    this.addBox(ctx, northGroup, 2.95, 1.5, 0.12, mats.mashrabiyaLattice, 5.6, 2.25, nPodZ + 0.11, false);
    this.addBox(ctx, northGroup, 1.25, 0.85, 0.18, mats.damasWindowGreen, 8.6, 2.55, nPodZ + 0.04, false);
    this.addBox(ctx, northGroup, 1.3, 0.9, 0.12, mats.mashrabiyaLattice, 8.6, 2.55, nPodZ + 0.11, false);

    // 1 arched white Mashrabiya screen + wide arched DEWA SS 5354 slatted white louver doors (photo 15)
    this.addArchedMashrabiyaPanel(ctx, northGroup, 11.1, nPodZ, 2.35, 2.85, mashrabiyaArchMat);
    this.addBox(ctx, northGroup, 4.4, 2.85, 0.16, mats.louverDoor, 14.9, 1.52, nPodZ + 0.05, false);

    // B. Cantilevered Upper 2 Floors along Street 24 (overhanging 1.05m to nOverhangZ!)
    // 4 tall projecting 2-story vertical green-glass window piers (photos 5, 10, 15, 16, 17)
    this.addTallWindowPier(ctx, northGroup, -19.8, nOverhangZ + 0.22, 4.5, 1.85);
    this.addTallWindowPier(ctx, northGroup, -8.2, nOverhangZ + 0.22, 4.1, 1.85);
    this.addTallWindowPier(ctx, northGroup, 4.8, nOverhangZ + 0.22, 4.1, 1.85);
    this.addTallWindowPier(ctx, northGroup, 15.6, nOverhangZ + 0.22, 4.0, 1.85);

    // 3 wide cantilevered 2-floor balcony bays with green-glass X-balustrades, X-dividers & chrome columns
    this.addUpperBalconyBay(ctx, northGroup, -13.9, 7.3, nOverhangZ, xBalustradeMat, xDividerMat, {
      dividerOffsets: [0],
    });
    this.addUpperBalconyBay(ctx, northGroup, -1.7, 8.9, nOverhangZ, xBalustradeMat, xDividerMat, {
      chromeLeft: true,
      chromeRight: true,
      dividerOffsets: [-0.8],
    });
    this.addUpperBalconyBay(ctx, northGroup, 10.2, 6.7, nOverhangZ, xBalustradeMat, xDividerMat, {
      chromeRight: true,
      dividerOffsets: [0.4],
    });

    // =========================================================================
    // 4. NW 45° CHAMFERED CORNER PORTHOLE TURRET (Photos 7 & 17)
    //    Bridges (-22.2, -10.3) and (-17.6, -14.9), facing NW (-X, -Z).
    // =========================================================================
    {
      const turret = new THREE.Group();
      turret.position.set(gx0 + nwCut * 0.5, 0, gz0 + nwCut * 0.5);
      // Local +Z points NW (-0.707, -0.707)
      turret.rotation.y = (-3 * Math.PI) / 4;
      group.add(turret);

      const tW = nwCut * Math.SQRT2; // ~6.5m diagonal width
      // Ground-floor white arched utility bay + top rectangular clerestory window (photo 17)
      this.addBox(ctx, turret, 2.8, 3.1, 0.16, mats.alNoorWhiteCladding, 0, 1.55, 0.06, false);
      this.addBox(ctx, turret, 2.45, 0.65, 0.18, mats.damasWindowGreen, 0, 2.75, 0.11, false);
      this.addBox(ctx, turret, 0.08, 0.65, 0.2, mats.alNoorWhiteCladding, -0.6, 2.75, 0.13, false);
      this.addBox(ctx, turret, 0.08, 0.65, 0.2, mats.alNoorWhiteCladding, 0.6, 2.75, 0.13, false);

      // Cantilevered upper 2-story chamfered porthole turret massing (overhanging 0.95m!)
      const tOverhang = 0.95;
      this.addBox(ctx, turret, tW - 0.6, 8.05, tOverhang + 0.8, mats.alGurgCreamStucco, 0, 8.12, tOverhang * 0.5 - 0.35);
      // Crisp horizontal off-white plaster accent bands wrapping the NW turret (photo 17)
      this.addBox(ctx, turret, tW - 0.52, 1.35, tOverhang + 0.86, mats.damasIvoryStucco, 0, 4.78, tOverhang * 0.5 - 0.35, false);
      this.addBox(ctx, turret, tW - 0.52, 0.72, tOverhang + 0.86, mats.damasIvoryStucco, 0, 8.95, tOverhang * 0.5 - 0.35, false);

      // TWO STACKED CIRCULAR PORTHOLE / OCULUS WINDOWS (photos 7 & 17)
      const ringGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.76, 0.18, 12, 24));
      const glassGeo = ctx.geometries.trackUnique(new THREE.CircleGeometry(0.68, 22));
      for (const py of [6.2, 9.65]) {
        const ring = new THREE.Mesh(ringGeo, mats.damasIvoryStucco);
        ring.position.set(0, py, tOverhang + 0.08);
        turret.add(ring);
        const glass = new THREE.Mesh(glassGeo, mats.damasWindowGreen);
        glass.position.set(0, py, tOverhang + 0.06);
        turret.add(glass);
        // White center horizontal & vertical porthole sash bar
        this.addBox(ctx, turret, 1.32, 0.08, 0.08, mats.alNoorWhiteCladding, 0, py, tOverhang + 0.1, false);
      }

      // Sticker-covered sidewalk utility cabinet + green-and-white bollards at NW corner (photos 7 & 17)
      const utilityBox = new THREE.Group();
      utilityBox.position.set(0.35, 0, 1.25);
      utilityBox.userData.preserveTrueScale = true;
      this.addBox(ctx, utilityBox, 1.55, 0.22, 0.95, mats.rtaMeterGreen, 0, 0.11, 0, false);
      this.addBox(ctx, utilityBox, 1.35, 1.75, 0.72, mats.fillerLimestone, 0, 1.08, 0);
      for (const bx of [-0.95, 0.95]) {
        this.addCylinder(ctx, utilityBox, 0.055, 0.055, 0.72, mats.alNoorWhiteCladding, bx, 0.36, 0.45, 8, false);
        this.addCylinder(ctx, utilityBox, 0.06, 0.06, 0.18, mats.rtaMeterGreen, bx, 0.52, 0.45, 8, false);
      }
      turret.add(utilityBox);
    }

    // =========================================================================
    // 5. WEST (STREET 31, -X) FACADE — rotated so local +Z points West (-X world)
    //    In westGroup: local x = worldZ (left-to-right viewing from Street 31 = South -> North,
    //    Wait: rotY = -Math.PI/2 maps local +Z (0,0,1) -> (-1,0,0) = WEST,
    //    and local +X (1,0,0) -> (0,0,+1) = SOUTH!
    //    So x = -10.3 is NW chamfer start, and x = +14.9 is SW corner! Matches Photo 12 left-to-right!!
    // =========================================================================
    const westGroup = new THREE.Group();
    westGroup.rotation.y = -Math.PI / 2;
    group.add(westGroup);

    const wPodZ = -gx0; // +22.2 (ground wall face)
    const wOverhangZ = wPodZ + 1.05; // +23.25 (cantilevered upper 2 stories overhanging Street 31 sidewalk!)

    // A. Ground Floor along Street 31 (Photo 12: 2 + 3 carved Mashrabiya arches + wide covered garage portal!)
    for (const mz of [-8.8, -6.1, -2.1, 0.4, 2.9]) {
      this.addArchedMashrabiyaPanel(ctx, westGroup, mz, wPodZ, 2.15, 2.85, mashrabiyaArchMat);
    }
    // Wide rectangular covered-parking GARAGE PORTAL + striped red/white boom barrier (photo 12)
    this.addBox(ctx, westGroup, 5.8, 3.25, 2.2, mats.trioDarkGranite, 8.2, 1.625, wPodZ - 0.95, false);
    this.addBox(ctx, westGroup, 0.28, 1.0, 0.28, mats.barrierRed, 5.6, 0.5, wPodZ - 0.15);
    this.addBox(ctx, westGroup, 4.8, 0.09, 0.09, mats.barrierWhite, 8.1, 0.88, wPodZ - 0.15, false);
    for (let s = 0; s < 3; s++) {
      this.addBox(ctx, westGroup, 0.62, 0.1, 0.1, mats.barrierRed, 6.6 + s * 1.4, 0.88, wPodZ - 0.15, false);
    }

    // B. Cantilevered Upper 2 Floors along Street 31 (Photo 12: Pier -> Balcony -> Twin Piers -> Balcony -> End Pier!)
    this.addTallWindowPier(ctx, westGroup, -8.3, wOverhangZ + 0.22, 3.9, 1.85);
    this.addUpperBalconyBay(ctx, westGroup, -3.2, 6.3, wOverhangZ, xBalustradeMat, xDividerMat, {
      dividerOffsets: [0],
      acCondenser: true,
    });
    // Paired twin vertical framed green-glass window piers (photo 12)
    this.addTallWindowPier(ctx, westGroup, 1.8, wOverhangZ + 0.22, 3.3, 1.85);
    this.addTallWindowPier(ctx, westGroup, 5.4, wOverhangZ + 0.22, 3.3, 1.85);
    this.addUpperBalconyBay(ctx, westGroup, 9.6, 5.1, wOverhangZ, xBalustradeMat, xDividerMat, {
      dividerOffsets: [0],
      acCondenser: true,
    });
    this.addTallWindowPier(ctx, westGroup, 13.5, wOverhangZ + 0.22, 3.1, 1.85);

    // =========================================================================
    // 6. EAST (ALLEY BESIDE DAMAS, +X) & SOUTH (REAR, +Z) FACADES
    // =========================================================================
    // East alley facade (+X = 22.2)
    for (const wz of [-9.5, -3.5, 2.5, 8.5]) {
      for (let f = 0; f < 2; f++) {
        const y = 5.9 + f * 3.55;
        this.addBox(ctx, group, 0.18, 2.0, 2.1, mats.damasIvoryStucco, gx1 + 0.05, y, wz, false);
        this.addBox(ctx, group, 0.12, 1.65, 1.75, mats.damasWindowGreen, gx1 + 0.1, y, wz, false);
      }
      this.addBox(ctx, group, 0.2, 0.85, 3.4, mats.trioDarkGranite, gx1 - 0.04, 3.1, wz, false);
    }
    // South rear facade (+Z = 14.9)
    for (const wx of [-16, -9.5, -3, 3.5, 10, 16.5]) {
      for (let f = 0; f < 2; f++) {
        const y = 5.9 + f * 3.55;
        this.addBox(ctx, group, 2.1, 2.0, 0.18, mats.damasIvoryStucco, wx, y, gz1 + 0.05, false);
        this.addBox(ctx, group, 1.75, 1.65, 0.12, mats.damasWindowGreen, wx, y, gz1 + 0.1, false);
      }
    }

    // Crisp horizontal off-white slab fascia bands wrapping East & South rear faces
    for (const by of [4.65, 8.95]) {
      this.addBox(ctx, group, 0.14, 0.72, gz1 - gz0, mats.damasIvoryStucco, gx1 + 0.04, by, 0, false);
      this.addBox(ctx, group, gx1 - gx0, 0.72, 0.14, mats.damasIvoryStucco, 0, by, gz1 + 0.04, false);
    }

    // =========================================================================
    // 7. ROOFTOP DECK, PARAPET WALLS, STAIRWELL HOUSING & AC CONDENSERS
    // =========================================================================
    this.addChamferedNWPrism(
      ctx,
      group,
      ux0 + 0.35,
      ux1 - 0.35,
      uz0 + 0.35,
      uz1 - 0.35,
      nwCut + 0.2,
      roofY,
      0.16,
      mats.rooftopConcrete,
      false,
    );
    // East & South rear solid parapet walls
    this.addBox(ctx, group, 0.42, 1.05, gz1 - gz0, mats.damasIvoryStucco, gx1 - 0.21, roofY + 0.52, 0);
    this.addBox(ctx, group, gx1 - gx0, 1.05, 0.42, mats.damasIvoryStucco, 0, roofY + 0.52, gz1 - 0.21);

    // Rooftop lift/stairwell penthouse & neat AC condenser rows
    this.addBox(ctx, group, 7.6, 2.25, 6.2, mats.damasIvoryStucco, -2.5, roofY + 1.15, 2.5);
    this.addBox(ctx, group, 5.4, 2.05, 5.2, mats.damasIvoryStucco, 12.2, roofY + 1.05, 4.2);
    for (let i = 0; i < 6; i++) {
      this.addBox(ctx, group, 1.0, 0.68, 0.48, mats.acCondenserUnit, -13.5 + i * 3.8, roofY + 0.45, 9.8, false);
    }
  }
}
