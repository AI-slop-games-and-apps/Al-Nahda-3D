import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-338.4, 23.15);
const FOCUS_CAM = street24LocalToWorld(-338.4, -18.0);
const FOCUS_TGT = street24LocalToWorld(-338.4, 23.15);

/**
 * 4-story cream-white low-rise residential building on the South side of Street 24 at the 15 St corner
 * behind Emarat Petrol Station, facing North across the open sandy lot toward Amman St (D97).
 */
export class AmmanPinkArchLowRiseBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_pink_arch_lowrise',
    name: 'Amman St Pink-Arch Residence',
    godotSlug: 'amman_pink_arch_lowrise',
    street: 'street24',
    category: 'building',
    summary:
      '4-story alabaster-white residential building on the South side of Street 24 at 15 St (behind Emarat Petrol Station) with signature dusty-pink semicircular arched balcony bays.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 17, y: 16.5, z: 21 },
    focusCamera: { x: FOCUS_CAM.x, y: 8.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 7.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 17.0;
    const d = 21.0;
    const h = 14.4;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Crisp alabaster-white main stucco volume + beige ground base plinth
    this.addBox(ctx, group, w, h, d, m.alNoorWhiteCladding, 0, h * 0.5, 0);
    this.addBox(ctx, group, w + 0.14, 3.2, d + 0.14, m.alGurgCreamStucco, 0, 1.6, 0);
    this.addBox(ctx, group, w + 0.24, 0.42, d + 0.24, m.alNoorWhiteCladding, 0, h + 0.21, 0);

    // Rooftop slab & stepped stair penthouse
    this.addBox(ctx, group, w - 0.8, 0.2, d - 0.8, m.rooftopConcrete, 0, h + 0.1, 0, false);
    this.addBox(ctx, group, 6.2, 2.1, 5.4, m.alNoorWhiteCladding, 0, h + 1.05, 1.2);

    // 2. Signature dusty-pink arched balcony loggia panel texture (used across all 3 upper floors!)
    const pinkArchMat = ctx.signage.getOrCreate('amman_pink_arch_bay_panel', {
      width: 256,
      height: 256,
      emissiveColor: 0xffedd5,
      nightEmissiveIntensity: 0.24,
      draw: (c, cw, ch) => {
        // Dusty-rose / salmon-pink architectural arch wall
        c.fillStyle = '#dfa297';
        c.fillRect(0, 0, cw, ch);

        // Recessed cream-shadowed interior arch opening
        c.fillStyle = '#c8b6a6';
        c.beginPath();
        c.moveTo(22, ch);
        c.lineTo(22, 110);
        c.arc(cw * 0.5, 110, cw * 0.5 - 22, Math.PI, 0, false);
        c.lineTo(cw - 22, ch);
        c.closePath();
        c.fill();

        // Dark recessed interior balcony wall + window door
        c.fillStyle = '#475569';
        c.fillRect(58, 72, cw - 116, 108);
        c.fillStyle = '#1e293b';
        c.fillRect(72, 84, cw - 144, 86);

        // White solid lower balcony parapet wall
        c.fillStyle = '#efe9e1';
        c.fillRect(18, ch - 76, cw - 36, 76);
        c.fillStyle = '#d6ccc2';
        c.fillRect(18, ch - 78, cw - 36, 8);
      },
    });

    // Place 3 floors of signature dusty-pink arched balcony bays across North (-Z) and East (+X) facades
    const floors = [4.9, 8.2, 11.5];
    for (const fy of floors) {
      // North (-Z) facade: 2 broad pink-arch bays flanking a central punched window pier + outer white corners
      for (const bx of [-3.6, 3.6]) {
        this.addBox(ctx, group, 4.4, 3.05, 0.24, m.peachSalmonStucco, bx, fy, -hd - 0.04, false);
        this.addPlane(ctx, group, 4.2, 2.95, pinkArchMat, bx, fy, -hd - 0.18, Math.PI);
      }
      // Punched small square dark windows on white piers between & outside the pink arches
      for (const wx of [-7.0, 0.0, 7.0]) {
        this.addBox(ctx, group, 1.35, 1.45, 0.14, m.alGurgWindowBrown, wx, fy + 0.15, -hd - 0.05, false);
      }

      // East (+X) side facade facing Emarat: 3 pink-arch bays along depth
      for (const bz of [-6.0, 0.0, 6.0]) {
        this.addBox(ctx, group, 0.24, 3.05, 4.2, m.peachSalmonStucco, hw + 0.04, fy, bz, false);
        this.addPlane(ctx, group, 4.0, 2.95, pinkArchMat, hw + 0.18, fy, bz, Math.PI / 2);
      }

      // West (-X) & South (+Z) clean residential windows
      for (const bz of [-6.5, -2.2, 2.2, 6.5]) {
        this.addBox(ctx, group, 0.14, 1.55, 2.2, m.alGurgWindowBrown, -hw - 0.04, fy + 0.15, bz, false);
      }
      for (const bx of [-5.2, 0.0, 5.2]) {
        this.addBox(ctx, group, 2.6, 1.55, 0.14, m.alGurgWindowBrown, bx, fy + 0.15, hd + 0.04, false);
      }
    }

    // Ground-floor arched covered garage entry & shaded windows
    this.addBox(ctx, group, 4.4, 2.75, 0.25, m.palmBlackSteel, 3.6, 1.4, -hd - 0.05, false);
    this.addBox(ctx, group, 3.6, 2.2, 0.18, m.alGurgWindowBrown, -3.6, 1.55, -hd - 0.05, false);
  }
}
