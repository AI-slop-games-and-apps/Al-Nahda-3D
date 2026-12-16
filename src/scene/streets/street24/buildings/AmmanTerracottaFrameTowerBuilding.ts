import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-379.9, 23.0);
const FOCUS_CAM = street24LocalToWorld(-379.9, -28.0);
const FOCUS_TGT = street24LocalToWorld(-379.9, 23.0);

/**
 * G+12 Terracotta-Frame Residential Tower on the South side of Street 24 between the Silver-Blue Glass Tower
 * and the Classic Cream Pediment Tower.
 * Built natively at its exact 1:1 GPS OpenStreetMap footprint (way 377464194: 24.36 m × 36.74 m, uniformScale = 1):
 * - Bold projecting coral-terracotta outer frame piers & horizontal floor slab bands paired with crisp alabaster-white outer wings
 * - Central stacked double recessed balconies with sapphire-blue glass doors & dark metal railings
 * - Vivid cobalt-blue glazed ground-floor entrance & retail bays
 * - Signature crisp white flat cantilevered attic crown with horizontal recessed louver slots
 */
export class AmmanTerracottaFrameTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_terracotta_frame_tower',
    name: 'Amman St Terracotta-Frame Tower',
    godotSlug: 'amman_terracotta_frame_tower',
    street: 'street24',
    category: 'building',
    summary:
      'G+12 ivory and coral-terracotta framed residential tower (24.36 m × 36.74 m) on the South side of Street 24 with bold salmon-terracotta vertical piers, double recessed balcony stacks, cobalt-blue ground entrance, and white louvered roof crown.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.1181,
    bounds: { x: 24.36, y: 46.0, z: 36.74 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 20.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 24.36;
    const d = 36.74;
    const h = 43.2;
    const hw = w * 0.5; // 12.18 m
    const hd = d * 0.5; // 18.37 m

    // 1. Warm ivory-cream tower core + crisp white ground podium base
    this.addBox(ctx, group, w, h, d, m.alGurgCreamStucco, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.16, 4.2, d + 0.16, m.alNoorWhiteCladding, 0, 2.1, 0);
    // Vivid cobalt-blue glazed main lobby & side commercial entrance (clearly visible in photo!)
    this.addBox(ctx, group, 5.8, 3.1, 0.26, m.alNoorCobaltGlass, -0.4, 1.55, -hd - 0.08, false);
    this.addBox(ctx, group, 3.2, 2.8, 0.26, m.alNoorCobaltGlass, 5.6, 1.45, -hd - 0.08, false);
    this.addBox(ctx, group, 3.6, 2.8, 0.26, m.trioDarkGranite, -6.2, 1.45, -hd - 0.08, false);

    // 2. Signature bold coral-terracotta projecting vertical frame piers & crisp white outer corner wings!
    for (const px of [-7.9, 7.9]) {
      this.addBox(ctx, group, 2.15, h - 3.6, 0.65, m.hassaniSalmonStucco, px, 4.0 + (h - 3.6) * 0.5, -hd - 0.25);
    }
    // Outer white corner wings flanking the terracotta piers (matching photo!)
    for (const wx of [-hw + 1.55, hw - 1.55]) {
      this.addBox(ctx, group, 3.1, h + 0.4, 0.36, m.alNoorWhiteCladding, wx, (h + 0.4) * 0.5, -hd - 0.08);
    }
    // Bold terracotta top lintel beam tying the two piers together
    this.addBox(ctx, group, 18.0, 1.35, 0.72, m.hassaniSalmonStucco, 0, h - 1.1, -hd - 0.28);
    // Subtle cream center vertical divider between paired balcony doors
    this.addBox(ctx, group, 0.48, h - 4.6, 0.34, m.alGurgCreamStucco, 0, 4.2 + (h - 4.6) * 0.5, -hd - 0.08, false);

    // Full-depth 36.74 m side vertical terracotta piers
    for (const sz of [-12.2, -4.1, 4.1, 12.2]) {
      this.addBox(ctx, group, 0.48, h - 3.8, 1.5, m.hassaniSalmonStucco, -hw - 0.16, 4.0 + (h - 3.8) * 0.5, sz);
      this.addBox(ctx, group, 0.48, h - 3.8, 1.5, m.hassaniSalmonStucco, hw + 0.16, 4.0 + (h - 3.8) * 0.5, sz);
    }

    // 3. Signature crisp white flat cantilevered attic crown with horizontal recessed louver slots (matching photo!)
    this.addBox(ctx, group, w + 0.36, 2.35, d + 0.28, m.alNoorWhiteCladding, 0, h + 1.18, 0);
    for (let rib = 0; rib < 4; rib++) {
      this.addBox(ctx, group, 14.2, 0.18, 0.34, m.jabriCamelStucco, 0, h + 0.45 + rib * 0.45, -hd - 0.2, false);
    }
    this.addBox(ctx, group, 9.2, 2.2, 10.2, m.alGurgCreamStucco, 0, h + 2.6, 2.0);

    // 4. 12 stacked residential floors (y = 5.9 .. 40.4, step 3.12 m)
    for (let fl = 0; fl < 12; fl++) {
      const fy = 5.9 + fl * 3.12;

      // Wide central recessed balcony bay with bold coral-terracotta horizontal spandrel & blue glass
      this.addBox(ctx, group, 13.7, 0.72, 0.62, m.hassaniSalmonStucco, 0, fy - 1.08, -hd - 0.22, false);
      this.addBox(ctx, group, 13.4, 2.05, 0.26, m.trioBlueGlass, 0, fy + 0.25, -hd + 0.04, false);
      this.addBox(ctx, group, 13.2, 0.76, 0.09, m.darkIronLattice, 0, fy - 0.36, -hd - 0.46, false);

      // Outer white corner bay blue-tinted square windows (outside the terracotta piers)
      for (const ox of [-10.55, 10.55]) {
        this.addBox(ctx, group, 1.65, 1.85, 0.2, m.trioBlueGlass, ox, fy + 0.15, -hd - 0.18, false);
      }

      // Full-depth side (-X & +X) terracotta horizontal floor ledges & blue windows (5 bays along 36.74 m!)
      for (const bz of [-15.2, -8.1, 0, 8.1, 15.2]) {
        this.addBox(ctx, group, 0.18, 1.85, 4.6, m.trioBlueGlass, -hw - 0.04, fy + 0.15, bz, false);
        this.addBox(ctx, group, 0.18, 1.85, 4.6, m.trioBlueGlass, hw + 0.04, fy + 0.15, bz, false);
        this.addBox(ctx, group, 0.4, 0.44, 5.0, m.hassaniSalmonStucco, -hw - 0.12, fy - 0.98, bz, false);
        this.addBox(ctx, group, 0.4, 0.44, 5.0, m.hassaniSalmonStucco, hw + 0.12, fy - 0.98, bz, false);
      }

      // South (+Z) rear windows
      for (const rx of [-7.2, 0, 7.2]) {
        this.addBox(ctx, group, 4.6, 1.85, 0.18, m.trioBlueGlass, rx, fy + 0.15, hd + 0.05, false);
      }
    }
  }
}
