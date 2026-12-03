import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Dubai Carmel School Campus — Street 2 Inner Block (east of Street 35).
 * 2-story warm ivory L-shaped classroom blocks, red-green striped courtyard shade canopy,
 * yellow school bus shelter, sports court, perimeter shade trees, and building-owned school sign.
 */
export class DubaiCarmelSchoolBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'dubai_carmel_school',
    name: 'Dubai Carmel School Campus',
    godotSlug: 'dubai_carmel_school',
    street: 'street2',
    category: 'building',
    summary:
      '2-story warm ivory school campus with classroom window bands, red-green striped courtyard shade canopy, yellow bus shelter, iron gates, and shade trees.',
    position: { x: 106, y: 0, z: 30 },
    rotationY: 0,
    bounds: { x: 44, y: 11, z: 42 },
    focusCamera: { x: 112, y: 12, z: 78 },
    focusTarget: { x: 106, y: 5, z: 34 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned "DUBAI CARMEL SCHOOL / مدرسة دبي كرمل" blue signboard
    const carmelSchoolSignMat = ctx.signage.getOrCreate('dubai_carmel_school_sign', {
      width: 512,
      height: 160,
      roughness: 0.45,
      metalness: 0.08,
      draw: (c) => {
        c.fillStyle = '#f5f7fa';
        c.fillRect(0, 0, 512, 160);
        c.strokeStyle = '#1b5399';
        c.lineWidth = 10;
        c.strokeRect(8, 8, 496, 144);
        c.fillStyle = '#1b5399';
        c.font = '700 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('DUBAI CARMEL SCHOOL', 256, 62);
        c.font = '700 34px serif';
        c.fillText('مدرسة دبي كرمل', 256, 114);
      },
    });

    const lotW = 43;
    const lotD = 40;

    // Paved school courtyard slab & perimeter compound wall
    this.addBox(ctx, group, lotW - 0.8, 0.16, lotD - 0.8, mats.compoundWallConcrete, 0, 0.08, 0, false);
    this.addBox(ctx, group, 15.5, 2.2, 0.42, mats.alNoorWhiteCladding, -13.75, 1.1, lotD / 2);
    this.addBox(ctx, group, 15.5, 2.2, 0.42, mats.alNoorWhiteCladding, 13.75, 1.1, lotD / 2);
    this.addBox(ctx, group, 0.42, 2.2, lotD, mats.damasIvoryStucco, -lotW / 2, 1.1, 0);
    this.addBox(ctx, group, 0.5, 0.18, lotD + 0.1, mats.darkSteel, -lotW / 2, 2.26, 0, false);
    this.addBox(ctx, group, 0.42, 2.2, lotD, mats.alNoorWhiteCladding, lotW / 2, 1.1, 0);
    this.addBox(ctx, group, lotW, 2.2, 0.42, mats.alNoorWhiteCladding, 0, 1.1, -lotD / 2);

    // Pedestrian side gate along Street 35 west wall with terracotta planters
    this.addBox(ctx, group, 0.55, 2.35, 2.2, mats.trioDarkGranite, -lotW / 2 - 0.04, 1.18, -10.5, false);
    for (const pz of [-12.2, -8.8]) {
      this.addCylinder(ctx, group, 0.32, 0.24, 0.48, mats.peachSalmonStucco, -lotW / 2 - 0.55, 0.24, pz, 8, false);
      this.addCylinder(ctx, group, 0.42, 0.22, 0.55, mats.treeFoliage, -lotW / 2 - 0.55, 0.65, pz, 8, false);
    }

    // Red-and-Green Striped Playground Shade Sail Canopy inside NW courtyard
    for (const [mx, mz] of [
      [-18.5, -17.5],
      [-6.5, -17.5],
      [-18.5, -5.5],
      [-6.5, -5.5],
    ] as [number, number][]) {
      this.addCylinder(ctx, group, 0.11, 0.14, 5.6, mats.darkSteel, mx, 2.8, mz, 8);
    }
    const rgCanopy = this.addPlane(
      ctx,
      group,
      13.5,
      13.0,
      mats.redGreenSail,
      -12.5,
      5.35,
      -11.5,
      0,
      -Math.PI / 2 + 0.09,
    );
    rgCanopy.castShadow = true;

    // SW School Bus Shelter Canopy & 2 Yellow Dubai School Buses
    this.addBox(ctx, group, 7.2, 0.18, 15.0, mats.darkSteel, -16.8, 4.15, 10.5);
    for (const bz of [4.2, 16.8]) {
      this.addCylinder(ctx, group, 0.1, 0.12, 4.1, mats.darkSteel, -13.6, 2.05, bz, 8);
    }
    for (const busZ of [6.8, 14.2]) {
      this.addBox(ctx, group, 2.4, 2.35, 6.2, mats.schoolBusYellow, -16.8, 1.45, busZ);
      this.addBox(ctx, group, 2.44, 0.68, 5.4, mats.carGlass, -16.8, 1.92, busZ, false);
    }

    // Decorative white wrought-iron entrance gates
    for (const gx of [-6.0, 6.0]) {
      this.addBox(ctx, group, 0.75, 2.8, 0.75, mats.alNoorWhiteCladding, gx, 1.4, lotD / 2);
    }
    for (let barX = -5.2; barX <= 5.2; barX += 0.55) {
      this.addBox(ctx, group, 0.06, 2.1, 0.06, mats.alNoorWhiteCladding, barX, 1.15, lotD / 2, false);
    }
    this.addBox(ctx, group, 11.4, 0.12, 0.08, mats.alNoorWhiteCladding, 0, 2.15, lotD / 2, false);
    this.addBox(ctx, group, 11.4, 0.12, 0.08, mats.alNoorWhiteCladding, 0, 0.45, lotD / 2, false);

    // Building-owned "BRITISH CURRICULUM FS 2 TO YEAR 13" banner & East wall lettering
    const britishBannerMat = ctx.signage.getOrCreate('carmel_british_curriculum_banner', {
      width: 512,
      height: 160,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0f3d7a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.fillRect(0, 0, cw, 16);
        c.fillStyle = '#ffffff';
        c.font = '900 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('BRITISH CURRICULUM', cw / 2, 62);
        c.fillStyle = '#fde047';
        c.font = '800 32px sans-serif';
        c.fillText('FS 2 TO YEAR 13', cw / 2, 114);
      },
    });

    // "DUBAI CARMEL SCHOOL" sign on front right wall (South 26 St) + East Street wall signage
    this.addBox(ctx, group, 4.8, 1.45, 0.16, mats.alNoorWhiteCladding, 10.6, 1.4, lotD / 2 + 0.24);
    this.addPlane(ctx, group, 4.5, 1.22, carmelSchoolSignMat, 10.6, 1.4, lotD / 2 + 0.34);

    // Warm tan stacked-stone cladding along East (+X) wall facing East Street, plus signage & beige DEWA substation kiosk
    this.addBox(ctx, group, 0.56, 2.35, lotD, mats.p557SandBeige, lotW / 2, 1.18, 0);
    this.addPlane(ctx, group, 7.6, 1.6, carmelSchoolSignMat, lotW / 2 + 0.34, 1.45, 5.5, Math.PI / 2);
    this.addPlane(ctx, group, 5.2, 1.45, britishBannerMat, lotW / 2 + 0.34, 1.45, 13.0, Math.PI / 2);

    // Beige louvered DEWA electrical substation kiosk at NE corner facing East Street
    this.addBox(ctx, group, 4.6, 2.95, 5.6, mats.fillerSandstone, lotW / 2 - 2.3, 1.48, -14.8);
    this.addBox(ctx, group, 4.8, 0.22, 5.8, mats.fillerLimestone, lotW / 2 - 2.3, 3.04, -14.8, false);
    for (const lz of [-16.2, -13.4]) {
      this.addBox(ctx, group, 0.18, 2.2, 2.1, mats.louverDoor, lotW / 2 + 0.08, 1.25, lz, false);
    }

    // Second red-and-green striped playground shade sail visible over the East courtyard
    for (const [mx, mz] of [
      [8.0, -17.0],
      [18.5, -17.0],
      [8.0, -5.0],
      [18.5, -5.0],
    ] as [number, number][]) {
      this.addCylinder(ctx, group, 0.11, 0.14, 5.4, mats.darkSteel, mx, 2.7, mz, 8);
    }
    const eastSail = this.addPlane(
      ctx,
      group,
      11.5,
      12.5,
      mats.redGreenSail,
      13.2,
      5.2,
      -11.0,
      0,
      -Math.PI / 2 + 0.08,
    );
    eastSail.castShadow = true;

    // Green corrugated sports shade awning & tall dark mesh fence along East Street
    const awning = this.addBox(ctx, group, 2.4, 0.14, 24.0, mats.peachGreenScreen, lotW / 2 - 1.3, 3.85, 4.0);
    awning.rotation.z = -0.18;
    for (let fz = -14; fz <= 18; fz += 4.0) {
      this.addBox(ctx, group, 0.1, 3.2, 0.1, mats.darkSteel, lotW / 2, 3.7, fz, false);
    }
    this.addBox(ctx, group, 0.06, 2.4, 32.0, mats.palmWireMesh, lotW / 2, 3.8, 2.0, false);

    // Main 2-story warm ivory L-shaped classroom building
    const bldgH = 8.8;
    this.addBox(ctx, group, 26.0, bldgH, 12.5, mats.damasIvoryStucco, 4.5, bldgH / 2, -8.5);
    this.addBox(ctx, group, 11.5, bldgH, 24.0, mats.damasIvoryStucco, -3.5, bldgH / 2, 4.5);

    this.addBox(ctx, group, 26.5, 0.55, 13.0, mats.alNoorWhiteCladding, 4.5, bldgH + 0.25, -8.5);
    this.addBox(ctx, group, 12.0, 0.55, 24.5, mats.alNoorWhiteCladding, -3.5, bldgH + 0.25, 4.5);
    this.addBox(ctx, group, 25.2, 0.12, 11.8, mats.alNoorCobaltGlass, 4.5, bldgH + 0.55, -8.5, false);
    this.addBox(ctx, group, 10.8, 0.12, 23.2, mats.alNoorCobaltGlass, -3.5, bldgH + 0.55, 4.5, false);

    for (const fy of [2.5, 6.1]) {
      this.addBox(ctx, group, 22.0, 1.55, 0.2, mats.damasWindowGreen, 4.5, fy, -2.18, false);
      this.addBox(ctx, group, 0.2, 1.55, 18.0, mats.damasWindowGreen, 2.38, fy, 4.5, false);
      for (let ax = -4; ax <= 14; ax += 4.4) {
        this.addBox(ctx, group, 0.85, 0.6, 0.42, mats.alNoorSlateBand, ax, fy - 1.1, -2.05, false);
      }
    }

    this.addBox(ctx, group, 5.0, 9.6, 2.2, mats.alNoorWhiteCladding, 4.5, 4.8, -1.6);
    this.addBox(ctx, group, 3.2, 7.6, 0.25, mats.damasWindowGreen, 4.5, 4.6, -0.42, false);

    // Basketball / sports court markings
    this.addBox(ctx, group, 13.0, 0.02, 0.14, mats.roadMarkingWhite, 10.0, 0.18, 8.5, false);
    this.addBox(ctx, group, 13.0, 0.02, 0.14, mats.roadMarkingWhite, 10.0, 0.18, 16.5, false);
    this.addBox(ctx, group, 0.14, 0.02, 8.0, mats.roadMarkingWhite, 3.5, 0.18, 12.5, false);
    this.addBox(ctx, group, 0.14, 0.02, 8.0, mats.roadMarkingWhite, 16.5, 0.18, 12.5, false);

    // Perimeter shade trees
    const treeCoords: [number, number, number][] = [
      [-17.5, lotD / 2 + 2.0, 1.0],
      [-9.5, lotD / 2 + 2.0, 0.95],
      [15.5, lotD / 2 + 2.0, 1.05],
      [lotW / 2 + 2.0, 14.0, 0.95],
      [lotW / 2 + 2.0, 2.0, 1.05],
      [lotW / 2 + 2.0, -10.0, 0.95],
      [-lotW / 2 - 1.4, -17.0, 1.38],
      [-lotW / 2 - 1.4, -10.5, 1.42],
      [-lotW / 2 - 1.4, -4.0, 1.35],
      [-lotW / 2 - 1.4, 2.5, 1.45],
      [-lotW / 2 - 1.4, 9.0, 1.38],
      [-lotW / 2 - 1.4, 15.5, 1.3],
    ];
    treeCoords.forEach(([tx, tz, sc]) => {
      const t = ctx.furniture.createParkTree(sc);
      t.position.set(tx, 0, tz);
      group.add(t);
    });
  }
}
