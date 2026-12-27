import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 18-story Ayat Heights (Al Waleed / آيات هايتس) — distinctive emerald-teal glass & sand-ochre
 * tower between Abdul Aziz Al Majid Tower and NED N298 along the North side of Amman St (D97),
 * Al Nahda First (OSM Way 503794934 / Node 13511019801, exact 1:1 GPS placement).
 *
 * Architectural features faithful to Street View photography:
 * - Bold double-height dark-charcoal commercial podium with illuminated `ayat HEIGHTS / آيات هايتس`
 *   rooftop-parapet sign and vertical black-and-gold `RESTAURANT` corner blade sign
 * - Sweeping curved/stepped emerald-teal tinted glass front curtain wall banded by crisp
 *   projecting white horizontal balcony slabs and emerald-glass balustrades (16 floors)
 * - Warm golden sand-ochre stucco East & West side flanks with vertical recessed window strips
 * - Classic Dubai brown directional sign (`وزارة الرياضة / Ministry of Sports`) in the forecourt verge
 */
export class AyatHeightsTowerBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'ayat_heights_tower',
    name: 'Ayat Heights (Al Nahda 1)',
    godotSlug: 'ayat_heights_tower',
    street: 'street24',
    category: 'building',
    summary:
      '18-story Ayat Heights residential & commercial tower on Amman St (D97) (OSM Way 503794934) with a bold dark-charcoal retail podium, ayat HEIGHTS & vertical RESTAURANT signage, curved emerald-teal glass front balconies with white slab bands, and warm sand-ochre flanks.',
    position: { x: -1600.5, y: 0, z: -548.5 },
    rotationY: 0.165,
    bounds: { x: 22.0, y: 60.0, z: 56.0 },
    focusCamera: { x: -1616.0, y: 18.0, z: -478.0 },
    focusTarget: { x: -1600.5, y: 26.0, z: -545.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // 1. Ground sidewalk apron
    this.addBox(ctx, group, 24.0, 0.22, 58.0, mats.brickSidewalk, 0, 0.11, 0, false);

    // 2. Bold Dark-Charcoal Double-Height Commercial Podium (21.6m W x 7.2m H x 55.2m D)
    const podW = 21.6;
    const podH = 7.2;
    const podD = 55.2;
    const podFrontZ = podD * 0.5; // +27.6

    this.addBox(ctx, group, podW, podH, podD, mats.trioDarkGranite, 0, podH * 0.5, 0);
    // Crisp dark-slate architectural parapet cap & recessed stone panel bands
    this.addBox(ctx, group, podW + 0.5, 0.5, podD + 0.5, mats.alNoorDarkSlateParapet, 0, podH + 0.2, 0);
    this.addBox(ctx, group, podW + 0.25, 0.28, podD + 0.25, mats.darkSteel, 0, 4.9, 0);

    // Ground-floor recessed restaurant glazing & warm interior lighting
    for (let bay = 0; bay < 3; bay++) {
      const bx = -6.6 + bay * 6.6;
      this.addBox(ctx, group, 5.4, 3.8, 0.3, mats.alNoorCobaltGlass, bx, 2.05, podFrontZ + 0.08, false);
      this.addBox(ctx, group, 4.8, 0.45, 0.14, mats.palmInteriorGlow, bx, 3.55, podFrontZ + 0.18, false);
    }
    // East side restaurant entrance glazing
    for (let bay = 0; bay < 4; bay++) {
      const bz = 19.0 - bay * 11.5;
      this.addBox(ctx, group, 0.28, 3.6, 7.2, mats.alNoorCobaltGlass, podW * 0.5 + 0.06, 1.95, bz, false);
    }

    // Illuminated `ayat HEIGHTS` & Arabic `آيات هايتس` podium-top signage (matching Street View)
    const ayatSignMat = ctx.signage.getOrCreate('ayat_heights_podium_sign', {
      width: 768,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.85,
      draw: (c) => {
        c.fillStyle = '#1f2328';
        c.fillRect(0, 0, 768, 160);
        c.strokeStyle = '#64748b';
        c.lineWidth = 4;
        c.strokeRect(4, 4, 760, 152);
        // Left English logo: `ayat HEIGHTS`
        c.fillStyle = '#f8fafc';
        c.font = '800 58px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('ayat', 42, 62);
        c.fillStyle = '#5eead4';
        c.font = '700 26px sans-serif';
        c.fillText('HEIGHTS', 46, 118);
        // Right Arabic title: `آيات هايتس`
        c.fillStyle = '#f8fafc';
        c.font = '800 54px sans-serif';
        c.textAlign = 'right';
        c.fillText('آيات هايتس', 724, 82);
      },
    });
    this.addBox(ctx, group, 14.8, 2.3, 0.4, mats.darkSteel, 0, podH + 1.25, podFrontZ - 0.15);
    this.addPlane(ctx, group, 14.4, 2.15, ayatSignMat, 0, podH + 1.25, podFrontZ + 0.1);

    // Signature Vertical `RESTAURANT` Corner Blade Sign on SE corner (exact match to Street View!)
    const vertRestMat = ctx.signage.getOrCreate('ayat_heights_vertical_restaurant', {
      width: 128,
      height: 512,
      emissiveColor: 0xffe4b5,
      nightEmissiveIntensity: 0.82,
      draw: (c) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, 128, 512);
        c.strokeStyle = '#d4a23a';
        c.lineWidth = 6;
        c.strokeRect(6, 6, 116, 500);
        c.fillStyle = '#f5d08a';
        c.font = '800 36px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const letters = 'RESTAURANT'.split('');
        letters.forEach((ch, idx) => {
          c.fillText(ch, 64, 46 + idx * 46);
        });
      },
    });
    this.addBox(ctx, group, 1.45, 5.8, 0.42, mats.darkSteel, podW * 0.5 - 1.1, 4.1, podFrontZ + 0.32);
    this.addPlane(ctx, group, 1.32, 5.5, vertRestMat, podW * 0.5 - 1.1, 4.1, podFrontZ + 0.56);

    // 3. 16-Story Emerald-Teal Glass & Sand-Ochre Tower Above Podium (y = 7.2m to 59.4m)
    const tBaseY = podH;
    const tH = 51.8;
    const tMidY = tBaseY + tH * 0.5;
    const tW = 19.2;
    const tD = 50.8;
    const tFrontZ = tD * 0.5 - 1.2; // +24.2

    // Main warm golden sand-ochre stucco body (East, West & Rear elevations)
    this.addBox(ctx, group, tW, tH, tD, mats.darAlSahilOchreStucco, 0, tMidY, -1.2);

    // Signature Emerald-Teal Curtain-Glass Front Corner Core (wrapping front + 7m back along corners)
    const frontGlassD = 12.0;
    const frontGlassZ = tFrontZ - frontGlassD * 0.5 + 1.2;
    this.addBox(ctx, group, tW + 0.6, tH - 0.5, frontGlassD, mats.emeraldRibbonGlass, 0, tMidY - 0.25, frontGlassZ);

    // Bowed/stepped emerald glass bay projecting slightly forward on front center
    this.addBox(ctx, group, 13.6, tH - 0.8, 2.2, mats.emeraldRibbonGlass, 0, tMidY - 0.4, tFrontZ + 1.8);
    // Vertical crisp white architectural mullions framing the bowed front emerald glass
    for (const mx of [-9.7, -6.7, 0, 6.7, 9.7]) {
      this.addBox(ctx, group, 0.55, tH + 0.6, 0.55, mats.alNoorWhiteCladding, mx, tMidY + 0.3, tFrontZ + (Math.abs(mx) < 7 ? 2.85 : 1.35));
    }

    // 16 stacked crisp projecting white horizontal balcony slabs + emerald-teal glass railings
    for (let f = 0; f < 16; f++) {
      const fy = tBaseY + 1.8 + f * 3.12;
      // Full-width wraparound white balcony slab across front + corners
      this.addBox(ctx, group, tW + 2.0, 0.52, frontGlassD + 1.6, mats.alNoorWhiteCladding, 0, fy, frontGlassZ + 0.65);
      // Forward bowed balcony terrace extension
      this.addBox(ctx, group, 14.4, 0.54, 2.6, mats.alNoorWhiteCladding, 0, fy, tFrontZ + 2.4);
      // Shimmering emerald-teal glass balcony balustrade
      this.addBox(ctx, group, 14.2, 1.05, 0.16, mats.emeraldBalconyGlass, 0, fy + 0.78, tFrontZ + 3.62, false);
      // Side corner emerald balcony railings wrapping around the front corners
      for (const side of [-1, 1]) {
        this.addBox(
          ctx,
          group,
          0.16,
          1.05,
          frontGlassD + 1.2,
          mats.emeraldBalconyGlass,
          side * (tW * 0.5 + 0.95),
          fy + 0.78,
          frontGlassZ + 0.65,
          false,
        );
      }
    }

    // Long East & West Sand-Ochre Stucco Side Walls with Recessed Vertical Window Columns & Side Balconies
    for (const side of [-1, 1]) {
      const sx = side * (tW * 0.5 + 0.08);
      const colZs = [-21.5, -16.5, -11.5, -6.5, -1.5, 3.5, 8.5];
      for (const cz of colZs) {
        this.addBox(ctx, group, 0.34, tH - 3.5, 2.25, mats.emeraldRibbonGlass, sx, tMidY, cz, false);
      }
      // Subtle horizontal sand-ochre floor cornice bands & side balcony trays
      for (let f = 0; f < 16; f++) {
        const fy = tBaseY + 1.8 + f * 3.12;
        this.addBox(ctx, group, 0.42, 0.55, tD - 14.0, mats.darAlSahilOchreStucco, sx, fy, -8.5, false);
        // Projecting side ochre balconies along mid-wall
        this.addBox(ctx, group, 1.1, 0.46, 5.2, mats.alNoorWhiteCladding, sx + side * 0.5, fy, -6.5, false);
        this.addBox(ctx, group, 0.14, 0.9, 5.0, mats.emeraldBalconyGlass, sx + side * 1.0, fy + 0.68, -6.5, false);
      }
    }

    // 4. Stepped Emerald-and-White Rooftop Crown & Penthouse
    this.addBox(ctx, group, tW + 1.4, 1.3, tD + 1.0, mats.alNoorWhiteCladding, 0, tBaseY + tH + 0.65, -1.0);
    this.addBox(ctx, group, 14.8, 2.2, 2.6, mats.emeraldRibbonGlass, 0, tBaseY + tH + 1.4, tFrontZ + 1.8);
    this.addBox(ctx, group, 11.5, 3.0, 16.0, mats.rooftopConcrete, 0, tBaseY + tH + 2.0, -7.0);

    // 5. Dubai Brown Directional Sign (`وزارة الرياضة / Ministry of Sports`) in Forecourt Verge
    const brownSignMat = ctx.signage.getOrCreate('amman_ministry_sports_road_sign', {
      width: 512,
      height: 256,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.35,
      draw: (c) => {
        c.fillStyle = '#5c341d';
        c.fillRect(0, 0, 512, 256);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 10;
        c.strokeRect(12, 12, 488, 232);
        c.fillStyle = '#ffffff';
        c.font = '800 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('←   وزارة الرياضة', 256, 86);
        c.font = '700 34px sans-serif';
        c.fillText('Ministry of Sports', 256, 168);
      },
    });
    const signZ = podFrontZ + 6.0;
    this.addCylinder(ctx, group, 0.08, 0.09, 3.6, mats.chromeTrim, -5.2, 1.8, signZ, 6);
    this.addCylinder(ctx, group, 0.08, 0.09, 3.6, mats.chromeTrim, -2.6, 1.8, signZ, 6);
    this.addBox(ctx, group, 3.4, 1.75, 0.1, mats.darkSteel, -3.9, 3.0, signZ);
    this.addPlane(ctx, group, 3.3, 1.65, brownSignMat, -3.9, 3.0, signZ + 0.07);
  }
}
