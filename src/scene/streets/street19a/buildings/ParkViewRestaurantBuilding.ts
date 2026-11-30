import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 3. Park View Restaurant Corner Building & Adjacent Shaded Parking Courtyard (19A St & Street 25 SE Corner)
 * Crisp 5-story warm-white & sandy-tan corner block with a wide 45-degree chamfered NW corner
 * facing directly into the 19A St / Street 25 junction, angled shaded dining pergola, terracotta turret,
 * and adjacent white-walled shaded parking courtyard.
 *
 * Owns building-specific procedural signage:
 * - `park_view_north_sign` (illuminated in Night mode)
 * - `park_view_west_sign` (illuminated in Night mode)
 */
export class ParkViewRestaurantBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_park_view_building',
    name: 'Park View Restaurant & Shaded Parking Lot',
    godotSlug: 'street19a_park_view_building',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story crisp white & sandy-tan corner building at 19A St & Street 25 with a wide 45-degree chamfered NW corner facing the intersection (ornate mini-balcony stacks, brick-red Park View Restaurant fascia, 45-degree angled shaded dining pergola & Street 25 sign), terracotta corner turret, and adjacent white-walled shaded parking courtyard.',
    position: { x: -90.0, y: 0, z: 160.1 },
    rotationY: 0,
    bounds: { x: 17.4, y: 18.5, z: 15.2 },
    focusCamera: { x: -115.5, y: 4.0, z: 154.0 },
    focusTarget: { x: -91.0, y: 7.0, z: 162.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Building-owned illuminated Park View Restaurant signage
    const parkViewNorthSign = ctx.signage.getOrCreate('park_view_north_sign', {
      width: 640,
      height: 128,
      roughness: 0.34,
      metalness: 0.08,
      emissiveColor: 0xffb3a7,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.45,
      draw: (pvnCtx) => {
        pvnCtx.fillStyle = '#bd3b35';
        pvnCtx.fillRect(0, 0, 640, 128);
        pvnCtx.fillStyle = '#f4ede2';
        pvnCtx.fillRect(0, 0, 640, 9);
        pvnCtx.fillRect(0, 119, 640, 9);
        pvnCtx.fillStyle = '#ffffff';
        pvnCtx.font = '800 26px sans-serif';
        pvnCtx.textAlign = 'left';
        pvnCtx.fillText('park view', 18, 74);
        pvnCtx.font = '700 17px sans-serif';
        pvnCtx.fillText('RESTAURANT', 156, 72);
        pvnCtx.fillStyle = '#ffffff';
        pvnCtx.fillRect(298, 22, 54, 84);
        pvnCtx.fillStyle = '#15803d';
        pvnCtx.beginPath();
        pvnCtx.arc(325, 56, 18, 0, Math.PI * 2);
        pvnCtx.fill();
        pvnCtx.fillStyle = '#b91c1c';
        pvnCtx.fillRect(307, 82, 36, 14);
        pvnCtx.fillStyle = '#ffffff';
        pvnCtx.font = '800 38px serif';
        pvnCtx.textAlign = 'right';
        pvnCtx.fillText('مطعم بارك فيو', 622, 76);
      },
    });

    const parkViewWestSign = ctx.signage.getOrCreate('park_view_west_sign', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.08,
      emissiveColor: 0xffb3a7,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.45,
      draw: (pvwCtx) => {
        pvwCtx.fillStyle = '#b9413b';
        pvwCtx.fillRect(0, 0, 512, 128);
        pvwCtx.fillStyle = '#f4ede2';
        pvwCtx.fillRect(0, 0, 512, 10);
        pvwCtx.fillRect(0, 118, 512, 10);
        pvwCtx.fillStyle = '#ffffff';
        pvwCtx.font = '900 38px sans-serif';
        pvwCtx.textAlign = 'left';
        pvwCtx.fillText('RESTAURANT', 24, 76);
        pvwCtx.font = '900 44px serif';
        pvwCtx.textAlign = 'right';
        pvwCtx.fillText('مطعم', 482, 78);
      },
    });

    const w = 17.4;
    const h = 18.2;
    const d = 15.2;
    const hw = w / 2;
    const hd = d / 2;
    const ch = 7.4; // 45-deg NW chamfer leg
    const fx = -hw; // West face overlooking 19A St
    const fz = -hd; // North face overlooking Street 25

    // 1. True 5-sided 45-degree NW-chamfered 5-story building mass
    this.addChamferedNWPrism(ctx, group, -hw, hw, -hd, hd, ch, 0, 3.85, mats.compoundWallConcrete);
    this.addChamferedNWPrism(ctx, group, -hw, hw, -hd, hd, ch, 3.85, h - 3.85, mats.alNoorWhiteCladding);
    this.addBox(ctx, group, 10.0, h - 3.85, 2.2, mats.p557SandBeige, 3.7, 3.85 + (h - 3.85) / 2, fz + 1.05);
    this.addChamferedNWPrism(
      ctx,
      group,
      -(hw + 0.32),
      hw + 0.32,
      -(hd + 0.32),
      hd + 0.32,
      ch + 0.14,
      h,
      0.72,
      mats.alNoorWhiteCladding,
    );
    this.addBox(ctx, group, 4.8, 1.9, 4.4, mats.damasIvoryStucco, 2.4, h + 1.5, 1.2);

    // NE corner pitched red-terracotta turret cap
    const turretRoof = this.addCone(ctx, group, 2.65, 1.85, mats.terracottaRoofTile, hw - 1.9, h + 1.3, fz + 1.9, 4, true);
    turretRoof.rotation.y = Math.PI / 4;

    // Chamfered Brick-Red Wrap-Around Park View Restaurant Fascia Band
    this.addChamferedNWPrism(
      ctx,
      group,
      -(hw + 0.42),
      hw + 0.42,
      -(hd + 0.42),
      hd + 0.42,
      ch + 0.22,
      2.88,
      1.18,
      mats.coralRedWingCladding,
      true,
    );

    // === 45-DEGREE NW CHAMFERED HERO CORNER FACADE ===
    const chamferGroup = new THREE.Group();
    chamferGroup.position.set(-hw + ch / 2, 0, -hd + ch / 2);
    chamferGroup.rotation.y = (-3 * Math.PI) / 4;

    this.addBox(ctx, chamferGroup, 9.8, 2.88, 0.24, mats.trioDarkGranite, 0, 1.44, 0.05, false);
    for (const gx of [-3.1, 0, 3.1]) {
      this.addBox(ctx, chamferGroup, 2.35, 2.2, 0.08, mats.palmInteriorGlow, gx, 1.42, 0.16, false);
    }
    this.addPlane(ctx, chamferGroup, 10.65, 1.12, parkViewNorthSign, 0, 3.47, 0.48);

    this.addBox(ctx, chamferGroup, 0.55, h - 4.1, 0.22, mats.damasIvoryStucco, 0, 4.1 + (h - 4.1) / 2, 0.08, false);

    // Two symmetrical vertical stacks of projecting cream mini-balconies
    for (let f = 0; f < 4; f++) {
      const y = 5.45 + f * 3.15;
      for (const bx of [-2.55, 2.55]) {
        this.addBox(ctx, chamferGroup, 1.85, 1.65, 0.18, mats.alGurgWindowBrown, bx, y + 0.18, 0.04, false);
        this.addBox(ctx, chamferGroup, 2.55, 0.28, 1.05, mats.damasIvoryStucco, bx, y - 0.98, 0.52);
        this.addBox(ctx, chamferGroup, 0.32, 0.86, 1.02, mats.damasIvoryStucco, bx - 1.12, y - 0.44, 0.51);
        this.addBox(ctx, chamferGroup, 0.32, 0.86, 1.02, mats.damasIvoryStucco, bx + 1.12, y - 0.44, 0.51);
        this.addBox(ctx, chamferGroup, 2.02, 0.2, 0.14, mats.damasIvoryStucco, bx, y - 0.8, 0.96, false);
        this.addBox(ctx, chamferGroup, 2.02, 0.16, 0.14, mats.damasIvoryStucco, bx, y - 0.06, 0.96, false);
        this.addBox(ctx, chamferGroup, 1.86, 0.62, 0.1, mats.darkIronLattice, bx, y - 0.43, 0.95, false);
      }
    }

    // 45-degree angled outdoor shaded dining pergola
    const pergW = 8.4;
    const pergD = 3.0;
    const pergCenterZ = 2.05;
    this.addBox(ctx, chamferGroup, pergW + 0.2, 0.16, pergD + 0.2, mats.palmBlackSteel, 0, 2.58, pergCenterZ);
    const hipRoof = this.addCone(ctx, chamferGroup, 1.0, 0.72, mats.darkSteel, 0, 3.0, pergCenterZ, 4, true);
    hipRoof.rotation.y = Math.PI / 4;
    hipRoof.scale.set((pergW + 0.1) * 0.71, 1, (pergD + 0.1) * 0.71);

    for (const px of [-pergW / 2 + 0.1, -1.5, 1.5, pergW / 2 - 0.1]) {
      this.addBox(ctx, chamferGroup, 0.11, 2.58, 0.11, mats.palmBlackSteel, px, 1.29, pergCenterZ + pergD / 2);
    }
    for (const px of [-pergW / 2 + 0.1, pergW / 2 - 0.1]) {
      this.addBox(ctx, chamferGroup, 0.11, 2.58, 0.11, mats.palmBlackSteel, px, 1.29, pergCenterZ - pergD / 2);
    }
    for (const rx of [-2.45, 2.45]) {
      this.addBox(ctx, chamferGroup, 3.45, 0.98, 0.14, mats.coralRedWingCladding, rx, 0.49, pergCenterZ + pergD / 2);
      this.addBox(ctx, chamferGroup, 3.48, 0.08, 0.16, mats.alNoorWhiteCladding, rx, 1.0, pergCenterZ + pergD / 2, false);
    }
    this.addBox(ctx, chamferGroup, 0.14, 0.98, pergD, mats.coralRedWingCladding, -pergW / 2 + 0.08, 0.49, pergCenterZ);
    this.addBox(ctx, chamferGroup, 0.14, 0.98, pergD, mats.coralRedWingCladding, pergW / 2 - 0.08, 0.49, pergCenterZ);
    for (const cx of [-2.8, -1.9, 1.9, 2.8]) {
      this.addBox(ctx, chamferGroup, 0.42, 0.76, 0.42, mats.deliveryBoxYellow, cx, 0.38, pergCenterZ + 0.25, false);
    }

    // Dubai Bilingual Street Sign ("شارع 25 Street | المنطقة 241")
    const s25Sign = new THREE.Group();
    s25Sign.position.set(pergW / 2 + 0.45, 0.18, pergCenterZ + pergD / 2 + 0.35);
    s25Sign.rotation.y = Math.PI / 4;
    this.addCylinder(ctx, s25Sign, 0.042, 0.042, 1.92, mats.chromeTrim, 0, 0.96, 0, 8, false);
    this.addBox(ctx, s25Sign, 1.52, 0.56, 0.06, mats.darkSteel, 0, 2.2, 0, false);
    this.addPlane(ctx, s25Sign, 1.52, 0.56, mats.street25CommunitySign, 0, 2.2, 0.036);
    chamferGroup.add(s25Sign);

    group.add(chamferGroup);

    // === STRAIGHT WEST (19A ST) FACE ===
    const westMidZ = 3.7;
    const westLen = 7.8;
    this.addBox(ctx, group, 0.26, 2.85, westLen - 0.4, mats.trioDarkGranite, fx - 0.06, 1.44, westMidZ, false);
    this.addBox(ctx, group, 0.14, 2.2, 4.2, mats.palmInteriorGlow, fx - 0.14, 1.42, westMidZ - 0.5, false);
    this.addBox(ctx, group, 1.05, 1.85, 0.98, mats.chromeTrim, fx - 0.7, 0.94, hd - 1.1);
    this.addBox(ctx, group, 0.88, 1.08, 0.85, mats.trioBlueGlass, fx - 0.82, 1.22, hd - 1.1, false);
    this.addPlane(ctx, group, westLen + 0.25, 1.12, parkViewWestSign, fx - 0.45, 3.47, westMidZ, -Math.PI / 2);

    // === STRAIGHT NORTH (STREET 25) FACE ===
    const northMidX = 3.7;
    const northLen = 10.0;
    this.addBox(ctx, group, northLen - 0.5, 2.85, 0.26, mats.trioDarkGranite, northMidX, 1.44, fz - 0.06, false);
    this.addPlane(ctx, group, 5.2, 1.12, parkViewWestSign, 1.3, 3.47, fz - 0.45, Math.PI);
    this.addBox(ctx, group, 4.5, 1.18, 0.48, mats.deliveryBoxGreen, 6.25, 3.47, fz - 0.24, false);

    // === 4 UPPER RESIDENTIAL FLOORS ON STRAIGHT FACES ===
    for (let f = 0; f < 4; f++) {
      const y = 5.45 + f * 3.15;

      this.addBox(ctx, group, 0.24, 1.5, 1.85, mats.alGurgWindowBrown, fx - 0.04, y + 0.12, 1.0, false);
      this.addBox(ctx, group, 0.32, 0.14, 2.05, mats.damasIvoryStucco, fx - 0.08, y - 0.68, 1.0, false);
      this.addBox(ctx, group, 0.62, 2.3, 4.3, mats.trioDarkGranite, fx + 0.14, y + 0.05, 4.9, false);
      this.addBox(ctx, group, 0.72, 0.32, 4.5, mats.alNoorWhiteCladding, fx - 0.2, y - 1.12, 4.9);
      this.addBox(ctx, group, 0.18, 0.9, 4.35, mats.podiumMeshGrille, fx - 0.44, y - 0.54, 4.9, false);
      this.addBox(ctx, group, 0.22, 0.12, 4.42, mats.alNoorWhiteCladding, fx - 0.44, y - 0.06, 4.9, false);

      this.addBox(ctx, group, 6.8, 0.3, 0.92, mats.p557SandBeige, 3.8, y - 1.05, fz - 0.44);
      this.addBox(ctx, group, 6.6, 0.86, 0.16, mats.podiumMeshGrille, 3.8, y - 0.48, fz - 0.84, false);
      this.addBox(ctx, group, 6.7, 0.12, 0.18, mats.p557SandBeige, 3.8, y - 0.03, fz - 0.84, false);
      for (const wx of [1.8, 5.6]) {
        this.addBox(ctx, group, 2.1, 1.52, 0.2, mats.alGurgWindowBrown, wx, y + 0.14, fz - 0.04, false);
      }

      for (const wx of [-4.2, 0.5, 4.8]) {
        this.addBox(ctx, group, 1.85, 1.48, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, hd + 0.04, false);
      }
      for (const wz of [-3.4, 2.4]) {
        this.addBox(ctx, group, 0.2, 1.48, 2.2, mats.alGurgWindowBrown, hw + 0.04, y + 0.1, wz, false);
      }
    }

    // === ADJACENT SOUTH OPEN WHITE-WALLED SHADED PARKING COURTYARD ===
    const lotDepth = 11.7;
    const lotCenterZ = hd + lotDepth / 2;
    this.addBox(ctx, group, w + 1.0, 0.14, lotDepth, mats.curbstone, 0, 0.07, lotCenterZ, false);
    this.addBox(ctx, group, 0.36, 2.15, 3.8, mats.alNoorWhiteCladding, fx - 0.1, 1.08, hd + 1.95);
    this.addBox(ctx, group, 0.42, 0.18, 3.95, mats.damasIvoryStucco, fx - 0.1, 2.22, hd + 1.95, false);
    this.addBox(ctx, group, 0.36, 2.15, 3.8, mats.alNoorWhiteCladding, fx - 0.1, 1.08, hd + lotDepth - 1.95);
    this.addBox(ctx, group, 0.42, 0.18, 3.95, mats.damasIvoryStucco, fx - 0.1, 2.22, hd + lotDepth - 1.95, false);
    this.addBox(ctx, group, 0.4, 2.4, lotDepth, mats.alNoorWhiteCladding, hw - 0.2, 1.2, lotCenterZ);

    // Twin arched white tensile-fabric car-parking shade canopies
    const canopyGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(2.35, 2.35, 12.6, 16, 1, true, -Math.PI / 2, Math.PI),
    );
    canopyGeo.rotateZ(Math.PI / 2);
    canopyGeo.scale(1, 0.45, 1);
    for (const cz of [hd + 3.0, hd + 8.7]) {
      for (const px of [-5.8, 0.2, 5.8]) {
        this.addCylinder(ctx, group, 0.08, 0.09, 2.95, mats.alNoorWhiteCladding, px, 1.48, cz, 8, false);
      }
      const canopy = new THREE.Mesh(canopyGeo, mats.mosqueTensileSail);
      canopy.position.set(0.2, 2.75, cz);
      canopy.castShadow = true;
      group.add(canopy);
    }

    // Two cars parked underneath the white tensile canopies
    const car1 = ctx.vehicles.createVehicle('sedan_silver');
    car1.position.set(-2.4, 0.15, hd + 3.0);
    car1.rotation.y = Math.PI / 2;
    group.add(car1);

    const car2 = ctx.vehicles.createVehicle('sedan_charcoal');
    car2.position.set(3.0, 0.15, hd + 8.7);
    car2.rotation.y = Math.PI / 2;
    group.add(car2);
  }
}
