import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-399.3, 21.8);
const FOCUS_CAM = street24LocalToWorld(-399.3, -28.0);
const FOCUS_TGT = street24LocalToWorld(-399.3, 21.8);

/**
 * G+11 Classic Cream Pediment Tower (Hamdan Al Sayyah Tower 1) on the South side of Street 24 between
 * the Terracotta-Frame Tower and Grand Ivory Tower.
 * Built natively at its exact 1:1 GPS OpenStreetMap footprint (way 1119540729: 15.22 m × 36.60 m, uniformScale = 1):
 * - Slender 15.22 m crisp ivory-white frontispiece featuring twin central recessed balcony stacks,
 *   outer window stacks topped with triangular classical pediments on every floor, and a gabled rooftop pediment crown
 * - Long 36.60 m sunlit butter-cream side flanks (prominently visible in the panoramic photo!) with 7 uniform columns
 *   of rectangular green-tinted windows and subtle pale-cream sills
 */
export class AmmanCreamPedimentTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_cream_pediment_tower',
    name: 'Amman St Classic Cream Pediment Tower',
    godotSlug: 'amman_cream_pediment_tower',
    street: 'street24',
    category: 'building',
    summary:
      'Slender G+11 warm butter-cream neoclassical tower (15.22 m × 36.60 m) on the South side of Street 24 with classical triangular window pediments, central twin balcony stacks, arched lobby, gabled roof pediment, and long 7-bay sunlit butter-cream side walls.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: 6.2258,
    bounds: { x: 15.22, y: 44.2, z: 36.6 },
    focusCamera: { x: FOCUS_CAM.x, y: 17.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 19.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 15.22;
    const d = 36.6;
    const h = 40.6;
    const hw = w * 0.5; // 7.61 m
    const hd = d * 0.5; // 18.30 m

    // 1. Crisp ivory-white frontispiece block (depth 10.6 m) + long warm butter-cream rear/side wing (full 36.6 m!)
    this.addBox(ctx, group, w, h, 10.6, m.alNoorWhiteCladding, 0, h * 0.5, -hd + 5.3);
    this.addBox(ctx, group, w - 0.5, h - 1.2, d - 10.6, m.jawaherSandStucco, 0, (h - 1.2) * 0.5, -hd + 10.6 + (d - 10.6) * 0.5);

    // 2. Ground lobby podium & classical arched entrance portal
    this.addBox(ctx, group, w + 0.16, 4.2, 10.8, m.alNoorWhiteCladding, 0, 2.1, -hd + 5.3);
    this.addBox(ctx, group, 4.8, 3.4, 0.4, m.jawaherSandStucco, 0, 1.7, -hd - 0.16);
    this.addBox(ctx, group, 3.5, 2.75, 0.3, m.trioDarkGranite, 0, 1.4, -hd - 0.26, false);
    this.addBox(ctx, group, 3.0, 2.35, 0.22, m.alNoorCobaltGlass, 0, 1.3, -hd - 0.32, false);
    this.addBox(ctx, group, w + 0.4, 0.44, 0.6, m.alNoorWhiteCladding, 0, 4.3, -hd - 0.14);

    // 3. Framing vertical white classical pilasters (outer corners & central balcony mullion)
    for (const px of [-hw + 0.46, -3.3, 0, 3.3, hw - 0.46]) {
      const pw = px === 0 ? 0.56 : 0.78;
      this.addBox(ctx, group, pw, h - 3.8, 0.48, m.alNoorWhiteCladding, px, 4.2 + (h - 3.8) * 0.5, -hd - 0.16);
    }

    // 4. Classical rooftop slotted frieze & central raised triangular pediment crown (matching photo!)
    this.addBox(ctx, group, w + 0.3, 1.9, 10.9, m.alGurgCreamStucco, 0, h + 0.95, -hd + 5.3);
    this.addBox(ctx, group, w + 0.48, 0.34, 11.1, m.alNoorWhiteCladding, 0, h + 1.98, -hd + 5.3);
    for (const sx of [-2.2, -0.75, 0.75, 2.2]) {
      this.addBox(ctx, group, 0.5, 1.2, 0.26, m.jawaherSandStucco, sx, h + 0.95, -hd - 0.12, false);
    }
    // Crisp triangular stepped pediment gable at the top center
    this.addBox(ctx, group, 7.6, 0.55, 0.68, m.alNoorWhiteCladding, 0, h + 2.35, -hd - 0.06);
    this.addBox(ctx, group, 5.2, 0.52, 0.64, m.alNoorWhiteCladding, 0, h + 2.86, -hd - 0.06);
    this.addBox(ctx, group, 2.8, 0.48, 0.58, m.alNoorWhiteCladding, 0, h + 3.34, -hd - 0.06);
    // Rooftop mechanical penthouse over rear butter-cream wing
    this.addBox(ctx, group, 6.4, 2.4, 9.2, m.jawaherSandStucco, 0, h + 0.6, 4.5);

    // 5. 11 stacked residential floors (y = 5.8 .. 37.6, step 3.16 m)
    for (let fl = 0; fl < 11; fl++) {
      const fy = 5.8 + fl * 3.16;

      // Twin central recessed cream-balustrade balcony stacks (left & right of center mullion)
      for (const bx of [-1.66, 1.66]) {
        this.addBox(ctx, group, 2.65, 0.36, 0.56, m.alNoorWhiteCladding, bx, fy - 1.15, -hd - 0.2, false);
        this.addBox(ctx, group, 2.45, 1.9, 0.22, m.damasWindowGreen, bx, fy + 0.18, -hd + 0.08, false);
        this.addBox(ctx, group, 2.55, 0.84, 0.09, m.darkIronLattice, bx, fy - 0.54, -hd - 0.4, false);
      }

      // Twin outer window stacks topped with crisp white triangular classical pediments
      for (const wx of [-5.28, 5.28]) {
        this.addBox(ctx, group, 1.65, 1.6, 0.18, m.damasWindowGreen, wx, fy + 0.05, -hd - 0.05, false);
        this.addBox(ctx, group, 2.1, 0.18, 0.28, m.alNoorWhiteCladding, wx, fy - 0.82, -hd - 0.1, false);
        this.addBox(ctx, group, 2.2, 0.2, 0.34, m.alNoorWhiteCladding, wx, fy + 0.96, -hd - 0.15, false);
        this.addBox(ctx, group, 1.25, 0.25, 0.3, m.alNoorWhiteCladding, wx, fy + 1.18, -hd - 0.15, false);
      }

      // Full-depth 36.60 m side walls (-X & +X): 7 uniform columns of rectangular windows (prominent in photo!)
      for (const sz of [-14.2, -9.6, -4.5, 0.5, 5.5, 10.5, 15.0]) {
        const xWall = sz < -7.7 ? hw : hw - 0.25;
        this.addBox(ctx, group, 0.18, 1.55, 1.75, m.damasWindowGreen, -xWall - 0.05, fy + 0.06, sz, false);
        this.addBox(ctx, group, 0.24, 0.14, 1.95, m.alGurgCreamStucco, -xWall - 0.08, fy - 0.74, sz, false);
        this.addBox(ctx, group, 0.18, 1.55, 1.75, m.damasWindowGreen, xWall + 0.05, fy + 0.06, sz, false);
        this.addBox(ctx, group, 0.24, 0.14, 1.95, m.alGurgCreamStucco, xWall + 0.08, fy - 0.74, sz, false);
      }

      // Rear (+Z) windows
      for (const rx of [-4.2, 0, 4.2]) {
        this.addBox(ctx, group, 2.6, 1.6, 0.18, m.damasWindowGreen, rx, fy + 0.08, hd + 0.05, false);
      }
    }
  }
}
