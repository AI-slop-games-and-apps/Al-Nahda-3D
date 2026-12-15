import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-170, -22);
const FOCUS_CAM = street24LocalToWorld(-140, -10);
const FOCUS_TGT = street24LocalToWorld(-170, -22);

/**
 * Tiger Tower (Kerala Castle Restaurant / Jupiter Al Nahda Polyclinic / Al Manahool Pharmacy).
 * SW corner of the 19A St / Amman St Roundabout — modeled closely from reference photography:
 * - 15-story cool light-silver & pearl-white ACP gridded residential tower with bold 2-tier stepped attic cornice
 * - East (+x) 19A St elevation: 5-bay recessed balcony grid divided by slender vertical silver fins,
 *   paired dark-framed windows with crisp center piers, white slab + dark tinted glass half-railings,
 *   full-height narrow vertical dark-glass stairwell slit, and slightly projecting SE corner balcony bay
 * - South (+z) Street 24 & West (-x) flanks: 4 tall recessed vertical dark-glass window ribbons framed by
 *   5 slender full-height fluted silver-white ACP pilasters
 * - North (-z) Roundabout facade: central dark-glass spine, flanked recessed balconies, Kerala Castle podium,
 *   and iconic illuminated bilingual TIGER · تايجر rooftop crown sign
 * - Rooftop: stepped 2-tier mechanical/elevator penthouse core, water tanks, AC chiller banks, exhaust ducts,
 *   and slender vertical telecom/lightning antenna poles peeking above the stepped cornice
 */
export class TigerTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'tiger_tower_kerala_castle',
    name: 'Tiger Tower (Kerala Castle & Jupiter Polyclinic)',
    godotSlug: 'tiger_tower_kerala_castle',
    street: 'street24',
    category: 'building',
    summary:
      '15-story cool light-silver ACP residential tower at the 19A St / Amman St Roundabout featuring a 5-bay recessed balcony grid with dark-glass half-railings, full-height dark-glass stairwell slit, fluted 4-ribbon South flank, 2-tier stepped attic cornice, stepped mechanical penthouse with roof antennas, glowing North TIGER crown sign, Kerala Castle Restaurant, Jupiter Al Nahda Polyclinic, and Al Manahool Pharmacy.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 25, y: 50, z: 25 },
    focusCamera: { x: FOCUS_CAM.x, y: 18.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 24.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const w = 23.2;
    const d = 23.6;
    const hw = w / 2;
    const hd = d / 2;
    const podiumH = 5.2;
    const floors = 14;
    const fH = 2.86;
    const towerH = floors * fH + 0.6; // 40.64 m shaft
    const roofY = podiumH + towerH; // 45.84 m deck

    // 1. Building-owned signage
    const tigerCrownSignMat = ctx.signage.getOrCreate('tiger_tower_crown_sign', {
      width: 512,
      height: 160,
      roughness: 0.24,
      metalness: 0.18,
      emissiveColor: 0x9cd6ff,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 1.48,
      draw: (c, cw, ch) => {
        const bg = c.createLinearGradient(0, 0, cw, ch);
        bg.addColorStop(0, '#0f1b30');
        bg.addColorStop(0.5, '#162844');
        bg.addColorStop(1, '#0f1b30');
        c.fillStyle = bg;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#60a5fa';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);

        // Glowing stylized orange tiger head emblem centered between TIGER and تايجر
        c.save();
        c.translate(cw * 0.5, ch / 2);
        c.shadowColor = '#fb923c';
        c.shadowBlur = 14;
        c.fillStyle = '#fb923c';
        c.beginPath();
        c.arc(0, 0, 40, 0, Math.PI * 2);
        c.fill();
        c.beginPath();
        c.arc(-28, -29, 12, 0, Math.PI * 2);
        c.arc(28, -29, 12, 0, Math.PI * 2);
        c.fill();
        c.shadowBlur = 0;
        c.fillStyle = '#fff7ed';
        c.beginPath();
        c.ellipse(0, 11, 20, 14, 0, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#0f172a';
        for (const sx of [-21, -9, 9, 21]) {
          c.fillRect(sx - 2.5, -28, 5, 14);
        }
        c.fillRect(-13, -7, 7, 6);
        c.fillRect(6, -7, 7, 6);
        c.beginPath();
        c.moveTo(-8, 5);
        c.lineTo(8, 5);
        c.lineTo(0, 14);
        c.closePath();
        c.fill();
        c.restore();

        // Crisp illuminated electric blue-white bilingual TIGER / تايجر channel lettering
        c.save();
        c.shadowColor = '#60a5fa';
        c.shadowBlur = 18;
        c.fillStyle = '#f0f8ff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('TIGER', 22, ch / 2 + 4);
        c.font = '900 54px serif';
        c.textAlign = 'right';
        c.fillText('تايجر', cw - 22, ch / 2 + 2);
        c.restore();
      },
    });

    const keralaCastleSignMat = ctx.signage.getOrCreate('tiger_kerala_castle_sign', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.35,
      emissiveColor: 0xffdf99,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, '#0f1014');
        grad.addColorStop(0.5, '#1c1917');
        grad.addColorStop(1, '#0f1014');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d4af37';
        c.lineWidth = 6;
        c.strokeRect(8, 8, cw - 16, ch - 16);

        c.fillStyle = '#eab308';
        c.fillRect(46, 56, 56, 82);
        c.fillRect(40, 42, 16, 18);
        c.fillRect(66, 42, 16, 18);
        c.fillRect(92, 42, 16, 18);
        c.fillStyle = '#18181b';
        c.fillRect(64, 96, 20, 42);

        c.fillStyle = '#facc15';
        c.font = '700 44px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('مطعم كيرالا كاستل', cw * 0.54, 58);

        c.fillStyle = '#fde047';
        c.font = '900 56px sans-serif';
        c.fillText('KERALA CASTLE', cw * 0.54, 118);

        c.fillStyle = '#f8fafc';
        c.font = '700 24px sans-serif';
        c.fillText('RESTAURANT  •  SOUTH INDIAN & MALABAR', cw * 0.54, 162);
      },
    });

    const jupiterPolyclinicSignMat = ctx.signage.getOrCreate('tiger_jupiter_polyclinic_sign', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.15,
      emissiveColor: 0xffd6f0,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        const grad = c.createLinearGradient(0, 0, cw, 0);
        grad.addColorStop(0, '#86198f');
        grad.addColorStop(0.55, '#9d174d');
        grad.addColorStop(1, '#701a75');
        c.fillStyle = grad;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#f5d0fe';
        c.lineWidth = 4;
        c.strokeRect(6, 6, cw - 12, ch - 12);

        c.strokeStyle = '#ffffff';
        c.lineWidth = 6;
        c.beginPath();
        c.arc(82, ch / 2, 44, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#ffffff';
        c.fillRect(70, ch / 2 - 26, 24, 52);
        c.fillRect(56, ch / 2 - 12, 52, 24);

        c.fillStyle = '#ffffff';
        c.font = '900 54px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('JUPITER', 150, 68);

        c.fillStyle = '#f5d0fe';
        c.font = '700 32px sans-serif';
        c.fillText('AL NAHDA POLYCLINIC L.L.C.', 150, 128);

        c.fillStyle = '#ffffff';
        c.font = '700 38px serif';
        c.textAlign = 'right';
        c.fillText('مجمع جوبيتر النهضة الطبي', cw - 36, 70);
      },
    });

    const alManahoolPharmacyMat = ctx.signage.getOrCreate('tiger_al_manahool_pharmacy', {
      width: 512,
      height: 160,
      roughness: 0.3,
      metalness: 0.1,
      emissiveColor: 0xd8fff5,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#0f766e';
        c.fillRect(0, 0, cw, 16);
        c.fillRect(0, ch - 16, cw, 16);

        c.fillStyle = '#059669';
        c.fillRect(36, 44, 24, 72);
        c.fillRect(12, 68, 72, 24);

        c.fillStyle = '#0f766e';
        c.font = '800 36px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('AL MANAHOOL', 106, 62);
        c.fillStyle = '#15803d';
        c.font = '800 32px sans-serif';
        c.fillText('PHARMACY  صيدلية', 106, 112);
      },
    });

    const roundPharmacyMat = ctx.signage.getOrCreate('tiger_round_pharmacy_disc', {
      width: 256,
      height: 256,
      roughness: 0.25,
      metalness: 0.1,
      emissiveColor: 0xccffea,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.9,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#059669';
        c.lineWidth = 18;
        c.beginPath();
        c.arc(cw / 2, ch / 2, 112, 0, Math.PI * 2);
        c.stroke();
        c.fillStyle = '#059669';
        c.fillRect(cw / 2 - 22, ch / 2 - 64, 44, 128);
        c.fillRect(cw / 2 - 64, ch / 2 - 22, 128, 44);
      },
    });

    // 2. Ground-Floor Commercial Podium (dark charcoal granite base + aluminum transition band)
    this.addBox(ctx, group, w + 0.7, podiumH, d + 0.7, mats.trioDarkGranite, 0, podiumH / 2, 0);
    this.addBox(ctx, group, w + 1.25, 0.48, d + 1.25, mats.silverCompositeGrid, 0, podiumH + 0.2, 0);

    for (const px of [-hw - 0.1, hw + 0.1]) {
      for (const pz of [-hd - 0.1, hd + 0.1]) {
        this.addBox(ctx, group, 1.35, podiumH + 0.35, 1.35, mats.trioDarkGranite, px, podiumH / 2, pz);
      }
    }

    // North (-z) Roundabout storefront: KERALA CASTLE RESTAURANT + west pharmacy wing
    this.addBox(ctx, group, 14.8, 1.75, 0.42, mats.trioDarkGranite, 1.4, 4.15, -hd - 0.34);
    this.addPlane(ctx, group, 14.4, 1.56, keralaCastleSignMat, 1.4, 4.15, -hd - 0.57, Math.PI);
    for (const gx of [-3.4, 1.4, 6.0]) {
      this.addBox(ctx, group, 4.0, 2.95, 0.22, mats.palmInteriorGlow, gx, 1.62, -hd - 0.28, false);
      this.addBox(ctx, group, 0.16, 3.05, 0.32, mats.trioDarkGranite, gx - 2.05, 1.62, -hd - 0.3, false);
    }
    this.addBox(ctx, group, 5.0, 1.6, 0.36, mats.alNoorWhiteCladding, -8.4, 4.15, -hd - 0.3);
    this.addPlane(ctx, group, 4.6, 1.4, alManahoolPharmacyMat, -8.4, 4.15, -hd - 0.5, Math.PI);
    this.addBox(ctx, group, 4.2, 2.85, 0.2, mats.trioBlueGlass, -8.4, 1.58, -hd - 0.26, false);

    // East (+x) 19A St storefront: JUPITER AL NAHDA POLYCLINIC + AL MANAHOOL PHARMACY
    this.addBox(ctx, group, 0.42, 1.75, 13.4, mats.trioDarkGranite, hw + 0.34, 4.15, 2.8);
    this.addPlane(ctx, group, 13.0, 1.56, jupiterPolyclinicSignMat, hw + 0.57, 4.15, 2.8, Math.PI / 2);
    for (const gz of [-1.4, 2.8, 7.0]) {
      this.addBox(ctx, group, 0.22, 2.95, 3.5, mats.palmInteriorGlow, hw + 0.28, 1.62, gz, false);
    }

    // NE corner (+x, -z) Al Manahool Pharmacy + circular projecting pharmacy light-box
    this.addBox(ctx, group, 0.38, 1.6, 6.4, mats.alNoorWhiteCladding, hw + 0.3, 4.15, -7.4);
    this.addPlane(ctx, group, 6.0, 1.4, alManahoolPharmacyMat, hw + 0.51, 4.15, -7.4, Math.PI / 2);
    this.addBox(ctx, group, 0.2, 2.85, 5.4, mats.trioBlueGlass, hw + 0.26, 1.58, -7.4, false);

    this.addBox(ctx, group, 0.88, 0.14, 0.14, mats.darkSteel, hw + 0.78, 4.05, -11.0, false);
    const discGeo = ctx.geometries.cylinder(0.66, 0.66, 0.22, 20);
    const disc = new THREE.Mesh(discGeo, mats.chromeTrim);
    disc.rotation.x = Math.PI / 2;
    disc.position.set(hw + 1.36, 4.05, -11.0);
    group.add(disc);
    this.addPlane(ctx, group, 1.2, 1.2, roundPharmacyMat, hw + 1.36, 4.05, -11.14, Math.PI);
    this.addPlane(ctx, group, 1.2, 1.2, roundPharmacyMat, hw + 1.36, 4.05, -10.86, 0);

    // South (+z) podium recessed service/parking bays & dark glazed lobby strip
    for (const sx of [-7.2, 0, 7.2]) {
      this.addBox(ctx, group, 4.8, 2.95, 0.22, mats.trioBlueGlass, sx, 1.62, hd + 0.26, false);
    }

    // 3. Main 14-Story Cool Light-Silver / Pearl-White Gridded ACP Tower Core
    // Inset slightly on East (+x) so the 5 recessed balcony loggias read with crisp architectural shadow depth
    const coreMidY = podiumH + towerH / 2;
    this.addBox(ctx, group, w - 0.9, towerH, d - 0.2, mats.whiteCompositeGrid, -0.45, coreMidY, 0);

    // Corner structural silver-white ACP piers
    for (const cx of [-hw + 0.55, hw - 0.55]) {
      for (const cz of [-hd + 0.55, hd - 0.55]) {
        this.addBox(ctx, group, 1.25, towerH + 0.4, 1.25, mats.silverCompositeGrid, cx, coreMidY, cz);
      }
    }

    // 4. EAST (+x) 19A ST HERO ELEVATION (exact match to photo)
    // Layout along Z from South (+hd = +11.8) to North (-hd = -11.8):
    //   - SE protruding corner balcony bay:  z ∈ [+7.65, +11.35]  (center +9.50, width 3.70m)
    //   - Full-height dark-glass stair slit: z ∈ [+6.05, +7.45]   (center +6.75, width 1.40m)
    //   - Main 5-bay recessed balcony grid:  z ∈ [-11.15, +5.85]  (5 bays × 3.40m pitch)
    const eastBayCount = 5;
    const eastGridStartZ = -11.15;
    const eastBayPitch = 3.4;

    // Shaded back wall behind the 5 recessed East balconies (gives authentic deep loggia shadows)
    this.addBox(ctx, group, 0.18, towerH - 0.6, eastBayCount * eastBayPitch, mats.silverCompositeGrid, hw - 0.88, coreMidY, eastGridStartZ + (eastBayCount * eastBayPitch) / 2, false);

    // 6 slender full-height vertical silver-white structural fin piers dividing the 5 East balcony bays
    for (let b = 0; b <= eastBayCount; b++) {
      const fz = eastGridStartZ + b * eastBayPitch;
      this.addBox(ctx, group, 0.96, towerH + 0.15, 0.34, mats.whiteCompositeGrid, hw - 0.42, coreMidY, fz);
    }

    // Iconic Full-Height Narrow Vertical Dark-Glass Stairwell Slit (z = +6.75)
    const stairZ = 6.75;
    this.addBox(ctx, group, 0.52, towerH - 0.2, 1.38, mats.sapphireCurtainWall, hw - 0.45, coreMidY, stairZ, false);
    this.addBox(ctx, group, 0.92, towerH + 0.2, 0.36, mats.silverCompositeGrid, hw - 0.32, coreMidY, stairZ - 0.84);
    this.addBox(ctx, group, 1.15, towerH + 0.2, 0.38, mats.silverCompositeGrid, hw - 0.22, coreMidY, stairZ + 0.84);

    // Slightly Protruding South-East Corner Balcony Stack (z = +9.50, proud by +0.42m)
    const seBayZ = 9.5;
    this.addBox(ctx, group, 0.92, towerH + 0.2, 0.52, mats.whiteCompositeGrid, hw - 0.05, coreMidY, hd - 0.22);

    // 5. SOUTH (+z) STREET 24 FLANK & WEST (-x) NESTO FLANK
    // Photo-accurate 4 tall deeply recessed vertical dark-glass window ribbons framed by 5 fluted silver-white pilasters!
    const southRibbonXs = [-8.1, -3.5, 1.1, 5.7];
    const southPilasterXs = [-10.4, -5.8, -1.2, 3.4, 8.0, 10.6];
    for (const px of southPilasterXs) {
      this.addBox(ctx, group, 1.28, towerH + 0.2, 0.62, mats.silverCompositeGrid, px, coreMidY, hd - 0.02);
    }
    for (const rx of southRibbonXs) {
      // Recessed tall continuous reflective blue-grey window slot running all 14 stories
      this.addBox(ctx, group, 2.75, towerH - 0.6, 0.22, mats.sapphireCurtainWall, rx, coreMidY, hd - 0.12, false);
      // Center slender vertical aluminum mullion dividing each tall ribbon into twin vertical lights
      this.addBox(ctx, group, 0.18, towerH - 0.6, 0.32, mats.silverCompositeGrid, rx, coreMidY, hd - 0.04, false);
    }

    // West (-x) flank facing Nesto Hypermarket: matching vertical fluted silver pilasters & 4 tall glass ribbons
    const westRibbonZs = [-7.8, -2.6, 2.6, 7.8];
    const westPilasterZs = [-10.4, -5.2, 0.0, 5.2, 10.4];
    for (const pz of westPilasterZs) {
      this.addBox(ctx, group, 0.62, towerH + 0.2, 1.32, mats.silverCompositeGrid, -hw + 0.02, coreMidY, pz);
    }
    for (const rz of westRibbonZs) {
      this.addBox(ctx, group, 0.22, towerH - 0.6, 3.25, mats.sapphireCurtainWall, -hw + 0.12, coreMidY, rz, false);
      this.addBox(ctx, group, 0.32, towerH - 0.6, 0.2, mats.silverCompositeGrid, -hw + 0.04, coreMidY, rz, false);
    }

    // 6. NORTH (-z) ROUNDABOUT / AMMAN ST FACADE
    // Central tall recessed dark-glass spine framed by twin silver pilasters + 2+2 recessed balcony bays
    this.addBox(ctx, group, 3.2, towerH - 0.4, 0.36, mats.sapphireCurtainWall, 0, coreMidY, -hd + 0.06, false);
    for (const sx of [-1.85, 1.85]) {
      this.addBox(ctx, group, 0.52, towerH + 0.2, 0.72, mats.silverCompositeGrid, sx, coreMidY, -hd - 0.05);
    }
    for (const nx of [-10.5, -6.15, 6.15, 10.5]) {
      this.addBox(ctx, group, 0.38, towerH + 0.15, 0.88, mats.whiteCompositeGrid, nx, coreMidY, -hd + 0.25);
    }

    // 7. 14 Upper Residential Floors — Crisp Recessed Balconies, Paired Windows, Dark-Glass Half-Rails & Floor Spandrels
    const northBayXs = [-8.32, -3.98, 3.98, 8.32];
    for (let f = 0; f < floors; f++) {
      const floorBaseY = podiumH + 0.3 + f * fH;
      const winY = floorBaseY + 1.56;

      // --- EAST (+x) 5-bay main recessed balcony grid ---
      // Continuous crisp white-silver floor slab spandrel across all 5 bays
      this.addBox(
        ctx,
        group,
        1.14,
        0.3,
        eastBayCount * eastBayPitch + 0.32,
        mats.alNoorWhiteCladding,
        hw - 0.38,
        floorBaseY + 0.15,
        eastGridStartZ + (eastBayCount * eastBayPitch) / 2,
        false,
      );

      for (let b = 0; b < eastBayCount; b++) {
        const bz = eastGridStartZ + (b + 0.5) * eastBayPitch;

        // Deep dark recessed balcony shadow cavity on upper wall + twin dark-framed sliding windows
        this.addBox(ctx, group, 0.16, 2.38, 3.04, mats.trioDarkGranite, hw - 0.92, floorBaseY + 1.48, bz, false);
        // Light plaster central divider pier between twin windows (iconic paired dark-window rhythm in photo!)
        this.addBox(ctx, group, 0.22, 2.28, 0.48, mats.alNoorWhiteCladding, hw - 0.84, floorBaseY + 1.46, bz, false);
        for (const wzOff of [-0.78, 0.78]) {
          this.addBox(ctx, group, 0.2, 1.72, 1.02, mats.trioBlueGlass, hw - 0.82, winY, bz + wzOff, false);
        }

        // Balcony parapet: crisp lower silver-white solid band + dark blue-slate tinted glass rail + thin silver handrail
        this.addBox(ctx, group, 0.14, 0.34, 3.04, mats.alNoorWhiteCladding, hw + 0.08, floorBaseY + 0.44, bz, false);
        this.addBox(ctx, group, 0.1, 0.54, 3.04, mats.alNoorDarkSlateParapet, hw + 0.08, floorBaseY + 0.88, bz, false);
        this.addBox(ctx, group, 0.12, 0.06, 3.06, mats.chromeTrim, hw + 0.09, floorBaseY + 1.18, bz, false);

        // Occasional subtle outdoor AC condenser tucked cleanly inside recessed balcony corners
        if ((f + b) % 5 === 1) {
          this.addBox(ctx, group, 0.34, 0.56, 0.72, mats.acCondenserUnit, hw - 0.54, floorBaseY + 0.62, bz - 1.05, false);
        }
      }

      // --- EAST (+x) Full-height dark-glass stairwell horizontal transom bar ---
      this.addBox(ctx, group, 0.66, 0.24, 1.44, mats.silverCompositeGrid, hw - 0.38, floorBaseY + 0.14, stairZ, false);

      // --- EAST (+x) Protruding South-East corner balcony bay (z = +9.50) ---
      this.addBox(ctx, group, 1.45, 0.32, 3.76, mats.alNoorWhiteCladding, hw - 0.18, floorBaseY + 0.16, seBayZ, false);
      this.addBox(ctx, group, 0.16, 2.38, 3.3, mats.trioDarkGranite, hw - 0.86, floorBaseY + 1.48, seBayZ, false);
      this.addBox(ctx, group, 0.22, 2.28, 0.5, mats.alNoorWhiteCladding, hw - 0.78, floorBaseY + 1.46, seBayZ, false);
      for (const wzOff of [-0.84, 0.84]) {
        this.addBox(ctx, group, 0.2, 1.72, 1.08, mats.trioBlueGlass, hw - 0.76, winY, seBayZ + wzOff, false);
      }
      this.addBox(ctx, group, 0.14, 0.34, 3.4, mats.alNoorWhiteCladding, hw + 0.46, floorBaseY + 0.44, seBayZ, false);
      this.addBox(ctx, group, 0.1, 0.54, 3.4, mats.alNoorDarkSlateParapet, hw + 0.46, floorBaseY + 0.88, seBayZ, false);
      this.addBox(ctx, group, 0.12, 0.06, 3.42, mats.chromeTrim, hw + 0.47, floorBaseY + 1.18, seBayZ, false);

      // --- SOUTH (+z) & WEST (-x) horizontal spandrel transoms inside the 4 vertical window ribbons ---
      for (const rx of southRibbonXs) {
        this.addBox(ctx, group, 2.86, 0.48, 0.36, mats.silverCompositeGrid, rx, floorBaseY + 0.22, hd - 0.02, false);
      }
      for (const rz of westRibbonZs) {
        this.addBox(ctx, group, 0.36, 0.48, 3.36, mats.silverCompositeGrid, -hw + 0.02, floorBaseY + 0.22, rz, false);
      }

      // --- NORTH (-z) Roundabout spine transom + 4 matching recessed balcony bays ---
      this.addBox(ctx, group, 3.35, 0.26, 0.54, mats.silverCompositeGrid, 0, floorBaseY + 0.14, -hd - 0.04, false);
      for (const bx of northBayXs) {
        this.addBox(ctx, group, 3.96, 0.3, 1.08, mats.alNoorWhiteCladding, bx, floorBaseY + 0.15, -hd - 0.12, false);
        this.addBox(ctx, group, 3.66, 2.34, 0.16, mats.trioDarkGranite, bx, floorBaseY + 1.46, -hd + 0.36, false);
        this.addBox(ctx, group, 0.5, 2.24, 0.22, mats.alNoorWhiteCladding, bx, floorBaseY + 1.46, -hd + 0.3, false);
        for (const wxOff of [-0.95, 0.95]) {
          this.addBox(ctx, group, 1.2, 1.72, 0.2, mats.trioBlueGlass, bx + wxOff, winY, -hd + 0.28, false);
        }
        this.addBox(ctx, group, 3.88, 0.34, 0.14, mats.alNoorWhiteCladding, bx, floorBaseY + 0.44, -hd - 0.56, false);
        this.addBox(ctx, group, 3.88, 0.54, 0.1, mats.alNoorDarkSlateParapet, bx, floorBaseY + 0.88, -hd - 0.56, false);
        this.addBox(ctx, group, 3.9, 0.06, 0.12, mats.chromeTrim, bx, floorBaseY + 1.18, -hd - 0.57, false);
      }
    }

    // 8. Bold 2-Tier Stepped Silver-White ACP Attic Cornice Crown (distinctive top silhouette in photo!)
    // Subtle recessed shadow reveal right above floor 14
    this.addBox(ctx, group, w + 0.2, 0.22, d + 0.2, mats.trioDarkGranite, 0, roofY + 0.11, 0, false);
    // Lower paneled silver ACP frieze band
    this.addBox(ctx, group, w + 0.82, 1.18, d + 0.82, mats.silverCompositeGrid, 0, roofY + 0.81, 0);
    // Crisp horizontal cornice trim lip
    this.addBox(ctx, group, w + 1.18, 0.2, d + 1.18, mats.alNoorWhiteCladding, 0, roofY + 1.5, 0, false);
    // Upper stepped paneled off-white ACP parapet crown (overhanging slightly like the photo)
    this.addBox(ctx, group, w + 1.24, 1.48, d + 1.24, mats.whiteCompositeGrid, 0, roofY + 2.34, 0);
    // Top roof coping rim + weathered waterproofing concrete roof deck
    this.addBox(ctx, group, w + 1.42, 0.18, d + 1.42, mats.alNoorWhiteCladding, 0, roofY + 3.14, 0, false);
    this.addBox(ctx, group, w - 0.2, 0.16, d - 0.2, mats.rooftopConcrete, 0, roofY + 3.04, 0, false);

    // 9. Stepped 2-Tier Rooftop Mechanical / Elevator Penthouse + Authentic Dubai Roof Equipment (matching upper-right of photo!)
    const deckY = roofY + 3.12;

    // Tier 1 wide mechanical service core on North-East / North half of roof
    const pent1W = 12.4;
    const pent1H = 2.85;
    const pent1D = 9.2;
    this.addBox(ctx, group, pent1W, pent1H, pent1D, mats.silverCompositeGrid, 1.6, deckY + pent1H / 2, -4.6);
    this.addBox(ctx, group, pent1W + 0.45, 0.24, pent1D + 0.45, mats.alNoorWhiteCladding, 1.6, deckY + pent1H + 0.12, -4.6, false);
    // Dark recessed ventilation band & louver doors on East & South faces of Tier 1 penthouse
    this.addBox(ctx, group, 0.22, 1.1, 6.2, mats.trioDarkGranite, 1.6 + pent1W / 2 + 0.04, deckY + 1.45, -4.6, false);
    this.addBox(ctx, group, 7.2, 1.1, 0.22, mats.louverDoor, 1.6, deckY + 1.45, -4.6 + pent1D / 2 + 0.04, false);

    // Tier 2 stepped elevator override crown rising above Tier 1 (clearly visible at upper-right in photo!)
    const pent2W = 7.4;
    const pent2H = 2.25;
    const pent2D = 6.0;
    const tier2BaseY = deckY + pent1H + 0.24;
    this.addBox(ctx, group, pent2W, pent2H, pent2D, mats.whiteCompositeGrid, 2.8, tier2BaseY + pent2H / 2, -5.2);
    this.addBox(ctx, group, pent2W + 0.36, 0.24, pent2D + 0.36, mats.silverCompositeGrid, 2.8, tier2BaseY + pent2H + 0.12, -5.2, false);
    this.addBox(ctx, group, 0.18, 0.72, 4.4, mats.trioDarkGranite, 2.8 + pent2W / 2 + 0.04, tier2BaseY + 1.25, -5.2, false);

    // Rooftop chiller / AC condenser banks, water tanks, curved ducting & slender telecom antenna masts peeking above cornice
    for (const [ax, az] of [
      [-6.8, -6.2],
      [-6.8, -3.4],
      [-6.8, 1.2],
      [-6.8, 4.2],
      [-2.2, 4.8],
      [2.4, 4.8],
      [6.2, 4.6],
    ] as const) {
      this.addBox(ctx, group, 1.45, 1.15, 1.1, mats.acCondenserUnit, ax, deckY + 0.58, az, false);
    }
    for (const tz of [7.6, 9.5]) {
      this.addCylinder(ctx, group, 0.95, 0.95, 1.85, mats.damasWaterTank, -4.5, deckY + 0.92, tz, 14, false);
    }
    // Horizontal steel duct manifold & rounded exhaust vents
    this.addBox(ctx, group, 7.6, 0.55, 0.65, mats.trioAluminum, -2.5, deckY + 0.65, 2.2, false);
    this.addCylinder(ctx, group, 0.42, 0.42, 1.2, mats.trioAluminum, 4.2, deckY + 0.6, 1.8, 10, false);
    this.addCylinder(ctx, group, 0.38, 0.38, 1.1, mats.trioAluminum, 5.4, deckY + 0.55, 1.8, 10, false);

    // Slender vertical telecom / lightning rods & antenna masts peeking above the South & East cornice like the photo
    for (const [mx, mz, mh] of [
      [-7.8, 8.8, 2.6],
      [-4.2, 9.6, 1.9],
      [1.4, 8.4, 2.4],
      [7.4, 7.2, 2.2],
      [6.4, -7.8, 3.2],
    ] as const) {
      this.addCylinder(ctx, group, 0.05, 0.07, mh, mats.darkSteel, mx, deckY + mh / 2, mz, 6, false);
    }

    // 10. Iconic Illuminated Bilingual TIGER · تايجر Rooftop Crown Sign (North -z facing Amman St & Roundabout)
    // Kept cleanly on the North roundabout face so East (+x) and South (+z) preserve the clean stepped ACP cornice from the photo
    this.addBox(ctx, group, 14.2, 3.3, 0.55, mats.alNoorWhiteCladding, 0, roofY + 3.45, -hd - 0.38);
    this.addPlane(ctx, group, 13.6, 3.0, tigerCrownSignMat, 0, roofY + 3.45, -hd - 0.68, Math.PI);
  }
}
