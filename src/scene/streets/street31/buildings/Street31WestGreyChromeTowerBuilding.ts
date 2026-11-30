import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 7. West Street 31 14-Story Cool Slate-Blue / Periwinkle Chrome-Ribbon Tower
 * Also presents the 19A St West front elevation of Rashid Al Bhakit Blue Building
 * (crisp white cladding, 2-story mirror-chrome podium, twin royal-blue glass strips, recessed curved blue balconies).
 */
export class Street31WestGreyChromeTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street31_west_grey_chrome_tower',
    name: '31 St West Cool-Slate Chrome Tower',
    godotSlug: 'street31_west_grey_chrome_tower',
    street: 'street31',
    category: 'building',
    summary:
      '14-story cool slate-blue/periwinkle residential tower on the West side of Street 31 south of the open sandy parking lot featuring a solid cool-grey compound wall, full-height reflective blue-glass ribbon, vertical cylindrical chrome pole, and chrome-banded bowed balconies.',
    position: { x: -82.5, y: 0, z: -13.2 },
    rotationY: -0.09,
    bounds: { x: 22.0, y: 43, z: 14.2 },
    focusCamera: { x: -57.5, y: 4.5, z: -26.0 },
    focusTarget: { x: -82.5, y: 15.0, z: -13.2 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 21.6;
    const h = 42.0;
    const d = 14.2;
    const hw = w / 2;
    const hd = d / 2;
    const fx = hw; // East face overlooking Street 31

    // Solid cool-grey / taupe ground podium & street-facing compound wall
    this.addBox(ctx, group, w + 0.4, 4.2, d + 0.4, mats.p531TaupeStucco, 0, 2.1, 0);
    for (const gy of [1.2, 2.4, 3.6, 4.18]) {
      this.addBox(ctx, group, w + 0.56, 0.08, d + 0.56, mats.alNoorSlateBand, 0, gy, 0, false);
    }
    this.addBox(ctx, group, 0.32, 3.0, 3.2, mats.trioDarkGranite, fx + 0.14, 1.5, 4.4, false);
    this.addBox(ctx, group, 0.24, 2.4, 2.8, mats.louverDoor, fx + 0.16, 1.4, -4.6, false);

    // Main 14-story cool slate-blue / periwinkle stucco tower shaft
    this.addBox(ctx, group, w, h - 4.2, d, mats.westSlateBlueStucco, 0, 4.2 + (h - 4.2) / 2, 0);

    // Full-height vertical reflective blue-glass curtain-wall ribbon on East (+X) Street 31 face
    const ribbonZ = -1.2;
    this.addBox(
      ctx,
      group,
      0.52,
      h - 4.4,
      3.6,
      mats.alNoorCobaltGlass,
      fx + 0.16,
      4.4 + (h - 4.4) / 2,
      ribbonZ,
      false,
    );
    for (const mz of [-3.05, 0.65]) {
      this.addBox(
        ctx,
        group,
        0.32,
        h - 4.2,
        0.16,
        mats.chromeTrim,
        fx + 0.32,
        4.4 + (h - 4.2) / 2,
        ribbonZ + mz,
        false,
      );
    }
    this.addCylinder(
      ctx,
      group,
      0.16,
      0.16,
      h - 3.6,
      mats.chromeTrim,
      fx + 0.78,
      4.2 + (h - 3.6) / 2,
      ribbonZ - 1.85,
      12,
      false,
    );

    // 12 upper residential floors
    const bowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.1, 2.1, 0.34, 14, 1, false, 0, Math.PI),
    );
    const bowChromeGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.14, 2.14, 0.14, 14, 1, false, 0, Math.PI),
    );
    const bowGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.05, 2.05, 0.92, 14, 1, true, 0, Math.PI),
    );

    for (let f = 0; f < 12; f++) {
      const y = 5.9 + f * 3.02;

      this.addBox(ctx, group, 0.56, 0.14, 3.7, mats.chromeTrim, fx + 0.24, y - 1.25, ribbonZ, false);

      for (const bz of [-4.8, 3.6]) {
        const slab = new THREE.Mesh(bowSlabGeo, mats.alNoorSlateBand);
        slab.position.set(fx - 0.7, y - 1.18, bz);
        slab.castShadow = true;
        group.add(slab);

        const band = new THREE.Mesh(bowChromeGeo, mats.chromeTrim);
        band.position.set(fx - 0.7, y - 1.18, bz);
        group.add(band);

        const rail = new THREE.Mesh(bowGlassGeo, mats.trioBlueGlass);
        rail.position.set(fx - 0.7, y - 0.56, bz);
        group.add(rail);

        const topBand = new THREE.Mesh(bowChromeGeo, mats.chromeTrim);
        topBand.position.set(fx - 0.7, y - 0.08, bz);
        group.add(topBand);

        this.addBox(ctx, group, 0.22, 1.75, 2.5, mats.alNoorCobaltGlass, fx + 0.05, y + 0.1, bz, false);
      }

      // North (-Z facing the open sandy parking lot)
      for (const wx of [-6.0, -3.2, 3.2, 6.0]) {
        this.addBox(ctx, group, 1.55, 1.48, 0.22, mats.alNoorCobaltGlass, wx, y + 0.1, -hd - 0.05, false);
      }
      this.addBox(ctx, group, 3.4, 0.3, 1.15, mats.alNoorSlateBand, 0, y - 1.15, -hd - 0.45);
      this.addBox(ctx, group, 3.3, 0.88, 0.14, mats.trioBlueGlass, 0, y - 0.56, -hd - 0.96, false);
      this.addBox(ctx, group, 3.35, 0.1, 0.16, mats.chromeTrim, 0, y - 0.08, -hd - 0.96, false);

      // South (+Z) tidy paired blue windows
      for (const wx of [-5.2, -1.2, 2.8, 6.0]) {
        this.addBox(ctx, group, 1.65, 1.45, 0.22, mats.alNoorCobaltGlass, wx, y + 0.1, hd + 0.05, false);
      }
    }

    // Periwinkle-blue North compound wall & South sloping garage ramp wall
    this.addBox(ctx, group, w + 1.8, 2.65, 0.45, mats.westSlateBlueStucco, 0, 1.32, -hd - 1.6);
    this.addBox(ctx, group, w + 2.0, 0.18, 0.58, mats.alNoorWhiteCladding, 0, 2.72, -hd - 1.6, false);
    this.addBox(ctx, group, w * 0.72, 2.1, 0.35, mats.westSlateBlueStucco, -1.8, 1.05, hd + 2.4);
    this.addBox(ctx, group, w * 0.72, 0.16, 2.2, mats.asphalt, -1.8, 0.12, hd + 1.15, false);

    // Rooftop slate-blue crown with twin chrome accent ribbons
    this.addBox(ctx, group, w + 0.6, 1.0, d + 0.6, mats.westSlateBlueStucco, 0, h + 0.5, 0);
    this.addBox(ctx, group, w + 0.74, 0.18, d + 0.74, mats.chromeTrim, 0, h + 0.95, 0, false);
    this.addBox(ctx, group, w * 0.48, 2.2, d * 0.45, mats.alNoorSlateBand, -1.2, h + 1.9, 0);

    // === 19A ST WEST (-X) FRONT ELEVATION OF RASHID AL BHAKIT BLUE BUILDING ===
    const wfx = -hw;
    this.addBox(ctx, group, 2.6, h - 4.0, d + 0.28, mats.alNoorWhiteCladding, wfx + 1.2, 4.0 + (h - 4.0) / 2, 0);
    this.addBox(ctx, group, 1.8, 1.85, d + 0.8, mats.alNoorWhiteCladding, wfx + 0.6, h + 0.92, 0);

    // Ground stone entrance plinth with stairs, handrails & louvered doors
    this.addBox(ctx, group, 0.42, 4.1, d + 0.48, mats.fillerLimestone, wfx - 0.12, 2.05, 0);
    this.addBox(ctx, group, 1.6, 3.25, 4.4, mats.trioDarkGranite, wfx + 0.5, 1.65, 0, false);
    for (let st = 0; st < 4; st++) {
      this.addBox(
        ctx,
        group,
        0.55 + st * 0.28,
        0.16,
        4.1,
        mats.alNoorSlateBand,
        wfx - 0.45 - st * 0.16,
        0.08 + (3 - st) * 0.15,
        0,
        false,
      );
    }
    for (const hz of [-1.85, 1.85]) {
      this.addBox(ctx, group, 1.3, 0.06, 0.06, mats.chromeTrim, wfx - 0.75, 1.05, hz, false);
      this.addBox(ctx, group, 0.06, 0.95, 0.06, mats.chromeTrim, wfx - 1.35, 0.55, hz, false);
    }
    this.addBox(ctx, group, 0.22, 2.55, 2.5, mats.louverDoor, wfx - 0.28, 1.42, -4.6, false);
    for (const binZ of [-8.2, -7.5]) {
      this.addBox(ctx, group, 0.55, 0.85, 0.55, mats.alNoorCobaltGlass, wfx - 0.55, 0.44, binZ, false);
    }

    // 2-story mirror-chrome banded glass podium
    this.addBox(ctx, group, 1.25, 6.2, d + 0.75, mats.alNoorCobaltGlass, wfx - 0.42, 7.25, 0);
    for (const cy of [4.25, 7.25, 10.35]) {
      this.addBox(ctx, group, 1.48, 0.74, d + 1.05, mats.chromeTrim, wfx - 0.48, cy, 0, false);
    }
    this.addCylinder(ctx, group, 0.32, 0.32, 6.6, mats.chromeTrim, wfx - 1.12, 7.45, 0, 14, false);
    const ringGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.46, 0.08, 8, 16));
    for (const ringY of [5.6, 7.25, 8.9]) {
      const ring = new THREE.Mesh(ringGeo, mats.chromeTrim);
      ring.rotation.x = Math.PI / 2;
      ring.position.set(wfx - 1.12, ringY, 0);
      group.add(ring);
    }

    // Twin full-height vertical reflective royal-blue glass curtain-wall strips
    for (const gz of [-4.25, 4.25]) {
      this.addBox(
        ctx,
        group,
        0.38,
        h - 10.2,
        2.75,
        mats.alNoorCobaltGlass,
        wfx - 0.14,
        10.5 + (h - 10.2) / 2,
        gz,
        false,
      );
      for (let f = 0; f < 10; f++) {
        this.addBox(ctx, group, 0.44, 0.12, 2.82, mats.alNoorWhiteCladding, wfx - 0.18, 12.0 + f * 3.02, gz, false);
      }
    }

    // Central recessed curved royal-blue balcony bay
    const cBlueSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.2, 2.2, 0.34, 14, 1, false, Math.PI, Math.PI),
    );
    const cBlueRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.18, 2.18, 0.86, 14, 1, true, Math.PI, Math.PI),
    );
    for (let f = 2; f < 12; f++) {
      const y = 5.9 + f * 3.02;
      const slab = new THREE.Mesh(cBlueSlabGeo, mats.alNoorWhiteCladding);
      slab.position.set(wfx + 1.35, y - 1.18, 0);
      slab.castShadow = true;
      group.add(slab);
      const blueRail = new THREE.Mesh(cBlueRailGeo, mats.alNoorCobaltGlass);
      blueRail.position.set(wfx + 1.35, y - 0.58, 0);
      group.add(blueRail);
      this.addBox(ctx, group, 0.24, 1.85, 3.6, mats.trioDarkGranite, wfx - 0.04, y + 0.12, 0, false);
    }
  }
}
