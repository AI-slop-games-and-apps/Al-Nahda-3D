import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const TWIN_WORLD_POS = street24LocalToWorld(-104.3, -21.9);

/**
 * Street 24 / Amman St Twin 12-Story Cream Curved-Crown Podium Towers + Open Sandy Parking Lot.
 * Paired 12-story residential towers at the SE corner of the 19A St / Amman St Roundabout
 * over a shared 2-story retail & ventilated parking podium (Vasanta Bhavan, Alam Hawa,
 * LIFE Pharmacy, wrap-around Naqaa Al Madina Hypermarket corner entrance, OPEN 24 HOURS Pharmacy),
 * bowed balconies, parabolic arched crowns, and East sandy parking lot with red-white railings.
 */
export class Street24TwinPodiumTowersBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street24_twin_podium_towers',
    name: 'Street 24 / Amman St Twin 12-Story Podium Towers',
    godotSlug: 'street24_twin_podium_towers',
    street: 'street24',
    category: 'building',
    summary:
      'Paired 12-story cream residential towers at the SE corner of 19A St & Amman St Roundabout with shared retail/parking podium (Vasanta Bhavan, Alam Hawa, LIFE Pharmacy, Naqaa Al Madina Hypermarket corner entrance, OPEN 24 HOURS Pharmacy), sweeping curved balcony bays, arched rooftop crowns, and East sandy parking lot.',
    position: { x: TWIN_WORLD_POS.x, y: 0, z: TWIN_WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 48, y: 39, z: 22 },
    focusCamera: { x: -18.0, y: 4.5, z: -72.0 },
    focusTarget: { x: TWIN_WORLD_POS.x, y: 15.0, z: TWIN_WORLD_POS.z },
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
        const isUpperGlassFloor = f >= 7;

        for (const bx of [-6.6, 6.6]) {
          if (isUpperGlassFloor) {
            // Upper 3 stories feature gridded blue-teal curtain-wall corner glass bays (IMG_155721 & IMG_155724)
            this.addBox(ctx, t, 5.7, 2.35, 0.34, mats.alNoorConservatoryGlass, bx, y + 0.05, htd + 0.18, false);
            this.addBox(ctx, t, 5.9, 0.36, 0.55, mats.damasIvoryStucco, bx, y - 1.15, htd + 0.24);
            this.addBox(ctx, t, 5.7, 2.35, 0.34, mats.alNoorConservatoryGlass, bx, y + 0.05, -htd - 0.18, false);
            this.addBox(ctx, t, 5.9, 0.36, 0.55, mats.damasIvoryStucco, bx, y - 1.15, -htd - 0.24);
          } else {
            this.addBox(ctx, t, 5.8, 0.42, 1.55, mats.damasIvoryStucco, bx, y - 1.15, htd + 0.35);
            this.addBox(ctx, t, 5.6, 1.02, 0.14, mats.darkIronLattice, bx, y - 0.48, htd + 1.02, false);
            this.addBox(ctx, t, 4.8, 1.75, 0.2, mats.alGurgWindowBrown, bx, y + 0.18, htd - 0.58, false);

            // Mirror balconies onto North (-z) Amman St facade
            this.addBox(ctx, t, 5.8, 0.42, 1.55, mats.damasIvoryStucco, bx, y - 1.15, -htd - 0.35);
            this.addBox(ctx, t, 5.6, 1.02, 0.14, mats.darkIronLattice, bx, y - 0.48, -htd - 1.02, false);
            this.addBox(ctx, t, 4.8, 1.75, 0.2, mats.alGurgWindowBrown, bx, y + 0.18, -htd + 0.58, false);
          }
        }

        const bowSlab = new THREE.Mesh(bowSlabGeo, mats.damasIvoryStucco);
        bowSlab.position.set(0, y - 1.15, htd - 1.45);
        t.add(bowSlab);

        const bowRail = new THREE.Mesh(bowRailGeo, mats.darkIronLattice);
        bowRail.position.set(0, y - 0.48, htd - 1.45);
        t.add(bowRail);

        this.addBox(ctx, t, 5.8, 1.75, 0.2, mats.damasWindowGreen, 0, y + 0.18, htd - 0.52, false);

        // North (-z) curved center balcony facing Amman St
        const northBowSlab = new THREE.Mesh(bowSlabGeo, mats.damasIvoryStucco);
        northBowSlab.rotation.y = Math.PI;
        northBowSlab.position.set(0, y - 1.15, -htd + 1.45);
        t.add(northBowSlab);

        const northBowRail = new THREE.Mesh(bowRailGeo, mats.darkIronLattice);
        northBowRail.rotation.y = Math.PI;
        northBowRail.position.set(0, y - 0.48, -htd + 1.45);
        t.add(northBowRail);

        this.addBox(ctx, t, 5.8, 1.75, 0.2, mats.damasWindowGreen, 0, y + 0.18, -htd + 0.52, false);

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
      this.addBox(ctx, t, tw - 0.2, 0.14, td - 0.2, mats.rooftopConcrete, 0, roofY + 1.15, 0, false);
      this.addBox(ctx, t, 7.4, 2.2, 6.2, mats.damasIvoryStucco, 0, roofY + 2.1, 0);
      for (const acX of [-6.2, -4.4, 4.4, 6.2]) {
        this.addBox(ctx, t, 0.9, 0.68, 0.4, mats.acCondenserUnit, acX, roofY + 1.52, 5.4, false);
      }

      const southCrown = new THREE.Mesh(southCrownGeo, mats.damasIvoryStucco);
      southCrown.rotation.x = Math.PI / 2;
      southCrown.scale.set(1.0, 1.0, 0.62);
      southCrown.position.set(0, roofY + 0.4, htd - 0.1);
      t.add(southCrown);

      const northCrown = new THREE.Mesh(southCrownGeo, mats.damasIvoryStucco);
      northCrown.rotation.x = Math.PI / 2;
      northCrown.scale.set(1.0, 1.0, 0.62);
      northCrown.position.set(0, roofY + 0.4, -htd + 0.1);
      t.add(northCrown);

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

    // North (-z) Amman St Retail Podium:
    // East (+x / Viewer Left) -> Vasanta Bhavan | Alam Hawa Beauty Centre | LIFE Pharmacy | Naqaa Al Madina Hypermarket (-x / Viewer Right)
    const vasantaMat = ctx.signage.getOrCreate('twin_vasanta_bhavan_sign', {
      width: 640,
      height: 160,
      emissiveColor: 0xffebb8,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#5c2d16';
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
        c.fillText('BEAUTY CENTRE  مركز عالم حواء', cw / 2, 110);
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
        grad.addColorStop(0, '#4c1d95');
        grad.addColorStop(1, '#312e81');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        // Red LIFE star badge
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
        c.font = '700 30px sans-serif';
        c.fillText('PHARMACY  صيدلية لايف', 144, 116);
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
        c.fillText('NAQAA AL MADINA', cw / 2 - 40, 52);
        c.fillStyle = '#15803d';
        c.font = '800 32px sans-serif';
        c.fillText('HYPERMARKET  •  نقاء المدينة هايبرماركت', cw / 2 - 40, 108);
        // Blue Wall Street Exchange sub-panel on far right
        c.fillStyle = '#1d4ed8';
        c.fillRect(cw - 148, 12, 136, ch - 36);
        c.fillStyle = '#ffffff';
        c.font = '800 22px sans-serif';
        c.fillText('WALL ST.', cw - 80, 58);
        c.fillText('EXCHANGE', cw - 80, 94);
      },
    });

    const northPodZ = -podFrontZ - 0.12;
    this.addBox(ctx, group, podW + 0.4, 1.85, 0.35, mats.trioDarkGranite, 0, 4.35, northPodZ);

    // Vasanta Bhavan (+x East / Viewer Left)
    this.addPlane(ctx, group, 11.4, 1.55, vasantaMat, 16.5, 4.35, northPodZ - 0.22, Math.PI);
    this.addBox(ctx, group, 10.6, 3.1, 0.24, mats.palmInteriorGlow, 16.5, 1.75, northPodZ + 0.12, false);

    // Alam Hawa Beauty Centre (Center-East)
    this.addPlane(ctx, group, 8.8, 1.55, alamHawaMat, 5.6, 4.35, northPodZ - 0.22, Math.PI);
    this.addBox(ctx, group, 8.2, 3.1, 0.24, mats.palmInteriorGlow, 5.6, 1.75, northPodZ + 0.12, false);

    // LIFE Pharmacy (Center-West)
    this.addPlane(ctx, group, 10.4, 1.55, lifePharmacyMat, -5.2, 4.35, northPodZ - 0.22, Math.PI);
    this.addBox(ctx, group, 9.8, 3.1, 0.24, mats.palmInteriorGlow, -5.2, 1.75, northPodZ + 0.12, false);

    // Naqaa Al Madina Hypermarket + Wall Street Exchange (Far West / Viewer Right -x)
    this.addPlane(ctx, group, 12.2, 1.55, naqaaAlMadinaMat, -16.8, 4.35, northPodZ - 0.22, Math.PI);
    this.addBox(ctx, group, 11.4, 3.1, 0.24, mats.palmInteriorGlow, -16.8, 1.75, northPodZ + 0.12, false);

    // West (-x) 19A St Roundabout Corner Podium:
    // Wrap-around Naqaa Al Madina Hypermarket travertine corner, WELCOME recessed entrance with stairs & handrails,
    // 2-story ventilated ivory parking slits, vertical OPEN 24 HOURS Pharmacy banner, and curving red/white Jersey barriers
    const westFaceX = -podW / 2;
    const westAlMadinaMat = ctx.signage.getOrCreate('twin_west_naqaa_corner_sign', {
      width: 640,
      height: 160,
      emissiveColor: 0xf0fff4,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c2a78e';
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

    // Travertine stone NW corner facade + recessed WELCOME doorway & steps on West (-x) flank
    this.addBox(ctx, group, 0.36, podH, 9.4, mats.p531TaupeStucco, westFaceX - 0.14, podH / 2, -5.2);
    this.addPlane(ctx, group, 7.2, 1.55, westAlMadinaMat, westFaceX - 0.36, 4.4, -4.6, -Math.PI / 2);
    this.addBox(ctx, group, 0.28, 2.9, 4.4, mats.palmInteriorGlow, westFaceX - 0.24, 1.85, -4.4, false);
    this.addBox(ctx, group, 1.15, 0.45, 4.8, mats.compoundWallConcrete, westFaceX - 0.85, 0.22, -4.4, false);
    this.addBox(ctx, group, 0.08, 0.92, 1.4, mats.chromeTrim, westFaceX - 0.95, 0.88, -2.2, false);
    this.addBox(ctx, group, 0.08, 0.92, 1.4, mats.chromeTrim, westFaceX - 0.95, 0.88, -6.6, false);

    // 2-story ventilated ivory parking slits along South half of West (-x) 19A St flank
    for (const gz of [1.6, 5.0, 8.0]) {
      this.addBox(ctx, group, 0.3, 1.1, 2.4, mats.trioDarkGranite, westFaceX - 0.08, 1.35, gz, false);
      this.addBox(ctx, group, 0.3, 1.1, 2.4, mats.trioDarkGranite, westFaceX - 0.08, 3.45, gz, false);
    }
    this.addPlane(ctx, group, 1.55, 3.2, open24BannerMat, westFaceX - 0.28, 3.3, 2.2, -Math.PI / 2);

    // Red-and-white roadwork Jersey barriers along the NW roundabout edge
    for (let i = 0; i < 9; i++) {
      this.addBox(
        ctx,
        group,
        1.7,
        0.92,
        0.68,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        -22.2 + i * 1.9,
        0.46,
        -podFrontZ - 2.4,
      );
    }
    for (let i = 0; i < 6; i++) {
      this.addBox(
        ctx,
        group,
        0.68,
        0.92,
        1.7,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        westFaceX - 2.35,
        0.46,
        -9.6 + i * 1.9,
      );
    }

    // C. East open sandy parking lot between Vasanta Bhavan & Sundos Al-Nahda + red-white roadside metal railings & vehicles
    const lot = new THREE.Group();
    lot.position.set(40.0, 0, 2.5);
    this.addBox(ctx, lot, 33.5, 0.08, 16.5, mats.gravelYard, 0, 0.04, 0, false);

    for (let i = 0; i < 16; i++) {
      const rx = -15.0 + i * 2.0;
      const isRed = i % 2 === 0;
      this.addBox(ctx, lot, 1.96, 0.09, 0.09, isRed ? mats.barrierRed : mats.barrierWhite, rx, 0.88, 8.0, false);
      this.addBox(ctx, lot, 1.96, 0.08, 0.08, isRed ? mats.barrierWhite : mats.barrierRed, rx, 0.48, 8.0, false);
      this.addBox(ctx, lot, 0.09, 0.94, 0.09, mats.barrierWhite, rx - 0.98, 0.47, 8.0, false);
    }
    this.addBox(ctx, lot, 0.09, 0.94, 0.09, mats.barrierWhite, 16.0, 0.47, 8.0, false);

    const lotVehicles: [number, number, 'suv_white' | 'sedan_silver' | 'sedan_white'][] = [
      [-12.2, 4.4, 'suv_white'],
      [-7.4, 4.6, 'suv_white'],
      [-2.4, 4.4, 'sedan_silver'],
      [3.4, 4.6, 'sedan_white'],
      [10.2, 4.4, 'sedan_silver'],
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
