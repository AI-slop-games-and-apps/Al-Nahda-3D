import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 2. Al Manara Residence & Chicky's Grill Hut Restaurant (19A St & Street 25 NE Corner)
 * 12-story dusty salmon-rose terracotta & warm cream-gold tower with a wide 45-degree chamfered SW corner
 * facing the 19A St / Street 25 intersection, plus Chicky's Grill Hut storefront along 19A St.
 *
 * Owns building-specific procedural signage:
 * - `chickys_grill_sign` (illuminated in Night mode)
 * - `al_manara_sign`
 */
export class AlManaraResidenceBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_terracotta_tower',
    name: 'Al Manara Residence & Chicky’s Grill Hut',
    godotSlug: 'street19a_terracotta_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '12-story salmon-rose & cream residential tower at 19A St & Street 25 with a wide 45-degree chamfered SW corner facing the intersection (cantilevered emerald-glass balconies, AL MANARA RESIDENCE podium, STOP sign & RTA solar meter) plus Chicky’s Grill Hut red storefront along 19A St.',
    position: { x: -90.0, y: 0, z: 124.5 },
    rotationY: 0,
    bounds: { x: 18.0, y: 38.5, z: 27.6 },
    focusCamera: { x: -116.5, y: 4.5, z: 122.0 },
    focusTarget: { x: -92.0, y: 11.0, z: 124.5 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Building-owned procedural signage
    const chickysGrillSign = ctx.signage.getOrCreate('chickys_grill_sign', {
      width: 768,
      height: 128,
      roughness: 0.32,
      metalness: 0.08,
      emissiveColor: 0xff9b9b,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.5,
      draw: (chkCtx) => {
        chkCtx.fillStyle = '#d92626';
        chkCtx.fillRect(0, 0, 768, 128);
        chkCtx.fillStyle = '#ffffff';
        chkCtx.fillRect(0, 0, 768, 8);
        chkCtx.fillRect(0, 120, 768, 8);
        chkCtx.font = '900 38px sans-serif';
        chkCtx.textAlign = 'left';
        chkCtx.fillText('Chickys', 20, 74);
        chkCtx.font = '700 18px sans-serif';
        chkCtx.fillText('Grill Hut Restaurant', 178, 72);
        chkCtx.fillStyle = '#18181b';
        chkCtx.beginPath();
        chkCtx.ellipse(416, 64, 46, 38, 0, 0, Math.PI * 2);
        chkCtx.fill();
        chkCtx.strokeStyle = '#facc15';
        chkCtx.lineWidth = 4;
        chkCtx.stroke();
        chkCtx.fillStyle = '#fef08a';
        chkCtx.font = '800 17px sans-serif';
        chkCtx.textAlign = 'center';
        chkCtx.fillText('CHICKYS', 416, 70);
        chkCtx.fillStyle = '#ffffff';
        chkCtx.font = '900 30px sans-serif';
        chkCtx.textAlign = 'right';
        chkCtx.fillText('مطعم تشيكيز جريل هوت', 750, 74);
      },
    });

    const alManaraSign = ctx.signage.getOrCreate('al_manara_sign', {
      width: 512,
      height: 96,
      roughness: 0.52,
      metalness: 0.06,
      draw: (amnCtx) => {
        amnCtx.fillStyle = '#e6d3b1';
        amnCtx.fillRect(0, 0, 512, 96);
        amnCtx.strokeStyle = '#c5ae87';
        amnCtx.lineWidth = 4;
        amnCtx.strokeRect(4, 4, 504, 88);
        amnCtx.fillStyle = '#4f4338';
        amnCtx.font = '800 24px sans-serif';
        amnCtx.textAlign = 'left';
        amnCtx.fillText('AL MANARA RESIDENCE', 20, 58);
        amnCtx.font = '800 26px serif';
        amnCtx.textAlign = 'right';
        amnCtx.fillText('المنارة ريزيدنس', 492, 58);
      },
    });

    const w = 17.8;
    const h = 38.2;
    const d = 27.6;
    const hw = w / 2;
    const hd = d / 2;
    const ch = 8.4; // 45-deg SW chamfer leg
    const fx = -hw; // West face overlooking 19A St
    const fz = -hd; // North face overlooking Al Madina
    const sz = hd; // South face overlooking Street 25

    // 1. Low dusty-rose stone North garage wall + dark steel sliding gate
    this.addBox(ctx, group, w - 1.2, 4.4, 5.6, mats.alGurgRoseTerracotta, 0.4, 2.2, fz - 2.8);
    this.addBox(ctx, group, 1.8, 3.05, 3.2, mats.trioDarkGranite, fx + 0.65, 1.52, fz - 2.8, false);
    this.addBox(ctx, group, 0.14, 2.35, 2.95, mats.darkIronLattice, fx + 0.05, 1.32, fz - 2.8, false);

    // 2. True 5-sided 45-degree SW-chamfered 12-story tower body
    this.addChamferedSWPrism(ctx, group, -hw, hw, -hd, hd, ch, 0, 4.2, mats.alGurgRoseTerracotta);
    this.addChamferedSWPrism(ctx, group, -hw, hw, -hd, hd, ch, 4.2, h - 4.2, mats.alGurgRoseTerracotta);
    this.addChamferedSWPrism(
      ctx,
      group,
      -(hw + 0.35),
      hw + 0.35,
      -(hd + 0.35),
      hd + 0.35,
      ch + 0.15,
      h,
      0.95,
      mats.damasIvoryStucco,
    );
    this.addBox(ctx, group, w * 0.44, 2.2, d * 0.4, mats.alGurgRoseTerracotta, 1.6, h + 1.9, -2.5);

    // === STRAIGHT WEST (19A ST) FACE: SAND-OCHRE COLUMNS + CHICKY'S GRILL HUT ===
    for (const colZ of [-10.8, -5.6, -0.4, 3.2]) {
      const colW = colZ === 3.2 ? 2.4 : 3.2;
      this.addBox(ctx, group, 0.24, h - 4.4, colW, mats.p557SandBeige, fx - 0.08, 4.3 + (h - 4.4) / 2, colZ);
    }
    const chkZ = -3.8;
    const chkLen = 15.2;
    this.addBox(ctx, group, 0.95, 4.15, chkLen, mats.barrierRed, fx - 0.44, 2.075, chkZ);
    this.addPlane(ctx, group, chkLen - 0.4, 1.15, chickysGrillSign, fx - 0.94, 3.38, chkZ, -Math.PI / 2);

    this.addBox(ctx, group, 0.22, 2.45, 9.6, mats.trioDarkGranite, fx - 0.88, 1.32, chkZ - 2.2, false);
    this.addBox(ctx, group, 0.18, 0.42, 4.4, mats.alNoorWhiteCladding, fx - 0.9, 2.42, chkZ + 5.0, false);

    // Dark-steel outdoor dining awning & waist-high red patio enclosure
    const patioOutX = fx - 2.35;
    this.addBox(ctx, group, 1.65, 0.12, 8.8, mats.palmBlackSteel, fx - 1.72, 2.55, chkZ - 2.2);
    for (const pz of [chkZ - 6.5, chkZ - 3.6, chkZ - 0.7, chkZ + 2.1]) {
      this.addBox(ctx, group, 0.09, 2.55, 0.09, mats.palmBlackSteel, patioOutX, 1.275, pz);
    }
    this.addBox(ctx, group, 0.14, 0.98, 8.7, mats.barrierRed, patioOutX, 0.49, chkZ - 2.2);
    this.addBox(ctx, group, 1.45, 0.98, 0.14, mats.barrierRed, fx - 1.65, 0.49, chkZ - 6.5);
    this.addBox(ctx, group, 1.45, 0.98, 0.14, mats.barrierRed, fx - 1.65, 0.49, chkZ + 2.1);

    // === 45-DEGREE SW CHAMFERED HERO CORNER FACADE ("AL MANARA RESIDENCE") ===
    const chamferGroup = new THREE.Group();
    chamferGroup.position.set(-hw + ch / 2, 0, hd - ch / 2);
    chamferGroup.rotation.y = -Math.PI / 4;

    this.addBox(ctx, chamferGroup, 9.8, h - 4.2, 0.25, mats.damasIvoryStucco, 0, 4.2 + (h - 4.2) / 2, -0.06, false);
    for (const px of [-5.45, 5.45]) {
      this.addBox(ctx, chamferGroup, 1.15, h, 0.62, mats.alGurgRoseTerracotta, px, h / 2, 0.16);
    }
    this.addBox(ctx, chamferGroup, 11.9, 1.18, 0.85, mats.p557SandBeige, 0, 3.68, 0.34);
    this.addPlane(ctx, chamferGroup, 11.4, 1.05, alManaraSign, 0, 3.68, 0.78);

    // Ground-floor recessed dark-glass residential lobby + right granite pier
    this.addBox(ctx, chamferGroup, 4.8, 3.05, 0.35, mats.trioDarkGranite, -1.6, 1.52, -0.02, false);
    this.addBox(ctx, chamferGroup, 3.4, 2.5, 0.14, mats.alNoorCobaltGlass, -1.6, 1.48, 0.16, false);
    this.addBox(ctx, chamferGroup, 4.6, 0.34, 1.05, mats.fillerLimestone, -1.6, 0.17, 0.55);
    this.addBox(ctx, chamferGroup, 3.6, 3.1, 0.38, mats.alGurgRoseTerracotta, 3.1, 1.55, 0.14);
    this.addBox(ctx, chamferGroup, 1.05, 0.82, 0.06, mats.alNoorToLetSign, 2.6, 2.25, 0.36, false);
    this.addBox(ctx, chamferGroup, 1.1, 2.35, 0.14, mats.louverDoor, 4.95, 1.18, 0.22, false);

    // Twin vertical stacks of wide cantilevered cream-tan emerald-glass balconies
    this.addBox(ctx, chamferGroup, 0.46, h - 4.2, 1.25, mats.alGurgRoseTerracotta, 0, 4.2 + (h - 4.2) / 2, 0.62);
    for (let f = 0; f < 11; f++) {
      const y = 6.0 + f * 2.92;
      this.addBox(ctx, chamferGroup, 10.0, 0.34, 1.25, mats.damasIvoryStucco, 0, y - 1.08, 0.62);
      this.addBox(ctx, chamferGroup, 9.85, 0.56, 0.18, mats.p557SandBeige, 0, y - 0.68, 1.18);
      this.addBox(ctx, chamferGroup, 9.85, 0.46, 0.1, mats.emeraldBalconyGlass, 0, y - 0.18, 1.18, false);
      this.addBox(ctx, chamferGroup, 9.9, 0.06, 0.14, mats.alNoorWhiteCladding, 0, y + 0.06, 1.18, false);
      for (const bx of [-2.6, 2.6]) {
        this.addBox(ctx, chamferGroup, 3.6, 1.82, 0.18, mats.damasWindowGreen, bx, y + 0.08, 0.05, false);
      }
    }

    // Blue-and-silver Dubai RTA solar parking meter
    const meter = new THREE.Group();
    meter.position.set(-0.6, 0.18, 3.6);
    this.addBox(ctx, meter, 0.42, 0.08, 0.42, mats.curbstone, 0, 0.04, 0, false);
    this.addBox(ctx, meter, 0.24, 0.72, 0.24, mats.chromeTrim, 0, 0.44, 0);
    this.addBox(ctx, meter, 0.38, 1.08, 0.3, mats.alNoorCobaltGlass, 0, 1.25, 0);
    this.addBox(ctx, meter, 0.06, 0.42, 0.06, mats.chromeTrim, 0, 1.98, 0, false);
    const solarCap = this.addBox(ctx, meter, 0.52, 0.05, 0.38, mats.alNoorWhiteCladding, 0, 2.2, 0);
    solarCap.rotation.x = 0.22;
    chamferGroup.add(meter);

    // Red octagonal STOP sign
    const stopGroup = new THREE.Group();
    stopGroup.position.set(-1.95, 0.18, 4.9);
    this.addCylinder(ctx, stopGroup, 0.038, 0.038, 2.35, mats.chromeTrim, 0, 1.175, 0, 8, false);
    this.addPlane(ctx, stopGroup, 0.74, 0.74, mats.stopSign, 0, 2.38, 0.04);
    chamferGroup.add(stopGroup);

    group.add(chamferGroup);

    // === SOUTH (+Z, 28 ST) & EAST (+X, ALLEY) PHOTO-MATCHED ELEVATIONS (00-51-37, 00-51-47, 00-52-00, 00-52-04) ===
    // Polished speckled terracotta-red granite ground podium with deep overhanging soffit & louvered utility door
    this.addBox(ctx, group, w - ch + 0.4, 4.15, 0.55, mats.jabriGranite, ch / 2 - 0.2, 2.08, sz - 0.22);
    this.addBox(ctx, group, 0.55, 4.15, d + 0.2, mats.jabriGranite, hw - 0.22, 2.08, 0);
    // Deep recessed dark-ribbed soffit overhang & ground louvered service door on +Z (00-52-00 & 00-52-04)
    this.addBox(ctx, group, w - ch + 1.2, 0.42, 1.35, mats.alWadiTerracottaStone, ch / 2, 4.28, sz + 0.42);
    this.addBox(ctx, group, 2.4, 2.75, 0.22, mats.louverDoor, 2.2, 1.42, sz + 0.1, false);
    // Low cream alley compound wall & boom barrier on +X alley toward Tower #5 (00-51-47)
    this.addBox(ctx, group, 3.6, 2.45, 0.42, mats.p557SandBeige, hw + 1.8, 1.22, sz - 3.2);
    this.addBox(ctx, group, 0.1, 0.1, 3.2, mats.barrierRed, hw + 1.9, 1.0, sz - 0.8, false);

    // Terracotta-copper vertical ACP cladding piers framing golden-ochre inset window bays on +Z (00-52-00!)
    for (const px of [0.6, 4.4, 8.2]) {
      this.addBox(ctx, group, 1.55, h - 4.3, 0.65, mats.alWadiTerracottaStone, px, 4.3 + (h - 4.3) / 2, sz + 0.16);
    }
    for (const ox of [2.5, 6.3]) {
      this.addBox(ctx, group, 2.35, h - 4.4, 0.26, mats.darAlSahilOchreStucco, ox, 4.3 + (h - 4.4) / 2, sz + 0.04);
    }

    // 11 Upper Residential Floors on straight West, North, South (+Z, 28 St) & East (+X, alley) faces
    for (let f = 0; f < 11; f++) {
      const y = 6.0 + f * 2.92;

      this.addBox(ctx, group, 0.42, 2.12, 3.0, mats.trioDarkGranite, fx + 0.06, y + 0.04, -10.8, false);
      this.addBox(ctx, group, 0.54, 0.28, 3.1, mats.p557SandBeige, fx - 0.22, y - 0.98, -10.8);
      this.addBox(ctx, group, 0.12, 0.78, 3.0, mats.emeraldBalconyGlass, fx - 0.44, y - 0.46, -10.8, false);
      for (const wz of [-6.4, -4.8, -1.2, 0.4, 3.2]) {
        this.addBox(ctx, group, 0.24, 1.38, 1.18, mats.alNoorCobaltGlass, fx - 0.24, y + 0.14, wz, false);
      }

      for (const wx of [-5.2, -1.6, 2.0, 5.6]) {
        this.addBox(ctx, group, 1.65, 1.48, 0.22, mats.alGurgWindowBrown, wx, y + 0.12, fz - 0.04, false);
      }
      // South (+Z, 28 St) golden-ochre spandrel + bronze-tinted inset windows between terracotta ACP piers (00-52-00!)
      for (const wx of [2.5, 6.3]) {
        this.addBox(ctx, group, 2.1, 1.52, 0.26, mats.damasWindowGreen, wx, y + 0.14, sz + 0.18, false);
        this.addBox(ctx, group, 2.25, 0.12, 0.34, mats.alWadiTerracottaStone, wx, y - 0.66, sz + 0.2, false);
      }
      // East (+X, alley) stacked recessed sand-tan balconies with emerald-green glass railings (00-51-37 & 00-51-47!)
      for (const bz of [-8.8, -2.4, 4.0, 10.2]) {
        this.addBox(ctx, group, 0.42, 2.05, 3.4, mats.trioDarkGranite, hw - 0.02, y + 0.04, bz, false);
        this.addBox(ctx, group, 0.22, 1.68, 2.9, mats.damasWindowGreen, hw + 0.08, y + 0.12, bz, false);
        this.addBox(ctx, group, 0.96, 0.32, 3.6, mats.p557SandBeige, hw + 0.38, y - 1.02, bz);
        this.addBox(ctx, group, 0.1, 0.74, 3.5, mats.emeraldBalconyGlass, hw + 0.82, y - 0.48, bz, false);
      }
    }
  }
}
