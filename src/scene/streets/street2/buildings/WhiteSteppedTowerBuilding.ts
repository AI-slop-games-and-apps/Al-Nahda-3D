import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../../street24/centerline';

const WHITE_STEPPED_POS = street24LocalToWorld(-14.2, -21.5);

/**
 * White Stepped Substation Tower — Street 2 North Avenue (west of Al Noor Building 2).
 * Modeled directly from reference photography (IMG_155709 & IMG_155712):
 * - Forecourt 1-story white flat-roofed DEWA substation pavilion with white louvered double doors
 * - Shaded open-pilotis ground-floor car parking undercroft with square white columns & right boom barrier
 * - 3-tier wedding-cake stepped off-white square ACP tower with cool dove-grey horizontal spandrel bands,
 *   twin-column dark-grey central recessed balcony stack (split by a central vertical pier),
 *   Tier-2 cantilevered corner mini-balconies, and curved penthouse colonnade drum terrace
 */
export class WhiteSteppedTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'white_stepped_tower',
    name: 'White Stepped Substation Tower',
    godotSlug: 'white_stepped_tower',
    street: 'street2',
    category: 'building',
    summary:
      '13-story crisp off-white 3-tier stepped ACP residential tower west of Al Noor 2 with dove-grey spandrel bands, twin-bay central recessed balcony channel, forecourt white DEWA substation pavilion, open pilotis parking, and curved penthouse colonnade.',
    position: { x: WHITE_STEPPED_POS.x, y: 0, z: WHITE_STEPPED_POS.z },
    rotationY: -0.26,
    bounds: { x: 22, y: 42, z: 18 },
    focusCamera: { x: 37, y: 10, z: -52 },
    focusTarget: { x: WHITE_STEPPED_POS.x, y: 14, z: WHITE_STEPPED_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 21.4;
    const d = 17.6;
    const podiumH = 4.5;

    // 1. Shaded Open-Pilotis Ground-Floor Car Parking Undercroft + White Structural Columns (IMG_155709)
    this.addBox(ctx, group, w - 1.6, podiumH, d - 2.4, mats.trioDarkGranite, 0.4, podiumH / 2, -1.0);
    for (const px of [-9.8, -5.0, -0.2, 4.8, 9.8]) {
      this.addBox(ctx, group, 0.92, podiumH, 0.92, mats.alNoorWhiteCladding, px, podiumH / 2, d / 2 - 1.55);
    }

    // Standalone Forecourt 1-Story White Flat-Roofed DEWA Substation Pavilion on Front-Left (IMG_155709)
    const subX = -5.4;
    const subZ = d / 2 - 1.45;
    this.addBox(ctx, group, 10.6, 3.85, 4.8, mats.alNoorWhiteCladding, subX, 1.92, subZ);
    this.addBox(ctx, group, 10.9, 0.24, 5.1, mats.silverCompositeGrid, subX, 3.96, subZ);
    this.addBox(ctx, group, 10.3, 0.1, 4.5, mats.rooftopConcrete, subX, 4.1, subZ, false);
    for (const lx of [-8.4, -4.6]) {
      this.addBox(ctx, group, 2.6, 2.55, 0.18, mats.louverDoor, lx, 1.5, subZ + 2.42, false);
    }
    this.addBox(ctx, group, 1.4, 2.1, 0.16, mats.louverDoor, -1.6, 1.45, subZ + 2.42, false);

    // Right-side concrete parking entrance apron, low white boundary wall & boom barrier (IMG_155709)
    this.addBox(ctx, group, 5.2, 0.18, 3.4, mats.compoundWallConcrete, 7.2, 0.09, d / 2 - 0.4);
    this.addBox(ctx, group, 3.8, 1.45, 0.35, mats.alNoorWhiteCladding, 3.2, 0.72, d / 2 + 0.55);
    this.addBox(ctx, group, 0.32, 1.1, 0.32, mats.barrierRed, 5.3, 0.55, d / 2 + 0.45);
    this.addBox(ctx, group, 3.9, 0.09, 0.09, mats.barrierWhite, 7.3, 0.95, d / 2 + 0.45, false);

    // 2. Three-Tier Wedding-Cake Stepped Off-White Square ACP Panel Tower (IMG_155709)
    const tiers = [
      { y0: podiumH, floors: 4, tw: 21.4, td: 16.8, cornerBalconies: false },
      { y0: podiumH + 11.4, floors: 5, tw: 19.4, td: 15.6, cornerBalconies: true },
      { y0: podiumH + 25.65, floors: 4, tw: 17.0, td: 14.2, cornerBalconies: false },
    ];

    for (const tier of tiers) {
      const fH = 2.85;
      const th = tier.floors * fH;
      const midY = tier.y0 + th / 2;
      const fz = tier.td / 2 - 0.6;

      // Main crisp off-white square ACP panel mass + dove-grey horizontal tier spandrel bands
      this.addBox(ctx, group, tier.tw, th, tier.td, mats.whiteCompositeGrid, 0, midY, -0.6);
      this.addBox(ctx, group, tier.tw + 0.16, 0.62, tier.td + 0.16, mats.silverCompositeGrid, 0, tier.y0 + 0.31, -0.6, false);
      this.addBox(ctx, group, tier.tw + 0.38, 0.46, tier.td + 0.38, mats.silverCompositeGrid, 0, tier.y0 + th - 0.18, -0.6);

      // Central recessed dark-grey double balcony channel + central vertical dividing pier (IMG_155709)
      this.addBox(ctx, group, 6.2, th - 0.1, 0.75, mats.trioDarkGranite, 0, midY, fz - 0.25, false);
      this.addBox(ctx, group, 0.52, th + 0.1, 0.85, mats.silverCompositeGrid, 0, midY, fz - 0.05);

      for (let f = 0; f < tier.floors; f++) {
        const y = tier.y0 + f * fH + 1.42;

        // Subtle mid-tier horizontal dove-grey band every 2nd floor
        if (f === 2) {
          this.addBox(ctx, group, tier.tw + 0.12, 0.42, tier.td + 0.12, mats.silverCompositeGrid, 0, tier.y0 + f * fH, -0.6, false);
        }

        // Twin left & right central recessed balconies (-1.62 and +1.62) with silver slabs & dark railings
        for (const bx of [-1.62, 1.62]) {
          this.addBox(ctx, group, 2.68, 0.24, 1.05, mats.silverCompositeGrid, bx, y - 1.12, fz + 0.16, false);
          this.addBox(ctx, group, 2.62, 0.86, 0.1, mats.darkIronLattice, bx, y - 0.58, fz + 0.64, false);
          this.addBox(ctx, group, 2.15, 1.62, 0.18, mats.trioBlueGlass, bx, y + 0.08, fz - 0.12, false);
        }

        // Flanking paired square casement windows on left & right wings
        const outerX = tier.tw / 2 - 1.85;
        const innerX = 4.95;
        for (const wx of [-outerX, -innerX, innerX, outerX]) {
          this.addBox(ctx, group, 1.42, 1.32, 0.2, mats.trioBlueGlass, wx, y + 0.06, fz + 0.05, false);
          this.addBox(ctx, group, 1.42, 1.32, 0.2, mats.trioBlueGlass, wx, y + 0.06, -tier.td / 2 - 0.65, false);
        }

        // Tier-2 signature cantilevered corner mini-balconies on West & East edges (IMG_155709)
        if (tier.cornerBalconies && f < 4) {
          for (const sx of [-1, 1]) {
            const cbx = sx * (tier.tw / 2 - 0.55);
            this.addBox(ctx, group, 1.45, 0.22, 1.35, mats.silverCompositeGrid, cbx, y - 1.08, fz + 0.45, false);
            this.addBox(ctx, group, 1.4, 0.82, 0.09, mats.darkIronLattice, cbx, y - 0.56, fz + 1.08, false);
          }
        }

        // Side flank windows
        for (const sx of [-1, 1]) {
          for (const sz of [-4.6, -1.4, 1.8, 4.6]) {
            this.addBox(ctx, group, 0.2, 1.28, 1.55, mats.trioBlueGlass, sx * (tier.tw / 2 + 0.05), y + 0.06, sz, false);
          }
        }
      }
    }

    // 3. Rooftop Terrace, Curved Semi-Circular Penthouse Colonnade Drum & Mechanical Crown (IMG_155709 & IMG_155712)
    const roofY = podiumH + 37.05;
    this.addBox(ctx, group, 17.4, 0.72, 14.6, mats.alNoorWhiteCladding, 0, roofY + 0.36, -0.6);
    this.addBox(ctx, group, 16.6, 0.14, 13.8, mats.rooftopConcrete, 0, roofY + 0.75, -0.6, false);

    // Semi-circular colonnaded penthouse drum on upper-west roof + rectangular louvered mechanical crown
    this.addCylinder(ctx, group, 4.8, 4.8, 2.35, mats.whiteCompositeGrid, -2.2, roofY + 1.9, -0.8, 20);
    this.addCylinder(ctx, group, 5.15, 5.15, 0.26, mats.alNoorWhiteCladding, -2.2, roofY + 3.15, -0.8, 20);
    for (let a = 0; a < 7; a++) {
      const ang = Math.PI * 0.65 + (a / 6) * Math.PI * 1.1;
      this.addCylinder(
        ctx,
        group,
        0.16,
        0.16,
        2.3,
        mats.alNoorWhiteCladding,
        -2.2 + Math.cos(ang) * 4.95,
        roofY + 1.9,
        -0.8 + Math.sin(ang) * 4.95,
        8,
        false,
      );
    }
    this.addBox(ctx, group, 7.6, 2.65, 6.2, mats.alNoorWhiteCladding, 2.2, roofY + 2.05, -1.0);
    this.addBox(ctx, group, 6.2, 1.45, 4.8, mats.silverCompositeGrid, 0.4, roofY + 4.05, -1.0);
    for (const acX of [-4.2, -1.4, 2.4, 4.8]) {
      this.addBox(ctx, group, 0.88, 0.66, 0.38, mats.acCondenserUnit, acX, roofY + 1.12, 5.3, false);
    }

    // Cobalt-blue horizontal spandrel bands & lower curved blue-glass bay on North (-Z) Amman St face
    for (let b = 0; b < 11; b++) {
      const by = podiumH + 2.2 + b * 3.0;
      const bw = b < 4 ? 21.5 : b < 9 ? 19.5 : 17.1;
      const bz = b < 4 ? -9.05 : b < 9 ? -8.45 : -7.75;
      this.addBox(ctx, group, bw, 0.72, 0.22, mats.alNoorCobaltGlass, 0, by, bz, false);
    }

    const northGlassCurveGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.8, 3.8, 12.6, 18, 1, false, Math.PI * 0.55, Math.PI * 0.9),
    );
    const northGlassCurve = new THREE.Mesh(northGlassCurveGeo, mats.alNoorCobaltGlass);
    northGlassCurve.position.set(-4.2, podiumH + 6.4, -7.8);
    group.add(northGlassCurve);

    // 4. Ground-Floor Amman St (-Z) Storefront: Bright Green PAK SARGODHA RESTAURANT
    const pakSargodhaMat = ctx.signage.getOrCreate('white_stepped_pak_sargodha_sign', {
      width: 768,
      height: 160,
      emissiveColor: 0xd9ffe5,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        c.fillStyle = '#15803d';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fde047';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#fef08a';
        c.font = '700 42px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('مطعم باك سارجودها', cw / 2, 48);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.fillText('PAK SARGODHA RESTAURANT', cw / 2, 108);
      },
    });
    this.addBox(ctx, group, 14.4, 1.55, 0.4, mats.trioDarkGranite, 1.2, 3.75, -d / 2 - 0.15);
    this.addPlane(ctx, group, 14.0, 1.4, pakSargodhaMat, 1.2, 3.75, -d / 2 - 0.38, Math.PI);
    this.addBox(ctx, group, 13.4, 2.65, 0.24, mats.palmInteriorGlow, 1.2, 1.5, -d / 2 - 0.12, false);
  }
}
