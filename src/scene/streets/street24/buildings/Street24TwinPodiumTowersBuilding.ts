import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const TWIN_WORLD_POS = street24LocalToWorld(-104.3, -21.9);

/**
 * Street 24 / Amman St Twin 12-Story Cream Curved-Crown Podium Towers (OSM Relations 5623449 & 5623450).
 * Authored natively at 1:1 real-world meters:
 * - Massive shared 96.0 m × 58.0 m × 6.0 m ground podium extending close to the Street 24 (+Z)
 *   and 19A St (-X) sidewalks with dark granite plinth, grand central stepped breezeway portal
 *   between the towers, ventilated mesh parking bays, twin underground garage ramps, wrap-around
 *   Al Madina Hypermarket NW corner on 19A St, and warm brown travertine Amman St (-Z) retail strip
 *   (Vasanta Bhavan, Alam Hawa Beauty Centre, LIFE Pharmacy, Naqaa Al Madina Hypermarket).
 * - Twin 33.1 m × 47.0 m × 51.8 m (P + 12) cream residential towers positioned directly on their
 *   real OSM footprints (17.6 m central breezeway gap), featuring sweeping bowed balcony bays,
 *   flanking rectangular iron-railed balconies, 5-bay long flanks, and semicircular arched rooftop crowns.
 * - Adjacent East open paved/sandy parking lot with red-and-white roadside railings and parked cars
 *   bridging toward Sundos Al-Nahda.
 */
export class Street24TwinPodiumTowersBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street24_twin_podium_towers',
    name: 'Street 24 / Amman St Twin 12-Story Podium Towers',
    godotSlug: 'street24_twin_podium_towers',
    street: 'street24',
    category: 'building',
    summary:
      'Full-scale 1:1 OSM twin 12-story cream residential towers (each 33.1 m × 47.0 m) atop an oversized 96 m × 58 m shared retail & ventilated parking podium hugging the Street 24 and 19A St sidewalks, with grand central stepped breezeway, bowed balconies, arched crowns, and Amman St retail strip.',
    position: { x: TWIN_WORLD_POS.x, y: 0, z: TWIN_WORLD_POS.z },
    rotationY: -0.4098,
    bounds: { x: 96, y: 52, z: 58 },
    focusCamera: { x: -24.0, y: 18.0, z: -86.0 },
    focusTarget: { x: -56.13, y: 20.0, z: -158.19 },
  };

  protected override buildOsmFootprintPodium(): void {}

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // ---------------------------------------------------------------------------
    // 1. Massive Shared Ground Podium (96.0 m × 58.0 m × 6.0 m, hugging sidewalks)
    // ---------------------------------------------------------------------------
    const podW = 96.0; // x in [-48.0, +48.0]
    const podD = 58.0; // z in [-29.0, +29.0]
    const podH = 6.0;
    const halfW = podW / 2; // 48.0
    const halfD = podD / 2; // 29.0
    const breezewayCenterX = 2.0; // Exact midpoint between West tower (-23.35) & East tower (+27.35)
    const breezewayW = 16.0; // x in [-6.0, +10.0]

    // Split podium core into West wing [-48..-6] and East wing [+10..+48] so the central breezeway is genuinely open
    const westWingW = 42.0;
    const westWingCenterX = -halfW + westWingW / 2; // -27.0
    const eastWingW = 38.0;
    const eastWingCenterX = halfW - eastWingW / 2; // +29.0

    // Dark recessed garage interiors behind ventilated podium walls
    this.addBox(ctx, group, westWingW - 1.4, podH - 0.8, podD - 1.4, mats.trioDarkGranite, westWingCenterX, (podH - 0.8) / 2, 0);
    this.addBox(ctx, group, eastWingW - 1.4, podH - 0.8, podD - 1.4, mats.trioDarkGranite, eastWingCenterX, (podH - 0.8) / 2, 0);

    // Continuous full-width top cream parapet / fascia beam spanning across BOTH wings and over the central breezeway (Photos 2 & 3)
    this.addBox(ctx, group, podW, 1.85, podD, mats.damasIvoryStucco, 0, podH - 0.92, 0);
    this.addBox(ctx, group, podW - 0.8, 0.16, podD - 0.8, mats.rooftopConcrete, 0, podH + 0.08, 0, false);

    // Central open breezeway elevated courtyard deck, side lobby walls, and grand 5-step dark granite staircase (Photos 2 & 3)
    this.addBox(ctx, group, breezewayW + 0.8, 1.05, podD - 4.0, mats.compoundWallConcrete, breezewayCenterX, 0.52, -1.8, false);
    // Grand front staircase rising from Street 24 sidewalk (z = +29.0) into the central breezeway plaza
    for (let step = 0; step < 5; step++) {
      const stepH = 0.21;
      const stepY = stepH * (step + 0.5);
      const stepZ = halfD - 0.3 - step * 0.42;
      this.addBox(ctx, group, breezewayW - 0.4, stepH, 0.44, mats.trioDarkGranite, breezewayCenterX, stepY, stepZ, false);
    }
    // Recessed tower lobby facades flanking left (-6.0) & right (+10.0) of the breezeway courtyard
    for (const lx of [-5.8, 9.8]) {
      this.addBox(ctx, group, 0.6, podH - 1.8, 18.0, mats.damasIvoryStucco, lx, (podH - 1.8) / 2, 16.0);
      this.addBox(ctx, group, 0.72, 2.75, 4.6, mats.carGlass, lx, 2.4, 18.5, false);
      this.addBox(ctx, group, 0.72, 2.4, 3.4, mats.palmInteriorGlow, lx, 2.3, 12.2, false);
    }

    // Dark polished granite plinth base along South (+Z), West (-X), and East (+X) facades (Photos 1, 2, 3, 4)
    this.addBox(ctx, group, westWingW, 0.85, 0.42, mats.trioDarkGranite, westWingCenterX, 0.42, halfD - 0.12, false);
    this.addBox(ctx, group, eastWingW, 0.85, 0.42, mats.trioDarkGranite, eastWingCenterX, 0.42, halfD - 0.12, false);
    this.addBox(ctx, group, 0.42, 0.85, podD, mats.trioDarkGranite, -halfW + 0.12, 0.42, 0, false);
    this.addBox(ctx, group, 0.42, 0.85, podD, mats.trioDarkGranite, halfW - 0.12, 0.42, 0, false);

    // South (+Z) Street 24 Ventilated Podium Bays, Piers, Mesh Grilles & Dual Underground Ramps (Photos 2, 3, 4)
    const southPiersX = [
      -47.4, -41.5, -35.2, -25.8, -19.2, -12.6, -6.2,
      10.2, 16.8, 23.4, 30.0, 38.8, 43.6, 47.4,
    ];
    for (const px of southPiersX) {
      this.addBox(ctx, group, 1.25, podH, 1.15, mats.damasIvoryStucco, px, podH / 2, halfD - 0.55);
    }

    // Ventilated mesh-grille bays (lower perforated mesh + horizontal cream rail + upper dark ventilation slot)
    const southGrilleBays: [number, number][] = [
      [-44.45, 4.8],
      [-38.35, 5.1],
      [-22.5, 5.4],
      [-15.9, 5.4],
      [-9.4, 5.2],
      [13.5, 5.4],
      [20.1, 5.4],
      [26.7, 5.4],
      [41.2, 3.6],
      [45.5, 2.7],
    ];
    for (const [gx, gw] of southGrilleBays) {
      this.addBox(ctx, group, gw, 1.95, 0.24, mats.podiumMeshGrille, gx, 1.82, halfD - 0.34, false);
      this.addBox(ctx, group, gw + 0.16, 0.28, 0.36, mats.damasIvoryStucco, gx, 2.94, halfD - 0.3, false);
    }

    // Boom barriers across West (-30.5) & East (+34.4) underground parking ramp entrances
    for (const rampX of [-30.5, 34.4]) {
      for (let i = 0; i < 6; i++) {
        this.addBox(
          ctx,
          group,
          0.72,
          0.12,
          0.12,
          i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
          rampX - 1.8 + i * 0.72,
          1.15,
          halfD - 0.5,
          false,
        );
      }
    }

    // Street-24 roadside props (chevron sign at breezeway East pier, blue RTA P sign, West utility kiosk — Photos 2 & 3)
    const centerChevron = ctx.furniture.createChevronSign();
    centerChevron.position.set(11.6, 0.06, halfD + 0.75);
    centerChevron.scale.setScalar(0.78);
    group.add(centerChevron);

    const rtaSign = ctx.furniture.createRtaParkingPost();
    rtaSign.position.set(-14.5, 0.08, halfD + 0.95);
    group.add(rtaSign);

    const kiosk = new THREE.Group();
    kiosk.position.set(-36.2, 0.08, halfD + 0.78);
    this.addBox(ctx, kiosk, 1.5, 2.1, 1.0, mats.alNoorSlateBand, 0, 1.05, 0);
    this.addBox(ctx, kiosk, 1.05, 0.58, 0.14, mats.trioDarkGranite, 0, 1.52, 0.5, false);
    this.addBox(ctx, kiosk, 1.2, 0.72, 0.08, mats.charityBinBlue, 0, 0.75, 0.52, false);
    group.add(kiosk);

    // East (+X) Podium Flank facing Open Sandy Parking Lot (Photo 1)
    for (const pz of [-28.2, -20.0, -12.0, -4.0, 4.0, 12.0, 20.0, 28.2]) {
      this.addBox(ctx, group, 1.15, podH, 1.25, mats.damasIvoryStucco, halfW - 0.55, podH / 2, pz);
    }
    for (const [gz, gd] of [
      [-24.1, 6.8],
      [-16.0, 6.8],
      [-8.0, 6.8],
      [0.0, 6.8],
      [8.0, 6.8],
      [16.0, 6.8],
      [24.1, 6.8],
    ]) {
      this.addBox(ctx, group, 0.24, 1.95, gd, mats.podiumMeshGrille, halfW - 0.34, 1.82, gz, false);
      this.addBox(ctx, group, 0.36, 0.28, gd + 0.16, mats.damasIvoryStucco, halfW - 0.3, 2.94, gz, false);
    }

    // West (-X) 19A St Flank (Photo 4): cream ventilated parking bays + large brown louver door + Al Madina NW corner
    this.addBox(ctx, group, 1.0, podH, podD, mats.damasIvoryStucco, -halfW + 0.5, podH / 2, 0);
    // Large brown mechanical louver doors on SW corner (Photo 4)
    this.addBox(ctx, group, 0.28, 3.2, 6.4, mats.p531BrownStone, -halfW - 0.06, 2.45, 22.8, false);
    // Ventilated horizontal parking cutouts along middle of West 19A St flank (Photo 4)
    for (const gz of [13.5, 6.2, -1.0]) {
      this.addBox(ctx, group, 0.28, 1.35, 5.2, mats.trioDarkGranite, -halfW - 0.04, 3.55, gz, false);
      this.addBox(ctx, group, 0.24, 1.75, 5.2, mats.podiumMeshGrille, -halfW - 0.04, 1.78, gz, false);
    }

    // ---------------------------------------------------------------------------
    // 2. North (-Z) Amman St Warm Brown-Travertine Retail Strip & Wrap-Around NW Corner (Photo 5)
    // ---------------------------------------------------------------------------
    const vasantaMat = ctx.signage.getOrCreate('twin_vasanta_bhavan_sign', {
      width: 640,
      height: 160,
      emissiveColor: 0xffebb8,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#4a2511';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f59e0b';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#fde68a';
        c.font = '900 48px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Vasanta Bhavan', cw / 2, 56);
        c.fillStyle = '#fef3c7';
        c.font = '700 28px sans-serif';
        c.fillText('VEGETARIAN RESTAURANT  •  فاسانتا بافان', cw / 2, 112);
      },
    });
    const alamHawaMat = ctx.signage.getOrCreate('twin_alam_hawa_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xffd1d9,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#9f1239';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fda4af';
        c.lineWidth = 5;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#ffffff';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('ALAM HAWA', cw / 2, 56);
        c.fillStyle = '#ffe4e6';
        c.font = '700 26px sans-serif';
        c.fillText('BEAUTY CENTRE  مركز عالم حواء للتجميل', cw / 2, 110);
      },
    });
    const lifePharmacyMat = ctx.signage.getOrCreate('twin_life_pharmacy_sign', {
      width: 640,
      height: 160,
      emissiveColor: 0xe9d5ff,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, '#3b0764');
        grad.addColorStop(1, '#1e3a8a');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ef4444';
        c.beginPath();
        c.arc(82, ch / 2, 42, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('★', 82, ch / 2 + 2);
        c.textAlign = 'left';
        c.font = '900 62px sans-serif';
        c.fillText('LIFE', 144, 62);
        c.fillStyle = '#e0e7ff';
        c.font = '700 32px sans-serif';
        c.fillText('PHARMACY  لايف', 144, 118);
      },
    });
    const naqaaAlMadinaMat = ctx.signage.getOrCreate('twin_naqaa_al_madina_sign', {
      width: 768,
      height: 160,
      emissiveColor: 0xf8fff8,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#15803d';
        c.fillRect(0, ch - 18, cw, 18);
        c.fillStyle = '#dc2626';
        c.font = '900 46px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL MADINA HYPERMARKET', cw / 2 - 42, 54);
        c.fillStyle = '#15803d';
        c.font = '800 30px sans-serif';
        c.fillText('نقاء المدينة هايبرماركت', cw / 2 - 42, 108);
        c.fillStyle = '#1d4ed8';
        c.fillRect(cw - 156, 12, 144, ch - 36);
        c.fillStyle = '#ffffff';
        c.font = '800 22px sans-serif';
        c.fillText('WALL STREET', cw - 84, 58);
        c.fillText('EXCHANGE', cw - 84, 94);
      },
    });
    const westAlMadinaMat = ctx.signage.getOrCreate('twin_west_naqaa_corner_sign', {
      width: 640,
      height: 160,
      emissiveColor: 0xf0fff4,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ffffff';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.font = '900 50px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL MADINA', cw / 2, 54);
        c.fillStyle = '#15803d';
        c.font = '900 40px sans-serif';
        c.fillText('HYPERMARKET', cw / 2, 112);
      },
    });
    const open24BannerMat = ctx.signage.getOrCreate('twin_open_24_pharmacy_banner', {
      width: 256,
      height: 512,
      emissiveColor: 0xe0e7ff,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, 0, ch);
        grad.addColorStop(0, '#1e3a8a');
        grad.addColorStop(0.62, '#3b82f6');
        grad.addColorStop(1, '#db2777');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#ffffff';
        c.lineWidth = 8;
        c.strokeRect(8, 8, cw - 16, ch - 16);
        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('OPEN', cw / 2, 108);
        c.fillStyle = '#fde047';
        c.font = '900 84px sans-serif';
        c.fillText('24', cw / 2, 208);
        c.fillStyle = '#ffffff';
        c.font = '800 40px sans-serif';
        c.fillText('HOURS', cw / 2, 290);
        c.font = '800 32px sans-serif';
        c.fillText('PHARMACY', cw / 2, 378);
        c.font = '700 30px serif';
        c.fillText('صيدلية ٢٤ ساعة', cw / 2, 438);
      },
    });

    // Warm brown-taupe travertine cladding across the full 96 m Amman St (-Z) retail podium (Photo 5)
    const northZ = -halfD; // -29.0
    this.addBox(ctx, group, podW, podH, 1.0, mats.p531TaupeStucco, 0, podH / 2, northZ + 0.5);

    // 1) East / Viewer Left (+X): Vasanta Bhavan
    this.addPlane(ctx, group, 16.8, 1.65, vasantaMat, 33.5, 4.45, northZ - 0.14, Math.PI);
    this.addBox(ctx, group, 15.8, 3.35, 0.24, mats.trioDarkGranite, 33.5, 1.8, northZ - 0.02, false);
    this.addBox(ctx, group, 14.8, 3.05, 0.28, mats.palmInteriorGlow, 33.5, 1.8, northZ - 0.04, false);

    // 2) Center-East: Alam Hawa Beauty Centre
    this.addPlane(ctx, group, 13.8, 1.65, alamHawaMat, 14.5, 4.45, northZ - 0.14, Math.PI);
    this.addBox(ctx, group, 12.8, 3.35, 0.24, mats.trioDarkGranite, 14.5, 1.8, northZ - 0.02, false);
    this.addBox(ctx, group, 11.8, 3.05, 0.28, mats.palmInteriorGlow, 14.5, 1.8, northZ - 0.04, false);

    // 3) Center Breezeway Utility Wall between the towers (Photo 5 — warm brown recessed wood/stone louver wall)
    this.addBox(ctx, group, 13.5, 4.1, 0.3, mats.p531BrownStone, -1.5, 2.05, northZ - 0.02, false);

    // 4) Center-West: LIFE Pharmacy
    this.addPlane(ctx, group, 13.2, 1.75, lifePharmacyMat, -17.5, 4.45, northZ - 0.14, Math.PI);
    this.addBox(ctx, group, 12.2, 3.35, 0.24, mats.trioDarkGranite, -17.5, 1.8, northZ - 0.02, false);
    this.addBox(ctx, group, 11.4, 3.05, 0.28, mats.palmInteriorGlow, -17.5, 1.8, northZ - 0.04, false);

    // 5) Far-West / Viewer Right (-X): Naqaa Al Madina Hypermarket + Wall Street Exchange
    this.addPlane(ctx, group, 20.5, 1.85, naqaaAlMadinaMat, -36.5, 4.5, northZ - 0.16, Math.PI);
    this.addBox(ctx, group, 19.2, 3.35, 0.24, mats.trioDarkGranite, -36.5, 1.8, northZ - 0.02, false);
    this.addBox(ctx, group, 18.2, 3.05, 0.28, mats.palmInteriorGlow, -36.5, 1.8, northZ - 0.04, false);

    // Wrap-around Al Madina Hypermarket travertine corner on North half of West (-X) 19A St flank (Photos 4 & 5)
    this.addBox(ctx, group, 0.36, podH, 18.0, mats.p531TaupeStucco, -halfW - 0.12, podH / 2, -20.0);
    this.addPlane(ctx, group, 12.5, 1.75, westAlMadinaMat, -halfW - 0.34, 4.5, -20.5, -Math.PI / 2);
    this.addBox(ctx, group, 0.26, 3.25, 10.5, mats.palmInteriorGlow, -halfW - 0.22, 1.8, -20.5, false);
    this.addPlane(ctx, group, 1.8, 3.4, open24BannerMat, -halfW - 0.28, 3.5, -9.2, -Math.PI / 2);

    // Red-and-white roadwork Jersey barriers hugging the 19A St / Street 24 SW corner curb (Photo 4)
    for (let i = 0; i < 12; i++) {
      this.addBox(
        ctx,
        group,
        0.65,
        0.92,
        1.9,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        -halfW - 1.5,
        0.46,
        2.0 + i * 2.15,
      );
    }

    // ---------------------------------------------------------------------------
    // 3. Twin 12-Story Cream Curved-Crown Residential Towers (Exact OSM 33.1 m × 47.0 m)
    // ---------------------------------------------------------------------------
    const tw = 33.1; // Exact OSM width per tower
    const td = 47.0; // Exact OSM depth per tower
    const htw = tw / 2; // 16.55
    const htd = td / 2; // 23.5
    const floors = 12;
    const floorH = 3.45;
    const towerH = floors * floorH; // 41.4 m (roof at y = 47.4 m, crowns up to ~51.8 m)
    const roofY = podH + towerH; // 47.4 m

    // Shared curved balcony & semicircular rooftop crown geometries
    const endBowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(4.8, 4.8, 0.42, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );
    const endBowRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(4.74, 4.74, 1.05, 18, 1, true, -Math.PI * 0.37, Math.PI * 0.74),
    );
    const sideBowSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.4, 5.4, 0.42, 18, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
    );
    const sideBowRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.34, 5.34, 1.05, 18, 1, true, -Math.PI * 0.37, Math.PI * 0.74),
    );
    const endCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(5.6, 5.6, 1.35, 20, 1, false, Math.PI / 2, Math.PI),
    );
    const sideCrownGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(6.8, 6.8, 1.35, 20, 1, false, Math.PI / 2, Math.PI),
    );

    const buildSingleOsmTower = (towerIndex: number): THREE.Group => {
      const t = new THREE.Group();

      // Main warm sand-cream stucco structural core (31.5 m × 45.4 m recessed slightly inside balcony planes)
      this.addBox(ctx, t, tw - 1.6, towerH, td - 1.6, mats.jawaherSandStucco, 0, podH + towerH / 2, 0);

      // 4 bold vertical corner piers + flanking bay piers on South/North ends & East/West long flanks
      for (const cx of [-htw + 0.85, htw - 0.85]) {
        for (const cz of [-htd + 0.85, htd - 0.85]) {
          this.addBox(ctx, t, 1.85, towerH + 1.4, 1.85, mats.damasIvoryStucco, cx, podH + (towerH + 1.4) / 2, cz);
        }
      }
      // Vertical piers dividing the 3 end-facade bays (left balcony | center bowed bay | right balcony)
      for (const px of [-5.1, 5.1]) {
        for (const endDir of [-1, 1] as const) {
          this.addBox(
            ctx,
            t,
            1.15,
            towerH + 1.1,
            1.25,
            mats.damasIvoryStucco,
            px,
            podH + (towerH + 1.1) / 2,
            endDir * (htd - 0.35),
          );
        }
      }
      // Vertical piers dividing the 5 long-flank bays (corner | ribbon | center bow | ribbon | corner — Photo 1)
      for (const pz of [-15.8, -6.4, 6.4, 15.8]) {
        for (const sideDir of [-1, 1] as const) {
          this.addBox(
            ctx,
            t,
            1.25,
            towerH + 1.1,
            1.15,
            mats.damasIvoryStucco,
            sideDir * (htw - 0.35),
            podH + (towerH + 1.1) / 2,
            pz,
          );
        }
      }

      // 12 Residential Floors
      for (let f = 0; f < floors; f++) {
        const y = podH + 1.75 + f * floorH;

        // A. South (+Z Street 24) & North (-Z Amman St) 33.1 m End Elevations (Photos 2, 3, 4, 5)
        for (const endDir of [-1, 1] as const) {
          const zEdge = endDir * htd;

          // Left & Right wide rectangular balcony bays (x = ±10.35, width 9.3 m)
          for (const bx of [-10.35, 10.35]) {
            this.addBox(ctx, t, 9.3, 0.42, 1.85, mats.damasIvoryStucco, bx, y - 1.25, zEdge + endDir * 0.25);
            this.addBox(ctx, t, 9.0, 1.04, 0.14, mats.darkIronLattice, bx, y - 0.54, zEdge + endDir * 1.08, false);
            this.addBox(ctx, t, 7.8, 2.05, 0.22, mats.alGurgWindowBrown, bx, y + 0.18, zEdge - endDir * 0.68, false);
          }

          // Center sweeping bowed/curved balcony bay (radius 4.8 m)
          const bowSlab = new THREE.Mesh(endBowSlabGeo, mats.damasIvoryStucco);
          if (endDir === -1) bowSlab.rotation.y = Math.PI;
          bowSlab.position.set(0, y - 1.25, zEdge - endDir * 2.25);
          t.add(bowSlab);

          const bowRail = new THREE.Mesh(endBowRailGeo, mats.darkIronLattice);
          if (endDir === -1) bowRail.rotation.y = Math.PI;
          bowRail.position.set(0, y - 0.54, zEdge - endDir * 2.25);
          t.add(bowRail);

          this.addBox(ctx, t, 7.2, 2.05, 0.22, mats.damasWindowGreen, 0, y + 0.18, zEdge - endDir * 0.62, false);
        }

        // B. East (+X) & West (-X) 47.0 m Long Flanks (Photo 1 & Photo 4 — 5-bay symmetrical composition)
        for (const sideDir of [-1, 1] as const) {
          const xEdge = sideDir * htw;

          // 1) Outer corner projecting balcony bays (z = ±19.65, depth 6.2 m)
          for (const bz of [-19.65, 19.65]) {
            this.addBox(ctx, t, 1.8, 0.42, 6.2, mats.damasIvoryStucco, xEdge + sideDir * 0.25, y - 1.25, bz);
            this.addBox(ctx, t, 0.14, 1.04, 6.0, mats.darkIronLattice, xEdge + sideDir * 1.06, y - 0.54, bz, false);
            this.addBox(ctx, t, 0.22, 2.05, 5.1, mats.alGurgWindowBrown, xEdge - sideDir * 0.68, y + 0.18, bz, false);
          }

          // 2) Inner flanking ribbon-window & recessed loggia bays (z = ±11.1, depth 8.2 m)
          for (const rz of [-11.1, 11.1]) {
            this.addBox(ctx, t, 0.65, 0.46, 8.3, mats.damasIvoryStucco, xEdge - sideDir * 0.22, y - 1.25, rz);
            this.addBox(ctx, t, 0.22, 1.95, 7.6, mats.alGurgWindowBrown, xEdge - sideDir * 0.68, y + 0.12, rz, false);
          }

          // 3) Center sweeping bowed/curved balcony bay along the 47 m flank (z = 0, radius 5.4 m — Photo 1!)
          const sideBowSlab = new THREE.Mesh(sideBowSlabGeo, mats.damasIvoryStucco);
          sideBowSlab.rotation.y = sideDir === 1 ? Math.PI / 2 : -Math.PI / 2;
          sideBowSlab.position.set(xEdge - sideDir * 2.55, y - 1.25, 0);
          t.add(sideBowSlab);

          const sideBowRail = new THREE.Mesh(sideBowRailGeo, mats.darkIronLattice);
          sideBowRail.rotation.y = sideDir === 1 ? Math.PI / 2 : -Math.PI / 2;
          sideBowRail.position.set(xEdge - sideDir * 2.55, y - 0.54, 0);
          t.add(sideBowRail);

          this.addBox(ctx, t, 0.22, 2.05, 8.6, mats.damasWindowGreen, xEdge - sideDir * 0.62, y + 0.18, 0, false);
        }

        // Subtle balcony greenery accents on East tower middle floors (visible in Photo 1)
        if (towerIndex === 0 && (f === 4 || f === 6 || f === 8)) {
          this.addBox(ctx, t, 2.8, 0.6, 0.45, mats.treeFoliageLight, 10.2, y - 0.2, htd + 1.12, false);
          this.addBox(ctx, t, 0.45, 0.6, 3.2, mats.treeFoliage, htw + 1.1, y - 0.2, 19.5, false);
        }
      }

      // Rooftop Parapet, Semicircular Arched Crowns on all 4 Faces, and Stair/MEP Bulkhead
      this.addBox(ctx, t, tw + 0.8, 1.4, td + 0.8, mats.damasIvoryStucco, 0, roofY + 0.7, 0);
      this.addBox(ctx, t, tw - 0.6, 0.16, td - 0.6, mats.rooftopConcrete, 0, roofY + 1.42, 0, false);
      this.addBox(ctx, t, 11.2, 3.0, 14.5, mats.damasIvoryStucco, 0, roofY + 2.9, 0);
      for (const acX of [-9.5, -7.2, 7.2, 9.5]) {
        for (const acZ of [-12.0, 12.0]) {
          this.addBox(ctx, t, 1.2, 0.85, 0.6, mats.acCondenserUnit, acX, roofY + 1.85, acZ, false);
        }
      }

      // Semicircular rooftop parapet crowns above all 4 curved balcony stacks
      for (const endDir of [-1, 1] as const) {
        const endCrown = new THREE.Mesh(endCrownGeo, mats.damasIvoryStucco);
        endCrown.rotation.x = Math.PI / 2;
        endCrown.scale.set(1.0, 1.0, 0.65);
        endCrown.position.set(0, roofY + 0.8, endDir * (htd - 0.25));
        t.add(endCrown);
      }
      for (const sideDir of [-1, 1] as const) {
        const sideCrown = new THREE.Mesh(sideCrownGeo, mats.damasIvoryStucco);
        sideCrown.rotation.z = Math.PI / 2;
        sideCrown.rotation.x = Math.PI / 2;
        sideCrown.scale.set(1.0, 1.0, 0.62);
        sideCrown.position.set(sideDir * (htw - 0.25), roofY + 0.8, 0);
        t.add(sideCrown);
      }

      return t;
    };

    // Place East (+27.35) & West (-23.35) towers directly on their real OSM footprints (17.6 m central breezeway gap)
    const towerEast = buildSingleOsmTower(0);
    towerEast.position.set(27.35, 0, 3.0);
    group.add(towerEast);

    const towerWest = buildSingleOsmTower(1);
    towerWest.position.set(-23.35, 0, 3.0);
    group.add(towerWest);

    // ---------------------------------------------------------------------------
    // 4. East Open Sandy/Paved Parking Lot + Red-White Roadside Railings (Photo 1)
    //    Fits cleanly between East podium edge (x = +48) and Sundos Al-Nahda (x = +96.4)
    // ---------------------------------------------------------------------------
    const lot = new THREE.Group();
    lot.position.set(70.5, 0, 2.0);
    this.addBox(ctx, lot, 39.0, 0.08, 46.0, mats.gravelYard, 0, 0.04, 0, false);

    // Red-and-white metal parking barrier rail along Street 24 edge (z = +25.0 in local frame, well clear of asphalt)
    for (let i = 0; i < 19; i++) {
      const rx = -18.0 + i * 2.0;
      const isRed = i % 2 === 0;
      this.addBox(ctx, lot, 1.96, 0.09, 0.09, isRed ? mats.barrierRed : mats.barrierWhite, rx, 0.88, 22.8, false);
      this.addBox(ctx, lot, 1.96, 0.08, 0.08, isRed ? mats.barrierWhite : mats.barrierRed, rx, 0.48, 22.8, false);
      this.addBox(ctx, lot, 0.09, 0.94, 0.09, mats.barrierWhite, rx - 0.98, 0.47, 22.8, false);
    }
    this.addBox(ctx, lot, 0.09, 0.94, 0.09, mats.barrierWhite, 19.0, 0.47, 22.8, false);

    const lotVehicles: [number, number, 'suv_white' | 'sedan_silver' | 'sedan_white'][] = [
      [-15.5, 19.2, 'suv_white'],
      [-10.2, 19.4, 'suv_white'],
      [-4.8, 19.2, 'sedan_silver'],
      [1.2, 19.4, 'sedan_white'],
      [7.8, 19.2, 'sedan_silver'],
      [13.6, 19.4, 'suv_white'],
      [-12.0, 6.5, 'sedan_white'],
      [-4.0, 6.5, 'suv_white'],
      [5.5, 6.5, 'sedan_silver'],
    ];
    lotVehicles.forEach(([vx, vz, variant], idx) => {
      const car = ctx.vehicles.createVehicle(variant);
      car.position.set(vx, 0.05, vz);
      car.rotation.y = 0.06 * (idx % 2 === 0 ? 1 : -1);
      lot.add(car);
    });
    group.add(lot);
  }
}
