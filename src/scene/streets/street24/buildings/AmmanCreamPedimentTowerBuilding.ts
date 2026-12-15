import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-399.3, 21.8);
const FOCUS_CAM = street24LocalToWorld(-399.3, -28.0);
const FOCUS_TGT = street24LocalToWorld(-399.3, 21.8);

/**
 * 12-story Classic Cream Pediment Tower (Hamdan Al Sayyah Tower 1) on the South side of Street 24 between the
 * Terracotta-Frame Tower and Grand Ivory Double-Bay Tower, facing North toward Street 24 & Amman St (D97):
 * - Slender warm butter-cream facade with twin outer window stacks topped by crisp white triangular pediments on every floor
 * - Central paired recessed balcony stack divided by a slim cream mullion pier with dark iron railings
 * - Ground classical arched entrance portal & crisp white stepped side-wing transition
 * - Classical slotted frieze & raised triangular roof pediment crown
 */
export class AmmanCreamPedimentTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_cream_pediment_tower',
    name: 'Amman St Classic Cream Pediment Tower',
    godotSlug: 'amman_cream_pediment_tower',
    street: 'street24',
    category: 'building',
    summary:
      'Slender 12-story warm-cream residential tower on the South side of Street 24 featuring classical white triangular window pediments on every floor, central twin balcony bays, arched lobby, and gabled roof pediment.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 14.0, y: 42.5, z: 21.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 16.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 14.0;
    const d = 21.0;
    const h = 39.2;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Front crisp-white/cream tower block & slightly stepped warm-cream rear wing (matching 10PNG side profile!)
    this.addBox(ctx, group, w, h, 8.6, m.alGurgCreamStucco, 0, h * 0.5, -hd + 4.3);
    this.addBox(ctx, group, w - 0.6, h - 1.6, d - 8.6, m.damasIvoryStucco, 0, (h - 1.6) * 0.5, -hd + 8.6 + (d - 8.6) * 0.5);

    // 2. Ground lobby podium & classical arched bronze-glass entrance portal (matching 8PNG & 10PNG)
    this.addBox(ctx, group, w + 0.14, 3.9, 8.8, m.alNoorWhiteCladding, 0, 1.95, -hd + 4.3);
    this.addBox(ctx, group, 4.4, 3.1, 0.36, m.jawaherSandStucco, 0, 1.55, -hd - 0.14);
    this.addBox(ctx, group, 3.2, 2.55, 0.28, m.trioDarkGranite, 0, 1.3, -hd - 0.24, false);
    this.addBox(ctx, group, 2.7, 2.15, 0.2, m.alNoorCobaltGlass, 0, 1.2, -hd - 0.3, false);
    this.addBox(ctx, group, w + 0.36, 0.42, 0.55, m.alNoorWhiteCladding, 0, 4.05, -hd - 0.12);

    // 3. Framing vertical cream pilasters (outer corners & central balcony divider mullion)
    for (const px of [-hw + 0.42, -3.05, 0, 3.05, hw - 0.42]) {
      const pw = px === 0 ? 0.52 : 0.72;
      this.addBox(ctx, group, pw, h - 3.6, 0.45, m.alNoorWhiteCladding, px, 3.9 + (h - 3.6) * 0.5, -hd - 0.14);
    }

    // 4. Classical rooftop slotted frieze & central raised triangular pediment crown (matching 8PNG & 10PNG!)
    this.addBox(ctx, group, w + 0.28, 1.85, 8.9, m.alGurgCreamStucco, 0, h + 0.92, -hd + 4.3);
    this.addBox(ctx, group, w + 0.44, 0.32, 9.1, m.alNoorWhiteCladding, 0, h + 1.9, -hd + 4.3);
    // 4 vertical classical crown slots across the center frieze
    for (const sx of [-2.1, -0.7, 0.7, 2.1]) {
      this.addBox(ctx, group, 0.48, 1.15, 0.24, m.jawaherSandStucco, sx, h + 0.9, -hd - 0.1, false);
    }
    // Central stepped triangular classical pediment at apex
    this.addBox(ctx, group, 6.8, 0.55, 0.65, m.alNoorWhiteCladding, 0, h + 2.25, -hd - 0.05);
    this.addBox(ctx, group, 4.6, 0.5, 0.6, m.alNoorWhiteCladding, 0, h + 2.75, -hd - 0.05);
    this.addBox(ctx, group, 2.4, 0.45, 0.55, m.alNoorWhiteCladding, 0, h + 3.2, -hd - 0.05);
    // Rooftop mechanical penthouse
    this.addBox(ctx, group, 5.2, 2.1, 5.4, m.alGurgCreamStucco, 0, h + 1.05, 2.5);

    // 5. 11 stacked residential floors (y = 5.45 .. 36.45)
    for (let fl = 0; fl < 11; fl++) {
      const fy = 5.45 + fl * 3.08;

      // Twin central recessed balcony slots (left & right of x = 0 mullion)
      for (const bx of [-1.52, 1.52]) {
        this.addBox(ctx, group, 2.42, 0.34, 0.54, m.alNoorWhiteCladding, bx, fy - 1.12, -hd - 0.18, false);
        this.addBox(ctx, group, 2.25, 1.85, 0.2, m.damasWindowGreen, bx, fy + 0.18, -hd + 0.08, false);
        this.addBox(ctx, group, 2.34, 0.82, 0.08, m.darkIronLattice, bx, fy - 0.52, -hd - 0.38, false);
      }

      // Twin outer window stacks topped by iconic crisp-white triangular classical pediments (matching 8PNG & 10PNG!)
      for (const wx of [-4.85, 4.85]) {
        // Window glass + cream reveal
        this.addBox(ctx, group, 1.55, 1.55, 0.16, m.damasWindowGreen, wx, fy + 0.05, -hd - 0.05, false);
        // White window sill
        this.addBox(ctx, group, 1.95, 0.18, 0.28, m.alNoorWhiteCladding, wx, fy - 0.8, -hd - 0.1, false);
        // White triangular classical pediment cap (2 stepped white bars forming crisp classical gable)
        this.addBox(ctx, group, 2.05, 0.2, 0.32, m.alNoorWhiteCladding, wx, fy + 0.94, -hd - 0.14, false);
        this.addBox(ctx, group, 1.15, 0.24, 0.28, m.alNoorWhiteCladding, wx, fy + 1.14, -hd - 0.14, false);
      }

      // Side (-X & +X) windows along both front white band & rear warm-cream wing (matching 10PNG)
      for (const sz of [-6.8, -0.5, 3.5, 7.5]) {
        const xWall = sz < -2.0 ? hw : hw - 0.3;
        this.addBox(ctx, group, 0.16, 1.48, 1.45, m.damasWindowGreen, -xWall - 0.05, fy + 0.05, sz, false);
        this.addBox(ctx, group, 0.16, 1.48, 1.45, m.damasWindowGreen, xWall + 0.05, fy + 0.05, sz, false);
      }

      // Rear (+Z) windows
      for (const rx of [-3.8, 0, 3.8]) {
        this.addBox(ctx, group, 2.4, 1.55, 0.16, m.damasWindowGreen, rx, fy + 0.08, hd + 0.04, false);
      }
    }
  }
}
