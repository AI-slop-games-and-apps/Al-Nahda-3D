import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Damas Building — Street 1 / Street 24 North-West Corner.
 * 4-story warm ivory stucco residence with SE corner bay windows, curved archway garage
 * with barrier arm, Street 24 north facade with charity bin, Al Bateel Real Estate banner,
 * and photo-accurate rooftop (IMG_155712..155724): emerald-green Spanish barrel-tile mansard copings,
 * sunken blue-tiled swimming pool with dolphin mosaic, twin cylindrical water tanks + blue pressure pumps,
 * wire-mesh parabolic C-band satellite dishes, and neat perimeter rows of split-AC outdoor condensers.
 */
export class DamasBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'damas_building',
    name: 'Damas Building',
    godotSlug: 'damas_building',
    street: 'street1',
    category: 'building',
    summary:
      '4-story warm ivory residential block with corner bay windows, green barrel-tile roof copings, rooftop dolphin-mosaic swimming pool, twin water tanks, mesh satellite dishes, and arched garage entrance.',
    position: { x: -7.5, y: 0, z: -47 },
    rotationY: -0.26,
    bounds: { x: 18, y: 15.5, z: 24 },
    focusCamera: { x: 18, y: 7, z: -26 },
    focusTarget: { x: -4, y: 6, z: -46 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned "Al Bateel Real Estate LLC" green rooftop banner
    const alBateelBannerMat = ctx.signage.getOrCreate('damas_al_bateel_banner', {
      width: 512,
      height: 128,
      roughness: 0.5,
      metalness: 0.05,
      side: THREE.DoubleSide,
      draw: (c) => {
        c.fillStyle = '#1f7a3e';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 6;
        c.strokeRect(6, 6, 500, 116);
        c.fillStyle = '#ffffff';
        c.font = 'bold 30px sans-serif';
        c.textAlign = 'center';
        c.fillText('Al Bateel Real Estate LLC', 256, 52);
        c.fillStyle = '#fef08a';
        c.font = 'bold 32px monospace';
        c.fillText('056-6743944 · 056-8011263', 256, 100);
      },
    });

    // Main 4-story ivory stucco volume
    this.addBox(ctx, group, 16.0, 14.2, 23.0, mats.damasIvoryStucco, 0, 7.1, 0);
    this.addBox(ctx, group, 14.5, 2.3, 0.45, mats.compoundWallConcrete, -0.5, 1.15, 12.6);

    // Ground-floor curved archway car-park entrance facing East (+X street)
    this.addBox(ctx, group, 2.2, 3.3, 4.4, mats.trioDarkGranite, 7.1, 1.65, 5.2, false);
    this.addCylinder(ctx, group, 0.95, 0.95, 2.5, mats.damasWaterTank, 7.4, 1.25, 4.4, 16, false);

    // Red-and-white parking barrier gate arm at East garage entrance
    this.addBox(ctx, group, 0.32, 1.05, 0.32, mats.barrierRed, 8.2, 0.52, 3.2);
    this.addBox(ctx, group, 0.1, 0.1, 3.2, mats.barrierWhite, 8.22, 0.92, 4.9);
    this.addBox(ctx, group, 0.11, 0.11, 0.7, mats.barrierRed, 8.22, 0.92, 4.2);
    this.addBox(ctx, group, 0.11, 0.11, 0.7, mats.barrierRed, 8.22, 0.92, 5.6);

    // Ground-floor arched ventilation lunettes along East (+X) facade
    const lunetteGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(1.4, 1.4, 0.3, 14, 1, false, 0, Math.PI),
    );
    for (const az of [0.2, -4.4, -8.8]) {
      const lunette = new THREE.Mesh(lunetteGeo, mats.trioDarkGranite);
      lunette.rotation.z = Math.PI / 2;
      lunette.position.set(8.02, 2.2, az);
      group.add(lunette);
    }

    // Protruding corner bay windows on SE corner (levels 2, 3, 4)
    for (let floor = 0; floor < 3; floor++) {
      const y = 5.4 + floor * 3.15;
      this.addBox(ctx, group, 1.2, 2.25, 3.6, mats.damasIvoryStucco, 8.2, y, 9.2);
      this.addBox(ctx, group, 3.6, 2.25, 1.2, mats.damasIvoryStucco, 6.8, y, 11.6);

      this.addBox(ctx, group, 0.18, 1.85, 2.8, mats.damasWindowGreen, 8.82, y, 9.2, false);
      this.addBox(ctx, group, 0.22, 1.85, 0.1, mats.damasIvoryStucco, 8.84, y, 9.2, false);
      this.addBox(ctx, group, 0.22, 0.1, 2.8, mats.damasIvoryStucco, 8.84, y, 9.2, false);

      this.addBox(ctx, group, 2.8, 1.85, 0.18, mats.damasWindowGreen, 6.8, y, 12.22, false);
      this.addBox(ctx, group, 0.1, 1.85, 0.22, mats.damasIvoryStucco, 6.8, y, 12.24, false);
      this.addBox(ctx, group, 2.8, 0.1, 0.22, mats.damasIvoryStucco, 6.8, y, 12.24, false);

      // Recessed street-facing balconies along East (+X) side
      for (const bz of [1.6, -4.4, -9.2]) {
        this.addBox(ctx, group, 1.4, 0.32, 4.2, mats.damasIvoryStucco, 8.5, y - 1.1, bz);
        this.addBox(ctx, group, 0.1, 0.95, 4.1, mats.darkSteel, 9.15, y - 0.5, bz, false);
        this.addBox(ctx, group, 0.2, 1.95, 3.0, mats.damasWindowGreen, 8.02, y + 0.1, bz, false);
      }

      // South facade punched windows
      for (const wx of [-4.5, -0.5, 3.0]) {
        this.addBox(ctx, group, 1.8, 1.65, 0.2, mats.damasWindowGreen, wx, y, 11.55, false);
      }
    }

    // NORTH (-Z) STREET 24 FACADE
    const nfZ = -11.5;

    // Ground-floor NE corner recessed glass lobby entrance with twin cream columns
    this.addBox(ctx, group, 5.2, 3.4, 2.2, mats.trioDarkGranite, 4.6, 1.7, nfZ + 0.9, false);
    this.addBox(ctx, group, 4.4, 2.8, 0.16, mats.damasWindowGreen, 4.6, 1.6, nfZ + 1.4, false);
    for (const cx of [2.5, 6.7]) {
      this.addBox(ctx, group, 0.55, 3.5, 0.55, mats.damasIvoryStucco, cx, 1.75, nfZ - 0.15);
    }

    // Yellow "حفريات عميقة / Deep Excavation" sign at NE corner
    const deFrame = new THREE.Group();
    deFrame.position.set(5.4, 0.0, nfZ - 1.55);
    this.addBox(ctx, deFrame, 0.1, 1.55, 0.1, mats.woodPost, -0.55, 0.78, 0, false);
    this.addBox(ctx, deFrame, 0.1, 1.55, 0.1, mats.woodPost, 0.55, 0.78, 0, false);
    this.addPlane(ctx, deFrame, 1.35, 0.85, mats.deepExcavationSign, 0, 1.18, -0.06, Math.PI);
    group.add(deFrame);

    // Wide low segmental-arch garage ventilation lunettes & red hydrant box
    for (const ax of [0.2, -2.6]) {
      this.addBox(ctx, group, 2.3, 0.72, 0.25, mats.trioDarkGranite, ax, 2.45, nfZ - 0.06, false);
    }
    this.addBox(ctx, group, 0.45, 0.52, 0.14, mats.barrierRed, 0.2, 1.05, nfZ - 0.1, false);

    // Blue-and-white charity clothes donation bin on sidewalk
    const charityBin = new THREE.Group();
    charityBin.position.set(1.85, 0, nfZ - 0.85);
    this.addBox(ctx, charityBin, 1.15, 1.75, 0.92, mats.charityBinBlue, 0, 0.88, 0);
    this.addBox(ctx, charityBin, 0.88, 1.15, 0.12, mats.alNoorWhiteCladding, 0, 0.85, -0.46, false);
    this.addBox(ctx, charityBin, 0.55, 0.26, 0.16, mats.trioDarkGranite, 0, 1.38, -0.46, false);
    group.add(charityBin);

    // West-end wide arched underground car-park entrance with barrier gate
    this.addBox(ctx, group, 4.6, 3.1, 2.4, mats.trioDarkGranite, -5.2, 1.55, nfZ + 0.9, false);
    this.addBox(ctx, group, 0.28, 0.95, 0.28, mats.barrierRed, -7.2, 0.48, nfZ - 0.25);
    this.addBox(ctx, group, 3.6, 0.11, 0.11, mats.barrierWhite, -5.3, 0.86, nfZ - 0.25);
    this.addBox(ctx, group, 0.7, 0.12, 0.12, mats.barrierRed, -6.2, 0.86, nfZ - 0.25);
    this.addBox(ctx, group, 0.7, 0.12, 0.12, mats.barrierRed, -4.4, 0.86, nfZ - 0.25);

    // Levels 2–4 along North Street 24 facade
    for (let floor = 0; floor < 3; floor++) {
      const y = 5.4 + floor * 3.15;
      for (const bx of [4.6, -4.6]) {
        this.addBox(ctx, group, 5.4, 0.34, 1.35, mats.damasIvoryStucco, bx, y - 1.1, nfZ - 0.55);
        this.addBox(ctx, group, 5.2, 0.98, 0.14, mats.mashrabiyaLattice, bx, y - 0.5, nfZ - 1.18, false);
        this.addBox(ctx, group, 0.42, 2.9, 1.25, mats.damasIvoryStucco, bx, y + 0.1, nfZ - 0.52);
        this.addBox(ctx, group, 2.0, 2.0, 0.22, mats.damasWindowGreen, bx - 1.3, y + 0.15, nfZ - 0.04, false);
        this.addBox(ctx, group, 2.0, 2.0, 0.22, mats.damasWindowGreen, bx + 1.3, y + 0.15, nfZ - 0.04, false);
      }
      for (const wx of [-0.9, 0.9]) {
        this.addBox(ctx, group, 1.45, 1.55, 0.22, mats.fillerSandstone, wx, y + 0.1, nfZ - 0.05, false);
        this.addBox(ctx, group, 1.18, 1.28, 0.26, mats.damasWindowGreen, wx, y + 0.1, nfZ - 0.07, false);
        this.addBox(ctx, group, 0.08, 1.28, 0.28, mats.alNoorWhiteCladding, wx, y + 0.1, nfZ - 0.08, false);
        this.addBox(ctx, group, 1.18, 0.08, 0.28, mats.alNoorWhiteCladding, wx, y + 0.1, nfZ - 0.08, false);
      }
    }

    // Green "Al Bateel Real Estate LLC" rooftop banner on upper NE corner
    this.addPlane(ctx, group, 5.2, 1.35, alBateelBannerMat, 4.6, 13.7, nfZ - 1.28, Math.PI);

    // =========================================================================
    // PHOTO-ACCURATE ROOFTOP (IMG_155712, IMG_155718, IMG_155721, IMG_155724)
    // =========================================================================
    const roofY = 14.2;

    // 1. Weathered grey waterproofing concrete roof deck + stepped ivory perimeter parapet walls
    this.addBox(ctx, group, 15.6, 0.18, 22.6, mats.rooftopConcrete, 0, roofY + 0.09, 0, false);
    this.addBox(ctx, group, 16.4, 1.15, 0.45, mats.damasIvoryStucco, 0, roofY + 0.58, -11.35);
    this.addBox(ctx, group, 16.4, 1.15, 0.45, mats.damasIvoryStucco, 0, roofY + 0.58, 11.35);
    this.addBox(ctx, group, 0.45, 1.15, 22.4, mats.damasIvoryStucco, 7.98, roofY + 0.58, 0);
    this.addBox(ctx, group, 0.45, 1.15, 22.4, mats.damasIvoryStucco, -7.98, roofY + 0.58, 0);

    // Sloped emerald-green Spanish barrel-tile mansard parapet copings (IMG_155712 & IMG_155718)
    for (const mz of [-8.8, -3.2, 2.4, 8.4]) {
      const eastCope = this.addBox(ctx, group, 1.05, 0.22, 3.8, mats.damasRoofTileGreen, 8.32, roofY + 1.05, mz, false);
      eastCope.rotation.z = -0.45;
    }
    for (const mx of [-4.6, 4.6]) {
      const northCope = this.addBox(ctx, group, 5.4, 0.22, 1.05, mats.damasRoofTileGreen, mx, roofY + 1.05, -11.68, false);
      northCope.rotation.x = -0.45;
    }

    // 2. Rooftop Swimming Pool with Jumping Dolphin Mosaic & Terracotta Sun Deck (IMG_155718 & IMG_155721)
    const poolX = 1.6;
    const poolZ = -2.2;
    this.addBox(ctx, group, 6.6, 0.55, 10.6, mats.damasIvoryStucco, poolX, roofY + 0.35, poolZ);
    this.addBox(ctx, group, 6.2, 0.08, 10.2, mats.alGurgRoseTerracotta, poolX, roofY + 0.64, poolZ, false);
    // White pool coping rim & blue dolphin-mosaic pool water
    this.addBox(ctx, group, 4.1, 0.1, 7.8, mats.alNoorWhiteCladding, poolX, roofY + 0.69, poolZ, false);
    const poolSurface = this.addPlane(ctx, group, 3.7, 7.4, mats.rooftopPoolWater, poolX, roofY + 0.75, poolZ);
    poolSurface.rotation.x = -Math.PI / 2;
    // Stainless steel pool entry ladder
    for (const lx of [poolX - 0.28, poolX + 0.28]) {
      this.addCylinder(ctx, group, 0.03, 0.03, 0.65, mats.chromeTrim, lx, roofY + 0.98, poolZ - 3.65, 6, false);
    }

    // 3. Twin Large White Cylindrical Water Tanks + Blue Pressure-Booster Tanks (IMG_155721 & IMG_155724)
    for (const tz of [4.8, 7.2]) {
      this.addCylinder(ctx, group, 1.15, 1.15, 2.25, mats.damasWaterTank, -3.4, roofY + 1.25, tz, 18);
      this.addCylinder(ctx, group, 0.38, 0.38, 0.25, mats.alNoorSlateBand, -3.4, roofY + 2.45, tz, 12, false);
    }
    // Twin blue pressure booster vessels & dark PVC pipe manifold beside water tanks
    for (const bz of [5.4, 6.3]) {
      this.addCylinder(ctx, group, 0.26, 0.26, 0.72, mats.charityBinBlue, -1.4, roofY + 0.52, bz, 10, false);
    }
    this.addBox(ctx, group, 0.14, 0.14, 4.6, mats.darkSteel, -1.9, roofY + 0.28, 5.8, false);

    // 4. Twin Wire-Mesh Parabolic C-Band Satellite Dishes (IMG_155721 & IMG_155724)
    const dishGeo = ctx.geometries.trackUnique(
      new THREE.SphereGeometry(1.35, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.36),
    );
    for (const [dx, dz, tiltZ] of [
      [-4.6, -5.8, 0.55],
      [-4.8, -8.8, 0.48],
    ] as const) {
      this.addCylinder(ctx, group, 0.08, 0.1, 1.2, mats.darkSteel, dx, roofY + 0.75, dz, 8, false);
      const dish = new THREE.Mesh(dishGeo, mats.palmWireMesh);
      dish.rotation.x = Math.PI - 0.45;
      dish.rotation.z = tiltZ;
      dish.position.set(dx, roofY + 1.55, dz);
      group.add(dish);
    }

    // 5. Neat Double Rows of Split-AC Outdoor Condenser Units + Conduit Trunking (IMG_155712..155724)
    for (let i = 0; i < 7; i++) {
      const az = -9.6 + i * 1.95;
      this.addBox(ctx, group, 0.42, 0.68, 0.92, mats.acCondenserUnit, 6.85, roofY + 0.52, az, false);
      if (i % 2 === 0) {
        this.addBox(ctx, group, 0.42, 0.68, 0.92, mats.acCondenserUnit, 5.75, roofY + 0.52, az, false);
      }
    }
    for (let i = 0; i < 4; i++) {
      const ax = -5.6 + i * 2.1;
      this.addBox(ctx, group, 0.92, 0.68, 0.42, mats.acCondenserUnit, ax, roofY + 0.52, 9.9, false);
    }
    this.addBox(ctx, group, 0.16, 0.12, 14.5, mats.darkSteel, 7.35, roofY + 0.24, -3.5, false);

    // Stairwell access housing on SW roof
    this.addBox(ctx, group, 3.6, 2.1, 4.2, mats.damasIvoryStucco, -5.2, roofY + 1.15, 0.6);
  }
}
