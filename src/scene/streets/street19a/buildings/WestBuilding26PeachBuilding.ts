import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West — Building 26 (7-Story Warm Apricot-Peach & Cream-Ivory Residence)
 * (OSM way 377464277 — architectural sister to Building 24 immediately to its north)
 *
 * Photo-verified details:
 * - 7 stories (G+6, height ~23.5 m), warm apricot-peach & cream-ivory stucco.
 * - East (+X, 19A St front, D = 24.01 m):
 *   - Central rectangular projecting balconies with blue-tinted glass balustrades split by a crisp
 *     vertical white pier.
 *   - Flanking cream-ivory window bays featuring 3 small recessed square shadow-box decorative
 *     accents beneath the lower window sill.
 *   - Ground floor: twin flat-lintel drive-in / drive-out parking tunnels with red/white boom
 *     barriers flanking the central recessed glass lobby ("26"), plus cream louvered service doors
 *     on both flanks.
 */
export class WestBuilding26PeachBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_bldg_26_peach',
    name: 'Building 26 (19A St West Apricot-Peach)',
    godotSlug: 'street19a_west_bldg_26_peach',
    street: 'street19a',
    category: 'building',
    summary:
      '7-story warm apricot-peach and cream-ivory sister building to Building 24 on the west side of 19A St with rectangular blue-glass balconies, triple shadow-box window accents, and twin flat-lintel drive-through parking portals flanking Lobby 26.',
    position: { x: -212.38, y: 0, z: 277.11 },
    rotationY: 0.0303,
    bounds: { x: 21.11, y: 23.6, z: 24.01 },
    focusCamera: { x: -176.0, y: 10.0, z: 277.11 },
    focusTarget: { x: -212.38, y: 11.0, z: 277.11 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 21.11;
    const D = 24.01;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.4;
    const upperFloors = 6;
    const floorH = 3.05;
    const totalH = groundH + upperFloors * floorH; // 22.7 m

    // Building number "26" lobby plaque
    const plaque26Mat = ctx.signage.getOrCreate('west_bldg_26_plaque', {
      width: 256,
      height: 128,
      emissiveColor: 0xfff3e0,
      nightEmissiveIntensity: 0.55,
      draw: (c, w, h) => {
        c.fillStyle = '#efe5d6';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#9a6b4e';
        c.lineWidth = 8;
        c.strokeRect(8, 8, w - 16, h - 16);
        c.fillStyle = '#292524';
        c.font = '800 72px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('26', w / 2, h / 2 + 3);
      },
    });

    // Main warm apricot-peach stucco body
    this.addBox(ctx, group, W - 0.8, totalH, D - 0.4, mats.apricotPeachStucco, 0, totalH / 2, 0);

    const eastX = hw - 0.4;
    // Flanking cream-ivory vertical window wing panels on East (+X) facade
    for (const fz of [-9.4, 9.4]) {
      this.addBox(ctx, group, 0.36, totalH - groundH + 0.6, 4.4, mats.damasIvoryStucco, eastX + 0.08, groundH + (totalH - groundH) / 2, fz);
    }
    // Central crisp white pier splitting the rectangular balcony stacks
    this.addBox(ctx, group, 1.25, totalH - groundH + 0.9, 0.92, mats.alNoorWhiteCladding, eastX + 0.5, groundH + (totalH - groundH) / 2, 0);

    // Roof crown parapet & coping + rooftop service core
    this.addBox(ctx, group, W - 0.2, 0.95, D + 0.1, mats.apricotPeachStucco, 0, totalH + 0.48, 0);
    this.addBox(ctx, group, W + 0.15, 0.3, D + 0.35, mats.damasIvoryStucco, 0, totalH + 1.05, 0);
    this.addBox(ctx, group, 7.2, 2.2, 7.5, mats.apricotPeachStucco, -2.0, totalH + 1.1, 0);
    this.addBox(ctx, group, W - 1.8, 0.18, D - 1.6, mats.rooftopConcrete, 0, totalH + 0.08, 0, false);

    // ==================== GROUND FLOOR (EAST +X): TWIN FLAT-LINTEL PORTALS + LOBBY 26 ====================
    // Central recessed glass lobby
    this.addBox(ctx, group, 0.45, groundH, 4.6, mats.damasIvoryStucco, eastX + 0.06, groundH / 2, 0);
    this.addBox(ctx, group, 0.18, 3.1, 3.2, mats.trioBlueGlass, eastX + 0.22, 1.55, 0, false);
    this.addBox(ctx, group, 1.1, 0.26, 4.4, mats.alNoorWhiteCladding, eastX + 0.52, 3.55, 0);
    this.addPlane(ctx, group, 1.25, 0.62, plaque26Mat, eastX + 0.32, 3.98, 0, Math.PI / 2);

    // Twin flat-lintel drive-in / drive-out parking portals with boom barriers
    for (const pz of [-5.2, 5.2]) {
      this.addBox(ctx, group, 0.36, 3.65, 4.15, mats.darkSteel, eastX - 0.06, 1.82, pz, false);
      this.addBox(ctx, group, 0.48, 0.32, 4.55, mats.damasIvoryStucco, eastX + 0.1, 3.78, pz, false);
      const bSign = pz < 0 ? -1 : 1;
      this.addBox(ctx, group, 0.3, 0.95, 0.3, mats.barrierRed, eastX + 0.18, 0.48, pz + bSign * 1.75, false);
      this.addBox(ctx, group, 0.08, 0.09, 3.1, mats.barrierWhite, eastX + 0.18, 0.88, pz, false);
      for (const offset of [-1.1, -0.35, 0.4, 1.15]) {
        this.addBox(ctx, group, 0.09, 0.1, 0.32, mats.barrierRed, eastX + 0.18, 0.88, pz + offset, false);
      }
    }

    // Cream louvered service doors on both outer East corners
    for (const uz of [-9.8, 9.8]) {
      this.addBox(ctx, group, 0.18, 2.65, 2.4, mats.louverDoor, eastX + 0.06, 1.38, uz, false);
    }

    // ==================== UPPER 6 FLOORS: RECTANGULAR BLUE-GLASS BALCONIES & SHADOW-BOX ACCENTS ====================
    for (let f = 0; f < upperFloors; f++) {
      const fy = groundH + f * floorH + 1.5;

      // Twin rectangular projecting balconies with blue-tinted glass balustrades
      for (const side of [-1, 1] as const) {
        const bz = side * 3.85;
        this.addBox(ctx, group, 1.12, 0.22, 6.0, mats.alNoorWhiteCladding, eastX + 0.48, fy - 1.4, bz, false);
        this.addBox(ctx, group, 0.14, 1.02, 5.9, mats.trioBlueGlass, eastX + 1.0, fy - 0.78, bz, false);
        this.addBox(ctx, group, 0.16, 0.08, 5.96, mats.trioAluminum, eastX + 1.0, fy - 0.24, bz, false);
        this.addBox(ctx, group, 0.96, 1.02, 0.14, mats.alNoorWhiteCladding, eastX + 0.5, fy - 0.78, bz + side * 2.95, false);
        this.addBox(ctx, group, 0.16, 2.25, 4.7, mats.jawaherBlueGlass, eastX + 0.04, fy - 0.05, bz, false);
      }

      // Flanking cream window bays + signature 3 small recessed square shadow-box accents below lower windows
      for (const fz of [-9.4, 9.4]) {
        this.addBox(ctx, group, 0.2, 1.52, 2.45, mats.trioBlueGlass, eastX + 0.24, fy + 0.15, fz, false);
        this.addBox(ctx, group, 0.28, 0.14, 2.8, mats.damasIvoryStucco, eastX + 0.24, fy - 0.66, fz, false);
        if (f <= 1) {
          for (const sz of [-0.75, 0, 0.75]) {
            this.addBox(ctx, group, 0.26, 0.36, 0.36, mats.apricotPeachStucco, eastX + 0.26, fy - 1.06, fz + sz, false);
          }
        }
      }

      // North (-Z) & South (+Z) side elevations
      for (const zDir of [-1, 1] as const) {
        const zFace = zDir * (hd - 0.2);
        for (const wx of [-6.2, 0, 6.2]) {
          this.addBox(ctx, group, 2.3, 1.48, 0.18, mats.trioBlueGlass, wx, fy + 0.08, zFace + zDir * 0.05, false);
        }
      }

      // West (-X) rear facade
      const westX = -hw + 0.4;
      for (const wz of [-8.0, -2.8, 2.8, 8.0]) {
        this.addBox(ctx, group, 0.18, 1.48, 2.5, mats.trioBlueGlass, westX - 0.05, fy + 0.08, wz, false);
      }
    }
  }
}
