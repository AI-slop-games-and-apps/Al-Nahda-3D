import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { street24LocalToWorld } from '../../street24/centerline';

const WHITE_STEPPED_POS = street24LocalToWorld(-14.2, -21.5);

/**
 * White Stepped Substation Tower — Street 2 North Avenue (west of Al Noor Building 2).
 * 3-tier wedding-cake stepped off-white composite tile panel grid tower with
 * central charcoal-grey recessed balcony channel, rooftop drum, and under-podium louvered substation.
 */
export class WhiteSteppedTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'white_stepped_tower',
    name: 'White Stepped Substation Tower',
    godotSlug: 'white_stepped_tower',
    street: 'street2',
    category: 'building',
    summary:
      '13-story crisp white gridded residential tower with curved silver balconies, under-podium white louvered electrical substation, and barrier ramp.',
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
    const podiumH = 4.6;

    // Ground-floor dark under-podium car parking core + right-side perimeter columns
    this.addBox(ctx, group, w - 1.2, podiumH, d - 1.0, mats.trioDarkGranite, 0.5, podiumH / 2, -0.4);
    for (const px of [0.6, 4.8, 9.9]) {
      this.addBox(ctx, group, 1.1, podiumH, 1.1, mats.alNoorWhiteCladding, px, podiumH / 2, d / 2 - 0.55);
    }

    // White louvered electrical substation tucked cleanly under the front-left ground podium (flush with facade)
    this.addBox(ctx, group, 10.4, 4.4, 5.4, mats.alNoorWhiteCladding, -5.1, 2.2, d / 2 - 2.75);
    for (const lx of [-8.2, -5.1, -2.0]) {
      this.addBox(ctx, group, 2.3, 2.9, 0.2, mats.louverDoor, lx, 1.8, d / 2 + 0.02, false);
    }

    // Right-side concrete parking entrance apron & barrier gate tucked cleanly behind sidewalk
    this.addBox(ctx, group, 4.8, 0.24, 3.2, mats.compoundWallConcrete, 7.4, 0.12, d / 2 - 0.4);
    this.addBox(ctx, group, 0.35, 1.15, 0.35, mats.barrierRed, 5.2, 0.58, d / 2 + 0.35);
    this.addBox(ctx, group, 4.2, 0.09, 0.09, mats.barrierWhite, 7.4, 0.98, d / 2 + 0.35, false);

    // 3-tier wedding-cake stepped off-white panel-grid tower
    const tiers = [
      { y0: podiumH, floors: 4, tw: 21.4, td: 17.2 },
      { y0: podiumH + 11.6, floors: 4, tw: 19.8, td: 16.0 },
      { y0: podiumH + 23.2, floors: 4, tw: 17.6, td: 14.6 },
    ];

    for (const tier of tiers) {
      const th = tier.floors * 2.9;
      const midY = tier.y0 + th / 2;
      const fz = tier.td / 2 - 0.3;

      this.addBox(ctx, group, tier.tw, th, tier.td, mats.alNoorTileGrid, 0, midY, -0.3);
      this.addBox(ctx, group, tier.tw + 0.45, 0.38, tier.td + 0.45, mats.alNoorWhiteCladding, 0, tier.y0 + th, -0.3);
      this.addBox(ctx, group, 5.4, th - 0.1, 0.48, mats.trioAluminum, 0, midY, fz - 0.06, false);

      for (let f = 0; f < tier.floors; f++) {
        const y = tier.y0 + f * 2.9 + 1.45;
        this.addBox(ctx, group, 5.2, 0.24, 0.95, mats.alNoorSlateBand, 0, y - 1.15, fz + 0.25, false);
        this.addBox(ctx, group, 5.1, 0.85, 0.1, mats.darkIronLattice, 0, y - 0.62, fz + 0.66, false);
        this.addBox(ctx, group, 4.2, 1.55, 0.2, mats.trioBlueGlass, 0, y + 0.1, fz + 0.08, false);

        const outerX = tier.tw / 2 - 1.9;
        const innerX = 4.6;
        for (const wx of [-outerX, -innerX, innerX, outerX]) {
          this.addBox(ctx, group, 1.55, 1.45, 0.2, mats.trioBlueGlass, wx, y + 0.05, fz + 0.06, false);
          this.addBox(ctx, group, 1.55, 1.45, 0.2, mats.trioBlueGlass, wx, y + 0.05, -tier.td / 2 - 0.36, false);
        }

        for (const sx of [-1, 1]) {
          for (const sz of [-4.2, -1.0, 2.2, 5.0]) {
            this.addBox(ctx, group, 0.2, 1.35, 1.75, mats.trioBlueGlass, sx * (tier.tw / 2 + 0.05), y + 0.05, sz, false);
          }
        }
      }
    }

    // Rooftop mechanical crown, circular penthouse drum & dramatic sloped triangular Amman St spire
    const roofY = podiumH + 34.8;
    this.addBox(ctx, group, 18.0, 0.9, 15.0, mats.alNoorWhiteCladding, 0, roofY + 0.45, -0.3);
    this.addCylinder(ctx, group, 4.6, 4.6, 2.8, mats.alNoorTileGrid, -1.2, roofY + 2.2, -1.0, 20);
    this.addBox(ctx, group, 7.2, 2.9, 6.4, mats.alNoorWhiteCladding, 3.2, roofY + 2.25, -1.2);

    // Signature sloped triangular rooftop spire facing Amman St
    const spireShape = new THREE.Shape();
    spireShape.moveTo(-7.8, 0);
    spireShape.lineTo(7.8, 0);
    spireShape.lineTo(-4.8, 7.8);
    spireShape.closePath();
    const spireGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(spireShape, { depth: 1.4, bevelEnabled: false }),
    );
    const spireMesh = new THREE.Mesh(spireGeo, mats.alNoorWhiteCladding);
    spireMesh.position.set(0, roofY + 0.8, -7.8);
    spireMesh.castShadow = true;
    group.add(spireMesh);

    // Cobalt-blue horizontal architectural spandrel bands & lower curved blue-glass bay on North (-z) Amman St face
    for (let b = 0; b < 11; b++) {
      const by = podiumH + 2.2 + b * 3.0;
      const bw = b < 4 ? 21.5 : b < 8 ? 19.9 : 17.7;
      const bz = b < 4 ? -8.98 : b < 8 ? -8.38 : -7.68;
      this.addBox(ctx, group, bw, 0.72, 0.22, mats.alNoorCobaltGlass, 0, by, bz, false);
    }

    // Lower curved reflective blue-glass bay on North (-z) & West (-x) corner
    const northGlassCurveGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.8, 3.8, 12.6, 18, 1, false, Math.PI * 0.55, Math.PI * 0.9),
    );
    const northGlassCurve = new THREE.Mesh(northGlassCurveGeo, mats.alNoorCobaltGlass);
    northGlassCurve.position.set(-4.2, podiumH + 6.4, -7.6);
    group.add(northGlassCurve);

    const westGlassCurveGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.4, 3.4, 24.0, 18, 1, false, Math.PI, Math.PI),
    );
    const westGlassCurve = new THREE.Mesh(westGlassCurveGeo, mats.alNoorCobaltGlass);
    westGlassCurve.position.set(-10.1, podiumH + 12.2, -0.8);
    group.add(westGlassCurve);

    // Ground-floor Amman St (-z) storefront: bright green PAK SARGODHA RESTAURANT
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
    this.addBox(ctx, group, 14.4, 1.55, 0.4, mats.trioDarkGranite, 1.2, 3.85, -d / 2 - 0.15);
    this.addPlane(ctx, group, 14.0, 1.4, pakSargodhaMat, 1.2, 3.85, -d / 2 - 0.38, Math.PI);
    this.addBox(ctx, group, 13.4, 2.75, 0.24, mats.palmInteriorGlow, 1.2, 1.55, -d / 2 - 0.12, false);
  }
}
