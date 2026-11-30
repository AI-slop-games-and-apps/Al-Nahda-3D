import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Street 24 / 19A St NE Corner 14-Story Crisp White Blue-Spine Tower.
 * Directly across Street 24 from Yasmin Tailoring & Smart Cut Gents Saloon, featuring a
 * full-height vertical cobalt-glass stairwell spine, stacked cream balconies, ground retail arcade,
 * roadwork barriers, and parked Dubai taxi.
 */
export class Street24NorthCornerTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street24_north_corner_tower',
    name: 'Street 24 / 19A St 14-Story Blue-Spine Tower',
    godotSlug: 'street24_north_corner_tower',
    street: 'street24',
    category: 'building',
    summary:
      '14-story crisp cool-white residential tower at the NE corner of Street 24 & 19A St with a full-height vertical dark-navy glass stairwell spine, stacked cream balconies, ground retail arcade, roadwork barriers, and yellow Dubai taxi.',
    position: { x: -77.3, y: 0, z: -117.2 },
    rotationY: -0.26,
    bounds: { x: 18, y: 43, z: 18 },
    focusCamera: { x: -50.0, y: 4.0, z: -85.0 },
    focusTarget: { x: -77.3, y: 18.0, z: -117.2 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 17.2;
    const h = 42.6;
    const d = 17.6;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd;

    // Ground-floor dark granite retail arcade
    this.addBox(ctx, group, w - 0.4, 4.4, d - 0.4, mats.trioDarkGranite, 0, 2.2, 0);
    for (const px of [-hw + 0.55, -2.8, 2.4, hw - 0.55]) {
      this.addBox(ctx, group, 1.1, 4.6, 1.1, mats.alNoorWhiteCladding, px, 2.3, fz - 0.45);
    }
    for (const [gx, gw] of [
      [-5.6, 3.6],
      [-0.2, 3.6],
      [5.4, 3.8],
    ]) {
      this.addBox(ctx, group, gw, 2.9, 0.2, mats.palmInteriorGlow, gx, 1.85, fz - 0.22, false);
    }

    // Main 13 upper stories crisp cool-white tower shaft
    this.addBox(ctx, group, w, h - 4.4, d, mats.alNoorWhiteCladding, 0, 4.4 + (h - 4.4) / 2, 0);

    // Full-height vertical dark-navy / cobalt glass stairwell spine
    const spineX = -1.7;
    this.addBox(ctx, group, 2.55, h - 5.2, 0.36, mats.alNoorCobaltGlass, spineX, 4.6 + (h - 5.2) / 2, fz + 0.08, false);
    for (const sx of [spineX - 1.4, spineX + 1.4]) {
      this.addBox(ctx, group, 0.32, h - 4.2, 0.52, mats.alNoorWhiteCladding, sx, 4.4 + (h - 4.2) / 2, fz + 0.14);
    }

    // 12 upper residential floors of stacked recessed cream balconies
    for (let f = 0; f < 12; f++) {
      const y = 6.2 + f * 2.95;
      this.addBox(ctx, group, 2.6, 0.22, 0.44, mats.alNoorWhiteCladding, spineX, y - 1.15, fz + 0.16, false);

      for (const [bx, bw] of [
        [-5.8, 4.4],
        [4.2, 7.6],
      ]) {
        this.addBox(ctx, group, bw, 2.3, 0.28, mats.fillerSandstone, bx, y - 0.05, fz - 0.04, false);
        this.addBox(ctx, group, bw - 0.7, 1.85, 0.22, mats.trioBlueGlass, bx, y + 0.05, fz + 0.04, false);
        this.addBox(ctx, group, bw + 0.2, 0.34, 1.2, mats.alNoorWhiteCladding, bx, y - 1.18, fz + 0.5);
        this.addBox(ctx, group, bw + 0.05, 0.92, 0.12, mats.darkIronLattice, bx, y - 0.62, fz + 1.04, false);
      }

      for (const side of [-1, 1]) {
        const fx = side * hw;
        for (const bz of [-4.2, 3.8]) {
          this.addBox(ctx, group, 0.28, 2.25, 5.4, mats.fillerSandstone, fx - side * 0.04, y - 0.05, bz, false);
          this.addBox(ctx, group, 0.22, 1.8, 4.5, mats.trioBlueGlass, fx + side * 0.04, y + 0.05, bz, false);
          this.addBox(ctx, group, 1.15, 0.34, 5.6, mats.alNoorWhiteCladding, fx + side * 0.48, y - 1.18, bz);
          this.addBox(ctx, group, 0.12, 0.92, 5.4, mats.darkIronLattice, fx + side * 0.98, y - 0.62, bz, false);
        }
      }
    }

    // Stepped crisp white rooftop mechanical parapet & crown
    this.addBox(ctx, group, w + 0.6, 1.2, d + 0.6, mats.alNoorWhiteCladding, 0, h + 0.6, 0);
    this.addBox(ctx, group, w - 3.0, 2.2, d - 3.6, mats.alNoorSlateBand, 0, h + 2.0, -1.0);

    // Corner roadwork red-and-white Jersey barriers + cream-yellow Dubai taxi
    for (let i = 0; i < 5; i++) {
      this.addBox(
        ctx,
        group,
        1.55,
        0.88,
        0.72,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        -6.5 + i * 1.65,
        0.44,
        fz + 1.55,
      );
    }
    const dubaiTaxi = ctx.vehicles.createVehicle('sedan_beige');
    dubaiTaxi.position.set(1.8, 0.04, fz + 2.8);
    dubaiTaxi.rotation.y = Math.PI / 2;
    this.addBox(ctx, dubaiTaxi, 1.42, 0.14, 1.65, mats.schoolBusYellow, 0, 1.46, 0.0);
    this.addBox(ctx, dubaiTaxi, 0.55, 0.22, 0.24, mats.schoolBusYellow, 0, 1.62, 0.1);
    group.add(dubaiTaxi);
  }
}
