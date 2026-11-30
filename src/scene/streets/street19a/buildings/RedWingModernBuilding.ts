import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 5. 5-Story Coral-Red Flared-Wing & Cobalt-Blue-Glass Modern Building (19A St Mid-South)
 * Framed by outward-flaring coral-red side wings, twin cobalt-blue vertical glass curtain strips,
 * recessed glass-railed balconies, arched roof hood, and leasing banner.
 *
 * Owns building-specific procedural signage:
 * - `red_wing_to_let_sign`
 */
export class RedWingModernBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_red_wing_building',
    name: '19A St Coral-Red Wing Modern Building',
    godotSlug: 'street19a_red_wing_building',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story modern silver-white apartment block framed by outward-flaring coral-red vertical side wings, twin continuous cobalt-blue reflective glass curtain strips, glass-railed recessed balconies, gently arched roof hood, TO LET 050 186 2100 portal banner, and boom garage.',
    position: { x: -90.0, y: 0, z: 217.5 },
    rotationY: 0,
    bounds: { x: 17.5, y: 19.5, z: 18.4 },
    focusCamera: { x: -116.5, y: 4.2, z: 217.5 },
    focusTarget: { x: -91.0, y: 8.0, z: 217.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    const redWingToLetSign = ctx.signage.getOrCreate('red_wing_to_let_sign', {
      width: 512,
      height: 128,
      roughness: 0.44,
      metalness: 0.04,
      draw: (rwCtx) => {
        rwCtx.fillStyle = '#d4c39c';
        rwCtx.fillRect(0, 0, 512, 128);
        rwCtx.fillStyle = '#1f2328';
        rwCtx.fillRect(10, 10, 74, 108);
        rwCtx.fillStyle = '#eab308';
        rwCtx.font = '800 22px sans-serif';
        rwCtx.textAlign = 'center';
        rwCtx.fillText('TO', 47, 56);
        rwCtx.fillText('LET', 47, 92);
        rwCtx.fillStyle = '#7c5d28';
        rwCtx.font = '700 28px sans-serif';
        rwCtx.textAlign = 'left';
        rwCtx.fillText('TO LET', 102, 46);
        rwCtx.textAlign = 'right';
        rwCtx.fillText('للإيجار', 492, 46);
        rwCtx.fillStyle = '#14171a';
        rwCtx.font = '900 50px monospace';
        rwCtx.textAlign = 'center';
        rwCtx.fillText('050 186 2100', 298, 102);
      },
    });

    const w = 17.2;
    const h = 19.0;
    const d = 18.0;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking 19A St

    // Ground dark-grey recessed podium + silver-white upper main shaft
    this.addBox(ctx, group, w - 0.4, 3.9, d - 0.4, mats.alNoorSlateBand, 0.2, 1.95, 0);
    this.addBox(ctx, group, w, h - 3.9, d, mats.alNoorWhiteCladding, 0, 3.9 + (h - 3.9) / 2, 0);

    // Outward-flaring coral-red side wings (North & South edges)
    const makeFlaredWing = (signZ: number): THREE.Mesh => {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0);
      shape.lineTo(signZ * 1.15, 0);
      shape.lineTo(signZ * 2.15, h + 1.25);
      shape.lineTo(0, h + 0.55);
      shape.closePath();
      const geo = ctx.geometries.trackUnique(
        new THREE.ExtrudeGeometry(shape, { depth: 3.8, bevelEnabled: false }),
      );
      geo.rotateY(-Math.PI / 2);
      const mesh = new THREE.Mesh(geo, mats.coralRedWingCladding);
      mesh.position.set(fx + 2.8, 0, signZ * (hd - 0.65));
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      return mesh;
    };
    group.add(makeFlaredWing(-1));
    group.add(makeFlaredWing(1));
    this.addBox(ctx, group, 2.8, h + 0.4, 0.45, mats.coralRedWingCladding, fx + 1.2, (h + 0.4) / 2, -hd - 0.05);
    this.addBox(ctx, group, 2.8, h + 0.4, 0.45, mats.coralRedWingCladding, fx + 1.2, (h + 0.4) / 2, hd + 0.05);

    // Gentle curved silver-cream rooftop arch hood
    const hoodGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(8.6, 8.6, 1.8, 22, 1, false, Math.PI / 2 - 0.55, 1.1),
    );
    hoodGeo.rotateZ(Math.PI / 2);
    hoodGeo.scale(1, 0.25, 1);
    const hood = new THREE.Mesh(hoodGeo, mats.damasIvoryStucco);
    hood.position.set(fx + 0.2, h - 1.15, 0);
    hood.castShadow = true;
    group.add(hood);
    this.addBox(ctx, group, w + 0.3, 0.55, d + 0.2, mats.alNoorWhiteCladding, 0, h + 0.28, 0);

    // Ground floor: Left driveway + TO LET banner, Central glass lobby, Right boom garage
    this.addBox(ctx, group, 2.4, 2.75, 4.4, mats.trioDarkGranite, fx + 0.92, 1.375, -5.2, false);
    this.addPlane(ctx, group, 4.5, 1.05, redWingToLetSign, fx - 0.36, 3.34, -5.2, -Math.PI / 2);

    this.addBox(ctx, group, 1.8, 3.0, 4.2, mats.trioDarkGranite, fx + 0.7, 1.5, 0, false);
    this.addBox(ctx, group, 0.18, 2.35, 3.4, mats.alNoorCobaltGlass, fx + 0.02, 1.45, 0, false);
    this.addBox(ctx, group, 1.1, 0.34, 4.0, mats.fillerLimestone, fx - 0.28, 0.17, 0);

    this.addBox(ctx, group, 2.4, 3.1, 3.8, mats.trioDarkGranite, fx + 0.9, 1.55, 5.2, false);
    this.addBox(ctx, group, 0.24, 0.98, 0.24, mats.barrierRed, fx - 0.15, 0.49, 3.65);
    this.addBox(ctx, group, 0.08, 0.09, 3.1, mats.barrierWhite, fx - 0.15, 0.92, 5.2, false);
    this.addBox(ctx, group, 0.09, 0.095, 0.55, mats.barrierRed, fx - 0.15, 0.92, 4.6, false);
    this.addBox(ctx, group, 0.09, 0.095, 0.55, mats.barrierRed, fx - 0.15, 0.92, 5.8, false);

    // Twin full-height vertical cobalt-blue glass curtain strips
    for (const gz of [-4.6, 4.6]) {
      this.addBox(ctx, group, 0.45, h - 4.1, 2.65, mats.alNoorSlateBand, fx - 0.22, 4.1 + (h - 4.1) / 2, gz);
      this.addBox(ctx, group, 0.22, h - 4.6, 1.42, mats.alNoorCobaltGlass, fx - 0.4, 4.35 + (h - 4.6) / 2, gz, false);
    }

    // 4 Upper Residential Floors
    for (let f = 0; f < 4; f++) {
      const y = 5.6 + f * 3.25;

      this.addBox(ctx, group, 0.95, 0.34, d - 0.4, mats.alNoorWhiteCladding, fx - 0.32, y - 1.24, 0);

      this.addBox(ctx, group, 0.65, 2.35, 6.4, mats.damasIvoryStucco, fx + 0.22, y + 0.05, 0, false);
      this.addBox(ctx, group, 0.22, 1.85, 2.25, mats.trioBlueGlass, fx - 0.02, y + 0.08, -1.65, false);
      this.addBox(ctx, group, 0.22, 1.85, 2.25, mats.trioBlueGlass, fx - 0.02, y + 0.08, 1.65, false);
      this.addBox(ctx, group, 0.68, 2.95, 0.42, mats.alNoorWhiteCladding, fx - 0.18, y + 0.05, 0);
      this.addBox(ctx, group, 0.12, 0.88, 6.45, mats.emeraldBalconyGlass, fx - 0.72, y - 0.62, 0, false);
      this.addBox(ctx, group, 0.16, 0.08, 6.5, mats.chromeTrim, fx - 0.72, y - 0.16, 0, false);

      for (const oz of [-7.25, 7.25]) {
        this.addBox(ctx, group, 0.22, 1.75, 1.95, mats.trioBlueGlass, fx - 0.02, y + 0.08, oz, false);
        this.addBox(ctx, group, 0.12, 0.86, 2.55, mats.emeraldBalconyGlass, fx - 0.72, y - 0.62, oz, false);
        this.addBox(ctx, group, 0.16, 0.08, 2.6, mats.chromeTrim, fx - 0.72, y - 0.16, oz, false);
      }

      for (const wx of [-2.2, 2.4, 6.2]) {
        this.addBox(ctx, group, 1.8, 1.45, 0.2, mats.trioBlueGlass, wx, y + 0.1, -hd - 0.04, false);
        this.addBox(ctx, group, 1.8, 1.45, 0.2, mats.trioBlueGlass, wx, y + 0.1, hd + 0.04, false);
      }
    }

    // Low white privacy courtyard wall extending south + RTA sign
    this.addBox(ctx, group, 0.38, 2.2, 4.0, mats.alNoorWhiteCladding, fx - 0.12, 1.1, hd + 2.0);
    this.addBox(ctx, group, 0.45, 0.18, 4.1, mats.damasIvoryStucco, fx - 0.12, 2.25, hd + 2.0, false);
    const rtaSouth = ctx.furniture.createRtaParkingPost();
    rtaSouth.position.set(fx - 1.4, 0.18, hd + 2.7);
    rtaSouth.rotation.y = Math.PI / 2;
    group.add(rtaSouth);
  }
}
