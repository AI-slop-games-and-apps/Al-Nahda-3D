import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

const WORLD_POS = { x: -824.36, z: -360.62 };
const FOCUS_CAM = { x: -818.0, z: -428.0 };
const FOCUS_TGT = { x: WORLD_POS.x, z: -378.0 };

/**
 * 3-story Karachi Darbar Corner Building immediately west of 7A St along Amman St (D97).
 * Rebuilt natively at 1:1 OSM scale (30.12 m × 61.58 m × 14.8 m, uniformScale = 1):
 * - Warm mocha-sandstone G+2 residential & restaurant corner block matching the Street View facade:
 *   - East (+X) slightly stepped-back wing with 3-bay recessed open balcony loggia & curved semicircular rooftop pediment crest
 *   - Center flat sand-beige wall with paired dark-blue horizontal windows & narrow balcony slit
 *   - West (-X) corner projecting piers framing twin stacked recessed balconies with crisp white horizontal railings
 *     and tall stainless kitchen exhaust flues rising cleanly along the corner
 * - Ground-floor vibrant crimson-red scalloped KARACHI DARBAR / كراتشي دربار canopy with twin ornate
 *   teal-and-gold Islamic arch medallions, white roof rail trim, and East 7A St Chai Line wrap signage
 */
export class AmmanKarachiDarbarBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'amman_karachi_darbar',
    name: 'Karachi Darbar Building (7A St Corner)',
    godotSlug: 'amman_karachi_darbar',
    street: 'street24',
    category: 'building',
    summary:
      '1:1 3-story warm sandstone corner building west of 7A St on Amman St (D97) featuring the curved East rooftop pediment, recessed corner balconies, stainless flues, and crimson-and-gold Karachi Darbar restaurant canopy.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.1086,
    bounds: { x: 30.12, y: 15.0, z: 61.58 },
    focusCamera: { x: FOCUS_CAM.x, y: 9.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 6.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 30.12;
    const d = 61.58;
    const h = 12.6;
    const hw = w * 0.5; // 15.06
    const hd = d * 0.5; // 30.79

    // 1. Main G+2 warm sandstone-mocha stucco massing spanning the full OSM plot depth
    this.addBox(ctx, group, w, h, d, m.p531TaupeStucco, 0, h * 0.5, 0);
    // Crisp top sand-beige parapet coping around the full perimeter
    this.addBox(ctx, group, w + 0.3, 0.55, d + 0.3, m.p557SandBeige, 0, h + 0.25, 0);
    // Perimeter roof parapet wall
    this.addBox(ctx, group, w, 0.9, 0.45, m.p531TaupeStucco, 0, h + 0.75, hd - 0.22);
    this.addBox(ctx, group, 0.45, 0.9, d, m.p531TaupeStucco, hw - 0.22, h + 0.75, 0);
    this.addBox(ctx, group, 0.45, 0.9, d, m.p531TaupeStucco, -hw + 0.22, h + 0.75, 0);

    // 2. Front (North, -Z) stepped parapet & signature sculpted curved semicircular pediment on the East (+X) wing
    this.addBox(ctx, group, w, 1.0, 0.55, m.p531TaupeStucco, 0, h + 0.8, -hd + 0.28);
    // East wing arched crest (centered at x = +8.8)
    const pedimentShape = new THREE.Shape();
    pedimentShape.moveTo(-5.8, 0);
    pedimentShape.lineTo(5.8, 0);
    pedimentShape.lineTo(5.8, 0.75);
    pedimentShape.lineTo(3.2, 0.75);
    pedimentShape.absarc(0, 0.75, 3.2, 0, Math.PI, false);
    pedimentShape.lineTo(-5.8, 0.75);
    pedimentShape.closePath();
    const pedimentGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(pedimentShape, { depth: 0.58, bevelEnabled: false, curveSegments: 20 }),
    );
    const pedimentMesh = new THREE.Mesh(pedimentGeo, m.p531TaupeStucco);
    pedimentMesh.position.set(8.8, h + 0.8, -hd);
    pedimentMesh.castShadow = true;
    pedimentMesh.receiveShadow = true;
    group.add(pedimentMesh);

    // 3. Upper 2 floors (y = 4.6..12.4) matching the exact 3-zone North facade from Street View
    for (const fy of [5.8, 9.4]) {
      // Zone A (East / Left, x = +3.8..+14.2): 3-bay recessed open balcony loggia
      this.addBox(ctx, group, 10.0, 2.55, 0.9, m.p531BrownStone, 9.0, fy + 0.2, -hd + 0.28);
      for (const bx of [5.8, 9.0, 12.2]) {
        this.addBox(ctx, group, 2.4, 1.85, 0.18, m.jawaherBlueGlass, bx, fy + 0.35, -hd + 0.62);
      }
      // Continuous sand-beige balcony slab & horizontal railing bars
      this.addBox(ctx, group, 10.4, 0.26, 0.95, m.p557SandBeige, 9.0, fy - 0.95, -hd - 0.15);
      this.addBox(ctx, group, 10.2, 0.88, 0.14, m.alNoorWhiteCladding, 9.0, fy - 0.42, -hd - 0.52);

      // Zone B (Center, x = +3.0..-5.8): flat sand-beige wall with 2 paired rectangular blue-grey windows + recessed balcony strip
      for (const wx of [1.2, -1.6]) {
        this.addBox(ctx, group, 2.05, 1.75, 0.18, m.jawaherBlueGlass, wx, fy + 0.2, -hd - 0.04);
        this.addBox(ctx, group, 2.25, 0.18, 0.26, m.p557SandBeige, wx, fy - 0.72, -hd - 0.08);
        this.addBox(ctx, group, 0.12, 1.75, 0.22, m.trioAluminum, wx, fy + 0.2, -hd - 0.08);
      }
      // Narrow balcony recess between center windows and West corner piers
      this.addBox(ctx, group, 2.4, 2.55, 0.85, m.p531BrownStone, -4.6, fy + 0.2, -hd + 0.25);
      this.addBox(ctx, group, 2.3, 0.86, 0.14, m.alNoorWhiteCladding, -4.6, fy - 0.44, -hd - 0.16);

      // Zone C (West / Right corner, x = -6.5..-14.6): twin columns of recessed corner balconies framed by bold piers
      for (const bx of [-8.8, -12.6]) {
        this.addBox(ctx, group, 2.8, 2.6, 1.1, m.p531BrownStone, bx, fy + 0.2, -hd + 0.32);
        this.addBox(ctx, group, 2.2, 1.9, 0.18, m.jawaherBlueGlass, bx, fy + 0.35, -hd + 0.75);
        this.addBox(ctx, group, 2.9, 0.24, 0.95, m.p557SandBeige, bx, fy - 0.95, -hd - 0.12);
        // Horizontal white railing bars
        this.addBox(ctx, group, 2.8, 0.92, 0.14, m.alNoorWhiteCladding, bx, fy - 0.42, -hd - 0.48);
        this.addBox(ctx, group, 2.8, 0.12, 0.18, m.p531BrownStone, bx, fy - 0.22, -hd - 0.52);
      }
    }

    // Projecting vertical architectural piers framing the North facade bays
    for (const px of [hw - 0.45, 10.6, 7.4, 3.6, -6.7, -10.7, -hw + 0.45]) {
      this.addBox(ctx, group, 0.82, h - 4.4, 0.65, m.p531TaupeStucco, px, 4.5 + (h - 4.4) * 0.5, -hd - 0.14);
    }

    // Tall stainless-steel kitchen exhaust chimney flues along the West (-X) corner (signature detail in Street View!)
    for (const fx of [-hw + 0.75, -hw + 1.55]) {
      this.addCylinder(ctx, group, 0.22, 0.22, h + 1.4, m.chromeTrim, fx, (h + 1.4) * 0.5, -hd - 0.46, 10);
    }

    // 4. Long East (+X, 7A St) and West (-X, Steps Clinic alley) flanks spanning the full 61.58 m depth
    for (const fy of [5.8, 9.4]) {
      for (let wz = -hd + 4.5; wz <= hd - 4.5; wz += 5.2) {
        // East flank windows
        this.addBox(ctx, group, 0.2, 1.75, 2.4, m.jawaherBlueGlass, hw + 0.02, fy + 0.2, wz);
        this.addBox(ctx, group, 0.28, 0.18, 2.6, m.p557SandBeige, hw + 0.06, fy - 0.72, wz);
        // West flank windows
        this.addBox(ctx, group, 0.2, 1.75, 2.4, m.jawaherBlueGlass, -hw - 0.02, fy + 0.2, wz);
        this.addBox(ctx, group, 0.28, 0.18, 2.6, m.p557SandBeige, -hw - 0.06, fy - 0.72, wz);
      }
      // Rear South (+Z) wall windows
      for (let wx = -hw + 3.8; wx <= hw - 3.8; wx += 4.5) {
        this.addBox(ctx, group, 2.3, 1.7, 0.2, m.jawaherBlueGlass, wx, fy + 0.2, hd + 0.02);
      }
    }

    // Ground-floor side retail & service bays along East (+X) 7A St
    for (let wz = -hd + 5.0; wz <= hd - 5.0; wz += 6.2) {
      this.addBox(ctx, group, 0.22, 2.7, 4.2, m.sapphireCurtainWall, hw + 0.03, 1.55, wz);
    }

    // 5. Ground-floor KARACHI DARBAR crimson-red projecting canopy, ornate Islamic arch medallions & storefronts
    this.addBox(ctx, group, w + 0.4, 4.3, 1.2, m.trioDarkGranite, 0, 2.15, -hd - 0.1);
    // Projecting crimson canopy body & crisp white decorative top trim rail
    this.addBox(ctx, group, w + 0.9, 1.35, 1.55, m.alWadiTerracottaStone, 0, 3.85, -hd - 0.62);
    this.addBox(ctx, group, w + 1.05, 0.22, 1.68, m.alNoorWhiteCladding, 0, 4.58, -hd - 0.64);

    // Twin projecting ornamental teal-and-gold Islamic arch crest medallions mounted on the canopy fascia
    for (const mx of [4.8, -5.8]) {
      this.addBox(ctx, group, 2.0, 2.1, 0.26, m.damasRoofTileGreen, mx, 4.15, -hd - 1.34);
      this.addBox(ctx, group, 1.5, 1.6, 0.3, m.excavatorYellow, mx, 4.15, -hd - 1.38);
      this.addBox(ctx, group, 1.1, 1.2, 0.34, m.damasRoofTileGreen, mx, 4.15, -hd - 1.42);
    }

    const karachiSign = ctx.signage.getOrCreate('amman_karachi_darbar_front_v2', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c) => {
        // Left (+X = East): dark Chai Line bay, then iconic crimson-red Karachi Darbar canopy across center & West
        c.fillStyle = '#292524';
        c.fillRect(0, 0, 175, 192);
        c.fillStyle = '#b91c1c';
        c.fillRect(175, 0, 849, 192);

        // Crisp top white & bottom gold trim bands
        c.fillStyle = '#f8fafc';
        c.fillRect(175, 0, 849, 14);
        c.fillStyle = '#fbbf24';
        c.fillRect(175, 176, 849, 12);

        // Subtle green decorative arch inserts behind the text
        c.fillStyle = '#15803d';
        c.fillRect(425, 24, 245, 140);
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 5;
        c.strokeRect(428, 27, 239, 134);

        c.textAlign = 'center';
        c.textBaseline = 'middle';

        // Far Left: CHAI LINE
        c.fillStyle = '#fde68a';
        c.font = '900 30px sans-serif';
        c.fillText('CHAI LINE', 88, 86);
        c.fillStyle = '#d6d3d1';
        c.font = '700 16px sans-serif';
        c.fillText('CAFETERIA', 88, 128);

        // Left-Center: KARACHI DARBAR
        c.fillStyle = '#ffffff';
        c.font = '900 34px sans-serif';
        c.fillText('KARACHI DARBAR', 300, 82);
        c.fillStyle = '#fde68a';
        c.font = '700 18px sans-serif';
        c.fillText('RESTAURANT', 300, 128);

        // Center Arabic panel
        c.fillStyle = '#ffffff';
        c.font = '900 50px sans-serif';
        c.fillText('كراتشي دربار', 548, 96);

        // Right (-X = West): KARACHI DARBAR
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.fillText('KARACHI DARBAR', 848, 82);
        c.fillStyle = '#bbf7d0';
        c.font = '700 20px sans-serif';
        c.fillText('EST. 1973 • AL NAHDA', 848, 130);
      },
    });
    this.addPlane(ctx, group, w + 0.7, 1.38, karachiSign, 0, 3.84, -hd - 1.44, Math.PI);

    // East (+X, 7A St corner) wrap sign
    const eastSign = ctx.signage.getOrCreate('amman_karachi_darbar_east_v2', {
      width: 512,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.78,
      draw: (c) => {
        c.fillStyle = '#991b1b';
        c.fillRect(0, 0, 512, 128);
        c.strokeStyle = '#fbbf24';
        c.lineWidth = 6;
        c.strokeRect(6, 6, 500, 116);
        c.fillStyle = '#fef08a';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('CHAI LINE • KARACHI DARBAR', 256, 64);
      },
    });
    this.addPlane(ctx, group, 18.0, 1.3, eastSign, hw + 0.24, 3.84, -hd + 10.0, Math.PI / 2);

    // Ground-floor illuminated restaurant windows & green lower wainscoting on West bay
    for (const gx of [11.5, 6.5, 1.5, -3.5, -8.5, -12.6]) {
      this.addBox(ctx, group, 3.9, 2.5, 0.18, m.sapphireCurtainWall, gx, 1.45, -hd - 0.74);
    }
    // Signature green lower service panel on the far West restaurant bay
    this.addBox(ctx, group, 5.2, 1.25, 0.22, m.damasRoofTileGreen, -11.4, 1.15, -hd - 0.8);

    // Rooftop mechanical room & HVAC condensers
    this.addBox(ctx, group, 7.5, 2.0, 6.8, m.rooftopConcrete, 2.0, h + 1.0, -4.0);
    this.addBox(ctx, group, 6.2, 1.8, 5.5, m.rooftopConcrete, -4.0, h + 0.9, 14.0);
    for (const ax of [-6.0, 4.0, 9.0]) {
      this.addBox(ctx, group, 1.8, 1.2, 1.8, m.acCondenserUnit, ax, h + 0.6, 5.0);
    }
  }
}
