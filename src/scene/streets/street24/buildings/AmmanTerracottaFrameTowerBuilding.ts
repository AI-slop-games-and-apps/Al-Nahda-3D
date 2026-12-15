import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-379.9, 23.0);
const FOCUS_CAM = street24LocalToWorld(-379.9, -28.0);
const FOCUS_TGT = street24LocalToWorld(-379.9, 23.0);

/**
 * 12-story Terracotta-Frame Residential Tower on the South side of Street 24 between the Silver-Blue Glass Tower
 * and the Classic Cream Pediment Tower, facing North across Street 24 and the open sandy lot toward Amman St (D97):
 * - Warm off-white stucco tower framed by bold terracotta / coral-salmon vertical piers and horizontal slab bands
 * - Bright sapphire-blue glass windows and stacked balconies across the front & side facades
 * - Signature white cantilevered roof crown with decorative horizontal louver bars
 */
export class AmmanTerracottaFrameTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_terracotta_frame_tower',
    name: 'Amman St Terracotta-Frame Tower',
    godotSlug: 'amman_terracotta_frame_tower',
    street: 'street24',
    category: 'building',
    summary:
      '12-story ivory residential tower on the South side of Street 24 framed by bold terracotta-salmon corner piers and horizontal bands with blue glass windows and white louvered roof crown.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 20, y: 42.0, z: 22 },
    focusCamera: { x: FOCUS_CAM.x, y: 16.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 20.0;
    const d = 22.0;
    const h = 39.6;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Warm off-white tower core + ground podium
    this.addBox(ctx, group, w, h, d, m.alGurgCreamStucco, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.16, 3.8, d + 0.16, m.alNoorWhiteCladding, 0, 1.9, 0);
    // Blue-glass main lobby & garage entrance (matching 7PNG & 8PNG)
    this.addBox(ctx, group, 4.6, 2.8, 0.24, m.alNoorCobaltGlass, 0.8, 1.45, -hd - 0.08, false);
    this.addBox(ctx, group, 2.8, 2.6, 0.24, m.alNoorCobaltGlass, 5.2, 1.35, -hd - 0.08, false);

    // 2. Signature bold terracotta/coral-salmon vertical corner piers & inner frame pilasters (matching 7PNG & 8PNG!)
    for (const px of [-6.8, 6.8]) {
      this.addBox(ctx, group, 1.85, h - 3.2, 0.58, m.hassaniSalmonStucco, px, 3.6 + (h - 3.2) * 0.5, -hd - 0.22);
    }
    // Outer white wing corners wrapping outside the terracotta piers
    for (const wx of [-hw + 1.0, hw - 1.0]) {
      this.addBox(ctx, group, 2.0, h + 0.6, 0.35, m.alNoorWhiteCladding, wx, (h + 0.6) * 0.5, -hd - 0.08);
    }
    // Terracotta top lintel tie-beam & side vertical terracotta strips
    this.addBox(ctx, group, 15.6, 1.25, 0.65, m.hassaniSalmonStucco, 0, h - 1.5, -hd - 0.24);
    for (const sz of [-6.5, 0, 6.5]) {
      this.addBox(ctx, group, 0.45, h - 3.5, 1.4, m.hassaniSalmonStucco, -hw - 0.16, 3.6 + (h - 3.5) * 0.5, sz);
      this.addBox(ctx, group, 0.45, h - 3.5, 1.4, m.hassaniSalmonStucco, hw + 0.16, 3.6 + (h - 3.5) * 0.5, sz);
    }

    // 3. Signature white roof crown with recessed louvered ribs (matching 7PNG & 8PNG top!)
    this.addBox(ctx, group, w + 0.3, 2.2, d + 0.2, m.alNoorWhiteCladding, 0, h + 1.1, 0);
    for (let rib = 0; rib < 4; rib++) {
      this.addBox(ctx, group, 11.4, 0.16, 0.32, m.jabriCamelStucco, 0, h + 0.45 + rib * 0.42, -hd - 0.18, false);
    }
    this.addBox(ctx, group, 7.6, 1.9, 6.5, m.alGurgCreamStucco, 0, h + 2.5, 1.2);

    // 4. 11 stacked residential floors (y = 5.4 .. 35.9)
    for (let fl = 0; fl < 11; fl++) {
      const fy = 5.4 + fl * 3.05;

      // Wide central recessed balcony bay with bold terracotta horizontal spandrel band & blue glass
      this.addBox(ctx, group, 11.8, 0.68, 0.58, m.hassaniSalmonStucco, 0, fy - 1.05, -hd - 0.2, false);
      this.addBox(ctx, group, 11.6, 1.95, 0.24, m.trioBlueGlass, 0, fy + 0.25, -hd + 0.04, false);
      this.addBox(ctx, group, 11.4, 0.72, 0.08, m.darkIronLattice, 0, fy - 0.36, -hd - 0.44, false);

      // Outer white corner bay blue windows (outside terracotta piers)
      for (const ox of [-8.85, 8.85]) {
        this.addBox(ctx, group, 1.35, 1.85, 0.18, m.trioBlueGlass, ox, fy + 0.15, -hd - 0.18, false);
      }

      // Side (-X & +X) terracotta horizontal floor ledges & blue windows
      for (const bz of [-3.2, 3.2]) {
        this.addBox(ctx, group, 0.16, 1.8, 4.4, m.trioBlueGlass, -hw - 0.04, fy + 0.15, bz, false);
        this.addBox(ctx, group, 0.16, 1.8, 4.4, m.trioBlueGlass, hw + 0.04, fy + 0.15, bz, false);
        this.addBox(ctx, group, 0.38, 0.42, 4.8, m.hassaniSalmonStucco, -hw - 0.12, fy - 0.96, bz, false);
        this.addBox(ctx, group, 0.38, 0.42, 4.8, m.hassaniSalmonStucco, hw + 0.12, fy - 0.96, bz, false);
      }

      // Rear (+Z) windows
      for (const rx of [-5.8, 0, 5.8]) {
        this.addBox(ctx, group, 3.8, 1.8, 0.16, m.trioBlueGlass, rx, fy + 0.15, hd + 0.04, false);
      }
    }
  }
}
