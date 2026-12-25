import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * RAZN HOUSE (رازن هاوس) — Directly west of Bait Aseel on 28 Street.
 *
 * Photo-matched to Street View references (00-50-36, 00-50-41, 00-50-57, 00-51-04, 00-51-10):
 * - 13-story modern white, dark charcoal reflective glass, and coral-orange/terracotta accent tower
 * - Signature alternating coral-orange cantilevered balcony fascias on the center/east half paired with
 *   stacked double-height dark charcoal-blue curtain-wall glass bays framed by crisp white horizontal bands
 * - Ground floor: sleek black-framed glazed lobby beneath a cantilevered coral-orange 1st-floor balcony,
 *   crisp white canopy with 3D copper-orange "RAZN HOUSE  رازن هاوس" over the west basement garage ramp
 * - Striped boom barrier, crisp white ramp perimeter wall on the east/west flanks, parked white sedan,
 *   and yellow delivery box scooter out front
 */
export class Street28RaznHouseBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street28_razn_house',
    name: 'Razn House (28 Street)',
    godotSlug: 'street28_razn_house',
    street: 'street2',
    category: 'building',
    summary:
      '13-story modern white, dark charcoal-glass, and coral-orange cantilevered balcony tower ("RAZN HOUSE / رازن هاوس") west of Bait Aseel with double-height dark curtain-wall bays, black-framed glazed lobby, copper-orange signage canopy, and basement garage ramp.',
    position: { x: -23.19, y: 0, z: 203.0 },
    rotationY: 0.0377,
    bounds: { x: 42.8, y: 43.0, z: 34.0 },
    focusCamera: { x: -16.0, y: 12.0, z: 237.0 },
    focusTarget: { x: -23.2, y: 16.0, z: 204.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 42.0;
    const d = 33.2;
    const h = 42.4;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd; // +Z faces 28 Street
    const podH = 4.6;
    const towerH = h - podH;

    // Building-owned signage: crisp white canopy carrying 3D copper-orange "RAZN HOUSE  رازن هاوس" (photo 00-51-04 & 00-51-10!)
    const raznSignMat = ctx.signage.getOrCreate('street28_razn_house_sign', {
      width: 768,
      height: 144,
      roughness: 0.34,
      metalness: 0.24,
      emissiveColor: 0xffb38a,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8f7f4';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#c85a32';
        c.strokeStyle = '#7c2d12';
        c.lineWidth = 2;
        c.font = '900 50px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('RAZN HOUSE', 34, ch / 2 + 2);
        c.strokeText('RAZN HOUSE', 34, ch / 2 + 2);
        c.font = '800 54px serif';
        c.textAlign = 'right';
        c.fillText('رازن هاوس', cw - 34, ch / 2 + 2);
      },
    });

    // 1. Sleek Ground Podium: Dark-Glazed Lobby (East/Center) + White Canopy Over West Basement Garage Ramp!
    this.addBox(ctx, group, w, podH, d, mats.alNoorWhiteCladding, 0, podH / 2, 0);

    // Black-framed floor-to-ceiling reflective glass lobby on east/center half of +Z (00-51-04!)
    this.addBox(ctx, group, 16.4, 3.85, 0.55, mats.trioDarkGranite, 6.4, 1.92, fz - 0.14, false);
    this.addBox(ctx, group, 15.6, 3.45, 0.18, mats.carGlass, 6.4, 1.88, fz + 0.14, false);
    for (const gx of [-0.6, 2.2, 5.0, 7.8, 10.6, 13.4]) {
      this.addBox(ctx, group, 0.12, 3.55, 0.24, mats.palmBlackSteel, gx, 1.88, fz + 0.18, false);
    }
    // 3 dark granite lobby entry steps
    for (let st = 0; st < 3; st++) {
      this.addBox(ctx, group, 13.8, 0.14, 0.36 + st * 0.26, mats.trioDarkGranite, 6.4, 0.07 + (2 - st) * 0.14, fz + 0.32 + st * 0.13, false);
    }

    // West (-X) basement garage mouth with boom barrier & overhanging crisp white "RAZN HOUSE  رازن هاوس" canopy!
    this.addBox(ctx, group, 6.2, 3.35, 2.2, mats.trioDarkGranite, -13.6, 1.68, fz - 0.85, false);
    this.addBox(ctx, group, 4.4, 0.11, 0.11, mats.barrierRed, -13.6, 0.96, fz + 0.18, false);
    this.addBox(ctx, group, 1.9, 0.12, 0.12, mats.barrierWhite, -13.2, 0.96, fz + 0.18, false);
    this.addBox(ctx, group, 13.4, 1.05, 1.35, mats.alNoorWhiteCladding, -9.8, 4.18, fz + 0.45);
    this.addPlane(ctx, group, 11.4, 0.94, raznSignMat, -9.8, 4.2, fz + 1.14);

    // White perimeter ramp walls on both flanks (photos 00-50-41 & 00-51-10!)
    this.addBox(ctx, group, 4.4, 2.55, 0.46, mats.alNoorWhiteCladding, hw + 2.0, 1.28, fz + 0.2);
    this.addBox(ctx, group, 0.46, 2.55, 7.6, mats.alNoorWhiteCladding, hw + 4.0, 1.28, fz - 3.4);
    this.addBox(ctx, group, 3.8, 2.55, 0.46, mats.alNoorWhiteCladding, -hw - 1.8, 1.28, fz + 0.2);

    // 2. Main 12-Story Modern White & Charcoal-Glass Tower Core
    this.addBox(ctx, group, w - 0.6, towerH, d - 0.6, mats.alNoorWhiteCladding, 0, podH + towerH / 2, 0);
    // Warm cream side flank finish (photo 00-50-41!)
    this.addBox(ctx, group, 0.36, towerH, d - 1.2, mats.damasIvoryStucco, hw - 0.16, podH + towerH / 2, 0);

    // Signature Stacked Double-Height Dark Charcoal Reflective Curtain-Wall Glass Bays + Coral Cantilevered Balconies!
    const floors = 12;
    const floorStep = 3.05;
    for (let f = 0; f < floors; f++) {
      const y = podH + 1.9 + f * floorStep;

      // West (-X) dark charcoal-blue curtain-wall glass bay framed by crisp white spandrel bands (00-51-04 & 00-51-10!)
      this.addBox(ctx, group, 11.2, 2.65, 0.36, mats.alNoorCobaltGlass, -13.2, y + 0.08, fz - 0.04, false);
      for (const mx of [-18.2, -15.7, -13.2, -10.7, -8.2]) {
        this.addBox(ctx, group, 0.09, 2.7, 0.42, mats.palmBlackSteel, mx, y + 0.08, fz - 0.02, false);
      }
      if (f % 2 === 0) {
        this.addBox(ctx, group, 11.8, 0.56, 0.62, mats.alNoorWhiteCladding, -13.2, y - 1.15, fz + 0.08);
      }

      // East (+X) dark charcoal curtain-wall bay wrapping the corner (00-50-41 & 00-51-04!)
      this.addBox(ctx, group, 8.2, 2.55, 0.36, mats.alNoorCobaltGlass, 15.2, y + 0.08, fz - 0.04, false);
      this.addBox(ctx, group, 0.36, 2.55, 7.2, mats.alNoorCobaltGlass, hw - 0.04, y + 0.08, fz - 4.0, false);

      // Center Signature Cantilevered CORAL-ORANGE Balcony Fascias with Clear Glass Rails (00-51-04!)
      const isCoralFloor = f % 2 === 0;
      for (const [baseX, wideW, narrowW] of [
        [-2.2, 9.6, 8.0],
        [7.4, 8.4, 7.0],
      ]) {
        const balcX = isCoralFloor ? baseX + 0.5 : baseX - 0.4;
        const balcW = isCoralFloor ? wideW : narrowW;
        this.addBox(ctx, group, wideW - 0.6, 2.1, 0.26, mats.alNoorCobaltGlass, baseX, y + 0.12, fz - 0.14, false);
        this.addBox(
          ctx,
          group,
          balcW,
          0.78,
          1.45,
          isCoralFloor ? mats.coralRedWingCladding : mats.alNoorWhiteCladding,
          balcX,
          y - 0.88,
          fz + 0.52,
        );
        this.addBox(ctx, group, balcW - 0.16, 0.58, 0.1, mats.trioBlueGlass, balcX, y - 0.18, fz + 1.18, false);
        this.addBox(ctx, group, balcW, 0.06, 0.12, mats.chromeTrim, balcX, y + 0.12, fz + 1.18, false);
      }

      // East (+X) flank vertical recessed dark window columns (photo 00-50-41!)
      for (const wz of [-11.4, -6.0, -0.6, 4.8]) {
        this.addBox(ctx, group, 0.24, 1.85, 2.35, mats.alNoorCobaltGlass, hw + 0.06, y + 0.12, wz, false);
      }
      // West (-X) flank windows
      for (const wz of [-11.0, -4.8, 1.4, 7.6]) {
        this.addBox(ctx, group, 0.22, 1.6, 2.4, mats.alNoorCobaltGlass, -hw + 0.22, y + 0.12, wz, false);
      }
      // North (-Z) rear windows
      for (const wx of [-15.0, -9.0, -3.0, 3.0, 9.0, 15.0]) {
        this.addBox(ctx, group, 2.8, 1.55, 0.22, mats.alNoorCobaltGlass, wx, y + 0.12, -hd + 0.22, false);
      }
    }

    // 3. Modern White Roof Crown + Coral Accent Band & Penthouse
    this.addBox(ctx, group, w + 0.4, 1.25, d + 0.4, mats.alNoorWhiteCladding, 0, h + 0.55, 0);
    this.addBox(ctx, group, 18.0, 0.55, 0.55, mats.coralRedWingCladding, 2.6, h + 1.25, fz + 0.18);
    this.addBox(ctx, group, w - 0.8, 0.18, d - 0.8, mats.rooftopConcrete, 0, h + 0.1, 0, false);
    this.addBox(ctx, group, 13.0, 2.6, 10.6, mats.alNoorWhiteCladding, -1.0, h + 1.6, -1.2);

    // 4. Parked White Sedan + Yellow Delivery Scooter out front (photo 00-51-04!)
    const whiteSedan = ctx.vehicles.createVehicle('sedan_white');
    whiteSedan.position.set(-5.8, 0.04, fz + 2.35);
    whiteSedan.rotation.y = Math.PI / 2;
    group.add(whiteSedan);

    // Solo yellow-box delivery scooter parked by the front curb (photo 00-51-04!)
    const scooter = new THREE.Group();
    scooter.position.set(5.4, 0.04, fz + 2.15);
    scooter.rotation.y = -0.35;
    this.addCylinder(ctx, scooter, 0.28, 0.28, 0.14, mats.tireRubber, 0, 0.28, 0.56, 10, false);
    this.addCylinder(ctx, scooter, 0.28, 0.28, 0.14, mats.tireRubber, 0, 0.28, -0.56, 10, false);
    this.addBox(ctx, scooter, 0.34, 0.42, 1.35, mats.carGlossBlack, 0, 0.56, 0, false);
    this.addBox(ctx, scooter, 0.52, 0.52, 0.52, mats.deliveryBoxYellow, 0, 1.02, -0.45);
    this.addBox(ctx, scooter, 0.62, 0.08, 0.08, mats.chromeTrim, 0, 0.96, 0.48, false);
    group.add(scooter);
  }
}
