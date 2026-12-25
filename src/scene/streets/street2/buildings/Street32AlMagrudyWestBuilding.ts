import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Al Magrudy Residence West Wing — 32 Street (OSM Way 377464190).
 * Positioned directly west of Al Magrudy Residence corner block and immediately east of 35, 32 Street.
 *
 * Photo-matched architecture (Photo 2 & Photo 3):
 * - Warm terracotta-tan 2-story arched podium with crisp white semicircular arch frames,
 *   circular carved stone medallions above each arch, recessed balconies, and white louvered ground shutters
 * - 9-story cream/ivory limestone upper residential block with paired square windows,
 *   cantilevered white wrought-iron balconies, and signature horizontal timber-slat terrace pergolas
 *   at the podium deck, mid-level terrace, and top cornice
 */
export class Street32AlMagrudyWestBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street32_al_magrudy_west',
    name: 'Al Magrudy Residence West (32 St)',
    godotSlug: 'street32_al_magrudy_west',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 11-story classical Arabesque residence on 32 Street (Way 377464190) featuring a terracotta-tan arched podium with white arch frames & medallions, white louvered ground shutters, cream upper floors, and wooden terrace pergolas.',
    position: { x: 371.68, y: 0, z: 339.71 },
    rotationY: 0.2647,
    bounds: { x: 17.03, y: 36.5, z: 35.64 },
    focusCamera: { x: 382.0, y: 12.0, z: 386.0 },
    focusTarget: { x: 371.68, y: 15.0, z: 339.71 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 17.03;
    const d = 35.64;
    const podH = 8.4;
    const upperH = 26.8;
    const totalH = podH + upperH; // 35.2 m
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Terracotta-tan 2-story arched podium (matches Photo 2)
    this.addBox(ctx, group, w, podH, d, m.apricotPeachStucco, 0, podH * 0.5, 0);
    // Crisp white podium cornice belt
    this.addBox(ctx, group, w + 0.5, 0.45, d + 0.5, m.alNoorWhiteCladding, 0, podH + 0.15, 0, false);

    // 2. Cream/ivory upper residential tower massing (8 upper floors + parapet)
    this.addBox(ctx, group, w - 0.5, upperH, d - 1.2, m.damasIvoryStucco, 0, podH + upperH * 0.5, -0.3);
    // Stepped classical roofline & central parapet pediment
    this.addBox(ctx, group, w + 0.1, 0.55, d - 0.8, m.alNoorWhiteCladding, 0, totalH + 0.25, -0.3, false);
    this.addBox(ctx, group, w * 0.52, 1.8, 1.4, m.damasIvoryStucco, 0, totalH + 1.1, hd - 1.1);

    // 3. Front (+Z, facing 32 St) & Side arched podium windows with white frames, medallions & louvered shutters
    const archBayMat = ctx.signage.getOrCreate('magrudy_west_arch_podium_v1', {
      width: 512,
      height: 256,
      roughness: 0.7,
      metalness: 0.06,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c9977b';
        c.fillRect(0, 0, cw, ch);
        const count = 4;
        const slotW = cw / count;
        for (let i = 0; i < count; i++) {
          const cx = slotW * (i + 0.5);
          // Circular carved white medallion above each arch
          c.fillStyle = '#f5f0e4';
          c.beginPath();
          c.arc(cx, 22, 11, 0, Math.PI * 2);
          c.fill();
          // Crisp white arched frame
          c.fillStyle = '#f5f0e4';
          c.beginPath();
          c.arc(cx, 88, slotW * 0.34, Math.PI, 0, false);
          c.lineTo(cx + slotW * 0.34, 152);
          c.lineTo(cx - slotW * 0.34, 152);
          c.closePath();
          c.fill();
          // Recessed tinted arch window
          c.fillStyle = '#32424d';
          c.beginPath();
          c.arc(cx, 90, slotW * 0.26, Math.PI, 0, false);
          c.lineTo(cx + slotW * 0.26, 146);
          c.lineTo(cx - slotW * 0.26, 146);
          c.closePath();
          c.fill();
          // White louvered ground-floor service shutters
          c.fillStyle = '#eef2f5';
          c.fillRect(cx - slotW * 0.32, 166, slotW * 0.64, 84);
          c.strokeStyle = '#cbd5e1';
          c.lineWidth = 2;
          for (let ly = 174; ly < 246; ly += 8) {
            c.beginPath();
            c.moveTo(cx - slotW * 0.3, ly);
            c.lineTo(cx + slotW * 0.3, ly);
            c.stroke();
          }
        }
      },
    });
    this.addPlane(ctx, group, w - 0.8, podH - 0.4, archBayMat, 0, podH * 0.5, hd + 0.06, 0);
    // Matching arched windows along West & East podium flanks
    this.addPlane(ctx, group, d * 0.55, podH - 0.6, archBayMat, -(hw + 0.06), podH * 0.5, 4.0, -Math.PI / 2);
    this.addPlane(ctx, group, d * 0.55, podH - 0.6, archBayMat, hw + 0.06, podH * 0.5, 4.0, Math.PI / 2);

    // 4. Upper floors: paired windows, cantilevered balconies & signature wooden pergola trellises (Photo 2)
    for (let fl = 0; fl < 8; fl++) {
      const fy = podH + 1.8 + fl * 3.25;
      // Front (+Z) windows & cantilevered white balconies
      for (const wx of [-5.8, -2.0, 2.0, 5.8]) {
        this.addBox(ctx, group, 1.9, 1.75, 0.22, m.alGurgWindowBrown, wx, fy, hd - 0.82, false);
      }
      if (fl < 7) {
        for (const bx of [-5.6, 5.6]) {
          this.addBox(ctx, group, 3.6, 0.24, 1.45, m.alNoorWhiteCladding, bx, fy - 0.9, hd - 0.15);
          this.addBox(ctx, group, 3.6, 0.95, 0.1, m.alNoorWhiteCladding, bx, fy - 0.35, hd + 0.52, false);
        }
      }
      // Side walls (West & East) paired window grid
      for (let wz = -13.5; wz <= 13.5; wz += 4.5) {
        this.addBox(ctx, group, 0.22, 1.65, 1.8, m.alGurgWindowBrown, -(hw - 0.18), fy, wz, false);
        this.addBox(ctx, group, 0.22, 1.65, 1.8, m.alGurgWindowBrown, hw - 0.18, fy, wz, false);
      }
    }

    // 5. Rear (-Z, North sandy-lot) elevation: terracotta arched podium, 8 upper cream floors with
    // paired recessed dark windows, crisp horizontal stone bands, and white rear compound wall
    const backZ = -(hd - 0.9);
    this.addPlane(ctx, group, w - 0.8, podH - 0.4, archBayMat, 0, podH * 0.5, -(hd + 0.06), Math.PI);
    for (let fl = 0; fl < 8; fl++) {
      const fy = podH + 1.8 + fl * 3.25;
      this.addBox(ctx, group, w - 0.3, 0.24, 0.36, m.alNoorWhiteCladding, 0, fy - 1.35, backZ - 0.12, false);
      for (const wx of [-5.8, -2.0, 2.0, 5.8]) {
        this.addBox(ctx, group, 2.05, 1.75, 0.26, m.alGurgWindowBrown, wx, fy, backZ - 0.08, false);
      }
      if (fl < 7) {
        for (const bx of [-5.6, 5.6]) {
          this.addBox(ctx, group, 3.6, 0.24, 1.15, m.alNoorWhiteCladding, bx, fy - 0.9, backZ - 0.45);
          this.addBox(ctx, group, 3.6, 0.85, 0.1, m.alNoorWhiteCladding, bx, fy - 0.38, backZ - 0.98, false);
        }
      }
    }
    this.addBox(ctx, group, w * 0.52, 1.6, 1.2, m.damasIvoryStucco, 0, totalH + 1.0, backZ - 0.1);
    const rearWallZ = -(hd + 0.35);
    this.addBox(ctx, group, w + 2.4, 2.25, 0.28, m.alNoorWhiteCladding, 0, 1.125, rearWallZ);
    this.addBox(ctx, group, w + 2.6, 0.16, 0.38, m.damasIvoryStucco, 0, 2.32, rearWallZ, false);

    // Iconic horizontal timber-slat terrace pergolas at podium roof, mid-height, and top floor (Photo 2!)
    for (const py of [podH + 3.4, podH + 13.2, totalH - 0.5]) {
      this.addBox(ctx, group, w * 0.68, 0.24, 1.6, m.palmTeakWood, 0, py, hd - 0.1, false);
      for (let rx = -4.8; rx <= 4.8; rx += 1.2) {
        this.addBox(ctx, group, 0.14, 0.32, 1.85, m.palmTeakWood, rx, py + 0.16, hd - 0.05, false);
      }
    }
  }
}
