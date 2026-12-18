import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West — Nahda Oasis Residence 2 / SK Building (OSM way 534267076)
 * 13-story (G+12) sleek modern warm taupe-greige residential tower on the west side of 19A St.
 *
 * Photo-verified details:
 * - 13 stories (G+12, height ~41.5 m), crisp warm taupe-greige stucco & composite trim.
 * - Ground floor (East +X): central veined grey-marble-framed dark glass lobby, white-and-red
 *   "SK FLAT TO LET / 050 953 5588 / 050 556 2317" signboard, and twin symmetrical flat taupe
 *   side parking portal walls extending 3.8 m north & south with rectangular vehicular gates,
 *   boom barriers, and horizontal white louver vents.
 * - Upper 12 floors: projecting central vertical bay with paired dark-bronze-framed rectangular
 *   windows flanking a slim vertical divider, with smoked dark-glass corner balconies on both
 *   outer corners.
 */
export class NahdaOasis2SbkBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_nahda_oasis_2_sbk',
    name: 'Nahda Oasis Residence 2 (SK Tower)',
    godotSlug: 'street19a_west_nahda_oasis_2_sbk',
    street: 'street19a',
    category: 'building',
    summary:
      '13-story modern warm taupe-greige tower on the west side of 19A St with a veined grey-marble lobby, twin symmetrical side parking portal walls with boom barriers, smoked dark-glass corner balconies, and SK FLAT TO LET signage.',
    position: { x: -225.01, y: 0, z: 308.25 },
    rotationY: 0.0534,
    bounds: { x: 48.07, y: 41.6, z: 15.59 },
    focusCamera: { x: -172.0, y: 16.0, z: 308.25 },
    focusTarget: { x: -225.01, y: 18.0, z: 308.25 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 48.07;
    const D = 15.59;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.4;
    const upperFloors = 12;
    const floorH = 3.0;
    const totalH = groundH + upperFloors * floorH; // 40.4 m

    // White-and-red "SK FLAT TO LET" signboard above lobby
    const skSignMat = ctx.signage.getOrCreate('nahda_oasis_2_sk_to_let', {
      width: 512,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.65,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#dc2626';
        c.lineWidth = 10;
        c.strokeRect(8, 8, w - 16, h - 16);
        // Red SK badge on left
        c.fillStyle = '#dc2626';
        c.fillRect(24, 28, 118, 136);
        c.fillStyle = '#ffffff';
        c.font = '900 68px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SK', 83, 98);
        // Right text block
        c.fillStyle = '#dc2626';
        c.font = '900 44px sans-serif';
        c.fillText('FLAT TO LET', 322, 58);
        c.fillStyle = '#111827';
        c.font = '800 32px sans-serif';
        c.fillText('050 953 5588', 322, 110);
        c.fillText('050 556 2317', 322, 152);
      },
    });

    // Main warm taupe-greige tower core
    this.addBox(ctx, group, W - 0.8, totalH, D - 0.5, mats.p531TaupeStucco, 0, totalH / 2, 0);

    // Clean roof crown parapet & mechanical penthouse
    this.addBox(ctx, group, W - 0.4, 1.15, D - 0.1, mats.p531TaupeStucco, 0, totalH + 0.58, 0);
    this.addBox(ctx, group, W, 0.28, D + 0.2, mats.fillerLimestone, 0, totalH + 1.24, 0);
    this.addBox(ctx, group, 12.0, 2.4, 7.6, mats.p531TaupeStucco, -2.0, totalH + 1.35, 0);
    this.addBox(ctx, group, W - 2.0, 0.18, D - 1.6, mats.rooftopConcrete, 0, totalH + 0.08, 0, false);

    // ==================== EAST (+X) HERO FACADE FACING 19A STREET ====================
    const eastX = hw - 0.4;

    // Ground floor: central veined grey-marble-framed dark glass lobby + SK FLAT TO LET sign
    this.addBox(ctx, group, 0.45, groundH, 7.4, mats.jabriGranite, eastX + 0.08, groundH / 2, 0);
    this.addBox(ctx, group, 0.18, 3.25, 4.6, mats.carGlass, eastX + 0.24, 1.62, 0, false);
    this.addBox(ctx, group, 0.22, 3.25, 0.12, mats.chromeTrim, eastX + 0.26, 1.62, 0, false);
    this.addBox(ctx, group, 1.35, 0.28, 6.2, mats.trioDarkGranite, eastX + 0.62, 3.62, 0);
    this.addPlane(ctx, group, 3.8, 1.42, skSignMat, eastX + 0.34, 4.75, 0, Math.PI / 2);

    // Twin symmetrical flat taupe side parking portal walls extending 3.8 m north & south (well inside the 9.9 m / 11.9 m gaps!)
    for (const zDir of [-1, 1] as const) {
      const portalZ = zDir * (hd + 1.9);
      // Flat taupe portal wall framing the vehicular entrance
      this.addBox(ctx, group, 1.2, 4.35, 4.2, mats.p531TaupeStucco, eastX - 0.15, 2.18, portalZ);
      this.addBox(ctx, group, 1.35, 0.25, 4.35, mats.fillerLimestone, eastX - 0.15, 4.42, portalZ, false);
      // Recessed dark vehicular gateway opening
      this.addBox(ctx, group, 1.28, 3.1, 3.1, mats.darkSteel, eastX - 0.12, 1.55, portalZ, false);
      // Horizontal white louver vent panel above gateway
      this.addBox(ctx, group, 0.12, 0.58, 3.1, mats.louverDoor, eastX + 0.46, 3.65, portalZ, false);
      // Red/white parking boom barrier
      this.addBox(ctx, group, 0.26, 0.92, 0.26, mats.barrierRed, eastX + 0.52, 0.46, portalZ + zDir * 1.35, false);
      this.addBox(ctx, group, 0.08, 0.08, 2.6, mats.barrierWhite, eastX + 0.52, 0.84, portalZ, false);
      for (const off of [-0.9, -0.2, 0.5]) {
        this.addBox(ctx, group, 0.09, 0.09, 0.28, mats.barrierRed, eastX + 0.52, 0.84, portalZ + off, false);
      }
    }

    // Upper 12 floors: projecting central bay with paired dark-bronze windows + smoked dark-glass corner balconies
    // Projecting central architectural frame
    this.addBox(ctx, group, 0.55, totalH - groundH + 0.5, 6.4, mats.p531TaupeStucco, eastX + 0.22, groundH + (totalH - groundH) / 2, 0);
    // Slim central vertical divider pier inside projecting bay
    this.addBox(ctx, group, 0.28, totalH - groundH + 0.6, 0.45, mats.fillerLimestone, eastX + 0.48, groundH + (totalH - groundH) / 2, 0);

    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.5;

      // Paired dark-bronze-framed rectangular windows inside central bay
      for (const wz of [-1.65, 1.65]) {
        this.addBox(ctx, group, 0.18, 1.62, 2.35, mats.alGurgWindowBrown, eastX + 0.48, fy + 0.08, wz, false);
        this.addBox(ctx, group, 0.24, 0.14, 2.55, mats.trioDarkGranite, eastX + 0.48, fy - 0.78, wz, false);
      }

      // Smoked dark-glass corner balconies flanking north & south outer corners
      for (const zDir of [-1, 1] as const) {
        const bz = zDir * (hd - 2.15);
        this.addBox(ctx, group, 1.02, 0.2, 3.6, mats.fillerLimestone, eastX + 0.45, fy - 1.38, bz, false);
        this.addBox(ctx, group, 0.12, 1.0, 3.55, mats.bronzeBalconyGlass, eastX + 0.92, fy - 0.78, bz, false);
        this.addBox(ctx, group, 0.96, 1.0, 0.12, mats.bronzeBalconyGlass, eastX + 0.46, fy - 0.78, zDir * (hd - 0.35), false);
        this.addBox(ctx, group, 0.14, 0.07, 3.58, mats.darkSteel, eastX + 0.92, fy - 0.24, bz, false);
        this.addBox(ctx, group, 0.16, 2.25, 2.8, mats.alGurgWindowBrown, eastX + 0.04, fy - 0.05, bz, false);
      }
    }

    // ==================== NORTH (-Z) & SOUTH (+Z) LONG SIDE ELEVATIONS (W = 48.07 m) ====================
    const sideXs = [-19.5, -13.0, -6.5, 0, 6.5, 13.0, 19.5];
    for (const zDir of [-1, 1] as const) {
      const zFace = zDir * (hd - 0.25);
      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + f * floorH + 1.5;
        for (const wx of sideXs) {
          this.addBox(ctx, group, 2.8, 1.52, 0.18, mats.alGurgWindowBrown, wx, fy + 0.08, zFace + zDir * 0.05, false);
          this.addBox(ctx, group, 3.0, 0.14, 0.26, mats.fillerLimestone, wx, fy - 0.74, zFace + zDir * 0.07, false);
        }
      }
    }

    // ==================== WEST (-X) REAR ELEVATION ====================
    const westX = -hw + 0.4;
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.5;
      for (const wz of [-4.6, 0, 4.6]) {
        this.addBox(ctx, group, 0.18, 1.52, 2.6, mats.alGurgWindowBrown, westX - 0.05, fy + 0.08, wz, false);
      }
    }
  }
}
