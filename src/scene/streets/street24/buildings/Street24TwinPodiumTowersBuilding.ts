import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * Street 24 North Twin 12-Story Cream Curved-Crown Podium Towers + Open Sandy Parking Lot.
 * Paired 12-story residential towers over a shared perforated 2-story parking podium,
 * bowed front center balconies, parabolic arched crowns, and East sandy lot with red-white railings.
 */
export class Street24TwinPodiumTowersBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street24_twin_podium_towers',
    name: 'Street 24 North Twin 12-Story Podium Towers',
    godotSlug: 'street24_twin_podium_towers',
    street: 'street24',
    category: 'building',
    summary:
      'Paired 12-story cream residential towers on the North side of Street 24 with shared perforated 2-story parking podium, sweeping curved balcony bays & arched rooftop crowns, dark iron X-lattice railings, and East sandy parking lot with red-white curb railings.',
    position: { x: -43.3, y: 0, z: -108.7 },
    rotationY: -0.26,
    bounds: { x: 48, y: 39, z: 22 },
    focusCamera: { x: -9.5, y: 3.8, z: -68.6 },
    focusTarget: { x: -45.0, y: 15.0, z: -106.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // A. Shared 2-story smooth cream parking podium
    const podW = 46.0;
    const podH = 5.4;
    const podD = 20.0;
    const podFrontZ = podD / 2;

    this.addBox(ctx, group, podW - 1.2, podH - 0.6, podD - 1.2, mats.trioDarkGranite, 0, (podH - 0.6) / 2, 0);
    this.addBox(ctx, group, podW + 0.4, 1.55, podD + 0.4, mats.damasIvoryStucco, 0, podH - 0.72, 0);
    this.addBox(ctx, group, podW, podH, 0.8, mats.damasIvoryStucco, 0, podH / 2, -podFrontZ + 0.4);

    for (const px of [-22.6, -16.8, -11.0, -5.2, 0.8, 6.8, 12.6, 17.4, 22.6]) {
      this.addBox(ctx, group, 1.15, podH, 1.1, mats.damasIvoryStucco, px, podH / 2, podFrontZ - 0.45);
    }

    const grilleBays: [number, number][] = [
      [-19.7, 4.7],
      [-13.9, 4.7],
      [-8.1, 4.7],
      [3.8, 4.9],
      [9.7, 4.7],
      [15.0, 3.7],
    ];
    for (const [gx, gw] of grilleBays) {
      this.addBox(ctx, group, gw, 1.95, 0.22, mats.podiumMeshGrille, gx, 1.08, podFrontZ - 0.35, false);
      this.addBox(ctx, group, gw + 0.1, 0.24, 0.32, mats.damasIvoryStucco, gx, 2.12, podFrontZ - 0.32, false);
    }

    for (const pz of [-9.4, -4.6, 0.2, 5.0, 9.4]) {
      this.addBox(ctx, group, 1.1, podH, 1.1, mats.damasIvoryStucco, podW / 2 - 0.45, podH / 2, pz);
    }
    for (const [gz, gd] of [
      [-7.0, 3.8],
      [-2.2, 3.8],
      [2.6, 3.8],
      [7.2, 3.6],
    ]) {
      this.addBox(ctx, group, 0.22, 1.95, gd, mats.podiumMeshGrille, podW / 2 - 0.35, 1.08, gz, false);
    }
    this.addBox(ctx, group, 0.9, podH, podD, mats.damasIvoryStucco, -podW / 2 + 0.45, podH / 2, 0);

    // Central & East garage entries
    const centerChevron = ctx.furniture.createChevronSign();
    centerChevron.position.set(-2.2, 0.06, podFrontZ + 0.85);
    centerChevron.scale.setScalar(0.75);
    group.add(centerChevron);
    for (let i = 0; i < 6; i++) {
      this.addBox(
        ctx,
        group,
        0.58,
        0.13,
        0.12,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        -3.7 + i * 0.58,
        1.15,
        podFrontZ - 0.2,
        false,
      );
    }
    for (let i = 0; i < 5; i++) {
      this.addBox(
        ctx,
        group,
        0.56,
        0.13,
        0.12,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        18.8 + i * 0.56,
        1.15,
        podFrontZ - 0.2,
        false,
      );
    }

    // Curbside props
    const northRta = ctx.furniture.createRtaParkingPost();
    northRta.position.set(-9.6, 0.14, podFrontZ + 1.15);
    group.add(northRta);

    const kiosk = new THREE.Group();
    kiosk.position.set(-20.4, 0.14, podFrontZ + 1.05);
    this.addBox(ctx, kiosk, 1.35, 1.95, 1.05, mats.alNoorSlateBand, 0, 0.98, 0);
    this.addBox(ctx, kiosk, 0.95, 0.52, 0.14, mats.trioDarkGranite, 0, 1.48, 0.52, false);
    this.addBox(ctx, kiosk, 1.15, 0.65, 0.08, mats.charityBinBlue, 0, 0.72, 0.54, false);
    group.add(kiosk);

    // B. Twin 12-story cream curved-crown residential towers
    const bowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.8, 3.8, 0.42, 16, 1, false, -Math.PI * 0.36, Math.PI * 0.72),
    );
    const bowRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(3.76, 3.76, 1.02, 16, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
    );
    const southCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(4.4, 4.4, 1.2, 18, 1, false, Math.PI / 2, Math.PI),
    );
    const sideCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.6, 5.6, 1.2, 18, 1, false, Math.PI / 2, Math.PI),
    );

    const buildSingleCreamTower = (towerIndex: number): THREE.Group => {
      const t = new THREE.Group();
      const tw = 20.4;
      const td = 17.8;
      const htw = tw / 2;
      const htd = td / 2;
      const towerH = 32.8;

      this.addBox(ctx, t, tw - 1.4, towerH, td - 1.4, mats.jawaherSandStucco, 0, podH + towerH / 2, 0);

      for (const cx of [-htw + 0.6, htw - 0.6]) {
        for (const cz of [-htd + 0.6, htd - 0.6]) {
          this.addBox(ctx, t, 1.5, towerH + 0.9, 1.5, mats.alNoorTileGrid, cx, podH + towerH / 2 + 0.4, cz);
        }
      }
      for (const px of [-3.6, 3.6]) {
        this.addBox(ctx, t, 0.9, towerH + 0.6, 1.0, mats.alNoorTileGrid, px, podH + towerH / 2 + 0.3, htd - 0.25);
      }

      for (let f = 0; f < 10; f++) {
        const y = podH + 1.85 + f * 3.05;

        for (const bx of [-6.6, 6.6]) {
          this.addBox(ctx, t, 5.8, 0.42, 1.55, mats.damasIvoryStucco, bx, y - 1.15, htd + 0.35);
          this.addBox(ctx, t, 5.6, 1.02, 0.14, mats.darkIronLattice, bx, y - 0.48, htd + 1.02, false);
          this.addBox(ctx, t, 4.8, 1.75, 0.2, mats.alGurgWindowBrown, bx, y + 0.18, htd - 0.58, false);
        }

        const bowSlab = new THREE.Mesh(bowSlabGeo, mats.damasIvoryStucco);
        bowSlab.position.set(0, y - 1.15, htd - 1.45);
        t.add(bowSlab);

        const bowRail = new THREE.Mesh(bowRailGeo, mats.darkIronLattice);
        bowRail.position.set(0, y - 0.48, htd - 1.45);
        t.add(bowRail);

        this.addBox(ctx, t, 5.8, 1.75, 0.2, mats.damasWindowGreen, 0, y + 0.18, htd - 0.52, false);

        for (const sx of [-1, 1]) {
          const fx = sx * htw;
          this.addBox(ctx, t, 1.5, 0.42, td - 2.6, mats.damasIvoryStucco, fx + sx * 0.32, y - 1.15, 0);
          this.addBox(ctx, t, 0.14, 1.02, td - 2.8, mats.darkIronLattice, fx + sx * 0.96, y - 0.48, 0, false);
          this.addBox(ctx, t, 0.2, 1.72, td - 3.6, mats.alGurgWindowBrown, fx - sx * 0.58, y + 0.18, 0, false);
        }

        if (towerIndex === 0 && (f === 4 || f === 6 || f === 7)) {
          this.addBox(ctx, t, 2.4, 0.55, 0.42, mats.treeFoliageLight, 6.8, y - 0.15, htd + 1.08, false);
          this.addBox(ctx, t, 0.42, 0.55, 2.8, mats.treeFoliage, htw + 1.02, y - 0.15, 3.2, false);
        }
      }

      const roofY = podH + towerH;
      this.addBox(ctx, t, tw + 0.7, 1.15, td + 0.7, mats.damasIvoryStucco, 0, roofY + 0.55, 0);

      const southCrown = new THREE.Mesh(southCrownGeo, mats.damasIvoryStucco);
      southCrown.rotation.x = Math.PI / 2;
      southCrown.scale.set(1.0, 1.0, 0.62);
      southCrown.position.set(0, roofY + 0.4, htd - 0.1);
      t.add(southCrown);

      const sideCrown = new THREE.Mesh(sideCrownGeo, mats.damasIvoryStucco);
      sideCrown.rotation.z = Math.PI / 2;
      sideCrown.rotation.x = Math.PI / 2;
      sideCrown.scale.set(1.0, 1.0, 0.55);
      sideCrown.position.set(towerIndex === 0 ? htw - 0.1 : -htw + 0.1, roofY + 0.4, 0);
      t.add(sideCrown);

      return t;
    };

    const towerEast = buildSingleCreamTower(0);
    towerEast.position.set(12.2, 0, -0.4);
    group.add(towerEast);

    const towerWest = buildSingleCreamTower(1);
    towerWest.position.set(-12.2, 0, -0.4);
    group.add(towerWest);

    // C. East open sandy parking lot + red-white roadside metal railings & vehicles
    const lot = new THREE.Group();
    lot.position.set(32.5, 0, 3.6);
    this.addBox(ctx, lot, 18.5, 0.08, 16.5, mats.gravelYard, 0, 0.04, 0, false);

    for (let i = 0; i < 9; i++) {
      const rx = -8.0 + i * 2.0;
      const isRed = i % 2 === 0;
      this.addBox(ctx, lot, 1.96, 0.09, 0.09, isRed ? mats.barrierRed : mats.barrierWhite, rx, 0.88, 8.0, false);
      this.addBox(ctx, lot, 1.96, 0.08, 0.08, isRed ? mats.barrierWhite : mats.barrierRed, rx, 0.48, 8.0, false);
      this.addBox(ctx, lot, 0.09, 0.94, 0.09, mats.barrierWhite, rx - 0.98, 0.47, 8.0, false);
    }
    this.addBox(ctx, lot, 0.09, 0.94, 0.09, mats.barrierWhite, 9.0, 0.47, 8.0, false);

    const lotVehicles: [number, number, 'suv_white' | 'sedan_silver' | 'sedan_white'][] = [
      [-6.2, 4.4, 'suv_white'],
      [-2.4, 4.6, 'suv_white'],
      [1.4, 4.4, 'sedan_silver'],
      [5.4, 4.6, 'sedan_white'],
    ];
    lotVehicles.forEach(([vx, vz, variant], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.position.set(vx, 0.05, vz);
      car.rotation.y = 0.08 * (idx % 2 === 0 ? 1 : -1);
      if (idx === 3) {
        this.addBox(ctx, car, 1.88, 1.38, 3.2, mats.carWhite, 0, 1.38, -0.35);
      }
      lot.add(car);
    });
    group.add(lot);
  }
}
