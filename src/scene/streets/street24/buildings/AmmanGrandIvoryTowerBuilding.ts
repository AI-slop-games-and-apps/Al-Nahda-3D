import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-422.0, 24.6);
const FOCUS_CAM = street24LocalToWorld(-422.0, -34.0);
const FOCUS_TGT = street24LocalToWorld(-422.0, 24.6);

/**
 * G+10 Grand Ivory Wide Residential Block (Sunrise Building) on the South side of Street 24 behind Union Coop.
 * Built natively at its exact 1:1 GPS OpenStreetMap footprint (way 272323183: 53.96 m × 27.54 m, uniformScale = 1):
 * - Broad 53.96 m golden-ivory residential slab (noticeably wider and slightly lower than the neighboring towers,
 *   matching the exact right-side skyline silhouette in the panoramic Street View photo!)
 * - 6 wide rhythmic columns of recessed cream-balustrade balconies across all 10 upper floors, separated by
 *   bold vertical warm-ivory piers & crisp horizontal slab bands
 * - Grand double-height central arched portico entrance lobby with flanking ground-floor shaded bays
 * - Broad horizontal stepped classical roof cornice with subtle raised central attic pediment
 */
export class AmmanGrandIvoryTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_grand_ivory_tower',
    name: 'Amman St Grand Ivory Tower',
    godotSlug: 'amman_grand_ivory_tower',
    street: 'street24',
    category: 'building',
    summary:
      'Broad G+10 golden-ivory residential block (53.96 m × 27.54 m) on the South side of Street 24 with 6 wide columns of recessed balconies, bold ivory piers, a double-height central arched lobby portico, and stepped classical roofline.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: 0.0245,
    bounds: { x: 53.96, y: 39.8, z: 27.54 },
    focusCamera: { x: FOCUS_CAM.x, y: 16.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 17.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 53.96;
    const d = 27.54;
    const h = 36.8;
    const hw = w * 0.5; // 26.98 m
    const hd = d * 0.5; // 13.77 m

    // 1. Broad golden-ivory main residential volume + warm beige ground plinth
    this.addBox(ctx, group, w, h, d, m.damasIvoryStucco, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.2, 4.4, d + 0.16, m.jawaherSandStucco, 0, 2.2, 0);

    // 2. Grand central double-height arched portico entrance lobby + flanking ground shaded arches
    this.addBox(ctx, group, 11.4, 7.2, 1.4, m.alGurgCreamStucco, 0, 3.6, -hd - 0.55);
    this.addBox(ctx, group, 8.2, 5.8, 0.36, m.trioDarkGranite, 0, 3.0, -hd - 1.12, false);
    this.addBox(ctx, group, 7.4, 5.0, 0.24, m.damasWindowGreen, 0, 2.85, -hd - 1.22, false);
    this.addBox(ctx, group, 8.2, 0.85, 0.38, m.alNoorWhiteCladding, 0, 3.25, -hd - 1.16, false);
    this.addBox(ctx, group, 12.0, 0.5, 1.7, m.alNoorWhiteCladding, 0, 7.35, -hd - 0.62);

    // Ground shaded commercial/service portals across left & right wings
    for (const gx of [-21.5, -13.5, 13.5, 21.5]) {
      this.addBox(ctx, group, 5.4, 3.2, 0.28, m.trioDarkGranite, gx, 1.7, -hd - 0.14, false);
      this.addBox(ctx, group, 4.8, 2.75, 0.2, m.damasWindowGreen, gx, 1.65, -hd - 0.22, false);
    }

    // 3. Rhythmic vertical ivory piers dividing the wide 53.96 m facade into 6 broad balcony columns + outer window bays!
    const pierXs = [-26.2, -21.8, -14.8, -7.8, 0.0, 7.8, 14.8, 21.8, 26.2] as const;
    for (const px of pierXs) {
      const startY = Math.abs(px) < 5.0 ? 7.4 : 4.4;
      const pw = Math.abs(px) > 25 ? 1.5 : 1.4;
      this.addBox(ctx, group, pw, h - startY, 0.68, m.alGurgCreamStucco, px, startY + (h - startY) * 0.5, -hd - 0.26);
    }

    // 4. Broad stepped classical roof cornice + subtle raised central attic cap (matching photo!)
    this.addBox(ctx, group, w + 0.45, 1.45, d + 0.32, m.alGurgCreamStucco, 0, h + 0.72, 0);
    this.addBox(ctx, group, w + 0.75, 0.34, d + 0.52, m.alNoorWhiteCladding, 0, h + 1.52, 0, false);
    // Subtle raised central classical crown spanning the central 2 balcony bays
    this.addBox(ctx, group, 18.2, 1.15, 1.1, m.alGurgCreamStucco, 0, h + 2.08, -hd - 0.24);
    this.addBox(ctx, group, 18.8, 0.26, 1.35, m.alNoorWhiteCladding, 0, h + 2.72, -hd - 0.24, false);
    // Rooftop mechanical penthouses
    this.addBox(ctx, group, 12.0, 2.2, 7.8, m.damasIvoryStucco, -8.5, h + 1.8, 2.0);
    this.addBox(ctx, group, 12.0, 2.2, 7.8, m.damasIvoryStucco, 8.5, h + 1.8, 2.0);

    // 5. 10 stacked residential floors (y = 5.9 .. 34.1, step 3.12 m)
    const balconyCenters = [-18.3, -11.3, -3.9, 3.9, 11.3, 18.3] as const;
    for (let fl = 0; fl < 10; fl++) {
      const fy = 5.9 + fl * 3.12;

      // 6 wide recessed cream-balustrade balcony columns across the 53.96 m frontage!
      for (const bx of balconyCenters) {
        // Skip bottom floor (fl = 0) over central double-height portico
        if (fl === 0 && Math.abs(bx) < 5.0) continue;
        const bayW = Math.abs(bx) < 5.0 ? 6.2 : 5.4;
        // Projecting ivory floor slab + solid lower cream parapet + dark upper rail + recessed green sliding doors
        this.addBox(ctx, group, bayW + 0.16, 0.34, 0.64, m.alGurgCreamStucco, bx, fy - 1.12, -hd - 0.26, false);
        this.addBox(ctx, group, bayW, 1.95, 0.22, m.damasWindowGreen, bx, fy + 0.18, -hd + 0.06, false);
        this.addBox(ctx, group, bayW + 0.06, 0.56, 0.14, m.alNoorWhiteCladding, bx, fy - 0.7, -hd - 0.48, false);
        this.addBox(ctx, group, bayW + 0.04, 0.46, 0.08, m.darkIronLattice, bx, fy - 0.2, -hd - 0.48, false);
      }

      // Outer wing twin-pane punched windows (x = ±24.0)
      for (const ox of [-24.0, 24.0]) {
        this.addBox(ctx, group, 2.35, 1.68, 0.18, m.damasWindowGreen, ox, fy + 0.12, -hd - 0.06, false);
        this.addBox(ctx, group, 2.55, 0.16, 0.24, m.alGurgCreamStucco, ox, fy - 0.76, -hd - 0.08, false);
      }

      // East (+X) & West (-X) 27.54 m side walls: 5 uniform columns of recessed windows & ivory slab ledges
      for (const sz of [-10.0, -5.0, 0, 5.0, 10.0]) {
        this.addBox(ctx, group, 0.34, 0.34, 3.2, m.alGurgCreamStucco, -hw - 0.14, fy - 1.08, sz, false);
        this.addBox(ctx, group, 0.18, 1.75, 2.85, m.damasWindowGreen, -hw - 0.04, fy + 0.14, sz, false);
        this.addBox(ctx, group, 0.34, 0.34, 3.2, m.alGurgCreamStucco, hw + 0.14, fy - 1.08, sz, false);
        this.addBox(ctx, group, 0.18, 1.75, 2.85, m.damasWindowGreen, hw + 0.04, fy + 0.14, sz, false);
      }

      // South (+Z) rear elevation (53.96 m wide): 8 uniform window columns
      for (const rx of [-22.4, -16.0, -9.6, -3.2, 3.2, 9.6, 16.0, 22.4]) {
        this.addBox(ctx, group, 3.8, 1.7, 0.18, m.damasWindowGreen, rx, fy + 0.12, hd + 0.05, false);
      }
    }
  }
}
