import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 19A St West — 13-Story Sandy-Beige & Royal-Blue Glass Balcony Tower (OSM way 1116737110)
 * Set back across the sandy gravel parking lot west of 19A St, north of the 19A × 12 St roundabout.
 *
 * Photo-verified details:
 * - 13 stories (G+12, height ~41.5 m), warm sandy-beige/taupe stucco body.
 * - Surrounded by a low sandy-tan perimeter compound wall at ground level.
 * - East (+X, wide D = 43.49 m facade facing 19A St): central recessed twin-column stack of
 *   projecting balconies with bright royal-blue glass balustrades separated by a narrow vertical pier
 *   for all 12 upper floors; flanked on the south by 4 columns and on the north by 2 columns of
 *   bright blue-reflective 2×2 mullioned square windows plus narrow vertical bathroom slit vents;
 *   small blue-and-white "TO LET" plaque on the lower-right corner.
 * - North (-Z, narrow W = 15.29 m side): central blue-glass balcony stack flanked by dark brown
 *   vertical accent piers.
 */
export class WestSandyBlueTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_sandy_blue_tower',
    name: '19A St West Sandy Blue-Glass Tower',
    godotSlug: 'street19a_west_sandy_blue_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '13-story warm sandy-beige residential tower set back west of 19A St featuring central twin-column royal-blue glass balcony stacks, bright blue-reflective 2×2 mullioned windows, and a low sandy perimeter wall.',
    position: { x: -242.44, y: 0, z: -30.72 },
    rotationY: -0.2856,
    bounds: { x: 15.29, y: 41.8, z: 43.49 },
    focusCamera: { x: -190.0, y: 16.0, z: -22.0 },
    focusTarget: { x: -242.44, y: 18.0, z: -30.72 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const W = 15.29;
    const D = 43.49;
    const hw = W / 2;
    const hd = D / 2;
    const groundH = 4.2;
    const upperFloors = 12;
    const floorH = 3.0;
    const totalH = groundH + upperFloors * floorH; // 40.2 m

    // Small "TO LET" signboard on lower-north corner of East facade
    const toLetMat = ctx.signage.getOrCreate('west_sandy_blue_to_let', {
      width: 256,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.45,
      draw: (c, w, h) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, w, h);
        c.strokeStyle = '#1d4ed8';
        c.lineWidth = 10;
        c.strokeRect(6, 6, w - 12, h - 12);
        c.fillStyle = '#1d4ed8';
        c.font = '900 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('TO LET', w / 2, 46);
        c.fillStyle = '#0f172a';
        c.font = '700 24px sans-serif';
        c.fillText('054 9083526', w / 2, 96);
        c.fillText('04 2 721625', w / 2, 130);
      },
    });

    // Main sandy-beige stucco tower body
    this.addBox(ctx, group, W - 0.6, totalH, D - 0.6, mats.p557SandBeige, 0, totalH / 2, 0);

    // Subtle ground-floor darker taupe base plinth + perimeter compound wall framing
    this.addBox(ctx, group, W - 0.3, groundH, D - 0.3, mats.p531TaupeStucco, 0, groundH / 2, 0);
    // Low sandy perimeter wall hugging east & north yard edge
    this.addBox(ctx, group, 0.32, 1.55, D + 0.1, mats.p557SandBeige, hw - 0.05, 0.78, 0, false);
    this.addBox(ctx, group, W + 0.1, 1.55, 0.32, mats.p557SandBeige, 0, 0.78, -hd + 0.05, false);

    // Clean roof parapet & crown cornice + rooftop core
    this.addBox(ctx, group, W + 0.2, 1.15, D + 0.2, mats.p557SandBeige, 0, totalH + 0.58, 0);
    this.addBox(ctx, group, W + 0.42, 0.32, D + 0.42, mats.damasIvoryStucco, 0, totalH + 1.24, 0);
    this.addBox(ctx, group, W - 1.4, 0.2, D - 1.4, mats.rooftopConcrete, 0, totalH + 0.1, 0, false);
    this.addBox(ctx, group, 7.2, 2.4, 11.5, mats.p557SandBeige, -1.2, totalH + 1.4, 0);
    this.addBox(ctx, group, 2.2, 1.2, 1.6, mats.acCondenserUnit, 2.5, totalH + 0.7, -9.0, false);
    this.addBox(ctx, group, 2.2, 1.2, 1.6, mats.acCondenserUnit, 2.5, totalH + 0.7, 9.0, false);

    // ==================== EAST (+X) & WEST (-X) LONG FACADES (D = 43.49 m) ====================
    for (const side of [1, -1] as const) {
      const faceX = side * (hw - 0.3);

      // Central recessed dark shadow frame behind the twin royal-blue balcony columns (Z around -2.4 .. +6.4)
      const balCenterZ = 1.8;
      // Central narrow stucco pier separating the twin balcony columns
      this.addBox(ctx, group, 0.55, totalH - groundH + 0.8, 0.95, mats.p557SandBeige, faceX + side * 0.22, groundH + (totalH - groundH) / 2, balCenterZ);
      // Flanking vertical frame piers around central balcony zone
      this.addBox(ctx, group, 0.55, totalH - groundH + 0.8, 0.85, mats.p557SandBeige, faceX + side * 0.22, groundH + (totalH - groundH) / 2, balCenterZ - 5.4);
      this.addBox(ctx, group, 0.55, totalH - groundH + 0.8, 0.85, mats.p557SandBeige, faceX + side * 0.22, groundH + (totalH - groundH) / 2, balCenterZ + 5.4);

      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + f * floorH + 1.5;

        // Twin royal-blue glass balcony stacks
        for (const bz of [balCenterZ - 2.65, balCenterZ + 2.65]) {
          // Projecting balcony slab
          this.addBox(ctx, group, 1.05, 0.22, 4.35, mats.damasIvoryStucco, faceX + side * 0.45, fy - 1.38, bz, false);
          // Bright royal-blue glass balustrade
          this.addBox(ctx, group, 0.14, 1.02, 4.28, mats.alNoorCobaltGlass, faceX + side * 0.92, fy - 0.76, bz, false);
          // Chrome top handrail
          this.addBox(ctx, group, 0.16, 0.08, 4.32, mats.trioAluminum, faceX + side * 0.92, fy - 0.22, bz, false);
          // Recessed sliding balcony glass door
          this.addBox(ctx, group, 0.16, 2.25, 3.6, mats.sapphireCurtainWall, faceX + side * 0.04, fy - 0.05, bz, false);
        }

        // Flanking South (+Z, 4 window bays) and North (-Z, 3 window bays) of bright blue-reflective square windows
        const windowZs = [-18.4, -13.4, -8.2, 9.8, 13.6, 17.4, 20.0];
        for (const wz of windowZs) {
          const isSlit = Math.abs(wz - 20.0) < 0.5 || Math.abs(wz + 18.4) < 0.5;
          const winW = isSlit ? 0.95 : 2.15;
          this.addBox(ctx, group, 0.18, 1.55, winW, mats.trioBlueGlass, faceX + side * 0.06, fy + 0.08, wz, false);
          // Subtle pale sill ledge
          this.addBox(ctx, group, 0.24, 0.12, winW + 0.22, mats.damasIvoryStucco, faceX + side * 0.08, fy - 0.74, wz, false);
        }
      }
    }

    // Ground-floor recessed lobby entrance + service louvers on East (+X) face
    const eastX = hw - 0.15;
    this.addBox(ctx, group, 0.25, 3.2, 5.2, mats.trioDarkGranite, eastX + 0.04, 1.8, 1.8, false);
    this.addBox(ctx, group, 0.16, 2.8, 3.6, mats.sapphireCurtainWall, eastX + 0.12, 1.6, 1.8, false);
    this.addBox(ctx, group, 1.2, 0.28, 6.2, mats.p531TaupeStucco, eastX + 0.55, 3.55, 1.8);
    for (const lz of [-15.5, -10.5, 14.5]) {
      this.addBox(ctx, group, 0.18, 2.4, 2.2, mats.louverDoor, eastX + 0.06, 1.4, lz, false);
    }
    // "TO LET" plaque on lower-north corner of East facade
    this.addPlane(ctx, group, 2.6, 1.65, toLetMat, eastX + 0.12, 2.55, -17.2, Math.PI / 2);

    // ==================== NORTH (-Z) & SOUTH (+Z) NARROW FACADES (W = 15.29 m) ====================
    for (const zSide of [-1, 1] as const) {
      const faceZ = zSide * (hd - 0.3);
      // Flanking dark-brown vertical accent piers on north & south narrow faces
      for (const px of [-4.2, 4.2]) {
        this.addBox(ctx, group, 1.25, totalH - groundH, 0.42, mats.saeedBrownPier, px, groundH + (totalH - groundH) / 2, faceZ + zSide * 0.18);
      }
      for (let f = 0; f < upperFloors; f++) {
        const fy = groundH + f * floorH + 1.5;
        // Central blue-glass balcony stack
        this.addBox(ctx, group, 4.4, 0.22, 0.95, mats.damasIvoryStucco, 0, fy - 1.38, faceZ + zSide * 0.42, false);
        this.addBox(ctx, group, 4.3, 1.0, 0.14, mats.alNoorCobaltGlass, 0, fy - 0.78, faceZ + zSide * 0.86, false);
        this.addBox(ctx, group, 3.4, 2.1, 0.16, mats.sapphireCurtainWall, 0, fy - 0.05, faceZ + zSide * 0.04, false);
        // Side small windows outside brown piers
        for (const wx of [-6.0, 6.0]) {
          this.addBox(ctx, group, 1.35, 1.45, 0.18, mats.trioBlueGlass, wx, fy + 0.1, faceZ + zSide * 0.06, false);
        }
      }
    }
  }
}
