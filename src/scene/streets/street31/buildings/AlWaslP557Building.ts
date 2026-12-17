import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 4. Al Wasl P557 - Building 9 (East side of Street 31, directly West of Jawaher court)
 *
 * Built natively at 1:1 true real-world meters on its verified OSM footprint (14.42m x 31.78m,
 * way 377464274), cross-checked against Google Street View Dec 2025:
 * - North 1-story annex wing (z = -15.85..-12.4): Flat-roofed cream grooved wall with beige
 *   donation bin keeping open sky toward Building 7 (Hassani 16)
 * - Main 5-story (G+4) dusty rose-pink block (z = -12.4..+10.2, 22.6m long):
 *   - Smooth warm cream horizontally-grooved ground podium (y = 0..4.2m) featuring 4-leaf white
 *     louver doors under Bay #1, covered boom-barrier driveway #1, stone-framed stepped main lobby
 *     with blue "9" and red "al wasl properties P557" plaques, covered boom-barrier driveway #2,
 *     and twin recessed bronze fire-inlet wall boxes under Bay #3
 *   - THREE signature cantilevered rose-pink window bays (+1.1m over Street 31), each with 3 crisp
 *     recessed cream relief squares at its bottom soffit, paired sliding windows over cream
 *     spandrels, and stepped cream cornice crowns
 *   - Two open recessed balcony stacks between the 3 bays with cream decks, blue-tinted glass
 *     balustrades, silver rails, and terracotta-orange sliding door trims
 * - South 1-story substation annex (z = +10.2..+15.85): Flat-roofed cream wall with quadruple
 *   white louvered doors (SS 11481 plaque), preserving open sky views toward Jawaher & Trio 2
 */
export class AlWaslP557Building extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street31_al_wasl_p557',
    name: 'Al Wasl P557 - Building 9',
    godotSlug: 'street31_al_wasl_p557',
    street: 'street31',
    category: 'building',
    summary:
      'True 1:1 5-story dusty rose-pink Building 9 (P557) directly west of Jawaher Tower featuring cream horizontally-grooved podium, blue "9" and red "P557" plaques, three cantilevered pink window bays with 3 cream soffit squares each, blue-glass balconies, twin boom-gate driveways, North bin annex, and South SS 11481 substation annex.',
    position: { x: -94.99, y: 0, z: 55.53 },
    rotationY: 6.2729,
    bounds: { x: 14.42, y: 20.4, z: 31.78 },
    focusCamera: { x: -124.0, y: 7.5, z: 52.0 },
    focusTarget: { x: -94.9, y: 8.5, z: 55.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // =========================================================================
    // 1. BUILDING-OWNED PROCEDURAL TEXTURES
    // =========================================================================
    const groovedCreamMat = ctx.signage.getOrCreate('p557_grooved_cream_podium', {
      width: 256,
      height: 256,
      roughness: 0.78,
      metalness: 0.03,
      repeatX: 4,
      repeatY: 2,
      draw: (c, w, h) => {
        c.fillStyle = '#e5dac7';
        c.fillRect(0, 0, w, h);
        c.fillStyle = 'rgba(130, 114, 94, 0.42)';
        for (let y = 0; y < h; y += 32) {
          c.fillRect(0, y, w, 3);
        }
      },
    });

    const dustyRosePinkMat = ctx.signage.getOrCreate('p557_dusty_rose_pink', {
      width: 256,
      height: 256,
      roughness: 0.84,
      metalness: 0.02,
      repeatX: 3,
      repeatY: 3,
      draw: (c, w, h) => {
        c.fillStyle = '#d8a69d';
        c.fillRect(0, 0, w, h);
        for (let i = 0; i < 420; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,244,240,0.12)' : 'rgba(136,88,80,0.10)';
          c.fillRect((i * 43) % w, (i * 29) % h, 4, 3);
        }
      },
    });

    const plaque9Mat = ctx.signage.getOrCreate('p557_blue_plaque_9', {
      width: 96,
      height: 96,
      draw: (c) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, 96, 96);
        c.strokeStyle = '#e2e8f0';
        c.lineWidth = 5;
        c.strokeRect(6, 6, 84, 84);
        c.fillStyle = '#ffffff';
        c.font = 'bold 58px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('9', 48, 50);
      },
    });

    const redP557Mat = ctx.signage.getOrCreate('p557_red_al_wasl_plaque', {
      width: 192,
      height: 96,
      draw: (c) => {
        c.fillStyle = '#b91c1c';
        c.fillRect(0, 0, 192, 96);
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 192, 24);
        c.fillStyle = '#b91c1c';
        c.font = 'bold 14px sans-serif';
        c.textAlign = 'center';
        c.fillText('al wasl properties', 96, 17);
        c.fillStyle = '#ffffff';
        c.font = 'bold 40px sans-serif';
        c.fillText('P557', 96, 68);
      },
    });

    const ss11481Mat = ctx.signage.getOrCreate('p557_ss11481_plate', {
      width: 192,
      height: 64,
      draw: (c) => {
        c.fillStyle = '#e2e8f0';
        c.fillRect(0, 0, 192, 64);
        c.strokeStyle = '#64748b';
        c.lineWidth = 3;
        c.strokeRect(3, 3, 186, 58);
        c.fillStyle = '#0f172a';
        c.font = 'bold 26px monospace';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SS 11481', 96, 33);
      },
    });

    // =========================================================================
    // 2. TRUE 1:1 OSM GROUND PODIUM (14.4m x 31.7m, y = 0..4.2m)
    // =========================================================================
    const w = 14.4;
    const d = 31.7;
    const hw = w * 0.5; // 7.2
    const podH = 4.2;
    const fx = -hw; // West face overlooking Street 31

    this.addBox(ctx, group, w, podH, d, groovedCreamMat, 0, podH * 0.5, 0);
    this.addBox(ctx, group, w + 0.16, 0.24, d + 0.16, groovedCreamMat, 0, podH + 0.12, 0);

    // West (-X) Street 31 Ground Elevation (North z = -15.85 -> South z = +15.85):
    // 1) North 1-story annex wall (z = -15.85..-12.4) + beige donation bin (photos 21-58-14 & 22-00-19)
    this.addBox(ctx, group, 0.95, 1.32, 1.15, mats.damasIvoryStucco, fx - 0.52, 0.66, -13.6, true);
    this.addBox(ctx, group, 1.0, 0.18, 1.2, mats.trioDarkGranite, fx - 0.52, 1.36, -13.6, false);

    // 2) 4-leaf white louvered utility doors under North Bay #1 (z = -10.2, photo 21-58-14)
    this.addBox(ctx, group, 0.16, 2.75, 3.2, mats.louverDoor, fx - 0.04, 1.48, -10.2, false);

    // 3) Covered drive-through parking portal #1 + boom barrier (z = -6.2, photo 21-58-09)
    this.addBox(ctx, group, w - 0.6, 3.2, 3.4, mats.trioDarkGranite, 0, 1.6, -6.2, false);
    this.addBoomGateZ(ctx, group, fx + 0.25, 1.05, -6.2, 3.0);

    // 4) Stone-framed stepped main lobby with blue "9" & red "P557" plaques (z = -2.2, photo 21-58-07)
    const lobZ = -2.2;
    this.addBox(ctx, group, 0.24, 3.55, 3.8, mats.p557SandBeige, fx - 0.04, 1.82, lobZ, false);
    this.addBox(ctx, group, 2.2, 3.2, 3.1, mats.trioDarkGranite, fx + 0.9, 1.65, lobZ, false);
    this.addBox(ctx, group, 0.14, 2.85, 2.7, mats.carGlass, fx + 0.15, 1.65, lobZ, false);
    this.addBox(ctx, group, 0.72, 0.2, 3.2, mats.curbstone, fx - 0.28, 0.1, lobZ, false);
    this.addPlane(ctx, group, 0.3, 0.3, plaque9Mat, fx - 0.05, 2.38, lobZ + 2.1, -Math.PI / 2);
    this.addPlane(ctx, group, 0.72, 0.36, redP557Mat, fx - 0.05, 2.18, lobZ + 2.85, -Math.PI / 2);

    // 5) Covered drive-through parking portal #2 + boom barrier (z = +3.6, photos 21-58-07 & 22-00-31)
    this.addBox(ctx, group, w - 0.6, 3.2, 3.4, mats.trioDarkGranite, 0, 1.6, 3.6, false);
    this.addBoomGateZ(ctx, group, fx + 0.25, 1.05, 3.6, 3.0);

    // 6) Twin recessed bronze fire-inlet wall boxes under South Bay #3 (z = +7.4, photo 21-58-04)
    for (const [fz, fy] of [
      [7.05, 1.32],
      [7.75, 1.15],
    ]) {
      this.addBox(ctx, group, 0.14, 0.52, 0.58, mats.p531BrownStone, fx - 0.04, fy, fz, false);
    }

    // 7) Southern 1-story SS 11481 substation annex (z = +10.2..+15.85, photo 21-58-00)
    this.addBox(ctx, group, 0.16, 2.75, 4.4, mats.louverDoor, fx - 0.04, 1.48, 13.0, false);
    this.addPlane(ctx, group, 0.66, 0.22, ss11481Mat, fx - 0.05, 3.08, 13.0, -Math.PI / 2);

    // =========================================================================
    // 3. UPPER 4 STORIES (CENTER 22.6m BLOCK: z = -12.4 .. +10.2, y = 4.2..19.0m)
    // =========================================================================
    const mainD = 22.6;
    const mainCenterZ = -1.1; // spans -12.4 .. +10.2 (leaving North 3.45m & South 5.65m 1-story wings open!)
    const upH = 14.8; // 4 upper stories @ 3.7m -> y = 4.2..19.0m

    this.addBox(ctx, group, w, upH, mainD, dustyRosePinkMat, 0, podH + upH * 0.5, mainCenterZ);

    // THREE Signature Cantilevered Dusty-Rose Overhanging Window Bays (+1.1m over Street 31)
    // Each with 3 crisp recessed cream relief squares at its bottom soffit (photos 21-58-14, 09, 07, 04, 22-00-31)
    for (const bayZ of [-10.1, -1.1, 7.9]) {
      const bayW = 3.8;
      const proj = 1.1;
      this.addBox(ctx, group, proj + 0.3, upH + 0.6, bayW, dustyRosePinkMat, fx - proj * 0.5 + 0.1, podH + upH * 0.5 + 0.3, bayZ);
      for (const sz of [bayZ - 1.05, bayZ, bayZ + 1.05]) {
        this.addBox(ctx, group, 0.1, 0.48, 0.48, groovedCreamMat, fx - proj - 0.02, podH + 0.62, sz, false);
      }
      for (let f = 0; f < 4; f++) {
        const y = podH + 2.05 + f * 3.6;
        this.addBox(ctx, group, 0.14, 1.55, 2.1, groovedCreamMat, fx - proj - 0.02, y - 0.9, bayZ, false);
        this.addBox(ctx, group, 0.18, 1.45, 1.98, mats.trioBlueGlass, fx - proj - 0.04, y + 0.1, bayZ, false);
        this.addBox(ctx, group, 0.2, 1.45, 0.07, mats.alNoorWhiteCladding, fx - proj - 0.06, y + 0.1, bayZ, false);
      }
      this.addBox(ctx, group, proj + 0.55, 0.36, bayW + 0.35, groovedCreamMat, fx - proj * 0.5 + 0.1, podH + upH + 0.72, bayZ, false);
    }

    // Two Recessed Open Balcony Stacks between the 3 cantilevered bays (z = -5.6, +3.4)
    for (const [bz, bd] of [
      [-5.6, 4.9],
      [3.4, 4.9],
    ] as const) {
      for (let f = 0; f < 4; f++) {
        const y = podH + f * 3.6;
        this.addBox(ctx, group, 1.25, 0.54, bd, groovedCreamMat, fx - 0.42, y + 0.27, bz);
        this.addBox(ctx, group, 0.09, 0.92, bd - 0.12, mats.trioBlueGlass, fx - 0.98, y + 0.98, bz, false);
        this.addBox(ctx, group, 0.12, 0.06, bd - 0.08, mats.chromeTrim, fx - 0.98, y + 1.45, bz, false);
        this.addBox(ctx, group, 0.14, 2.15, bd - 0.7, mats.starResTerracotta, fx + 0.04, y + 1.55, bz, false);
        this.addBox(ctx, group, 0.18, 1.9, bd - 1.1, mats.trioBlueGlass, fx + 0.02, y + 1.55, bz, false);
      }
    }

    // North (-Z at -12.4, photo 22-00-19) & South (+Z at +10.2, photo 21-57-21/25) Side Flanks + East Balconies
    for (const side of [-1, 1] as const) {
      const flankZ = side < 0 ? -12.4 : 10.2;
      // Projecting stepped dusty-rose vertical corner pier on West-side of North/South flanks (photos 22-00-19 & 21-57-25)
      this.addBox(ctx, group, 3.6, upH + 0.5, 0.75, dustyRosePinkMat, fx + 1.9, podH + upH * 0.5 + 0.25, flankZ + side * 0.3);
      for (let f = 0; f < 4; f++) {
        const y = podH + 1.9 + f * 3.6;
        for (const wx of [-2.2, 1.8]) {
          this.addBox(ctx, group, 1.15, 1.05, 0.16, mats.trioBlueGlass, wx, y, flankZ + side * 0.04, false);
        }
        // Open East-side blue-glass wrap balconies visible in photos 21-57-21 & 22-00-19
        this.addBox(ctx, group, 3.8, 0.52, 1.1, groovedCreamMat, hw - 1.8, podH + f * 3.6 + 0.26, flankZ + side * 0.45);
        this.addBox(ctx, group, 3.6, 0.88, 0.1, mats.trioBlueGlass, hw - 1.8, podH + f * 3.6 + 0.94, flankZ + side * 0.96, false);
      }
    }
    for (let f = 0; f < 4; f++) {
      const y = podH + 1.85 + f * 3.6;
      for (const wz of [-9.5, -4.0, 1.5, 7.0]) {
        this.addBox(ctx, group, 0.16, 1.45, 2.1, mats.trioBlueGlass, hw + 0.04, y, wz, false);
      }
    }

    // Stepped pink-and-cream rooftop cornice crown
    const roofY = podH + upH;
    this.addBox(ctx, group, w + 0.5, 0.78, mainD + 0.5, dustyRosePinkMat, 0, roofY + 0.39, mainCenterZ);
    this.addBox(ctx, group, w + 0.7, 0.28, mainD + 0.7, groovedCreamMat, 0, roofY + 0.92, mainCenterZ);
  }

  private addBoomGateZ(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    zCenter: number,
    length: number,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, zCenter);
    this.addBox(ctx, g, 0.26, 1.05, 0.26, ctx.mats.barrierRed, 0, -0.5, -length * 0.5 - 0.14, false);
    const segs = 6;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      this.addBox(
        ctx,
        g,
        0.09,
        0.1,
        segLen - 0.02,
        i % 2 === 0 ? ctx.mats.barrierRed : ctx.mats.barrierWhite,
        0,
        0,
        -length * 0.5 + (i + 0.5) * segLen,
        false,
      );
    }
    parent.add(g);
  }
}
