import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-422.0, 24.6);
const FOCUS_CAM = street24LocalToWorld(-422.0, -28.0);
const FOCUS_TGT = street24LocalToWorld(-422.0, 24.6);

/**
 * 12-story Grand Ivory Double-Bay Tower (Sunrise Building) on the South side of Street 24 directly behind
 * Union Coop Hypermarket, east of Union Coop West Street:
 * - Wide ivory-white residential block framed by 4 bold white vertical piers and 3 wide recessed balcony columns
 * - Signature vertical lines of dark circular porthole accents punched up both outer main white piers
 * - Grand double-height beige-stone arched portico entrance lobby with flanking retail bays
 * - Curved-arch central rooftop attic cutout & white dentil crown parapet
 */
export class AmmanGrandIvoryTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_grand_ivory_tower',
    name: 'Amman St Grand Ivory Tower',
    godotSlug: 'amman_grand_ivory_tower',
    street: 'street24',
    category: 'building',
    summary:
      'Wide 12-story ivory residential tower on the South side of Street 24 behind Union Coop with a grand double-height beige arched entrance portico, 3 wide recessed balcony stacks, porthole-punched white piers, and arched attic crown.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 23.0, y: 42.5, z: 22.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 16.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 18.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 23.0;
    const d = 22.0;
    const h = 39.6;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Warm ivory-beige tower core & white front outer shell
    this.addBox(ctx, group, w, h, d, m.damasIvoryStucco, 0, h * 0.5, 0);

    // 2. Grand double-height beige-stone arched portico lobby (matching 8PNG, 9PNG, 10PNG!)
    // Main ground retail podium base
    this.addBox(ctx, group, w + 0.16, 4.6, d + 0.12, m.jawaherSandStucco, 0, 2.3, 0);
    // Projecting double-height central beige-stone portico frame (y = 0 .. 7.8)
    this.addBox(ctx, group, 9.8, 7.6, 1.35, m.jawaherSandStucco, 0, 3.8, -hd - 0.52);
    // Dark recessed double-height arched glass lobby inside portico
    this.addBox(ctx, group, 7.2, 6.2, 0.35, m.trioDarkGranite, 0, 3.2, -hd - 1.08, false);
    this.addBox(ctx, group, 6.6, 5.4, 0.22, m.damasWindowGreen, 0, 3.0, -hd - 1.18, false);
    // Horizontal cream spandrel beam splitting mezzanine & ground doors inside lobby
    this.addBox(ctx, group, 7.2, 0.85, 0.36, m.alNoorWhiteCladding, 0, 3.35, -hd - 1.12, false);
    // Portico top cornice cap
    this.addBox(ctx, group, 10.3, 0.48, 1.65, m.alGurgCreamStucco, 0, 7.75, -hd - 0.58);
    // Flanking lower ground stone arches/storefronts (left & right of portico)
    for (const gx of [-7.6, 7.6]) {
      this.addBox(ctx, group, 4.6, 3.4, 0.32, m.trioDarkGranite, gx, 1.8, -hd - 0.16, false);
      this.addBox(ctx, group, 4.2, 2.9, 0.2, m.damasWindowGreen, gx, 1.75, -hd - 0.24, false);
    }

    // 3. 4 signature crisp-white vertical piers framing the 3 balcony columns (matching 8PNG & 10PNG!)
    // Inner pair (x = ±3.8) + wide outer porthole-punched piers (x = ±7.85)
    for (const px of [-3.85, 3.85]) {
      this.addBox(ctx, group, 1.25, h - 7.5, 0.62, m.alNoorWhiteCladding, px, 7.8 + (h - 7.5) * 0.5, -hd - 0.24);
    }
    for (const px of [-7.85, 7.85]) {
      this.addBox(ctx, group, 1.85, h - 4.4, 0.62, m.alNoorWhiteCladding, px, 4.6 + (h - 4.4) * 0.5, -hd - 0.24);
    }
    // Outer white wing corners (x = ±10.95)
    for (const wx of [-hw + 0.55, hw - 0.55]) {
      this.addBox(ctx, group, 1.1, h - 4.4, 0.42, m.alNoorWhiteCladding, wx, 4.6 + (h - 4.4) * 0.5, -hd - 0.14);
    }

    // 4. Stepped arched attic crown & dentil roof parapet (matching 8PNG, 9PNG, 10PNG!)
    this.addBox(ctx, group, w + 0.36, 1.65, d + 0.22, m.alNoorWhiteCladding, 0, h + 0.82, 0);
    // Raised central curved-arch attic gable spanning the central bay
    this.addBox(ctx, group, 9.6, 1.45, 0.82, m.alNoorWhiteCladding, 0, h + 2.15, -hd - 0.24);
    this.addBox(ctx, group, 5.8, 0.95, 0.36, m.trioDarkGranite, 0, h + 1.95, -hd - 0.52, false);
    // Fine cornice lip across top
    this.addBox(ctx, group, w + 0.55, 0.32, d + 0.4, m.alGurgCreamStucco, 0, h + 1.72, 0);
    this.addBox(ctx, group, 8.2, 2.0, 7.0, m.damasIvoryStucco, 0, h + 2.6, 1.8);

    // 5. 10 stacked residential floors above portico/podium (y = 6.2 .. 36.8)
    for (let fl = 0; fl < 10; fl++) {
      const fy = 9.0 + fl * 3.04;

      // Central wide recessed balcony stack (x = 0, between x = ±3.85 piers)
      this.addBox(ctx, group, 6.45, 0.38, 0.58, m.alNoorWhiteCladding, 0, fy - 1.08, -hd - 0.22, false);
      this.addBox(ctx, group, 6.2, 1.88, 0.22, m.damasWindowGreen, 0, fy + 0.2, -hd + 0.06, false);
      this.addBox(ctx, group, 6.3, 0.78, 0.08, m.darkIronLattice, 0, fy - 0.48, -hd - 0.44, false);

      // Flanking wide recessed balcony bays (x = ±5.85, between inner & outer piers)
      for (const bx of [-5.85, 5.85]) {
        this.addBox(ctx, group, 2.75, 0.42, 0.56, m.alNoorWhiteCladding, bx, fy - 1.06, -hd - 0.22, false);
        this.addBox(ctx, group, 2.55, 1.85, 0.22, m.damasWindowGreen, bx, fy + 0.18, -hd + 0.06, false);
        this.addBox(ctx, group, 2.65, 0.76, 0.08, m.darkIronLattice, bx, fy - 0.46, -hd - 0.44, false);
      }

      // Signature dark circular porthole accents punched cleanly into both outer white piers (x = ±7.85)!
      for (const px of [-7.85, 7.85]) {
        const porthole = this.addCylinder(ctx, group, 0.3, 0.3, 0.24, m.trioDarkGranite, px, fy + 0.1, -hd - 0.48, 12, false);
        porthole.rotation.x = Math.PI / 2;
      }

      // Outer wing twin-pane windows (x = ±9.65)
      for (const ox of [-9.65, 9.65]) {
        this.addBox(ctx, group, 1.85, 1.58, 0.18, m.damasWindowGreen, ox, fy + 0.12, -hd - 0.06, false);
      }

      // Side walls (-X facing Union Coop & +X facing Cream Pediment Tower): recessed warm balconies & windows
      for (const sz of [-6.8, -2.2, 2.2, 6.8]) {
        this.addBox(ctx, group, 0.36, 0.34, 3.2, m.alNoorWhiteCladding, -hw - 0.14, fy - 1.05, sz, false);
        this.addBox(ctx, group, 0.18, 1.75, 2.9, m.damasWindowGreen, -hw - 0.04, fy + 0.15, sz, false);
        this.addBox(ctx, group, 0.36, 0.34, 3.2, m.alNoorWhiteCladding, hw + 0.14, fy - 1.05, sz, false);
        this.addBox(ctx, group, 0.18, 1.75, 2.9, m.damasWindowGreen, hw + 0.04, fy + 0.15, sz, false);
      }

      // Rear (+Z) windows
      for (const rx of [-7.5, -2.5, 2.5, 7.5]) {
        this.addBox(ctx, group, 3.4, 1.65, 0.16, m.damasWindowGreen, rx, fy + 0.12, hd + 0.04, false);
      }
    }

    // Extra lower residential level outside central double-height portico (fl = -1 at y = 6.0)
    for (const bx of [-5.85, 5.85]) {
      this.addBox(ctx, group, 2.75, 0.42, 0.56, m.alNoorWhiteCladding, bx, 4.95, -hd - 0.22, false);
      this.addBox(ctx, group, 2.55, 1.85, 0.22, m.damasWindowGreen, bx, 6.18, -hd + 0.06, false);
    }
    for (const px of [-7.85, 7.85]) {
      const porthole = this.addCylinder(ctx, group, 0.3, 0.3, 0.24, m.trioDarkGranite, px, 6.1, -hd - 0.48, 12, false);
      porthole.rotation.x = Math.PI / 2;
    }
    for (const ox of [-9.65, 9.65]) {
      this.addBox(ctx, group, 1.85, 1.58, 0.18, m.damasWindowGreen, ox, 6.12, -hd - 0.06, false);
    }
  }
}
