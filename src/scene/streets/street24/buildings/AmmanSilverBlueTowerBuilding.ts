import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-358.3, 22.8);
const FOCUS_CAM = street24LocalToWorld(-358.3, -28.0);
const FOCUS_TGT = street24LocalToWorld(-358.3, 22.8);

/**
 * G+12 Silver-Blue Curtain Glass Tower (AB Plaza 4) on the South side of Street 24 west of Pink-Arch Residence.
 * Built natively at its exact 1:1 GPS OpenStreetMap footprint (way 377464322: 22.64 m × 38.24 m, uniformScale = 1):
 * - Crisp cool silver-white concrete architectural grid framing a wide central stack of 12 dark horizontal glass balconies
 * - Flanking left & right vertical columns of deep navy-blue flush reflective square windows
 * - Full-depth 38.24 m horizontal dark blue-grey curtain-wall ribbon side flanks
 * - Recessed glazed ground lobby entrance & stepped white neoclassical rooftop cornice crown
 */
export class AmmanSilverBlueTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_silver_blue_tower',
    name: 'Amman St Silver-Blue Glass Tower',
    godotSlug: 'amman_silver_blue_tower',
    street: 'street24',
    category: 'building',
    summary:
      'G+12 sleek silver-white concrete grid tower (22.64 m × 38.24 m) on the South side of Street 24 with wide central dark-blue horizontal balconies, flanking navy window columns, full-depth curtain-glass flanks, and stepped white crown.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.2682,
    bounds: { x: 22.64, y: 46.2, z: 38.24 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 20.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 22.64;
    const d = 38.24;
    const h = 43.2;
    const hw = w * 0.5; // 11.32 m
    const hd = d * 0.5; // 19.12 m

    // 1. Main crisp silver-white composite tower massing + recessed ground lobby
    this.addBox(ctx, group, w, h, d, m.silverCompositeGrid, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.16, 4.4, d + 0.16, m.alNoorWhiteCladding, 0, 2.2, 0);
    this.addBox(ctx, group, 9.6, 3.4, 0.34, m.trioDarkGranite, 0, 1.75, -hd - 0.08);
    this.addBox(ctx, group, 7.2, 2.9, 0.38, m.alNoorCobaltGlass, 0, 1.6, -hd - 0.12, false);
    // Flanking dark ground service/garage openings
    for (const gx of [-8.2, 8.2]) {
      this.addBox(ctx, group, 3.4, 2.8, 0.24, m.trioDarkGranite, gx, 1.45, -hd - 0.08, false);
    }

    // Bold stepped white neoclassical crown cornice & rooftop mechanical penthouse (matching photo!)
    this.addBox(ctx, group, w + 0.6, 1.55, d + 0.6, m.alNoorWhiteCladding, 0, h + 0.78, 0);
    this.addBox(ctx, group, w + 0.9, 0.34, d + 0.9, m.alGurgCreamStucco, 0, h + 1.65, 0, false);
    this.addBox(ctx, group, w - 2.0, 1.05, d - 2.4, m.silverCompositeGrid, 0, h + 2.15, 0);
    this.addBox(ctx, group, 9.0, 2.4, 10.5, m.alNoorWhiteCladding, 0, h + 2.8, 2.0);

    // 4 prominent vertical white-silver facade piers framing the wide central balcony stack & outer navy window columns
    for (const px of [-hw + 0.65, -6.2, 6.2, hw - 0.65]) {
      this.addBox(ctx, group, 1.25, h - 4.0, 0.5, m.alNoorWhiteCladding, px, 4.4 + (h - 4.0) * 0.5, -hd - 0.18);
    }
    // Subtle slender center vertical mullion dividing the wide balcony bay
    this.addBox(ctx, group, 0.36, h - 4.2, 0.28, m.alNoorWhiteCladding, 0, 4.4 + (h - 4.2) * 0.5, -hd - 0.06, false);

    // 2. 12 stacked residential floors (y = 5.9 .. 40.6, step 3.15 m)
    for (let fl = 0; fl < 12; fl++) {
      const fy = 6.0 + fl * 3.14;

      // Central wide recessed balcony stack (width 11.1 m) with dark horizontal glass railing + crisp white slab
      this.addBox(ctx, group, 11.1, 2.45, 0.32, m.sapphireCurtainWall, 0, fy + 0.15, -hd + 0.05, false);
      this.addBox(ctx, group, 11.4, 0.3, 0.68, m.alNoorWhiteCladding, 0, fy - 1.12, -hd - 0.18, false);
      this.addBox(ctx, group, 11.0, 1.05, 0.1, m.alNoorDarkSlateParapet, 0, fy - 0.5, -hd - 0.44, false);
      this.addBox(ctx, group, 11.1, 0.07, 0.12, m.chromeTrim, 0, fy + 0.05, -hd - 0.44, false);

      // Left & Right flanking deep navy-blue flush reflective square window columns (matching photo!)
      for (const ox of [-8.65, 8.65]) {
        this.addBox(ctx, group, 3.1, 2.1, 0.2, m.sapphireCurtainWall, ox, fy + 0.12, -hd - 0.06, false);
        this.addBox(ctx, group, 3.3, 0.26, 0.28, m.alNoorWhiteCladding, ox, fy - 1.08, -hd - 0.08, false);
      }

      // West (-X) & East (+X) full-depth 38.24 m horizontal dark curtain-glass ribbon flanks!
      this.addBox(ctx, group, 0.18, 2.05, d - 2.6, m.sapphireCurtainWall, -hw - 0.05, fy + 0.12, 0, false);
      this.addBox(ctx, group, 0.18, 2.05, d - 2.6, m.sapphireCurtainWall, hw + 0.05, fy + 0.12, 0, false);
      this.addBox(ctx, group, 0.3, 0.38, d - 1.4, m.alNoorWhiteCladding, -hw - 0.09, fy - 1.08, 0, false);
      this.addBox(ctx, group, 0.3, 0.38, d - 1.4, m.alNoorWhiteCladding, hw + 0.09, fy - 1.08, 0, false);

      // South (+Z) rear windows
      for (const sx of [-7.2, 0, 7.2]) {
        this.addBox(ctx, group, 5.2, 1.95, 0.18, m.sapphireCurtainWall, sx, fy + 0.1, hd + 0.05, false);
      }
    }

    // Vertical white structural pilasters breaking up the 38.24 m side curtain walls
    for (const sz of [-12.0, -4.0, 4.0, 12.0]) {
      this.addBox(ctx, group, 0.34, h - 4.0, 0.9, m.alNoorWhiteCladding, -hw - 0.1, 4.4 + (h - 4.0) * 0.5, sz, false);
      this.addBox(ctx, group, 0.34, h - 4.0, 0.9, m.alNoorWhiteCladding, hw + 0.1, 4.4 + (h - 4.0) * 0.5, sz, false);
    }
  }
}
