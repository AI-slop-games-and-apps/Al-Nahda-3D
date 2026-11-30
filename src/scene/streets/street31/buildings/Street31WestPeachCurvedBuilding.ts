import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 8. West Street 31 4-Story Apricot-Peach & White Curved-Balcony Building
 * Spans Street 31 (East curved white-slab emerald-glass balconies + parking cutouts)
 * to 19A St (symmetrical central arched pediment with peach keystone, circular medallions & white colonnade).
 */
export class Street31WestPeachCurvedBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street31_west_peach_curved_building',
    name: '31 St West Apricot-Peach Curved Building',
    godotSlug: 'street31_west_peach_curved_building',
    street: 'street31',
    category: 'building',
    summary:
      '4-story warm apricot-peach residential block between Al Wadi Residence and Wasl Building featuring a symmetrical 19A St facade with central sweeping curved white-slab emerald-glass balconies, semicircular white arched pediment with peach keystone, circular medallion window flanks, and open white colonnade.',
    position: { x: -86.7, y: 0, z: 34.2 },
    rotationY: -0.04,
    bounds: { x: 19.8, y: 16.5, z: 15.6 },
    focusCamera: { x: -112.0, y: 4.2, z: 36.0 },
    focusTarget: { x: -87.0, y: 7.5, z: 34.2 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;
    const w = 19.6;
    const h = 14.6;
    const d = 15.6;
    const hw = w / 2;
    const hd = d / 2;
    const fx = hw; // East face overlooking Street 31

    // Ground floor warm apricot-peach plinth + 3 upper residential stories
    this.addBox(ctx, group, w, h, d, mats.apricotPeachStucco, 0, h / 2, 0);

    // Crisp white top roof parapet cornice band
    this.addBox(ctx, group, w + 0.48, 0.62, d + 0.48, mats.apricotPeachStucco, 0, h + 0.31, 0);
    this.addBox(ctx, group, w + 0.56, 0.16, d + 0.56, mats.alNoorWhiteCladding, 0, h + 0.58, 0, false);

    // Ground Floor East (+X Street 31): 3 open rectangular parking cutouts with white SUV inside middle cutout
    for (const [idx, cz] of [0.1, 2.75, 5.2].entries()) {
      this.addBox(ctx, group, 0.28, 2.1, 2.15, mats.fillerLimestone, fx + 0.02, 1.85, cz, false);
      this.addBox(ctx, group, 1.4, 1.86, 1.9, mats.trioDarkGranite, fx - 0.52, 1.85, cz, false);
      if (idx === 1) {
        this.addBox(ctx, group, 0.95, 0.84, 1.45, mats.carWhite, fx - 0.35, 1.38, cz + 0.1, false);
        this.addBox(ctx, group, 0.82, 0.42, 1.3, mats.carGlass, fx - 0.46, 1.9, cz + 0.1, false);
      }
    }
    this.addBox(ctx, group, 0.32, 1.35, 3.2, mats.trioDarkGranite, fx - 0.02, 2.55, -4.6, false);
    this.addBox(ctx, group, 0.42, 0.18, 4.4, mats.alNoorWhiteCladding, fx + 0.08, 3.88, -4.6, false);
    this.addBox(ctx, group, 0.18, 2.45, 1.45, mats.louverDoor, fx + 0.05, 1.25, 6.65, false);

    // North-East Stepped Corner Balconies (floors 2, 3, 4)
    const plantGeoSmall = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.42, 0));
    const plantGeoMed = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.45, 0));
    for (let f = 0; f < 3; f++) {
      const y = 5.45 + f * 3.1;

      this.addBox(ctx, group, 2.4, 0.46, 4.6, mats.apricotPeachStucco, fx + 0.45, y - 1.22, -4.7);
      this.addCylinder(
        ctx,
        group,
        0.25,
        0.25,
        3.05,
        mats.alNoorWhiteCladding,
        fx + 1.25,
        y + 0.1,
        -6.55,
        12,
        true,
      );
      this.addBox(ctx, group, 0.1, 0.92, 4.45, mats.emeraldBalconyGlass, fx + 1.58, y - 0.54, -4.7, false);
      this.addBox(ctx, group, 0.12, 0.08, 4.5, mats.chromeTrim, fx + 1.58, y - 0.06, -4.7, false);
      this.addBox(ctx, group, 2.25, 0.92, 0.1, mats.emeraldBalconyGlass, fx + 0.48, y - 0.54, -6.95, false);
      this.addBox(ctx, group, 2.3, 0.08, 0.12, mats.chromeTrim, fx + 0.48, y - 0.06, -6.95, false);
      this.addBox(ctx, group, 0.22, 1.82, 3.2, mats.damasWindowGreen, fx + 0.04, y + 0.18, -4.5, false);

      const plant = new THREE.Mesh(
        plantGeoSmall,
        f % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
      );
      plant.position.set(fx + 0.98, y - 0.35, -3.6);
      group.add(plant);
    }

    // South-East Sweeping Curved White-Slab Balconies
    const curveSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.2, 3.2, 0.56, 18, 1, false, 0, Math.PI),
    );
    const curveGrooveGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.23, 3.23, 0.08, 18, 1, false, 0, Math.PI),
    );
    const curveGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.12, 3.12, 0.94, 18, 1, true, 0, Math.PI),
    );
    const curveRailGeo = ctx.geometries.trackUnique(
      new THREE.TorusGeometry(3.14, 0.045, 8, 20, Math.PI),
    );
    const curvedZ = 2.6;

    for (let f = 0; f < 3; f++) {
      const y = 5.45 + f * 3.1;

      const slab = new THREE.Mesh(curveSlabGeo, mats.alNoorWhiteCladding);
      slab.position.set(fx - 1.15, y - 1.22, curvedZ);
      slab.castShadow = true;
      group.add(slab);

      const groove = new THREE.Mesh(curveGrooveGeo, mats.apricotPeachStucco);
      groove.position.set(fx - 1.15, y - 1.22, curvedZ);
      group.add(groove);

      const glass = new THREE.Mesh(curveGlassGeo, mats.emeraldBalconyGlass);
      glass.position.set(fx - 1.15, y - 0.48, curvedZ);
      group.add(glass);

      const rail = new THREE.Mesh(curveRailGeo, mats.chromeTrim);
      rail.rotation.x = Math.PI / 2;
      rail.rotation.z = -Math.PI / 2;
      rail.position.set(fx - 1.15, y + 0.0, curvedZ);
      group.add(rail);

      this.addBox(ctx, group, 0.22, 1.85, 4.4, mats.damasWindowGreen, fx + 0.04, y + 0.18, curvedZ, false);
      if (f < 2) {
        for (const pz of [1.2, 3.9]) {
          const bush = new THREE.Mesh(
            plantGeoMed,
            pz < 2 ? mats.treeFoliage : mats.treeFoliageLight,
          );
          bush.position.set(fx + 1.05, y - 0.3, pz);
          group.add(bush);
        }
      }
    }

    // Sweeping curved white top canopy crowning the SE curved balcony wing
    const crownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.25, 3.25, 0.85, 18, 1, false, 0, Math.PI),
    );
    const crown = new THREE.Mesh(crownGeo, mats.alNoorWhiteCladding);
    crown.position.set(fx - 1.15, h + 0.25, curvedZ);
    crown.castShadow = true;
    group.add(crown);
    this.addCylinder(
      ctx,
      group,
      0.25,
      0.25,
      3.05,
      mats.alNoorWhiteCladding,
      fx + 1.45,
      h - 1.5,
      curvedZ,
      12,
      false,
    );

    // North (-Z) and South (+Z) paired green-tinted windows
    for (let f = 0; f < 3; f++) {
      const y = 5.6 + f * 3.1;
      for (const wx of [-5.2, -1.6, 2.0, 5.2]) {
        this.addBox(ctx, group, 1.75, 1.48, 0.22, mats.damasWindowGreen, wx, y, -hd - 0.05, false);
        this.addBox(ctx, group, 1.75, 1.48, 0.22, mats.damasWindowGreen, wx, y, hd + 0.05, false);
      }
    }

    // === 19A ST WEST (-X) SYMMETRICAL FACADE ===
    const wfx = -hw;
    this.addBox(ctx, group, 2.2, 3.65, 6.2, mats.trioDarkGranite, wfx + 0.9, 1.82, 0, false);
    this.addBox(ctx, group, 0.18, 2.95, 4.4, mats.carGlass, wfx + 0.05, 1.65, 0, false);
    this.addBox(ctx, group, 2.0, 3.3, 3.4, mats.trioDarkGranite, wfx + 0.85, 1.65, 4.6, false);
    this.addBoomGateZ(ctx, group, wfx - 0.1, 1.05, 4.6, 2.9);
    this.addBox(ctx, group, 2.0, 3.3, 3.2, mats.trioDarkGranite, wfx + 0.85, 1.65, -4.6, false);
    for (const cz of [-7.45, -5.85, -3.05, 3.05, 5.85, 7.45]) {
      this.addBox(ctx, group, 0.56, 3.9, 0.56, mats.alNoorWhiteCladding, wfx - 0.35, 1.95, cz);
    }
    this.addBox(ctx, group, 1.5, 0.38, d + 0.6, mats.alNoorWhiteCladding, wfx - 0.32, 3.92, 0, false);

    // Center hero sweeping convex curved balconies
    const wCurveSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.35, 3.35, 0.52, 20, 1, false, Math.PI, Math.PI),
    );
    const wCurveGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.26, 3.26, 0.92, 20, 1, true, Math.PI, Math.PI),
    );
    const wCurveRailGeo = ctx.geometries.trackUnique(
      new THREE.TorusGeometry(3.28, 0.045, 8, 22, Math.PI),
    );
    for (let f = 0; f < 3; f++) {
      const y = 5.45 + f * 3.1;
      const slab = new THREE.Mesh(wCurveSlabGeo, mats.alNoorWhiteCladding);
      slab.position.set(wfx + 1.45, y - 1.22, 0);
      slab.castShadow = true;
      group.add(slab);
      const glass = new THREE.Mesh(wCurveGlassGeo, mats.emeraldBalconyGlass);
      glass.position.set(wfx + 1.45, y - 0.5, 0);
      group.add(glass);
      const rail = new THREE.Mesh(wCurveRailGeo, mats.chromeTrim);
      rail.rotation.x = Math.PI / 2;
      rail.rotation.z = Math.PI / 2;
      rail.position.set(wfx + 1.45, y - 0.02, 0);
      group.add(rail);
      this.addBox(ctx, group, 0.22, 1.85, 5.0, mats.damasWindowGreen, wfx - 0.04, y + 0.18, 0, false);
    }
    for (const cz of [-2.9, 2.9]) {
      this.addCylinder(
        ctx,
        group,
        0.24,
        0.24,
        3.15,
        mats.alNoorWhiteCladding,
        wfx - 0.45,
        h - 1.55,
        cz,
        12,
        true,
      );
    }

    // Semicircular white arched roof pediment with central peach-apricot keystone
    const peachArchShape = new THREE.Shape();
    peachArchShape.moveTo(-3.45, 0);
    peachArchShape.lineTo(3.45, 0);
    peachArchShape.lineTo(3.45, 0.45);
    peachArchShape.absarc(0, 0.45, 3.45, 0, Math.PI, false);
    peachArchShape.closePath();
    const peachArchGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(peachArchShape, { depth: 1.05, bevelEnabled: false }),
    );
    peachArchGeo.rotateY(-Math.PI / 2);
    const peachArch = new THREE.Mesh(peachArchGeo, mats.alNoorWhiteCladding);
    peachArch.position.set(wfx + 0.25, h - 0.1, 0);
    peachArch.castShadow = true;
    group.add(peachArch);
    this.addBox(ctx, group, 1.18, 0.95, 0.56, mats.apricotPeachStucco, wfx - 0.28, h + 3.55, 0);

    // Symmetrical inner flanks with circular medallions & floor-4 arched windows
    const archTopGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(0.84, 0.84, 0.26, 14, 1, false, 0, Math.PI),
    );
    for (const fzPos of [-4.65, 4.65]) {
      this.addBox(ctx, group, 0.24, 6.2, 1.85, mats.alNoorWhiteCladding, wfx - 0.06, 7.25, fzPos, false);
      for (const wy of [5.65, 8.75]) {
        this.addBox(ctx, group, 0.26, 1.55, 1.38, mats.damasWindowGreen, wfx - 0.12, wy, fzPos, false);
      }
      this.addBox(ctx, group, 0.28, 1.1, 1.48, mats.damasIvoryStucco, wfx - 0.12, 7.2, fzPos, false);
      const med = new THREE.Mesh(
        ctx.geometries.cylinder(0.42, 0.42, 0.12, 14),
        mats.apricotPeachStucco,
      );
      med.rotation.z = Math.PI / 2;
      med.position.set(wfx - 0.26, 7.2, fzPos);
      group.add(med);

      this.addBox(ctx, group, 0.26, 1.45, 1.68, mats.alNoorWhiteCladding, wfx - 0.06, 11.85, fzPos, false);
      this.addBox(ctx, group, 0.28, 1.15, 1.25, mats.damasWindowGreen, wfx - 0.12, 11.75, fzPos, false);
      const archTop = new THREE.Mesh(archTopGeo, mats.alNoorWhiteCladding);
      archTop.rotation.z = Math.PI / 2;
      archTop.position.set(wfx - 0.06, 12.55, fzPos);
      group.add(archTop);
    }

    // Symmetrical outer wings
    for (const side of [-1, 1]) {
      const oz = side * 6.75;
      this.addBox(
        ctx,
        group,
        0.62,
        h - 3.9,
        0.62,
        mats.alNoorWhiteCladding,
        wfx - 0.42,
        3.9 + (h - 3.9) / 2,
        side * 7.55,
      );
      for (let f = 0; f < 3; f++) {
        const y = 5.45 + f * 3.1;
        this.addBox(ctx, group, 1.35, 0.34, 2.05, mats.alNoorWhiteCladding, wfx - 0.38, y - 1.22, oz);
        this.addBox(ctx, group, 0.1, 0.88, 1.95, mats.emeraldBalconyGlass, wfx - 0.96, y - 0.56, oz, false);
        this.addBox(ctx, group, 0.12, 0.06, 1.98, mats.chromeTrim, wfx - 0.96, y - 0.08, oz, false);
        this.addBox(ctx, group, 0.22, 1.75, 1.75, mats.damasWindowGreen, wfx - 0.04, y + 0.16, oz, false);
      }
    }
  }

  private addBoomGateZ(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    zCenter: number,
    length = 3.4,
  ): void {
    const g = new THREE.Group();
    g.position.set(x, y, zCenter);
    this.addBox(ctx, g, 0.28, 1.08, 0.28, ctx.mats.barrierRed, 0, -0.5, -length / 2 - 0.14, false);
    const segs = 6;
    const segLen = length / segs;
    for (let i = 0; i < segs; i++) {
      this.addBox(
        ctx,
        g,
        0.1,
        0.12,
        segLen - 0.02,
        i % 2 === 0 ? ctx.mats.barrierRed : ctx.mats.barrierWhite,
        0,
        0,
        -length / 2 + (i + 0.5) * segLen,
        false,
      );
    }
    parent.add(g);
  }
}
