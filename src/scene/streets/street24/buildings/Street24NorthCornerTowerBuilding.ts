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

    // North (-z) Roundabout-Facing Facade: full-height cobalt glass spine + stacked balconies (Capture26)
    this.addBox(ctx, group, 2.55, h - 5.2, 0.36, mats.alNoorCobaltGlass, -spineX, 4.6 + (h - 5.2) / 2, -fz - 0.08, false);
    for (let f = 0; f < 12; f++) {
      const y = 6.2 + f * 2.95;
      for (const [bx, bw] of [
        [-4.2, 7.6],
        [5.8, 4.4],
      ]) {
        this.addBox(ctx, group, bw - 0.7, 1.85, 0.22, mats.trioBlueGlass, bx, y + 0.05, -fz - 0.04, false);
        this.addBox(ctx, group, bw + 0.2, 0.34, 1.15, mats.alNoorWhiteCladding, bx, y - 1.18, -fz - 0.48);
        this.addBox(ctx, group, bw + 0.05, 0.92, 0.12, mats.darkIronLattice, bx, y - 0.62, -fz - 1.0, false);
      }
    }

    // Wrap-around NAQAA AL MADINA HYPERMARKET corner entrance + OPEN 24 HOURS Pharmacy banner (Capture26, 23, 24)
    const cornerAlMadinaMat = ctx.signage.getOrCreate('corner_naqaa_al_madina_sign', {
      width: 768,
      height: 160,
      emissiveColor: 0xf0fff4,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#15803d';
        c.fillRect(0, 0, cw, 16);
        c.fillRect(0, ch - 18, cw, 18);
        c.fillStyle = '#dc2626';
        c.font = '900 46px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('NAQAA AL MADINA', cw / 2, 56);
        c.fillStyle = '#15803d';
        c.font = '800 32px sans-serif';
        c.fillText('HYPERMARKET  •  نقاء المدينة', cw / 2, 110);
      },
    });
    const open24PharmacyMat = ctx.signage.getOrCreate('corner_open_24_pharmacy_banner', {
      width: 256,
      height: 512,
      emissiveColor: 0xe0e7ff,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#1e3a8a');
        grad.addColorStop(0.65, '#3b82f6');
        grad.addColorStop(1, '#db2777');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 8;
        c.strokeRect(8, 8, cw - 16, ch - 16);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('OPEN', cw / 2, 105);
        c.fillStyle = '#fde047';
        c.font = '900 84px sans-serif';
        c.fillText('24', cw / 2, 205);
        c.fillStyle = '#ffffff';
        c.font = '800 40px sans-serif';
        c.fillText('HOURS', cw / 2, 285);
        c.font = '800 32px sans-serif';
        c.fillText('PHARMACY', cw / 2, 375);
        c.font = '700 30px serif';
        c.fillText('صيدلية ٢٤ ساعة', cw / 2, 435);
      },
    });

    // North (-z) roundabout corner fascia
    this.addBox(ctx, group, w + 0.4, 1.75, 0.4, mats.alNoorWhiteCladding, 0, 4.1, -fz - 0.18);
    this.addPlane(ctx, group, 15.8, 1.55, cornerAlMadinaMat, 0, 4.1, -fz - 0.42, Math.PI);
    this.addBox(ctx, group, 13.8, 2.9, 0.24, mats.palmInteriorGlow, 0, 1.65, -fz - 0.08, false);

    // West (-x) 19A St facade: wrap-around Al Madina sign + ivory ventilated parking podium + Open 24 Hours banner (Capture23 & 24)
    this.addBox(ctx, group, 0.35, 1.75, 8.2, mats.alNoorWhiteCladding, -hw - 0.16, 4.1, -4.4);
    this.addPlane(ctx, group, 7.8, 1.55, cornerAlMadinaMat, -hw - 0.38, 4.1, -4.4, -Math.PI / 2);
    this.addBox(ctx, group, 0.22, 2.9, 6.8, mats.palmInteriorGlow, -hw - 0.08, 1.65, -4.4, false);

    // Ventilated bronze-grille parking wall on south half of West (-x) flank
    this.addBox(ctx, group, 0.28, 3.8, 7.8, mats.damasIvoryStucco, -hw - 0.14, 2.0, 4.2);
    for (const gz of [1.8, 4.2, 6.6]) {
      this.addBox(ctx, group, 0.36, 1.35, 1.9, mats.podiumMeshGrille, -hw - 0.18, 2.25, gz, false);
    }
    // Vertical "OPEN 24 HOURS Pharmacy" banner hanging on West (-x) corner pier
    this.addPlane(ctx, group, 1.65, 3.5, open24PharmacyMat, -hw - 0.32, 6.8, -6.2, -Math.PI / 2);

    // Red-and-white roundabout roadwork Jersey barriers along the North (-z) roundabout curve (Capture26)
    for (let i = 0; i < 6; i++) {
      this.addBox(
        ctx,
        group,
        1.65,
        0.9,
        0.7,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        -7.2 + i * 1.85,
        0.45,
        -fz - 2.6,
      );
    }

    // Corner roadwork red-and-white Jersey barriers + cream-yellow Dubai taxi (South Street 24 side)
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
