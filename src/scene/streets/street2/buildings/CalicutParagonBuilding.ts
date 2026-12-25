import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Calicut Paragon Restaurant Building (كاليكوت براجون) — Amman St (D97), OSM Way 377464138.
 * Positioned south of the construction lot & Aster Pharmacy, immediately north of City Exchange / Rapid 5 Tower.
 *
 * Photo-matched architecture (Photo 2 & Photo 3):
 * - 4-story (G+3, ~16.2 m) warm earthy taupe-brown low-rise residential & landmark restaurant building
 * - Extended ground-floor podium (24.4 m wide along Amman St, overhanging the 19.5 m upper block on both sides)
 *   carrying the signature matte charcoal-brown "CALICUT PARAGON [red oval crest] كاليكوت براجون" fascia
 *   over warm illuminated dining-room windows and central entrance awning
 * - 3 upper residential floors with paired central recessed balconies (teal glass railings & vertical piers),
 *   flanking columns of wide green-tinted corner windows, projecting roof cornice, and triple vertical
 *   parapet slits on the left & right corners
 */
export class CalicutParagonBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_calicut_paragon',
    name: 'Calicut Paragon Building (كاليكوت براجون)',
    godotSlug: 'amman_calicut_paragon',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 4-story warm taupe-brown landmark building on Amman St (D97) (Way 377464138) featuring the extended charcoal-brown CALICUT PARAGON / كاليكوت براجون restaurant podium, paired central glass balconies, green-tinted corner windows, and triple corner parapet slits.',
    position: { x: 462.26, y: 0, z: 493.5 },
    rotationY: 0.0601,
    bounds: { x: 48.0, y: 16.5, z: 19.5 },
    focusCamera: { x: 522.0, y: 8.5, z: 500.0 },
    focusTarget: { x: 462.26, y: 7.5, z: 493.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const dX = 48.0;
    const wZ = 19.5;
    const podH = 4.6;
    const upperH = 10.6;
    const totalH = podH + upperH; // 15.2 m
    const hx = dX * 0.5; // 24.0
    const hz = wZ * 0.5; // 9.75

    // 1. Matte Charcoal-Brown "CALICUT PARAGON [red oval emblem] كاليكوت براجون" Restaurant Fascia (Photo 2!)
    const paragonFasciaMat = ctx.signage.getOrCreate('amman_calicut_paragon_fascia_v1', {
      width: 1024,
      height: 192,
      roughness: 0.36,
      metalness: 0.1,
      emissiveColor: 0xffe4c4,
      dayEmissiveIntensity: 0.07,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#2d2420';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#5c4b42';
        c.fillRect(0, 0, cw, 10);
        c.fillRect(0, ch - 10, cw, 10);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#f2e8dc';
        c.font = '800 38px Georgia, serif';
        c.fillText('CALICUT PARAGON', cw * 0.25, ch * 0.48);

        // Iconic crimson-red oval Paragon crest in center
        c.fillStyle = '#b91c1c';
        c.beginPath();
        c.ellipse(cw * 0.5, ch * 0.48, 42, 30, 0, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#f5d08a';
        c.lineWidth = 4;
        c.stroke();
        c.fillStyle = '#ffffff';
        c.font = '900 18px sans-serif';
        c.fillText('PARAGON', cw * 0.5, ch * 0.49);

        c.fillStyle = '#f2e8dc';
        c.font = '800 44px sans-serif';
        c.fillText('كاليكوت براجون', cw * 0.75, ch * 0.48);

        c.fillStyle = '#d6c5b3';
        c.font = '700 18px sans-serif';
        c.fillText('RESTAURANT · SINCE 1939 · مطعم', cw * 0.5, ch * 0.82);
      },
    });

    // 2. Extended Ground-Floor Restaurant Podium (24.4 m wide along Amman St, overhanging upper block on both sides!)
    const podW = 24.4;
    this.addBox(ctx, group, dX + 0.6, podH, podW, m.p531BrownStone, 0.2, podH * 0.5, 0);
    this.addBox(ctx, group, dX + 1.1, 0.38, podW + 0.4, m.p531TaupeStucco, 0.35, podH + 0.14, 0, false);

    // Front (+X, Amman St) Calicut Paragon fascia & warm illuminated dining-room storefront
    this.addPlane(ctx, group, podW - 0.2, 1.85, paragonFasciaMat, hx + 0.54, podH - 0.98, 0, Math.PI / 2);
    for (const wz of [-8.8, -4.4, 0, 4.4, 8.8]) {
      this.addPlane(ctx, group, 3.6, 2.45, m.palmInteriorGlow, hx + 0.53, 1.45, wz, Math.PI / 2);
    }
    this.addBox(ctx, group, 2.2, 0.14, podW + 0.6, m.brickSidewalk, hx + 1.4, 0.07, 0, false);

    // 3. Upper 3-Story Warm Earthy Taupe-Tan Residential Block (48.0 m × 19.5 m)
    this.addBox(ctx, group, dX - 0.6, upperH, wZ, m.p531TaupeStucco, -0.3, podH + upperH * 0.5, 0);
    // Projecting cornice & stepped corner parapet piers with triple vertical slits (Photo 2!)
    this.addBox(ctx, group, dX, 0.45, wZ + 0.6, m.p531BrownStone, -0.2, totalH + 0.2, 0);
    this.addBox(ctx, group, 2.2, 1.35, wZ + 0.2, m.p531TaupeStucco, hx - 1.2, totalH + 0.75, 0);
    for (const side of [-1, 1]) {
      for (const off of [-0.65, 0, 0.65]) {
        this.addBox(ctx, group, 0.22, 0.65, 0.18, m.trioDarkGranite, hx - 0.08, totalH + 0.78, side * 7.4 + off, false);
      }
    }

    // 4. Amman St (+X) Upper Facade: Paired Central Recessed Balconies + Flanking Green-Tinted Corner Windows
    for (let fl = 0; fl < 3; fl++) {
      const fy = podH + 1.85 + fl * 3.35;
      // Central paired balconies (z = -2.8 & +2.8) with glass balustrades
      for (const bz of [-2.85, 2.85]) {
        this.addBox(ctx, group, 1.2, 0.24, 4.8, m.p531TaupeStucco, hx + 0.1, fy - 1.15, bz, false);
        this.addBox(ctx, group, 0.12, 0.92, 4.7, m.alNoorTealBalconyGlass, hx + 0.65, fy - 0.6, bz, false);
        this.addBox(ctx, group, 0.2, 2.0, 3.6, m.damasWindowGreen, hx - 0.55, fy, bz, false);
      }
      // Flanking wide green-tinted corner windows (z = -7.4 & +7.4)
      for (const wz of [-7.4, 7.4]) {
        this.addBox(ctx, group, 0.24, 1.95, 2.85, m.damasWindowGreen, hx - 0.55, fy, wz, false);
      }
      // Long North & South side elevations: rhythmic green-tinted window grid
      for (const side of [-1, 1]) {
        for (let wx = -19.0; wx <= 19.0; wx += 4.75) {
          this.addBox(ctx, group, 2.0, 1.7, 0.22, m.damasWindowGreen, wx, fy, side * (hz + 0.04), false);
        }
      }
    }
    // Central vertical divider pier between the paired balconies
    this.addBox(ctx, group, 0.85, upperH, 0.75, m.p531BrownStone, hx - 0.1, podH + upperH * 0.5, 0);
  }
}
