import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-358.3, 22.8);
const FOCUS_CAM = street24LocalToWorld(-358.3, -28.0);
const FOCUS_TGT = street24LocalToWorld(-358.3, 22.8);

/**
 * 12-story Silver-Blue Curtain Glass Tower (AB Plaza 4) on the South side of Street 24 west of Pink-Arch Residence,
 * facing North across Street 24 and the open sandy lot toward Amman St (D97):
 * - Sleek silver-white concrete architectural grid framing wide dark blue-grey horizontal glass balconies
 * - Twin vertical stacked dark-blue square window columns along the left and right front piers
 * - Full-depth dark horizontal curtain-glass ribbon flanks & stepped white parapet cornice crown
 */
export class AmmanSilverBlueTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_silver_blue_tower',
    name: 'Amman St Silver-Blue Glass Tower',
    godotSlug: 'amman_silver_blue_tower',
    street: 'street24',
    category: 'building',
    summary:
      '12-story sleek silver-white concrete grid tower on the South side of Street 24 facing the open Amman St sandy lot with wide horizontal dark-blue glass balconies and stepped white crown.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 19, y: 41.5, z: 22 },
    focusCamera: { x: FOCUS_CAM.x, y: 16.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 19.0;
    const d = 22.0;
    const h = 39.2;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Main crisp silver-white composite tower massing + recessed ground lobby
    this.addBox(ctx, group, w, h, d, m.silverCompositeGrid, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.16, 4.0, d + 0.16, m.alNoorWhiteCladding, 0, 2.0, 0);
    this.addBox(ctx, group, 7.6, 3.1, 0.3, m.trioDarkGranite, 0, 1.65, -hd - 0.08);
    this.addBox(ctx, group, 5.4, 2.6, 0.34, m.alNoorCobaltGlass, 0, 1.5, -hd - 0.1, false);

    // Bold stepped white crown cornice & rooftop mechanical penthouse
    this.addBox(ctx, group, w + 0.55, 1.45, d + 0.55, m.alNoorWhiteCladding, 0, h + 0.72, 0);
    this.addBox(ctx, group, w - 1.6, 0.9, d - 1.6, m.silverCompositeGrid, 0, h + 1.8, 0);
    this.addBox(ctx, group, 7.5, 2.2, 6.8, m.alNoorWhiteCladding, 0, h + 2.4, 1.5);

    // 4 prominent vertical white-silver facade piers framing the central wide balcony bay & outer window stacks
    for (const px of [-hw + 0.55, -5.6, 5.6, hw - 0.55]) {
      this.addBox(ctx, group, 1.1, h - 3.8, 0.45, m.alNoorWhiteCladding, px, 4.0 + (h - 3.8) * 0.5, -hd - 0.16);
    }

    // 2. 11 stacked residential floors (y = 5.4 .. 36.4, step 3.1m)
    for (let fl = 0; fl < 11; fl++) {
      const fy = 5.6 + fl * 3.05;

      // Central wide recessed balcony bay with horizontal cobalt-blue glass railing + dark glass doors
      this.addBox(ctx, group, 9.8, 2.35, 0.3, m.sapphireCurtainWall, 0, fy + 0.15, -hd + 0.05, false);
      this.addBox(ctx, group, 10.2, 0.28, 0.65, m.alNoorWhiteCladding, 0, fy - 1.08, -hd - 0.16, false);
      this.addBox(ctx, group, 9.8, 1.05, 0.1, m.alNoorCobaltGlass, 0, fy - 0.48, -hd - 0.42, false);
      this.addBox(ctx, group, 9.9, 0.07, 0.12, m.chromeTrim, 0, fy + 0.06, -hd - 0.42, false);

      // Left & Right flanking dark-blue square window stacks (matching 7PNG & 8PNG)
      for (const ox of [-7.55, 7.55]) {
        this.addBox(ctx, group, 2.4, 2.05, 0.18, m.sapphireCurtainWall, ox, fy + 0.12, -hd - 0.06, false);
        this.addBox(ctx, group, 2.6, 0.24, 0.26, m.alNoorWhiteCladding, ox, fy - 1.05, -hd - 0.08, false);
      }

      // West (-X) & East (+X) deep horizontal dark blue-grey curtain-wall ribbon strips (matching 8PNG!)
      this.addBox(ctx, group, 0.16, 1.95, d - 2.4, m.sapphireCurtainWall, -hw - 0.04, fy + 0.1, 0, false);
      this.addBox(ctx, group, 0.16, 1.95, d - 2.4, m.sapphireCurtainWall, hw + 0.04, fy + 0.1, 0, false);
      this.addBox(ctx, group, 0.28, 0.35, d - 1.6, m.alNoorWhiteCladding, -hw - 0.08, fy - 1.05, 0, false);
      this.addBox(ctx, group, 0.28, 0.35, d - 1.6, m.alNoorWhiteCladding, hw + 0.08, fy - 1.05, 0, false);

      // South (+Z) rear windows
      for (const sx of [-5.8, 0, 5.8]) {
        this.addBox(ctx, group, 4.2, 1.9, 0.16, m.sapphireCurtainWall, sx, fy + 0.1, hd + 0.04, false);
      }
    }
  }
}
