import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West — 4-Story Arabic Mashrabiya Residence (OSM way 377464338)
 * Positioned on the west side of 19A St just north of the 19A St × 12 St roundabout.
 *
 * Photo-verified details (19A St facing west):
 * - 4 stories (G+3, height ~15.5 m), warm cream-ivory stucco with dark chocolate-brown cornice trim
 *   and pitched terracotta tiled roof eaves.
 * - East (+X, 19A St front, D = 24.4 m): wide brown wrought-iron vehicle gate on north end,
 *   3 arched white perforated Mashrabiya lattice screens at ground level, 3 vertical stacks of
 *   projecting carved dark-brown wooden Mashrabiya bay windows (double-arched windows on corbel
 *   brackets) across Levels 1–3, and stepped cream/white recessed balconies with carved dark-brown
 *   wooden balustrades on the SE corner.
 * - North (-Z, W = 45.2 m facing gravel lot): 3 rows × 7 green-tinted square windows, pitched
 *   terracotta roof eave, low cream perimeter wall with slotted base vents.
 */
export class WestMashrabiyaResidenceBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_mashrabiya_residence',
    name: '19A St West Mashrabiya Residence',
    godotSlug: 'street19a_west_mashrabiya_residence',
    street: 'street19a',
    category: 'building',
    summary:
      '4-story traditional Gulf cream-ivory residential building on the west side of 19A St featuring projecting carved dark-brown wooden Mashrabiya bay windows, pitched terracotta tiled roof eaves, arched white perforated ground screens, and green-tinted side windows.',
    position: { x: -195.8, y: 0, z: -80.8 },
    rotationY: -0.3474,
    bounds: { x: 45.2, y: 15.6, z: 24.4 },
    focusCamera: { x: -158.0, y: 8.5, z: -72.0 },
    focusTarget: { x: -195.8, y: 7.5, z: -80.8 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 45.2;
    const D = 24.4;
    const hw = W / 2;
    const hd = D / 2;
    const wallH = 13.8;

    // Arched white perforated Mashrabiya lattice ground screen texture
    const whiteLatticeMat = ctx.signage.getOrCreate('west_mashrabiya_white_lattice', {
      width: 256,
      height: 256,
      roughness: 0.72,
      metalness: 0.05,
      draw: (c, w, h) => {
        c.fillStyle = '#332920';
        c.fillRect(0, 0, w, h);
        c.fillStyle = '#efe9dc';
        // Outer cream masonry surround with semicircular arch cutout
        c.beginPath();
        c.rect(0, 0, w, h);
        c.moveTo(22, h);
        c.lineTo(22, 118);
        c.arc(w / 2, 118, w / 2 - 22, Math.PI, 0, false);
        c.lineTo(w - 22, h);
        c.closePath();
        c.fill('evenodd');
        // White geometric diagonal lattice inside the arch
        c.save();
        c.beginPath();
        c.moveTo(22, h);
        c.lineTo(22, 118);
        c.arc(w / 2, 118, w / 2 - 22, Math.PI, 0, false);
        c.lineTo(w - 22, h);
        c.closePath();
        c.clip();
        c.strokeStyle = '#f3eee2';
        c.lineWidth = 7;
        for (let i = -h; i < w + h; i += 24) {
          c.beginPath();
          c.moveTo(i, 0);
          c.lineTo(i + h, h);
          c.stroke();
          c.beginPath();
          c.moveTo(i + h, 0);
          c.lineTo(i, h);
          c.stroke();
        }
        // Horizontal mid transom bar
        c.fillStyle = '#f3eee2';
        c.fillRect(18, 122, w - 36, 10);
        c.restore();
      },
    });

    // Carved dark-brown wooden Mashrabiya bay window facade texture
    const woodMashrabiyaMat = ctx.signage.getOrCreate('west_mashrabiya_wood_bay', {
      width: 256,
      height: 256,
      roughness: 0.65,
      metalness: 0.08,
      draw: (c, w, h) => {
        c.fillStyle = '#4f3828';
        c.fillRect(0, 0, w, h);
        // Decorative carved wooden framing & lower panel
        c.strokeStyle = '#332217';
        c.lineWidth = 6;
        c.strokeRect(8, 8, w - 16, h - 16);
        // Two arched dark-green reflective window panes inside wooden bay
        for (const cx of [w * 0.3, w * 0.7]) {
          c.fillStyle = '#1f3632';
          c.beginPath();
          c.moveTo(cx - 38, 172);
          c.lineTo(cx - 38, 72);
          c.arc(cx, 72, 38, Math.PI, 0, false);
          c.lineTo(cx + 38, 172);
          c.closePath();
          c.fill();
          c.strokeStyle = '#6c4d36';
          c.lineWidth = 5;
          c.stroke();
          // Fine lattice mullions inside arch
          c.strokeStyle = '#4a3525';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(cx, 34);
          c.lineTo(cx, 172);
          c.moveTo(cx - 38, 106);
          c.lineTo(cx + 38, 106);
          c.moveTo(cx - 38, 140);
          c.lineTo(cx + 38, 140);
          c.stroke();
        }
        // Carved lower geometric apron
        c.fillStyle = '#3e2b1d';
        c.fillRect(16, 184, w - 32, 56);
        c.strokeStyle = '#70523c';
        c.lineWidth = 3;
        for (let x = 28; x < w - 24; x += 28) {
          c.strokeRect(x, 192, 20, 40);
        }
      },
    });

    // Main cream-ivory stucco massing
    this.addBox(ctx, group, W - 0.8, wallH, D - 0.8, mats.damasIvoryStucco, 0, wallH / 2, 0);

    // Ground floor plinth & subtle horizontal stringcourse
    this.addBox(ctx, group, W - 0.5, 0.45, D - 0.5, mats.compoundWallConcrete, 0, 0.225, 0, false);
    this.addBox(ctx, group, W - 0.4, 0.28, D - 0.4, mats.alGurgCreamStucco, 0, 3.65, 0, false);

    // Chocolate-brown molded top cornice directly under terracotta roof eaves
    this.addBox(ctx, group, W + 0.1, 0.55, D + 0.1, mats.saeedBrownPier, 0, wallH + 0.22, 0);

    // Pitched terracotta tiled perimeter roof eaves (all 4 sides) + flat central concrete roof
    this.addBox(ctx, group, W - 3.0, 0.35, D - 3.0, mats.rooftopConcrete, 0, wallH + 1.35, 0);
    const eaveSlope = 0.42;
    const eaveDepth = 2.4;
    // East & West pitched roof slopes
    const eSlope = this.addBox(ctx, group, eaveDepth, 0.28, D + 0.5, mats.terracottaRoofTile, hw - 0.75, wallH + 0.92, 0);
    eSlope.rotation.z = -eaveSlope;
    const wSlope = this.addBox(ctx, group, eaveDepth, 0.28, D + 0.5, mats.terracottaRoofTile, -hw + 0.75, wallH + 0.92, 0);
    wSlope.rotation.z = eaveSlope;
    // North & South pitched roof slopes
    const nSlope = this.addBox(ctx, group, W + 0.5, 0.28, eaveDepth, mats.terracottaRoofTile, 0, wallH + 0.92, -hd + 0.75);
    nSlope.rotation.x = -eaveSlope;
    const sSlope = this.addBox(ctx, group, W + 0.5, 0.28, eaveDepth, mats.terracottaRoofTile, 0, wallH + 0.92, hd - 0.75);
    sSlope.rotation.x = eaveSlope;

    // Rooftop staircase penthouse & AC condensers
    this.addBox(ctx, group, 6.2, 2.2, 5.2, mats.damasIvoryStucco, -6.0, wallH + 2.4, -2.5);
    this.addBox(ctx, group, 6.6, 0.25, 5.6, mats.saeedBrownPier, -6.0, wallH + 3.55, -2.5);
    for (const ax of [-12, 2, 10]) {
      this.addBox(ctx, group, 1.4, 1.0, 0.9, mats.acCondenserUnit, ax, wallH + 2.0, 3.5, false);
    }

    // ==================== EAST (+X) HERO FACADE FACING 19A STREET ====================
    const eastX = hw - 0.4;

    // Ground floor: north wide wrought-iron vehicular gate + 3 arched white Mashrabiya lattice bays
    this.addBox(ctx, group, 0.28, 3.1, 4.8, mats.darkIronLattice, eastX + 0.08, 1.55, -8.2, false);
    this.addBox(ctx, group, 0.36, 0.26, 5.2, mats.saeedBrownPier, eastX + 0.14, 3.18, -8.2, false);

    for (const gz of [-2.4, 2.2, 6.8]) {
      this.addPlane(ctx, group, 3.4, 3.05, whiteLatticeMat, eastX + 0.06, 1.62, gz, Math.PI / 2);
      // Decorative molding pillars between arches
      this.addBox(ctx, group, 0.3, 3.4, 0.45, mats.alGurgCreamStucco, eastX + 0.1, 1.7, gz - 1.95, false);
    }

    // Upper 3 floors (Levels 1–3): 3 vertical stacks of projecting carved wooden Mashrabiya bay windows
    const floorYs = [5.4, 8.65, 11.9];
    const bayZs = [-7.8, -1.6, 4.4];
    for (const fy of floorYs) {
      // Subtle floor trim band
      this.addBox(ctx, group, 0.22, 0.18, D - 0.6, mats.kallosBrownStone, eastX + 0.05, fy - 1.55, 0, false);

      for (const bz of bayZs) {
        // Projecting carved wooden Mashrabiya bay box
        this.addBox(ctx, group, 0.95, 2.45, 3.15, mats.saeedBrownPier, eastX + 0.44, fy + 0.05, bz);
        this.addPlane(ctx, group, 3.05, 2.38, woodMashrabiyaMat, eastX + 0.93, fy + 0.05, bz, Math.PI / 2);
        // Side cheeks of bay window
        this.addBox(ctx, group, 0.85, 1.4, 0.12, mats.damasWindowGreen, eastX + 0.46, fy + 0.25, bz - 1.58, false);
        this.addBox(ctx, group, 0.85, 1.4, 0.12, mats.damasWindowGreen, eastX + 0.46, fy + 0.25, bz + 1.58, false);
        // Carved corbel brackets supporting the bay
        for (const cz of [-1.15, 0, 1.15]) {
          this.addBox(ctx, group, 0.72, 0.34, 0.24, mats.saeedBrownPier, eastX + 0.34, fy - 1.32, bz + cz, false);
        }
        // Small wooden eave cap over each bay
        this.addBox(ctx, group, 1.12, 0.18, 3.4, mats.saeedBrownPier, eastX + 0.5, fy + 1.34, bz, false);
      }

      // Narrow vertical arched stair windows alternating between Mashrabiya bays
      for (const wz of [-4.7, 1.4]) {
        this.addBox(ctx, group, 0.18, 1.55, 1.15, mats.damasWindowGreen, eastX + 0.06, fy + 0.1, wz, false);
        this.addBox(ctx, group, 0.24, 0.14, 1.32, mats.saeedBrownPier, eastX + 0.08, fy + 0.92, wz, false);
      }

      // SE corner stepped cream recessed balconies with dark-brown wooden balustrades
      const balZ = 9.4;
      this.addBox(ctx, group, 1.15, 0.24, 4.2, mats.damasIvoryStucco, eastX + 0.5, fy - 1.28, balZ);
      this.addBox(ctx, group, 0.16, 1.05, 4.1, mats.p526WoodRailing, eastX + 1.02, fy - 0.65, balZ, false);
      this.addBox(ctx, group, 0.2, 2.25, 3.2, mats.damasWindowGreen, eastX + 0.04, fy - 0.05, balZ, false);
      // Corner stone pier framing the SE balcony
      this.addBox(ctx, group, 0.55, 3.25, 0.55, mats.damasIvoryStucco, eastX + 0.82, fy + 0.05, hd - 0.65);
    }

    // ==================== NORTH (-Z) LONG FACADE (W = 45.2 m, facing gravel lot) ====================
    const northZ = -hd + 0.4;
    const northXs = [-18.5, -12.4, -6.3, -0.2, 5.9, 12.0, 18.1];
    for (const fy of floorYs) {
      for (const wx of northXs) {
        // Green-tinted recessed square residential windows (exact 3 rows × 7 columns from photo)
        this.addBox(ctx, group, 2.35, 1.65, 0.24, mats.damasWindowGreen, wx, fy + 0.1, northZ - 0.06, false);
        this.addBox(ctx, group, 2.55, 0.16, 0.34, mats.alGurgCreamStucco, wx, fy - 0.78, northZ - 0.1, false);
        this.addBox(ctx, group, 2.55, 0.14, 0.3, mats.alGurgCreamStucco, wx, fy + 0.98, northZ - 0.08, false);
      }
    }
    // Low cream perimeter wall along north face with slotted ventilation band at base
    this.addBox(ctx, group, W - 0.4, 2.05, 0.35, mats.damasIvoryStucco, 0, 1.02, northZ - 0.32);
    for (let sx = -19.5; sx <= 19.5; sx += 3.2) {
      this.addBox(ctx, group, 1.9, 0.48, 0.42, mats.saeedBrownPier, sx, 2.35, northZ - 0.28, false);
    }

    // ==================== SOUTH (+Z) SIDE ROAD FACADE ====================
    const southZ = hd - 0.4;
    for (const sx of [-16, -8, 0, 8, 16]) {
      this.addPlane(ctx, group, 3.2, 2.9, whiteLatticeMat, sx, 1.55, southZ + 0.06, 0);
      for (const fy of floorYs) {
        this.addBox(ctx, group, 2.4, 1.65, 0.22, mats.damasWindowGreen, sx, fy + 0.1, southZ + 0.06, false);
        this.addBox(ctx, group, 2.6, 0.14, 0.3, mats.saeedBrownPier, sx, fy - 0.78, southZ + 0.09, false);
      }
    }

    // ==================== WEST (-X) REAR FACADE ====================
    const westX = -hw + 0.4;
    for (const fy of floorYs) {
      for (const wz of [-8.2, -2.8, 2.8, 8.2]) {
        this.addBox(ctx, group, 0.22, 1.65, 2.35, mats.damasWindowGreen, westX - 0.06, fy + 0.1, wz, false);
      }
    }
  }
}
