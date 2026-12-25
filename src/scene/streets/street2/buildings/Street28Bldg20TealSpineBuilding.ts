import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Building #20 — Cream & Full-Height Teal-Glass Spine Tower on 28 Street (west of ART V).
 *
 * Photo-matched to Street View references (00-49-35, 00-49-39, 00-49-43, 00-49-47):
 * - 15-story warm beige/cream stucco residential tower
 * - Signature full-height central/west reflective teal-blue glass curtain-wall bay with subtle angled hopper vents
 * - Flanking east (+X) stack of rounded pill-shaped white cantilevered balconies
 * - Flanking west (-X) recessed balconies & bold red/white "TO LET 056-9098166 / 052-2433081" leasing banner
 * - Crisp white ground podium with gold-framed glazed double lobby doors & 3-panel white louvered doors
 * - East-side white perimeter compound wall, open basement parking ramp with striped boom barrier, and charity bin
 */
export class Street28Bldg20TealSpineBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street28_bldg_20_teal_spine',
    name: '28 Street Building 20 (Teal-Glass Spine Tower)',
    godotSlug: 'street28_bldg_20_teal_spine',
    street: 'street2',
    category: 'building',
    summary:
      '15-story warm beige stucco tower immediately west of ART V with a full-height teal-blue glass curtain spine, stacked rounded pill-shaped white balconies, white ground podium, TO LET banner, charity bin, and east basement ramp with boom barrier.',
    position: { x: 199.57, y: 0, z: 194.4 },
    rotationY: 0.0377,
    bounds: { x: 14.6, y: 48.0, z: 38.6 },
    focusCamera: { x: 206.0, y: 12.0, z: 229.0 },
    focusTarget: { x: 199.6, y: 18.0, z: 198.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 14.4;
    const d = 38.0;
    const h = 47.4;
    const hw = w / 2;
    const hd = d / 2;
    const fz = hd; // +Z faces 28 Street
    const podH = 4.6;
    const towerH = h - podH;

    // Building-owned red/white TO LET banner (exact numbers from photo 00-49-47!)
    const toLetMat = ctx.signage.getOrCreate('street28_bldg20_to_let', {
      width: 512,
      height: 160,
      roughness: 0.44,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#b91c1c';
        c.lineWidth = 6;
        c.strokeRect(5, 5, cw - 10, ch - 10);
        // Simple house icon on left
        c.strokeStyle = '#dc2626';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(28, 86);
        c.lineTo(74, 42);
        c.lineTo(120, 86);
        c.stroke();
        c.strokeRect(42, 86, 64, 48);
        c.fillStyle = '#b91c1c';
        c.font = '900 42px monospace';
        c.textAlign = 'left';
        c.fillText('056-9098166', 142, 68);
        c.fillText('052-2433081', 142, 122);
      },
    });

    // 1. Crisp white ground podium
    this.addBox(ctx, group, w + 0.3, podH, d + 0.2, mats.alNoorWhiteCladding, 0, podH / 2, 0);
    this.addBox(ctx, group, w + 0.6, 0.36, d + 0.5, mats.damasIvoryStucco, 0, podH + 0.16, 0);

    // Gold-framed glazed double lobby doors (east/center of +Z) + 3-panel white louvered utility doors (west of +Z)
    this.addBox(ctx, group, 3.8, 3.55, 0.75, mats.trioDarkGranite, 3.2, 1.78, fz - 0.12, false);
    this.addBox(ctx, group, 3.2, 3.1, 0.18, mats.carGlass, 3.2, 1.75, fz + 0.2, false);
    for (const gx of [1.6, 3.2, 4.8]) {
      this.addBox(ctx, group, 0.12, 3.2, 0.24, mats.darAlSahilOchreStucco, gx, 1.75, fz + 0.24, false);
    }
    // 3-panel white louvered doors on west half of podium (00-49-47)
    this.addBox(ctx, group, 3.6, 2.95, 0.2, mats.louverDoor, -4.4, 1.52, fz + 0.2, false);
    this.addBox(ctx, group, 1.9, 3.1, 0.22, mats.trioDarkGranite, -1.2, 1.6, fz + 0.18, false);

    // East (+X) White Compound Wall + Open Basement Parking Ramp with Boom Barrier & Charity Bin (00-49-35!)
    this.addBox(ctx, group, 4.8, 2.55, 0.42, mats.alNoorWhiteCladding, hw + 2.2, 1.28, fz + 0.15);
    this.addBox(ctx, group, 0.42, 2.55, 7.6, mats.alNoorWhiteCladding, hw + 4.4, 1.28, fz - 3.4);
    // Striped boom barrier across east basement ramp
    this.addBox(ctx, group, 0.42, 1.08, 0.42, mats.trioDarkGranite, hw + 1.2, 0.54, fz - 1.2);
    this.addBox(ctx, group, 3.4, 0.11, 0.11, mats.barrierRed, hw + 2.8, 0.96, fz - 1.2, false);
    this.addBox(ctx, group, 1.5, 0.12, 0.12, mats.barrierWhite, hw + 2.3, 0.96, fz - 1.2, false);
    // Blue/grey charity donation bin on sidewalk (00-49-35)
    this.addBox(ctx, group, 1.15, 1.72, 1.05, mats.p531TaupeStucco, hw + 0.8, 0.86, fz + 0.95);
    this.addBox(ctx, group, 1.2, 0.24, 1.12, mats.charityBinBlue, hw + 0.8, 1.76, fz + 0.95);

    // West (-X) White Compound Wall connecting toward Al Abbar / Caramel Tower
    this.addBox(ctx, group, 3.6, 2.45, 0.42, mats.alNoorWhiteCladding, -hw - 1.7, 1.22, fz + 0.15);

    // 2. Main 14-Story Warm Cream-Beige Stucco Tower Mass
    this.addBox(ctx, group, w, towerH, d, mats.p557SandBeige, 0, podH + towerH / 2, 0);

    // Signature Full-Height Vertical Teal-Blue Glass Curtain-Wall Spine (00-49-35 & 00-49-47!)
    const spineX = -0.8;
    const spineW = 4.6;
    this.addBox(ctx, group, spineW, towerH - 0.6, 0.42, mats.emeraldRibbonGlass, spineX, podH + towerH / 2 + 0.1, fz + 0.16, false);
    for (const mx of [-3.0, -1.9, -0.8, 0.3, 1.4]) {
      this.addBox(ctx, group, 0.1, towerH - 0.5, 0.48, mats.trioAluminum, mx, podH + towerH / 2 + 0.1, fz + 0.18, false);
    }

    // TO LET Banner mounted right on the 1st-floor balcony edge west of the teal curtain wall (00-49-47!)
    this.addPlane(ctx, group, 3.8, 1.25, toLetMat, -5.0, podH + 1.6, fz + 1.16);

    // 3. 14 Upper Residential Floors
    const floors = 14;
    const floorStep = 2.95;
    for (let f = 0; f < floors; f++) {
      const y = podH + 1.85 + f * floorStep;

      // Horizontal aluminum transom bar across teal glass spine
      this.addBox(ctx, group, spineW + 0.1, 0.14, 0.5, mats.trioAluminum, spineX, y - 0.95, fz + 0.18, false);

      // East (+X) Stack of Rounded Pill-Shaped White Projecting Balconies (signature profile in 00-49-35!)
      const bX = 4.35;
      this.addBox(ctx, group, 4.4, 0.36, 1.32, mats.alNoorWhiteCladding, bX, y - 1.1, fz + 0.62);
      this.addBox(ctx, group, 4.1, 0.96, 0.22, mats.alNoorWhiteCladding, bX, y - 0.52, fz + 1.18);
      // Rounded pill end caps via pooled cylinders
      this.addCylinder(ctx, group, 0.62, 0.62, 1.18, mats.alNoorWhiteCladding, bX - 2.05, y - 0.56, fz + 0.68, 12);
      this.addCylinder(ctx, group, 0.62, 0.62, 1.18, mats.alNoorWhiteCladding, bX + 2.05, y - 0.56, fz + 0.68, 12);
      this.addBox(ctx, group, 3.5, 1.82, 0.2, mats.alGurgWindowBrown, bX, y + 0.15, fz + 0.04, false);

      // West (-X) Recessed Balconies with Crisp White Slabs & Parapets (00-49-47!)
      this.addBox(ctx, group, 3.9, 0.38, 1.14, mats.alNoorWhiteCladding, -5.1, y - 1.08, fz + 0.5);
      this.addBox(ctx, group, 3.7, 0.88, 0.18, mats.alNoorWhiteCladding, -5.1, y - 0.54, fz + 1.02);
      this.addBox(ctx, group, 3.0, 1.78, 0.2, mats.trioDarkGranite, -5.1, y + 0.14, fz + 0.04, false);

      // East (+X) long 38m flank: dense rhythmic grid of dark rectangular apartment windows (00-49-35!)
      for (const wz of [-15.2, -11.4, -7.6, -3.8, 0.0, 3.8, 7.6, 11.4, 15.2]) {
        this.addBox(ctx, group, 0.2, 1.48, 1.9, mats.alGurgWindowBrown, hw + 0.04, y + 0.12, wz, false);
      }
      // West (-X) flank windows
      for (const wz of [-14.4, -9.6, -4.8, 0.0, 4.8, 9.6, 14.4]) {
        this.addBox(ctx, group, 0.2, 1.48, 1.9, mats.alGurgWindowBrown, -hw - 0.04, y + 0.12, wz, false);
      }
      // North (-Z) rear windows facing East Family / Peach-Teal Residence
      for (const wx of [-4.2, 0.0, 4.2]) {
        this.addBox(ctx, group, 2.2, 1.48, 0.2, mats.alGurgWindowBrown, wx, y + 0.12, -hd - 0.04, false);
      }
    }

    // 4. Roofline Parapet & Penthouse Box
    this.addBox(ctx, group, w + 0.4, 1.25, d + 0.4, mats.alNoorWhiteCladding, 0, h + 0.55, 0);
    this.addBox(ctx, group, w - 0.8, 0.18, d - 0.8, mats.rooftopConcrete, 0, h + 0.1, 0, false);
    this.addBox(ctx, group, 6.8, 3.0, 12.0, mats.p557SandBeige, 0, h + 1.75, -1.0);
  }
}
