import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 7. 304 19A St — 13-Story White Curved-Balcony Corner Tower & Nawaes Market (19A St & 32 Street)
 * Also includes the across-32-St curved blue-glass tower and sandy-cream blue-windowed apartment block.
 *
 * Owns building-specific procedural signage:
 * - `nawaes_market_sign` (illuminated in Night mode)
 */
export class NawaesMarketTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_nawaes_market_tower',
    name: '304 19A St (Nawaes Market Corner Tower)',
    godotSlug: 'street19a_nawaes_market_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '13-story gleaming white curved-balcony landmark tower at 19A St & 32 Street with wrap-around charcoal NAWAES MARKET / نواعس ماركت supermarket podium, rounded emerald-glass corner balconies, twin vertical green-glass window strips, tubular rooftop crowns, and across-32-St curved blue-glass backdrop.',
    position: { x: -90.0, y: 0, z: 263.5 },
    rotationY: 0,
    bounds: { x: 18.4, y: 42.0, z: 21.6 },
    focusCamera: { x: -120.5, y: 5.0, z: 274.0 },
    focusTarget: { x: -90.0, y: 14.5, z: 264.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Building-owned illuminated Nawaes Market fascia
    const nawaesMarketSign = ctx.signage.getOrCreate('nawaes_market_sign', {
      width: 1024,
      height: 160,
      roughness: 0.34,
      metalness: 0.14,
      emissiveColor: 0xdbeafe,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.42,
      draw: (nmCtx) => {
        nmCtx.fillStyle = '#4b5055';
        nmCtx.fillRect(0, 0, 1024, 160);
        nmCtx.fillStyle = '#262a2e';
        nmCtx.fillRect(0, 0, 1024, 14);
        nmCtx.fillRect(0, 142, 1024, 18);
        nmCtx.fillStyle = '#f8fafc';
        nmCtx.font = '900 58px sans-serif';
        nmCtx.textAlign = 'left';
        nmCtx.fillText('nawaes', 36, 98);
        nmCtx.fillStyle = '#ef4444';
        nmCtx.fillText('market', 252, 98);
        nmCtx.fillStyle = '#4ade80';
        nmCtx.beginPath();
        nmCtx.ellipse(390, 44, 22, 10, -0.4, 0, Math.PI * 2);
        nmCtx.fill();
        nmCtx.fillStyle = '#ffffff';
        nmCtx.beginPath();
        nmCtx.arc(512, 80, 46, 0, Math.PI * 2);
        nmCtx.fill();
        nmCtx.strokeStyle = '#1f2937';
        nmCtx.lineWidth = 6;
        nmCtx.stroke();
        nmCtx.fillStyle = '#111827';
        nmCtx.font = '900 32px sans-serif';
        nmCtx.textAlign = 'center';
        nmCtx.fillText('nms', 512, 91);
        nmCtx.fillStyle = '#ef4444';
        nmCtx.font = '900 54px sans-serif';
        nmCtx.textAlign = 'right';
        nmCtx.fillText('ماركت', 776, 98);
        nmCtx.fillStyle = '#ffffff';
        nmCtx.fillText('نواعس', 972, 98);
        nmCtx.fillStyle = '#4ade80';
        nmCtx.beginPath();
        nmCtx.ellipse(736, 44, 22, 10, 0.4, 0, Math.PI * 2);
        nmCtx.fill();
      },
    });

    const w = 18.2;
    const h = 40.5;
    const d = 20.6;
    const hw = w / 2;
    const hd = d / 2;
    const fx = -hw; // West face overlooking 19A St
    const sz = hd; // South face overlooking 32 Street

    // Ground-floor Nawaes Market commercial podium
    const podW = w + 1.8;
    const podD = d + 2.4;
    this.addBox(ctx, group, podW, 4.35, podD, mats.trioDarkGranite, -0.7, 2.175, 0.7);
    this.addBox(ctx, group, podW + 0.55, 1.42, podD + 0.55, mats.darkSteel, -0.7, 3.95, 0.7, true);
    this.addBox(ctx, group, podW + 0.65, 0.12, podD + 0.65, mats.chromeTrim, -0.7, 4.68, 0.7, false);

    // Hero fascia banners on West (19A St) and South (32 St)
    this.addPlane(ctx, group, podD + 0.35, 1.32, nawaesMarketSign, -0.7 - podW / 2 - 0.3, 3.95, 0.7, -Math.PI / 2);
    this.addPlane(ctx, group, podW + 0.35, 1.32, nawaesMarketSign, -0.7, 3.95, 0.7 + podD / 2 + 0.3);

    // Storefront graphics, central automatic sliding glass entrance & delivery bikes
    const podWestX = -0.7 - podW / 2;
    for (const gz of [-7.6, -3.6, 5.2, 8.8]) {
      this.addBox(ctx, group, 0.16, 2.75, 3.15, mats.deliveryBoxGreen, podWestX - 0.04, 1.55, gz, false);
      this.addBox(ctx, group, 0.22, 2.85, 0.32, mats.alNoorSlateBand, podWestX - 0.06, 1.58, gz - 1.75, false);
    }
    this.addBox(ctx, group, 0.22, 2.85, 3.4, mats.palmInteriorGlow, podWestX - 0.03, 1.55, 0.9, false);
    this.addBox(ctx, group, 0.26, 2.85, 0.12, mats.chromeTrim, podWestX - 0.08, 1.55, 0.9, false);

    const bikeWheelGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.28, 0.032, 8, 12));
    for (const bz of [-0.9, 2.8]) {
      const bike = new THREE.Group();
      bike.position.set(podWestX - 1.1, 0, bz);
      for (const bx of [-0.45, 0.45]) {
        const wheel = new THREE.Mesh(bikeWheelGeo, mats.tireRubber);
        wheel.position.set(bx, 0.3, 0);
        bike.add(wheel);
      }
      this.addBox(ctx, bike, 0.88, 0.05, 0.05, mats.chromeTrim, 0, 0.56, 0, false);
      this.addBox(ctx, bike, 0.36, 0.28, 0.32, mats.deliveryBoxGreen, 0.35, 0.78, 0);
      group.add(bike);
    }

    // Main 12-story crisp white tower shaft
    this.addBox(ctx, group, w, h - 4.35, d, mats.alNoorWhiteCladding, 0, 4.35 + (h - 4.35) / 2, 0);

    // Twin central vertical green-tinted curtain glass strips
    for (const vz of [-0.6, 2.3]) {
      this.addBox(ctx, group, 0.35, h - 4.8, 1.78, mats.alNoorSlateBand, fx - 0.08, 4.6 + (h - 4.8) / 2, vz, false);
      this.addBox(ctx, group, 0.24, 6.2, 1.48, mats.damasWindowGreen, fx - 0.22, 8.2, vz, false);
      this.addBox(ctx, group, 0.24, 9.2, 1.48, mats.damasWindowGreen, fx - 0.22, 34.0, vz, false);
      for (let fy = 13.4; fy <= 27.6; fy += 2.85) {
        this.addBox(ctx, group, 0.24, 1.55, 1.48, mats.damasWindowGreen, fx - 0.22, fy, vz, false);
        this.addBox(ctx, group, 0.28, 0.08, 1.52, mats.alNoorWhiteCladding, fx - 0.24, fy, vz, false);
      }
    }

    // Shared curved balcony geometries across all 11 floors
    const nwRadius = 3.85;
    const nwSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(nwRadius, nwRadius, 0.36, 16, 1, false, Math.PI, Math.PI),
    );
    nwSlabGeo.scale(0.42, 1, 1);
    const nwGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(nwRadius + 0.04, nwRadius + 0.04, 0.86, 16, 1, true, Math.PI, Math.PI),
    );
    nwGlassGeo.scale(0.42, 1, 1);
    const nwRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(nwRadius + 0.06, nwRadius + 0.06, 0.09, 16, 1, true, Math.PI, Math.PI),
    );
    nwRailGeo.scale(0.42, 1, 1);

    const swRadius = 3.45;
    const swSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swRadius, swRadius, 0.36, 16, 1, false, -Math.PI * 0.72, Math.PI * 0.95),
    );
    const swGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(swRadius + 0.04, swRadius + 0.04, 0.86, 16, 1, true, -Math.PI * 0.72, Math.PI * 0.95),
    );

    for (let f = 0; f < 11; f++) {
      const y = 6.2 + f * 3.08;

      const nwSlab = new THREE.Mesh(nwSlabGeo, mats.alNoorWhiteCladding);
      nwSlab.position.set(fx - 0.08, y - 1.08, -5.85);
      nwSlab.castShadow = true;
      group.add(nwSlab);

      const nwGlass = new THREE.Mesh(nwGlassGeo, mats.emeraldBalconyGlass);
      nwGlass.position.set(fx - 0.08, y - 0.48, -5.85);
      group.add(nwGlass);

      const nwRail = new THREE.Mesh(nwRailGeo, mats.alNoorWhiteCladding);
      nwRail.position.set(fx - 0.08, y - 0.02, -5.85);
      group.add(nwRail);

      const swSlab = new THREE.Mesh(swSlabGeo, mats.alNoorWhiteCladding);
      swSlab.position.set(fx + 1.6, y - 1.08, sz - 1.6);
      swSlab.castShadow = true;
      group.add(swSlab);

      const swGlass = new THREE.Mesh(swGlassGeo, mats.emeraldBalconyGlass);
      swGlass.position.set(fx + 1.6, y - 0.48, sz - 1.6);
      group.add(swGlass);

      for (const wx of [-2.2, 2.2, 6.2]) {
        this.addBox(ctx, group, 2.1, 1.52, 0.22, mats.damasWindowGreen, wx, y + 0.12, sz + 0.04, false);
      }
      for (const wz of [-6.0, 0, 6.0]) {
        this.addBox(ctx, group, 0.22, 1.52, 2.2, mats.damasWindowGreen, hw + 0.04, y + 0.12, wz, false);
      }
    }

    // Rooftop white parapet & curved tubular metal roof crowns
    this.addBox(ctx, group, w + 0.45, 0.85, d + 0.45, mats.alNoorWhiteCladding, 0, h + 0.42, 0);
    const roofCrownGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(2.8, 0.11, 8, 16, Math.PI));
    for (const tz of [-5.8, 0.8]) {
      const crown = new THREE.Mesh(roofCrownGeo, mats.alNoorWhiteCladding);
      crown.rotation.y = Math.PI / 2;
      crown.position.set(fx + 0.8, h + 0.75, tz);
      group.add(crown);
    }

    // === ACROSS 32 STREET LANDMARK BACKDROP ===
    // 1. Modern 10-Story Curved Blue-Glass & White Horizontal-Band Tower
    const modern32 = new THREE.Group();
    modern32.position.set(2.0, 0, 46.5);
    const mRad = 11.5;
    const mH = 31.0;
    this.addCylinder(ctx, modern32, mRad, mRad, mH, mats.alNoorCobaltGlass, 0, mH / 2, 0, 22, true);
    for (let f = 0; f < 9; f++) {
      const fy = 4.2 + f * 2.95;
      this.addCylinder(ctx, modern32, mRad + 0.55, mRad + 0.55, 0.42, mats.alNoorWhiteCladding, 0, fy, 0, 22, false);
    }
    this.addCylinder(ctx, modern32, mRad + 0.7, mRad + 0.7, 1.1, mats.alNoorWhiteCladding, 0, mH + 0.55, 0, 22, false);
    group.add(modern32);

    // 2. 7-Story Sandy-Cream Blue-Windowed Apartment Block across West-South corner of 32 St
    const sand32 = new THREE.Group();
    sand32.position.set(-40.0, 0, 50.0);
    sand32.rotation.y = 0.22;
    const sw2 = 22.0;
    const sh2 = 25.5;
    const sd2 = 16.5;
    this.addBox(ctx, sand32, sw2, sh2, sd2, mats.p557SandBeige, 0, sh2 / 2, 0);
    this.addBox(ctx, sand32, sw2 + 0.5, 0.85, sd2 + 0.5, mats.damasIvoryStucco, 0, sh2 + 0.42, 0);
    for (let f = 0; f < 7; f++) {
      const fy = 4.4 + f * 3.02;
      for (const wx of [-7.8, -4.6, -1.5, 1.5, 4.6, 7.8]) {
        this.addBox(ctx, sand32, 1.85, 1.5, 0.22, mats.alNoorCobaltGlass, wx, fy, -sd2 / 2 - 0.04, false);
      }
      for (const wz of [-4.8, 0, 4.8]) {
        this.addBox(ctx, sand32, 0.22, 1.5, 2.1, mats.alNoorCobaltGlass, sw2 / 2 + 0.04, fy, wz, false);
      }
    }
    group.add(sand32);
  }
}
