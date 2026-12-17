import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 8. 19A St / West Street 31 4-Story Apricot-Peach Curved-Balcony Building (OSM Way 377464287).
 * Built natively at 1:1 real-world OSM dimensions (47.72 m × 22.96 m × 15.6 m)
 * positioned between Al Wadi Residence (North) and Wasl Building / Nahda Gardens (South).
 *
 * 19A Street (-X) photo-verified details (Dec 2025 — photos 01-22-34, 01-22-29, 01-22-25, 01-22-20):
 * - Symmetrical central wide sweeping curved balconies (true circular white slabs + emerald-teal glass railings)
 * - Flanked by vertical white-framed window columns with decorative circular-medallion & X-cross diamond spandrels + arched top windows
 * - Central white-pillared recessed glass lobby entrance with warm travertine inner walls & potted plants on forecourt
 * - Wide open drive-through parking portals on both north & south sides with striped barrier arms
 * - Low apricot-peach perimeter compound walls topped with dark timber trellis pergolas on both north & south driveway flanks
 */
export class Street31WestPeachCurvedBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street31_west_peach_curved_building',
    name: '19A St / 31 St Apricot-Peach Curved-Balcony Building',
    godotSlug: 'street31_west_peach_curved_building',
    street: 'street31',
    category: 'building',
    summary:
      '4-story warm apricot-peach residential block (47.72 m × 22.96 m OSM footprint) between Al Wadi Residence and Nahda Gardens featuring wide sweeping curved white-slab balconies with emerald glass railings, circular-medallion & cross-diamond spandrel flanks, central white-pillared lobby with potted plants, and dual drive-through parking portals.',
    position: { x: -151.7, y: 0, z: 69.18 },
    rotationY: 6.2986,
    bounds: { x: 47.72, y: 16.5, z: 22.96 },
    focusCamera: { x: -194.0, y: 7.5, z: 69.2 },
    focusTarget: { x: -151.7, y: 7.5, z: 69.18 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Exact 1:1 OSM dimensions: 47.72 m (E-W) × 22.96 m (N-S) × 15.2 m (G + 3 residential floors)
    const w = 47.72;
    const h = 15.2;
    const d = 22.96;
    const hw = w / 2; // 23.86
    const hd = d / 2; // 11.48
    const fx = hw; // East (+X) Street 31 face
    const wfx = -hw; // West (-X) 19A Street face

    // Main warm apricot-peach building volume
    this.addBox(ctx, group, w, h, d, mats.apricotPeachStucco, 0, h / 2, 0);

    // Crisp white top roof parapet cornice band
    this.addBox(ctx, group, w + 0.5, 0.65, d + 0.5, mats.apricotPeachStucco, 0, h + 0.32, 0);
    this.addBox(ctx, group, w + 0.6, 0.18, d + 0.6, mats.alNoorWhiteCladding, 0, h + 0.62, 0, false);

    // === EAST (+X) STREET 31 ELEVATION ===
    for (const [idx, cz] of [-0.6, 2.8, 6.2].entries()) {
      this.addBox(ctx, group, 0.3, 2.2, 2.6, mats.fillerLimestone, fx + 0.02, 1.9, cz, false);
      this.addBox(ctx, group, 1.6, 1.95, 2.35, mats.trioDarkGranite, fx - 0.6, 1.9, cz, false);
      if (idx === 1) {
        this.addBox(ctx, group, 1.05, 0.88, 1.6, mats.carWhite, fx - 0.35, 1.4, cz + 0.1, false);
        this.addBox(ctx, group, 0.88, 0.44, 1.4, mats.carGlass, fx - 0.46, 1.94, cz + 0.1, false);
      }
    }
    this.addBox(ctx, group, 0.34, 1.45, 3.8, mats.trioDarkGranite, fx - 0.02, 2.6, -6.2, false);
    this.addBox(ctx, group, 0.44, 0.2, 5.2, mats.alNoorWhiteCladding, fx + 0.08, 3.95, -6.2, false);
    this.addBox(ctx, group, 0.2, 2.55, 1.8, mats.louverDoor, fx + 0.06, 1.3, 9.2, false);

    const plantGeoSmall = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.42, 0));
    const plantGeoMed = ctx.geometries.trackUnique(new THREE.DodecahedronGeometry(0.48, 0));

    // North-East Stepped Corner Balconies (Street 31)
    for (let f = 0; f < 3; f++) {
      const y = 5.6 + f * 3.2;
      this.addBox(ctx, group, 2.4, 0.48, 5.8, mats.apricotPeachStucco, fx + 0.45, y - 1.24, -6.4);
      this.addCylinder(ctx, group, 0.26, 0.26, 3.15, mats.alNoorWhiteCladding, fx + 1.25, y + 0.1, -9.0, 12, true);
      this.addBox(ctx, group, 0.1, 0.94, 5.6, mats.emeraldBalconyGlass, fx + 1.58, y - 0.56, -6.4, false);
      this.addBox(ctx, group, 0.12, 0.08, 5.65, mats.chromeTrim, fx + 1.58, y - 0.06, -6.4, false);
      this.addBox(ctx, group, 2.25, 0.94, 0.1, mats.emeraldBalconyGlass, fx + 0.48, y - 0.56, -9.25, false);
      this.addBox(ctx, group, 2.3, 0.08, 0.12, mats.chromeTrim, fx + 0.48, y - 0.06, -9.25, false);
      this.addBox(ctx, group, 0.22, 1.85, 4.0, mats.damasWindowGreen, fx + 0.04, y + 0.18, -6.2, false);

      const plant = new THREE.Mesh(plantGeoSmall, f % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight);
      plant.position.set(fx + 0.98, y - 0.35, -4.8);
      group.add(plant);
    }

    // South-East Sweeping Curved White-Slab Balconies (Street 31)
    const curveSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.8, 3.8, 0.56, 22, 1, false, 0, Math.PI),
    );
    const curveGrooveGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.84, 3.84, 0.08, 22, 1, false, 0, Math.PI),
    );
    const curveGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.72, 3.72, 0.96, 22, 1, true, 0, Math.PI),
    );
    const curveRailGeo = ctx.geometries.trackUnique(
      new THREE.TorusGeometry(3.74, 0.048, 8, 24, Math.PI),
    );
    const curvedZ = 3.2;

    for (let f = 0; f < 3; f++) {
      const y = 5.6 + f * 3.2;
      const slab = new THREE.Mesh(curveSlabGeo, mats.alNoorWhiteCladding);
      slab.position.set(fx - 1.5, y - 1.24, curvedZ);
      slab.castShadow = true;
      group.add(slab);

      const groove = new THREE.Mesh(curveGrooveGeo, mats.apricotPeachStucco);
      groove.position.set(fx - 1.5, y - 1.24, curvedZ);
      group.add(groove);

      const glass = new THREE.Mesh(curveGlassGeo, mats.emeraldBalconyGlass);
      glass.position.set(fx - 1.5, y - 0.48, curvedZ);
      group.add(glass);

      const rail = new THREE.Mesh(curveRailGeo, mats.chromeTrim);
      rail.rotation.x = Math.PI / 2;
      rail.rotation.z = -Math.PI / 2;
      rail.position.set(fx - 1.5, y + 0.02, curvedZ);
      group.add(rail);

      this.addBox(ctx, group, 0.22, 1.9, 5.2, mats.damasWindowGreen, fx + 0.04, y + 0.18, curvedZ, false);
    }
    const crownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.86, 3.86, 0.85, 22, 1, false, 0, Math.PI),
    );
    const crown = new THREE.Mesh(crownGeo, mats.alNoorWhiteCladding);
    crown.position.set(fx - 1.5, h + 0.25, curvedZ);
    crown.castShadow = true;
    group.add(crown);

    // North (-Z) and South (+Z) side elevations along full 47.72m width
    for (let f = 0; f < 3; f++) {
      const y = 5.75 + f * 3.2;
      for (const wx of [-17.5, -12.5, -7.5, -2.5, 2.5, 7.5, 12.5, 17.5]) {
        this.addBox(ctx, group, 2.0, 1.55, 0.22, mats.damasWindowGreen, wx, y, -hd - 0.04, false);
        this.addBox(ctx, group, 2.0, 1.55, 0.22, mats.damasWindowGreen, wx, y, hd + 0.04, false);
      }
    }

    // === 19A STREET (-X) SYMMETRICAL FACADE (Photos 01-22-34, 01-22-29, 01-22-25, 01-22-20) ===
    // 1. Ground-floor central travertine & glass lobby + dual open drive-through parking portals + crisp white colonnade
    // Central recessed lobby wall (warm beige limestone/travertine) + silver-framed glass double entrance doors
    this.addBox(ctx, group, 2.8, 3.9, 7.8, mats.fillerLimestone, wfx + 1.4, 1.95, 0);
    this.addBox(ctx, group, 0.26, 3.05, 4.6, mats.trioDarkGranite, wfx + 0.05, 1.62, 0, false);
    this.addBox(ctx, group, 0.16, 2.8, 4.1, mats.carGlass, wfx - 0.04, 1.56, 0, false);
    for (const mz of [-1.4, -0.45, 0.45, 1.4]) {
      this.addBox(ctx, group, 0.1, 2.9, 0.07, mats.chromeTrim, wfx - 0.1, 1.58, mz, false);
    }

    // Wide open drive-through parking portals on BOTH North (-6.4) & South (+6.4) flanks with boom barriers
    for (const portalZ of [-6.4, 6.4]) {
      this.addBox(ctx, group, 5.2, 3.45, 4.4, mats.trioDarkGranite, wfx + 2.5, 1.72, portalZ, false);
      this.addBoomGateZ(ctx, group, wfx + 0.25, 1.08, portalZ, 3.9);
      this.addBox(ctx, group, 1.9, 0.92, 1.75, mats.carCharcoal, wfx + 3.0, 0.62, portalZ + (portalZ > 0 ? 0.5 : -0.5), false);
    }

    // White square ground-floor colonnade pillars framing lobby & both driveways
    for (const cz of [-10.9, -8.8, -3.9, 3.9, 8.8, 10.9]) {
      this.addBox(ctx, group, 0.62, 4.05, 0.62, mats.alNoorWhiteCladding, wfx - 0.35, 2.02, cz);
    }
    // Crisp continuous ground-floor overhang cornice slab across full 22.96m facade
    this.addBox(ctx, group, 1.75, 0.44, d + 0.7, mats.alNoorWhiteCladding, wfx - 0.4, 4.08, 0, false);

    // Decorative potted plants arranged on the 19A St forecourt apron (photos 01-22-29 & 01-22-25!)
    const forecourtPots: readonly [number, number][] = [
      [-1.15, -3.4],
      [-1.15, 3.4],
      [-2.3, -2.5],
      [-2.8, -0.4],
      [-2.4, 1.8],
      [-3.1, -4.6],
    ];
    for (const [px, pz] of forecourtPots) {
      this.addCylinder(ctx, group, 0.34, 0.26, 0.46, mats.starResTerracotta, wfx + px, 0.23, pz, 10, false);
      const shrub = new THREE.Mesh(plantGeoMed, pz > 0 ? mats.treeFoliage : mats.treeFoliageLight);
      shrub.scale.set(0.95, 1.15, 0.95);
      shrub.position.set(wfx + px, 0.76, pz);
      group.add(shrub);
    }

    // Low apricot-peach side perimeter walls with dark brown timber trellis pergolas on BOTH north & south flanks (photos 01-22-34 & 01-22-20)
    for (const side of [-1, 1]) {
      const wz = side * (hd + 1.65);
      this.addBox(ctx, group, 6.2, 2.25, 0.36, mats.apricotPeachStucco, wfx + 2.8, 1.12, wz);
      this.addBox(ctx, group, 0.36, 2.25, 3.2, mats.apricotPeachStucco, wfx - 0.25, 1.12, side * (hd - 0.1));
      // Dark brown timber pergola beams above the side courtyard wall
      this.addBox(ctx, group, 5.8, 0.14, 2.4, mats.palmTeakWood, wfx + 2.6, 2.72, side * (hd + 0.8), false);
      for (let bx = 0.2; bx <= 5.2; bx += 0.65) {
        this.addBox(ctx, group, 0.1, 0.18, 2.6, mats.palmBlackSteel, wfx + bx, 2.82, side * (hd + 0.8), false);
      }
    }

    // 2. Center hero sweeping convex curved balconies (true circular white slabs + emerald glass railings, R = 4.4m!)
    const wCurveSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(4.4, 4.4, 0.56, 24, 1, false, Math.PI, Math.PI),
    );
    const wCurveGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(4.3, 4.3, 0.96, 24, 1, true, Math.PI, Math.PI),
    );
    const wCurveRailGeo = ctx.geometries.trackUnique(
      new THREE.TorusGeometry(4.32, 0.048, 8, 26, Math.PI),
    );
    for (let f = 0; f < 3; f++) {
      const y = 5.6 + f * 3.2;
      const slab = new THREE.Mesh(wCurveSlabGeo, mats.alNoorWhiteCladding);
      slab.position.set(wfx + 2.1, y - 1.24, 0);
      slab.castShadow = true;
      group.add(slab);

      const glass = new THREE.Mesh(wCurveGlassGeo, mats.emeraldBalconyGlass);
      glass.position.set(wfx + 2.1, y - 0.5, 0);
      group.add(glass);

      const rail = new THREE.Mesh(wCurveRailGeo, mats.chromeTrim);
      rail.rotation.x = Math.PI / 2;
      rail.rotation.z = Math.PI / 2;
      rail.position.set(wfx + 2.1, y - 0.0, 0);
      group.add(rail);

      // Emerald-tinted sliding glass balcony doors behind the curved terrace
      for (const dz of [-2.4, 0, 2.4]) {
        this.addBox(ctx, group, 0.22, 1.9, 1.75, mats.damasWindowGreen, wfx - 0.04, y + 0.18, dz, false);
        this.addBox(ctx, group, 0.26, 1.95, 0.1, mats.alNoorWhiteCladding, wfx - 0.06, y + 0.18, dz, false);
      }
    }
    // Top curved canopy cornice + semicircular white arched roof pediment with peach keystone
    const wCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(4.46, 4.46, 0.62, 24, 1, false, Math.PI, Math.PI),
    );
    const wCrown = new THREE.Mesh(wCrownGeo, mats.alNoorWhiteCladding);
    wCrown.position.set(wfx + 2.1, h + 0.2, 0);
    group.add(wCrown);

    const peachArchShape = new THREE.Shape();
    peachArchShape.moveTo(-4.4, 0);
    peachArchShape.lineTo(4.4, 0);
    peachArchShape.lineTo(4.4, 0.45);
    peachArchShape.absarc(0, 0.45, 4.4, 0, Math.PI, false);
    peachArchShape.closePath();
    const peachArchGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(peachArchShape, { depth: 1.05, bevelEnabled: false }),
    );
    peachArchGeo.rotateY(-Math.PI / 2);
    const peachArch = new THREE.Mesh(peachArchGeo, mats.alNoorWhiteCladding);
    peachArch.position.set(wfx + 0.25, h - 0.1, 0);
    peachArch.castShadow = true;
    group.add(peachArch);
    this.addBox(ctx, group, 1.18, 0.98, 0.62, mats.apricotPeachStucco, wfx - 0.28, h + 4.45, 0);

    // 3. Symmetrical inner flanks with vertical white window columns, circular-medallion & X-cross diamond spandrels + arched top window (photos 01-22-29 & 01-22-25!)
    const archTopGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(1.1, 1.1, 0.28, 16, 1, false, 0, Math.PI),
    );
    for (const fzPos of [-6.0, 6.0]) {
      // Crisp vertical white rectangular frame wrapping floors 1 & 2
      this.addBox(ctx, group, 0.24, 6.5, 2.35, mats.alNoorWhiteCladding, wfx - 0.06, 7.5, fzPos, false);
      for (const wy of [5.85, 9.05]) {
        this.addBox(ctx, group, 0.26, 1.65, 1.8, mats.damasWindowGreen, wfx - 0.12, wy, fzPos, false);
        this.addBox(ctx, group, 0.28, 1.68, 0.08, mats.alNoorWhiteCladding, wfx - 0.14, wy, fzPos, false);
      }
      // Signature circular medallion + X-cross diagonal bars in the spandrel between Level 1 & Level 2!
      this.addBox(ctx, group, 0.28, 1.35, 1.9, mats.damasIvoryStucco, wfx - 0.12, 7.45, fzPos, false);
      for (const tilt of [Math.PI / 4, -Math.PI / 4]) {
        const bar = new THREE.Mesh(ctx.geometries.box(0.08, 0.1, 2.1), mats.alNoorWhiteCladding);
        bar.rotation.x = tilt;
        bar.position.set(wfx - 0.26, 7.45, fzPos);
        group.add(bar);
      }
      const med = new THREE.Mesh(ctx.geometries.cylinder(0.48, 0.48, 0.12, 16), mats.apricotPeachStucco);
      med.rotation.z = Math.PI / 2;
      med.position.set(wfx - 0.28, 7.45, fzPos);
      group.add(med);

      // Top-floor (Level 3) arched window inside crisp white frame
      this.addBox(ctx, group, 0.26, 1.65, 2.2, mats.alNoorWhiteCladding, wfx - 0.06, 12.2, fzPos, false);
      this.addBox(ctx, group, 0.28, 1.32, 1.68, mats.damasWindowGreen, wfx - 0.12, 12.05, fzPos, false);
      const archTop = new THREE.Mesh(archTopGeo, mats.alNoorWhiteCladding);
      archTop.rotation.z = Math.PI / 2;
      archTop.position.set(wfx - 0.06, 13.0, fzPos);
      group.add(archTop);
    }

    // 4. Symmetrical outer corner recessed balconies with crisp white cylindrical corner columns (photos 01-22-34 & 01-22-20)
    for (const side of [-1, 1]) {
      const oz = side * 9.35;
      this.addCylinder(
        ctx,
        group,
        0.32,
        0.32,
        h - 4.0,
        mats.alNoorWhiteCladding,
        wfx - 0.35,
        4.0 + (h - 4.0) / 2,
        side * 10.95,
        14,
        true,
      );
      for (let f = 0; f < 3; f++) {
        const y = 5.6 + f * 3.2;
        this.addBox(ctx, group, 1.45, 0.36, 3.25, mats.apricotPeachStucco, wfx - 0.38, y - 1.24, oz);
        this.addBox(ctx, group, 0.1, 0.92, 3.15, mats.emeraldBalconyGlass, wfx - 1.02, y - 0.56, oz, false);
        this.addBox(ctx, group, 0.12, 0.06, 3.18, mats.chromeTrim, wfx - 1.02, y - 0.06, oz, false);
        this.addBox(ctx, group, 0.22, 1.82, 2.65, mats.damasWindowGreen, wfx - 0.04, y + 0.18, oz, false);
      }
    }
  }

  private addBoomGateZ(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    x: number,
    y: number,
    zCenter: number,
    length = 3.8,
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
