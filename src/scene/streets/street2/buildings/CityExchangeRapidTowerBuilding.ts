import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * City Exchange / Rapid 5 Tower — Amman St (D97), OSM Way 377464228 (45.46 m × 18.42 m, 12 levels).
 * Positioned immediately south of Calicut Paragon Building at the NW corner of the wide cross-street.
 *
 * Photo-matched architecture (Photo 2 & Photo 3):
 * - 12-story (G+11, ~42.8 m) crisp off-white / light-grey residential tower
 * - Full-width stacked cantilevered horizontal concrete balconies wrapping the entire Amman St (+X) front,
 *   fitted with dark teal-blue reflective glass balustrades and slim vertical structural piers
 * - Long 45.46 m North & South crisp off-white tiled side elevations with 9 rhythmic columns of dark windows
 * - Ground-floor retail strip on Amman St (+X):
 *   Left (+Z South): City Exchange (blue/grey) -> SPA (vibrant red/gold) -> recessed dark lobby ->
 *   RAPID 5 / رابيد 5 (matte black & crimson) -> Right (-Z North) cream corner shop
 */
export class CityExchangeRapidTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_city_exchange_rapid_tower',
    name: 'City Exchange · Rapid 5 Tower (Amman St)',
    godotSlug: 'amman_city_exchange_rapid_tower',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 12-story off-white balcony tower on Amman St (D97) (Way 377464228, 45.46 m × 18.42 m) with full-width cantilevered horizontal balconies, teal-blue glass railings, crisp paneled side elevations, and City Exchange, SPA, & Rapid 5 ground-floor retail.',
    position: { x: 471.73, y: 0, z: 526.84 },
    rotationY: 0.055,
    bounds: { x: 45.46, y: 43.2, z: 18.42 },
    focusCamera: { x: 534.0, y: 14.0, z: 535.0 },
    focusTarget: { x: 471.73, y: 20.0, z: 526.84 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const dX = 45.46;
    const wZ = 18.42;
    const podH = 4.8;
    const floors = 11;
    const fH = 3.22;
    const towerH = floors * fH; // 35.42 m
    const topY = podH + towerH; // 40.22 m
    const hx = dX * 0.5; // 22.73
    const hz = wZ * 0.5; // 9.21

    // 1. Ground-Floor Retail Fascia: City Exchange (left/+Z) -> SPA (red) -> Lobby -> RAPID 5 (black/red) -> Cream Shop!
    const retailFasciaMat = ctx.signage.getOrCreate('amman_city_exchange_rapid5_fascia_v1', {
      width: 1024,
      height: 192,
      roughness: 0.32,
      metalness: 0.1,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // 1. City Exchange (0..24%, blue-grey)
        c.fillStyle = '#334e68';
        c.fillRect(0, 0, cw * 0.24, ch);
        c.fillStyle = '#ffffff';
        c.font = '800 28px sans-serif';
        c.fillText('City Exchange', cw * 0.12, ch * 0.45);
        c.font = '700 18px sans-serif';
        c.fillStyle = '#bae6fd';
        c.fillText('سيتي للصرافة', cw * 0.12, ch * 0.74);

        // 2. SPA (24..44%, vibrant red & gold)
        c.fillStyle = '#b91c1c';
        c.fillRect(cw * 0.24, 0, cw * 0.2, ch);
        c.fillStyle = '#fde047';
        c.font = '900 54px sans-serif';
        c.fillText('SPA', cw * 0.34, ch * 0.52);

        // 3. Central Lobby (44..56%, dark steel)
        c.fillStyle = '#1f2937';
        c.fillRect(cw * 0.44, 0, cw * 0.12, ch);

        // 4. RAPID 5 / رابيد 5 (56..82%, matte black & crimson)
        c.fillStyle = '#18181b';
        c.fillRect(cw * 0.56, 0, cw * 0.26, ch);
        c.fillStyle = '#ef4444';
        c.fillRect(cw * 0.56, ch - 12, cw * 0.26, 12);
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.fillText('RAPID 5  رابيد', cw * 0.69, ch * 0.5);

        // 5. Far Right Cream Corner Shop (82..100%)
        c.fillStyle = '#e7dfd0';
        c.fillRect(cw * 0.82, 0, cw * 0.18, ch);
        c.fillStyle = '#334155';
        c.font = '800 22px sans-serif';
        c.fillText('AL NAHDA', cw * 0.91, ch * 0.52);
      },
    });

    // 2. Ground Podium & Main 11-Story Crisp Off-White Tower Slab (45.46 m × 18.42 m)
    this.addBox(ctx, group, dX, podH, wZ, m.trioDarkGranite, 0, podH * 0.5, 0);
    this.addBox(ctx, group, dX - 1.2, towerH, wZ - 0.4, m.silverCompositeGrid, -0.6, podH + towerH * 0.5, 0);
    // Clean stepped roofline parapet & mechanical penthouse
    this.addBox(ctx, group, dX - 0.6, 1.15, wZ, m.whiteCompositeGrid, -0.3, topY + 0.58, 0);
    this.addBox(ctx, group, 20.0, 2.2, 10.5, m.rooftopConcrete, -2.0, topY + 1.65, 0, false);

    // 3. Full-Width Stacked Cantilevered Horizontal Balconies on Amman St (+X, Photo 2 & Photo 3!)
    for (let fl = 0; fl < floors; fl++) {
      const ySlab = podH + fl * fH;
      const yMid = ySlab + fH * 0.55;
      // Full-width horizontal concrete slab + dark teal-blue glass railing
      this.addBox(ctx, group, 1.85, 0.3, wZ + 0.2, m.whiteCompositeGrid, hx - 0.25, ySlab + 0.15, 0, false);
      this.addBox(ctx, group, 0.14, 1.0, wZ, m.alNoorTealBalconyGlass, hx + 0.62, ySlab + 0.72, 0, false);
      // Recessed sliding balcony doors across 4 bays
      for (const wz of [-6.4, -2.1, 2.1, 6.4]) {
        this.addBox(ctx, group, 0.2, 2.05, 3.2, m.alNoorCobaltGlass, hx - 1.15, yMid, wz, false);
      }
      // Long North & South side elevations: 9 rhythmic columns of crisp dark windows (Photo 3!)
      for (const side of [-1, 1]) {
        for (let wx = -19.5; wx <= 17.5; wx += 4.6) {
          this.addBox(ctx, group, 2.05, 1.65, 0.22, m.alNoorCobaltGlass, wx, yMid, side * (hz - 0.14), false);
        }
      }
    }
    // Vertical structural balcony divider columns on front (+X)
    for (const pz of [-8.8, -4.3, 0, 4.3, 8.8]) {
      this.addBox(ctx, group, 1.25, towerH, 0.45, m.whiteCompositeGrid, hx - 0.15, podH + towerH * 0.5, pz);
    }

    // 4. Amman St (+X) Ground Retail Signage & Lit Shopfront Glazing
    this.addPlane(ctx, group, wZ - 0.2, 1.85, retailFasciaMat, hx + 0.08, podH - 0.98, 0, Math.PI / 2);
    for (const wz of [-6.8, -2.6, 2.4, 6.8]) {
      this.addPlane(ctx, group, 3.2, 2.55, m.palmInteriorGlow, hx + 0.07, 1.48, wz, Math.PI / 2);
    }
    this.addBox(ctx, group, 2.2, 0.14, wZ + 0.4, m.brickSidewalk, hx + 1.1, 0.07, 0, false);
  }
}
