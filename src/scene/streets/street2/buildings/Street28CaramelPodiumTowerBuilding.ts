import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Sandstone & Caramel-Terracotta Podium-Parking Tower on 28 Street (west of Bldg #20, bordering the sandy parking gap).
 *
 * Photo-matched to Street View references (00-49-47, 00-49-53, 00-49-59):
 * - 14-story warm sandstone-tan tower with caramel-terracotta horizontal balcony parapets & smoked glass upper rails
 * - Unmistakable dark open 1st-floor mezzanine parking gallery spanning the full street frontage above the ground floor
 * - Warm sandstone ground podium with deep textured brown-stone recessed lobby portal, RTA 241C sign, and 4-panel white louvered doors
 * - East (+X) basement garage mouth with boom barrier & white leasing banner ("054-4563385 / 04-2277811")
 * - Red compact SUV parked right out front at the curb
 */
export class Street28CaramelPodiumTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street28_caramel_podium_tower',
    name: 'Al Abbar Building (28 St Caramel-Podium Tower)',
    godotSlug: 'street28_caramel_podium_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story warm sandstone-tan tower (Al Abbar) with caramel-terracotta balcony parapets, smoked glass upper rails, dark open 1st-floor mezzanine parking gallery, textured brown-stone recessed lobby, and east basement garage banner.',
    position: { x: 157.15, y: 0, z: 196.2 },
    rotationY: 0.0377,
    bounds: { x: 38.4, y: 45.0, z: 35.8 },
    focusCamera: { x: 162.0, y: 12.0, z: 230.0 },
    focusTarget: { x: 157.0, y: 16.0, z: 198.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 37.6;
    const d = 35.0;
    const h = 44.6;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd; // +Z faces 28 Street
    const groundH = 4.4;
    const mezzH = 3.1; // Open dark 1st-floor mezzanine parking gallery!
    const podTop = groundH + mezzH;
    const towerH = h - podTop;

    // Building-owned white/black leasing banner above east basement mouth (photo 00-49-47!)
    const bannerMat = ctx.signage.getOrCreate('street28_caramel_leasing_banner', {
      width: 384,
      height: 160,
      roughness: 0.44,
      metalness: 0.05,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f3f4f6';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#9ca3af';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#111827';
        c.font = '800 34px monospace';
        c.textAlign = 'center';
        c.fillText('054 4563385', cw / 2, 66);
        c.fillText('04-2277811', cw / 2, 118);
      },
    });

    // 1. Ground Floor Sandstone Podium
    this.addBox(ctx, group, w, groundH, d, mats.p557SandBeige, 0, groundH / 2, 0);
    // Warm caramel horizontal belt band between ground floor and open mezzanine parking gallery
    this.addBox(ctx, group, w + 0.4, 0.72, d + 0.4, mats.starResTerracotta, 0, groundH + 0.15, 0);

    // Textured brown-stone recessed entrance portal (center of +Z, photo 00-49-53!)
    this.addBox(ctx, group, 7.6, 3.85, 0.75, mats.kallosBrownStone, -1.2, 1.92, fz - 0.08);
    this.addBox(ctx, group, 5.8, 3.1, 1.8, mats.trioDarkGranite, -1.2, 1.55, fz - 0.75, false);
    this.addBox(ctx, group, 4.8, 2.7, 0.18, mats.carGlass, -1.2, 1.48, fz - 1.32, false);

    // 4-panel crisp white louvered utility doors on west (-X) side of ground podium (photo 00-49-53 left!)
    this.addBox(ctx, group, 5.4, 2.95, 0.22, mats.louverDoor, -12.8, 1.52, fz + 0.08, false);
    this.addBox(ctx, group, 4.6, 2.95, 0.22, mats.louverDoor, -7.0, 1.52, fz + 0.08, false);
    // East (+X) open basement garage entrance portal + boom barrier + leasing banner (00-49-47!)
    this.addBox(ctx, group, 5.2, 3.3, 1.9, mats.trioDarkGranite, 12.6, 1.65, fz - 0.65, false);
    this.addBox(ctx, group, 3.8, 0.1, 0.1, mats.barrierRed, 12.6, 1.02, fz + 0.25, false);
    this.addPlane(ctx, group, 3.8, 1.55, bannerMat, 12.6, podTop + 0.3, fz + 0.36);

    // RTA 241C paid parking pole out front
    this.addCylinder(ctx, group, 0.04, 0.04, 2.65, mats.chromeTrim, 3.2, 1.32, fz + 1.35, 8, false);
    this.addBox(ctx, group, 0.56, 0.86, 0.08, mats.rtaSign, 3.2, 2.38, fz + 1.37, false);

    // 2. Signature Open Dark 1st-Floor Mezzanine Parking Gallery (photo 00-49-53!)
    this.addBox(ctx, group, w - 1.8, mezzH, d - 1.8, mats.trioDarkGranite, 0, groundH + mezzH / 2, 0, false);
    // Structural sandstone columns framing the open mezzanine parking voids
    for (const px of [-hw + 0.7, -11.4, -3.8, 3.8, 11.4, hw - 0.7]) {
      this.addBox(ctx, group, 1.2, mezzH, 1.2, mats.p557SandBeige, px, groundH + mezzH / 2, fz - 0.45);
      this.addBox(ctx, group, 1.2, mezzH, 1.2, mats.p557SandBeige, px, groundH + mezzH / 2, -hd + 0.45);
    }
    for (const pz of [-11.0, -3.6, 3.6, 11.0]) {
      this.addBox(ctx, group, 1.2, mezzH, 1.2, mats.p557SandBeige, -hw + 0.45, groundH + mezzH / 2, pz);
      this.addBox(ctx, group, 1.2, mezzH, 1.2, mats.p557SandBeige, hw - 0.45, groundH + mezzH / 2, pz);
    }
    // Mezzanine ceiling transfer slab
    this.addBox(ctx, group, w + 0.45, 0.62, d + 0.45, mats.p557SandBeige, 0, podTop + 0.15, 0);

    // 3. Main 12-Story Warm Sandstone Residential Tower with Caramel-Terracotta Balcony Parapets
    this.addBox(ctx, group, w - 0.4, towerH, d - 0.4, mats.p557SandBeige, 0, podTop + towerH / 2, 0);

    // Full-height vertical sandstone pilasters dividing 5 deep loggia balcony bays on +Z (00-49-53!)
    for (const px of [-hw + 0.85, -11.4, -3.8, 3.8, 11.4, hw - 0.85]) {
      this.addBox(ctx, group, 1.4, towerH + 0.8, 0.85, mats.p557SandBeige, px, podTop + towerH / 2 + 0.2, fz - 0.08);
    }

    const floors = 12;
    const floorStep = 3.0;
    for (let f = 0; f < floors; f++) {
      const y = podTop + 1.9 + f * floorStep;

      // 5 deep recessed front (+Z) balcony bays with caramel-terracotta solid lower parapets & smoked glass upper rails
      for (const [bx, bw] of [
        [-14.7, 5.4],
        [-7.6, 6.2],
        [0.0, 6.2],
        [7.6, 6.2],
        [14.7, 5.4],
      ]) {
        this.addBox(ctx, group, bw - 0.4, 2.15, 0.3, mats.trioDarkGranite, bx, y + 0.06, fz - 0.24, false);
        this.addBox(ctx, group, bw - 0.8, 1.92, 0.22, mats.alGurgWindowBrown, bx, y + 0.12, fz - 0.14, false);
        this.addBox(ctx, group, bw, 0.78, 0.88, mats.starResTerracotta, bx, y - 0.86, fz + 0.22);
        this.addBox(ctx, group, bw - 0.12, 0.46, 0.1, mats.bronzeBalconyGlass, bx, y - 0.22, fz + 0.58, false);
        this.addBox(ctx, group, bw, 0.07, 0.14, mats.palmBlackSteel, bx, y + 0.04, fz + 0.58, false);
      }

      // East (+X) flank facing alley toward Bldg #20: caramel balcony stacks & sandstone piers (00-49-47!)
      for (const bz of [-11.0, -3.6, 3.6, 11.0]) {
        this.addBox(ctx, group, 0.78, 0.76, 4.8, mats.starResTerracotta, hw + 0.18, y - 0.86, bz);
        this.addBox(ctx, group, 0.1, 0.44, 4.6, mats.bronzeBalconyGlass, hw + 0.5, y - 0.24, bz, false);
        this.addBox(ctx, group, 0.22, 1.8, 3.8, mats.alGurgWindowBrown, hw - 0.14, y + 0.14, bz, false);
      }

      // West (-X) flank overlooking the open sandy parking lot: caramel balconies + sandstone grid
      for (const bz of [-11.2, -3.8, 3.8, 11.2]) {
        this.addBox(ctx, group, 0.72, 0.74, 4.6, mats.starResTerracotta, -hw - 0.16, y - 0.86, bz);
        this.addBox(ctx, group, 0.1, 0.42, 4.4, mats.bronzeBalconyGlass, -hw - 0.46, y - 0.24, bz, false);
        this.addBox(ctx, group, 0.22, 1.75, 3.6, mats.alGurgWindowBrown, -hw + 0.14, y + 0.14, bz, false);
      }

      // North (-Z) rear windows facing Hassani 4 / East Peach-Teal
      for (const wx of [-13.0, -7.8, -2.6, 2.6, 7.8, 13.0]) {
        this.addBox(ctx, group, 2.6, 1.5, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, -hd - 0.04, false);
      }
    }

    // 4. Stepped Roofline Parapet & Penthouse
    this.addBox(ctx, group, w + 0.3, 1.25, d + 0.3, mats.p557SandBeige, 0, h + 0.55, 0);
    this.addBox(ctx, group, w + 0.5, 0.35, d + 0.5, mats.starResTerracotta, 0, h + 1.25, 0);
    this.addBox(ctx, group, w - 0.8, 0.18, d - 0.8, mats.rooftopConcrete, 0, h + 0.1, 0, false);
    this.addBox(ctx, group, 11.0, 2.8, 11.0, mats.p557SandBeige, 0, h + 1.6, 0);

    // 5. Parked maroon/red compact SUV right at the front curb (photo 00-49-53!)
    const suv = ctx.vehicles.createVehicle('suv_maroon');
    suv.position.set(1.8, 0.04, fz + 2.05);
    suv.rotation.y = Math.PI / 2;
    group.add(suv);
  }
}
