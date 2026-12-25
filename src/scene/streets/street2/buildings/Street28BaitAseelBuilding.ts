import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * BAIT ASEEL (بيت أصيل) — Directly west of Saeed Tower on 28 Street.
 *
 * Photo-matched to Street View references (00-50-23, 00-50-27, 00-50-32, 00-50-36):
 * - 14-story contemporary bright-white sculptural interlocking-frame residential tower
 * - Signature bold white geometric C/L-shaped cantilevered balcony frames wrapping double-height
 *   dark floor-to-ceiling glass bays and clear glass balustrades with chrome handrails
 * - Clean cream/white stone podium with projecting bright-white rectangular entrance portal
 *   carrying "BAIT ASEEL  بيت أصيل"
 * - Wide dark-glazed lobby, white louvered equipment enclosure + red fire-hose cabinet out front,
 *   4-panel white louvered doors, and east-side grey louvered service bay with dumpsters & boom barrier
 */
export class Street28BaitAseelBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street28_bait_aseel',
    name: 'Bait Aseel Residence (28 Street)',
    godotSlug: 'street28_bait_aseel',
    street: 'street2',
    category: 'building',
    summary:
      '14-story contemporary bright-white sculptural interlocking-frame tower ("BAIT ASEEL / بيت أصيل") west of Saeed Tower with cantilevered geometric C-frames, clear glass balustrades, white entrance portal, and east louvered service bay with boom barrier.',
    position: { x: 25.36, y: 0, z: 198.4 },
    rotationY: 0.0377,
    bounds: { x: 19.8, y: 46.0, z: 38.0 },
    focusCamera: { x: 30.0, y: 12.0, z: 234.0 },
    focusTarget: { x: 25.4, y: 17.0, z: 200.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 19.4;
    const d = 37.4;
    const h = 45.2;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd; // +Z faces 28 Street
    const podH = 4.9;
    const towerH = h - podH;

    // Building-owned signage: BAIT ASEEL / بيت أصيل crisp white stone portal header
    const baitAseelSignMat = ctx.signage.getOrCreate('street28_bait_aseel_sign', {
      width: 640,
      height: 128,
      roughness: 0.36,
      metalness: 0.14,
      emissiveColor: 0xfef3c7,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f5f2eb';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#5c4d3c';
        c.font = '800 44px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('BAIT ASEEL', 32, ch / 2 + 2);
        c.font = '800 48px serif';
        c.textAlign = 'right';
        c.fillText('بيت أصيل', cw - 32, ch / 2 + 2);
      },
    });

    // 1. Clean Cream-White Stone Ground Podium (00-50-32 & 00-50-36!)
    this.addBox(ctx, group, w, podH, d, mats.damasIvoryStucco, 0, podH / 2, 0);

    // Projecting bright-white rectangular entrance portal ("BAIT ASEEL  بيت أصيل")
    this.addBox(ctx, group, 0.58, 4.4, 1.05, mats.alNoorWhiteCladding, -3.2, 2.2, fz + 0.35);
    this.addBox(ctx, group, 0.58, 4.4, 1.05, mats.alNoorWhiteCladding, 3.2, 2.2, fz + 0.35);
    this.addBox(ctx, group, 7.0, 0.96, 1.1, mats.alNoorWhiteCladding, 0, 4.02, fz + 0.35);
    this.addPlane(ctx, group, 6.2, 0.84, baitAseelSignMat, 0, 4.04, fz + 0.92);

    // Wide dark-glazed lobby facade with crisp white vertical mullions
    this.addBox(ctx, group, 5.4, 3.5, 0.3, mats.carGlass, 0, 1.75, fz - 0.02, false);
    this.addBox(ctx, group, 4.6, 3.4, 0.25, mats.carGlass, -5.8, 1.7, fz - 0.02, false);
    for (const mx of [-7.8, -6.2, -4.6, -1.5, 0, 1.5]) {
      this.addBox(ctx, group, 0.09, 3.45, 0.32, mats.alNoorWhiteCladding, mx, 1.75, fz + 0.04, false);
    }

    // White louvered equipment enclosure + red fire-hose cabinet out front (photo 00-50-36!)
    this.addBox(ctx, group, 3.2, 1.48, 1.35, mats.louverDoor, -6.0, 0.74, fz + 0.85);
    this.addBox(ctx, group, 0.95, 1.35, 0.55, mats.alNoorWhiteCladding, -3.6, 0.68, fz + 0.65);
    this.addBox(ctx, group, 0.62, 0.68, 0.14, mats.barrierRed, -3.6, 0.78, fz + 0.95, false);

    // 4-panel crisp white louvered utility doors on east half of podium (00-50-32!)
    this.addBox(ctx, group, 4.4, 3.1, 0.22, mats.louverDoor, 6.2, 1.55, fz + 0.08, false);
    // East (+X) grey louvered service bay + dumpsters + boom barrier (00-50-27!)
    this.addBox(ctx, group, 0.25, 3.2, 9.4, mats.podiumMeshGrille, hw + 0.08, 1.6, fz - 5.2, false);
    this.addBox(ctx, group, 1.45, 1.28, 1.15, mats.alNoorSlateBand, hw + 1.1, 0.64, fz - 3.6);
    this.addBox(ctx, group, 1.45, 1.28, 1.15, mats.alNoorSlateBand, hw + 1.1, 0.64, fz - 5.4);
    this.addBox(ctx, group, 0.34, 1.05, 0.34, mats.coneOrange, hw + 0.45, 0.52, fz - 0.6);
    this.addBox(ctx, group, 4.2, 0.11, 0.11, mats.barrierRed, hw + 2.5, 0.94, fz - 0.6, false);
    this.addBox(ctx, group, 1.9, 0.12, 0.12, mats.barrierWhite, hw + 2.1, 0.94, fz - 0.6, false);

    // 2. Main 13-Story Recessed Dark-Glazed Core inside Sculptural White Interlocking C/L Frames!
    this.addBox(ctx, group, w - 1.2, towerH, d - 1.2, mats.alNoorWhiteCladding, 0, podH + towerH / 2, 0);

    const floors = 13;
    const floorStep = 3.05;
    for (let f = 0; f < floors; f++) {
      const y = podH + 1.9 + f * floorStep;
      const isEvenBand = f % 2 === 0;

      // Full-width dark floor-to-ceiling reflective glazing band on +Z & +X corners (00-50-27 & 00-50-32!)
      this.addBox(ctx, group, w - 1.4, 2.35, 0.28, mats.alNoorCobaltGlass, 0, y + 0.15, fz - 0.48, false);
      this.addBox(ctx, group, 0.28, 2.35, d - 3.2, mats.alNoorCobaltGlass, hw - 0.48, y + 0.15, 0, false);

      // Continuous projecting bright-white balcony slab + clear glass balustrade + chrome handrail on +Z
      this.addBox(ctx, group, w + 0.8, 0.36, 1.65, mats.alNoorWhiteCladding, 0, y - 1.08, fz + 0.24);
      this.addBox(ctx, group, w + 0.6, 0.96, 0.1, mats.trioBlueGlass, 0, y - 0.42, fz + 1.02, false);
      this.addBox(ctx, group, w + 0.7, 0.06, 0.12, mats.chromeTrim, 0, y + 0.08, fz + 1.02, false);

      // Signature Alternating Interlocking Bright-White Geometric C-Frames (2-floor sculptural boxes, photo 00-50-32!)
      if (isEvenBand && f < floors - 1) {
        const pairY = y + floorStep * 0.5;
        const pairH = floorStep * 2 + 0.36;
        // Left interlocking white C-frame wrapping two stories
        this.addBox(ctx, group, 8.2, 0.52, 2.05, mats.alNoorWhiteCladding, -5.6, y - 1.08, fz + 0.42);
        this.addBox(ctx, group, 8.2, 0.52, 2.05, mats.alNoorWhiteCladding, -5.6, y + floorStep * 2 - 1.08, fz + 0.42);
        this.addBox(ctx, group, 0.62, pairH, 2.05, mats.alNoorWhiteCladding, -9.5, pairY - 1.08, fz + 0.42);
        this.addBox(ctx, group, 0.62, floorStep + 0.36, 2.05, mats.alNoorWhiteCladding, -1.7, y + 0.45, fz + 0.42);

        // Right interlocking white C-frame offset vertically by 1 story
        const rStartY = y + floorStep;
        if (f + 2 < floors) {
          this.addBox(ctx, group, 8.4, 0.52, 2.05, mats.alNoorWhiteCladding, 5.4, rStartY - 1.08, fz + 0.42);
          this.addBox(ctx, group, 8.4, 0.52, 2.05, mats.alNoorWhiteCladding, 5.4, rStartY + floorStep - 1.08, fz + 0.42);
          this.addBox(ctx, group, 0.62, floorStep + 0.52, 2.05, mats.alNoorWhiteCladding, 9.5, rStartY - 1.08 + floorStep / 2, fz + 0.42);
        }
      }

      // East (+X) cantilevered glass balconies facing Saeed Tower driveway (photo 00-50-27!)
      this.addBox(ctx, group, 1.55, 0.34, 16.0, mats.alNoorWhiteCladding, hw + 0.25, y - 1.08, 5.4);
      this.addBox(ctx, group, 0.1, 0.94, 15.8, mats.trioBlueGlass, hw + 0.96, y - 0.44, 5.4, false);
      this.addBox(ctx, group, 1.35, 0.34, 11.4, mats.alNoorWhiteCladding, hw + 0.18, y - 1.08, -10.8);
      this.addBox(ctx, group, 0.1, 0.94, 11.2, mats.trioBlueGlass, hw + 0.82, y - 0.44, -10.8, false);

      // West (-X) flank facing alley toward Street 33 / Razn House
      for (const bz of [-13.5, -7.2, -0.8, 5.6, 12.0]) {
        this.addBox(ctx, group, 0.22, 1.65, 3.2, mats.alNoorCobaltGlass, -hw + 0.52, y + 0.12, bz, false);
      }

      // North (-Z) rear windows facing Ghantoot Tower
      for (const wx of [-6.4, -2.2, 2.2, 6.4]) {
        this.addBox(ctx, group, 2.6, 1.6, 0.22, mats.alNoorCobaltGlass, wx, y + 0.12, -hd + 0.52, false);
      }
    }

    // 3. Crisp Bright-White Roof Crown & Mechanical Box
    this.addBox(ctx, group, w + 0.6, 1.25, d + 0.6, mats.alNoorWhiteCladding, 0, h + 0.55, 0);
    this.addBox(ctx, group, w - 0.8, 0.18, d - 0.8, mats.rooftopConcrete, 0, h + 0.1, 0, false);
    this.addBox(ctx, group, 8.2, 2.8, 12.0, mats.alNoorWhiteCladding, 0, h + 1.7, -1.0);

    // 4. Parked white crossover SUV & silver sedan out front (photos 00-50-32 & 00-50-36!)
    const whiteSuv = ctx.vehicles.createVehicle('suv_white');
    whiteSuv.position.set(-4.8, 0.04, fz + 2.75);
    whiteSuv.rotation.y = Math.PI / 2;
    group.add(whiteSuv);

    const silverSedan = ctx.vehicles.createVehicle('sedan_silver');
    silverSedan.position.set(2.4, 0.04, fz + 2.75);
    silverSedan.rotation.y = Math.PI / 2;
    group.add(silverSedan);
  }
}
