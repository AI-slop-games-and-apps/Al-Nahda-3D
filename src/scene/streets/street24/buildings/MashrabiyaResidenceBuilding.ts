import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const MASHRABIYA_POS = street24LocalToWorld(-79.0, 22.3);

/**
 * Street 24 Mashrabiya Low-Rise Residence (Al Nahda Building P527, immediately West of Damas Building).
 * 3-story warm cream contemporary Arabesque residence featuring ground-floor arched Mashrabiya
 * filigree wall panels, twin chrome entrance columns, X-lattice balconies, circular NW porthole windows,
 * and curved panoramic glass stairwell bay facing Street 31.
 */
export class MashrabiyaResidenceBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street24_mashrabiya_residence',
    name: 'Street 24 Mashrabiya Residence',
    godotSlug: 'street24_mashrabiya_residence',
    street: 'street24',
    category: 'building',
    summary:
      '3-story cream Arabesque residence immediately West of Damas Building featuring arched Mashrabiya stone wall filigree, twin chrome entrance pillars, tall vertical steel facade columns, and white X-lattice balconies.',
    position: { x: MASHRABIYA_POS.x, y: 0, z: MASHRABIYA_POS.z },
    rotationY: -0.26,
    bounds: { x: 24, y: 14.5, z: 18 },
    focusCamera: { x: -15.8, y: 3.6, z: -83.8 },
    focusTarget: { x: MASHRABIYA_POS.x, y: 6.2, z: MASHRABIYA_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 23.6;
    const h = 13.4;
    const d = 17.6;
    const hd = d / 2;

    // Ground podium & main 3-story warm cream body
    this.addBox(ctx, group, w, 3.8, d, mats.damasIvoryStucco, 0, 1.9, 0);
    this.addBox(ctx, group, w, h - 3.8, d, mats.alGurgCreamStucco, 0, 3.8 + (h - 3.8) / 2, 0);

    const fz = -hd;

    // Recessed central lobby entrance with steps & twin polished chrome columns
    this.addBox(ctx, group, 5.6, 3.1, 1.8, mats.trioDarkGranite, 0, 1.55, fz + 0.55, false);
    this.addBox(ctx, group, 4.8, 2.5, 0.16, mats.trioBlueGlass, 0, 1.45, fz + 0.9, false);
    this.addBox(ctx, group, 5.8, 0.36, 1.6, mats.compoundWallConcrete, 0, 0.18, fz - 0.55, false);
    this.addBox(ctx, group, 5.4, 0.24, 1.1, mats.compoundWallConcrete, 0, 0.44, fz - 0.35, false);
    for (const cx of [-2.2, 2.2]) {
      this.addCylinder(ctx, group, 0.18, 0.2, 3.3, mats.chromeTrim, cx, 1.85, fz - 0.25, 12, false);
    }

    // Ground-floor arched Mashrabiya geometric filigree panels on both flanks
    const northArchGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(1.07, 1.07, 0.24, 14, 1, false, Math.PI / 2, Math.PI),
    );
    for (const mx of [-9.4, -6.6, -4.1, 4.1, 6.6, 9.4]) {
      this.addBox(ctx, group, 2.15, 1.65, 0.24, mats.mashrabiyaLattice, mx, 1.45, fz - 0.08, false);
      const archTop = new THREE.Mesh(northArchGeo, mats.mashrabiyaLattice);
      archTop.rotation.x = Math.PI / 2;
      archTop.position.set(mx, 2.25, fz - 0.08);
      group.add(archTop);
    }

    // Levels 2 & 3: Protruding vertical feature window bays
    for (const vx of [-4.6, 4.6]) {
      this.addBox(ctx, group, 2.9, 8.6, 0.95, mats.damasIvoryStucco, vx, 8.2, fz - 0.35);
      this.addBox(ctx, group, 1.85, 5.2, 0.22, mats.damasWindowGreen, vx, 8.3, fz - 0.84, false);
      this.addBox(ctx, group, 0.1, 5.2, 0.26, mats.alNoorWhiteCladding, vx, 8.3, fz - 0.86, false);
      this.addBox(ctx, group, 1.85, 0.1, 0.26, mats.alNoorWhiteCladding, vx, 7.2, fz - 0.86, false);
      this.addBox(ctx, group, 1.85, 0.1, 0.26, mats.alNoorWhiteCladding, vx, 9.4, fz - 0.86, false);
    }

    // Tall vertical polished chrome columns flanking central balconies
    for (const colX of [-2.85, 2.85]) {
      this.addCylinder(ctx, group, 0.22, 0.22, 8.8, mats.chromeTrim, colX, 8.35, fz - 0.72, 14);
    }

    // Levels 2 & 3: Wide balconies with white X-lattice railings + privacy dividers
    const balcZones: [number, number][] = [
      [-8.9, 5.4],
      [0.0, 5.4],
      [8.9, 5.4],
    ];
    for (let floor = 0; floor < 2; floor++) {
      const y = 5.4 + floor * 3.55;
      for (const [bx, bw] of balcZones) {
        this.addBox(ctx, group, bw, 0.36, 1.45, mats.damasIvoryStucco, bx, y - 1.35, fz - 0.55);
        this.addBox(ctx, group, bw - 0.12, 1.02, 0.14, mats.mashrabiyaLattice, bx, y - 0.72, fz - 1.22, false);
        this.addBox(ctx, group, 1.15, 3.1, 0.18, mats.mashrabiyaLattice, bx, y + 0.15, fz - 1.18, false);
        this.addBox(ctx, group, bw - 0.6, 2.2, 0.22, mats.damasWindowGreen, bx, y - 0.15, fz - 0.04, false);
      }
    }

    // Rooftop cornice + decorative continuous glass/lattice parapet balustrade
    this.addBox(ctx, group, w + 0.6, 0.55, d + 0.6, mats.damasIvoryStucco, 0, h + 0.25, 0);
    this.addBox(ctx, group, w + 0.4, 0.95, 0.18, mats.mashrabiyaLattice, 0, h + 0.95, fz - 0.25, false);
    this.addBox(ctx, group, w + 0.4, 0.16, 0.24, mats.damasWindowGreen, 0, h + 1.42, fz - 0.25, false);

    // Low white service wall extending East toward Damas Building gap
    this.addBox(ctx, group, 3.4, 2.2, 0.42, mats.alNoorWhiteCladding, w / 2 + 1.7, 1.1, fz + 0.8);

    // West (-X) Street 31 Elevation (Al Nahda Building P527)
    const westX = -w / 2;
    const westArchGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(0.82, 0.82, 0.24, 12, 1, false, Math.PI / 2, Math.PI),
    );
    for (let i = 0; i < 5; i++) {
      const mz = -6.2 + i * 2.05;
      this.addBox(ctx, group, 0.24, 1.65, 1.65, mats.mashrabiyaLattice, westX - 0.08, 1.45, mz, false);
      const wArch = new THREE.Mesh(westArchGeo, mats.mashrabiyaLattice);
      wArch.rotation.z = Math.PI / 2;
      wArch.rotation.y = Math.PI / 2;
      wArch.position.set(westX - 0.08, 2.25, mz);
      group.add(wArch);
    }

    // Recessed dark underground garage portal + striped red-white boom gate
    this.addBox(ctx, group, 2.4, 2.95, 4.4, mats.trioDarkGranite, westX + 1.0, 1.48, 5.2, false);
    for (let i = 0; i < 6; i++) {
      this.addBox(
        ctx,
        group,
        0.1,
        0.12,
        0.58,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        westX - 0.22,
        1.15,
        3.5 + i * 0.6,
        false,
      );
    }

    // Circular porthole windows on NW corner pier
    const portholeRingGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.56, 0.12, 10, 18));
    const portholeGlassGeo = ctx.geometries.trackUnique(new THREE.CircleGeometry(0.46, 16));
    for (const py of [6.4, 9.8]) {
      const ring = new THREE.Mesh(portholeRingGeo, mats.damasIvoryStucco);
      ring.rotation.y = Math.PI / 2;
      ring.position.set(westX - 0.14, py, -7.6);
      group.add(ring);
      const glass = new THREE.Mesh(portholeGlassGeo, mats.damasWindowGreen);
      glass.rotation.y = -Math.PI / 2;
      glass.position.set(westX - 0.1, py, -7.6);
      group.add(glass);
    }

    // Protruding double-height white-framed vertical window bays
    for (const wz of [-4.6, 2.2]) {
      this.addBox(ctx, group, 0.75, 8.2, 2.4, mats.damasIvoryStucco, westX - 0.25, 8.1, wz);
      this.addBox(ctx, group, 0.2, 5.2, 1.55, mats.damasWindowGreen, westX - 0.64, 8.2, wz, false);
      this.addBox(ctx, group, 0.24, 5.2, 0.09, mats.alNoorWhiteCladding, westX - 0.66, 8.2, wz, false);
    }

    // Levels 2 & 3 recessed balconies with X-lattice railings + AC condenser units
    for (let floor = 0; floor < 2; floor++) {
      const y = 5.4 + floor * 3.55;
      this.addBox(ctx, group, 1.3, 0.34, 4.2, mats.damasIvoryStucco, westX - 0.5, y - 1.35, -1.2);
      this.addBox(ctx, group, 0.14, 0.98, 4.0, mats.mashrabiyaLattice, westX - 1.1, y - 0.72, -1.2, false);
      this.addBox(ctx, group, 0.2, 2.1, 3.6, mats.damasWindowGreen, westX - 0.02, y - 0.15, -1.2, false);
      this.addBox(ctx, group, 0.55, 0.52, 0.75, mats.alNoorSlateBand, westX - 0.45, y + 0.15, -2.5, false);
    }

    // Curved panoramic glass stairwell bay at south-west end
    const southGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(1.6, 1.6, 8.4, 14, 1, false, Math.PI, Math.PI),
    );
    const southGlassBay = new THREE.Mesh(southGlassGeo, mats.trioBlueGlass);
    southGlassBay.position.set(westX + 0.35, 8.2, 6.2);
    group.add(southGlassBay);
  }
}
