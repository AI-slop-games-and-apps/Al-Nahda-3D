import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

/**
 * 1. 15 19A St — 5-Story Warm Cream-Sand Nawaes Al Madina Supermarket Corner Block
 * 45-degree chamfered NW corner at 19A St & Street 26 with wrap-around charcoal-slate signage,
 * twin vertical slit shafts, 3 curved horizontal ribs, and Street 26 / Community 241 sign.
 *
 * Owns building-specific procedural signage:
 * - `al_madina_supermarket_sign` (illuminated in Night mode)
 * - `al_madina_arabic_sign` (illuminated in Night mode)
 */
export class AlMadinaSupermarketBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_al_madina_block',
    name: '15 19A St (Nawaes Al Madina Supermarket)',
    godotSlug: 'street19a_al_madina_block',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story warm cream-sand residential-retail corner block at 15 19A St & Street 26 with an iconic 45-degree chamfered NW corner, wrap-around charcoal-slate NAWAES AL MADINA supermarket fascia, central projecting blue-window bay flanked by twin vertical slit shafts & 3 curved horizontal ribs, recessed frosted-glass balconies, and Street 26 / Community 241 sign.',
    position: { x: -90.4, y: 0, z: 92.2 },
    rotationY: 0,
    bounds: { x: 16.4, y: 19.5, z: 24.6 },
    focusCamera: { x: -104.5, y: 3.4, z: 73.5 },
    focusTarget: { x: -94.0, y: 5.5, z: 85.0 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.mats;

    // Building-owned illuminated supermarket signage
    const alMadinaSupermarketSign = ctx.signage.getOrCreate('al_madina_supermarket_sign', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.12,
      emissiveColor: 0xe2e8f0,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.38,
      draw: (amCtx) => {
        amCtx.fillStyle = '#333a42';
        amCtx.fillRect(0, 0, 512, 128);
        amCtx.fillStyle = '#cbd5e1';
        amCtx.fillRect(0, 0, 512, 5);
        amCtx.fillStyle = '#1f2429';
        amCtx.fillRect(0, 122, 512, 6);
        amCtx.fillStyle = '#e2e8f0';
        amCtx.font = '700 15px sans-serif';
        amCtx.textAlign = 'left';
        amCtx.fillText('NAWAES', 22, 34);
        amCtx.fillStyle = '#ffffff';
        amCtx.font = '900 40px sans-serif';
        amCtx.fillText('AL MADINA', 20, 84);
        amCtx.fillStyle = '#e2e8f0';
        amCtx.font = 'italic 600 22px sans-serif';
        amCtx.fillText('supermarket', 252, 82);
        amCtx.fillStyle = '#d4d8df';
        amCtx.beginPath();
        amCtx.arc(468, 64, 30, 0, Math.PI * 2);
        amCtx.fill();
      },
    });

    const alMadinaArabicSign = ctx.signage.getOrCreate('al_madina_arabic_sign', {
      width: 512,
      height: 128,
      roughness: 0.34,
      metalness: 0.12,
      emissiveColor: 0xe2e8f0,
      dayEmissiveIntensity: 0,
      nightEmissiveIntensity: 0.38,
      draw: (amArCtx) => {
        amArCtx.fillStyle = '#333a42';
        amArCtx.fillRect(0, 0, 512, 128);
        amArCtx.fillStyle = '#cbd5e1';
        amArCtx.fillRect(0, 0, 512, 5);
        amArCtx.fillStyle = '#1f2429';
        amArCtx.fillRect(0, 122, 512, 6);
        amArCtx.fillStyle = '#f8fafc';
        amArCtx.font = '800 34px sans-serif';
        amArCtx.textAlign = 'center';
        amArCtx.fillText('نواعس المدينة سوبرماركت', 256, 56);
        amArCtx.fillStyle = '#e2e8f0';
        amArCtx.font = '700 24px sans-serif';
        amArCtx.fillText('NAWAES AL MADINA supermarket', 256, 98);
      },
    });

    const w = 16.4;
    const h = 18.2;
    const d = 24.6;
    const hw = w / 2;
    const hd = d / 2;
    const ch = 5.4;
    const fx = -hw; // West face overlooking 19A St
    const fz = -hd; // North face overlooking Street 26

    // True 5-sided 45-degree chamfered ground travertine plinth & 4-story upper body
    this.addChamferedNWPrism(ctx, group, -hw, hw, -hd, hd, ch, 0, 4.15, mats.fillerLimestone);
    this.addChamferedNWPrism(ctx, group, -hw, hw, -hd, hd, ch, 4.15, h - 4.15, mats.p557SandBeige);

    // Projecting wrap-around chamfered charcoal-slate canopy lip
    this.addChamferedNWPrism(ctx, group, -(hw + 0.42), hw + 0.42, -(hd + 0.42), hd + 0.42, ch + 0.25, 2.88, 1.38, mats.darkSteel, true);
    this.addChamferedNWPrism(ctx, group, -(hw + 0.48), hw + 0.48, -(hd + 0.48), hd + 0.48, ch + 0.27, 4.24, 0.1, mats.alNoorWhiteCladding, false);

    // === 45-DEGREE CHAMFERED NW CORNER HERO FACADE ===
    const chamferGroup = new THREE.Group();
    chamferGroup.position.set(-hw + ch / 2, 0, -hd + ch / 2);
    chamferGroup.rotation.y = (-3 * Math.PI) / 4;

    this.addBox(ctx, chamferGroup, 7.2, 2.85, 0.22, mats.trioDarkGranite, 0, 1.44, 0.04, false);
    for (const px of [-3.3, -1.2, 1.2, 3.3]) {
      this.addBox(ctx, chamferGroup, 0.45, 2.88, 0.28, mats.fillerLimestone, px, 1.44, 0.08, false);
    }
    for (const gx of [-2.25, 0, 2.25]) {
      this.addBox(ctx, chamferGroup, 1.75, 2.15, 0.08, mats.damasWindowGreen, gx, 1.45, 0.15, false);
      const nmsDot = new THREE.Mesh(
        ctx.geometries.cylinder(0.22, 0.22, 0.04, 12),
        mats.deliveryBoxGreen,
      );
      nmsDot.rotation.x = Math.PI / 2;
      nmsDot.position.set(gx + 0.48, 2.18, 0.21);
      chamferGroup.add(nmsDot);
    }

    // Hero charcoal-slate fascia banner
    this.addPlane(ctx, chamferGroup, 8.1, 1.32, alMadinaSupermarketSign, 0, 3.56, 0.48);

    // Upper 4 floors on chamfered corner face
    this.addBox(ctx, chamferGroup, 2.45, h - 4.2, 0.68, mats.damasIvoryStucco, 0, 4.2 + (h - 4.2) / 2, 0.34);
    for (const px of [-3.45, 3.45]) {
      this.addBox(ctx, chamferGroup, 0.68, h - 4.2, 0.42, mats.damasIvoryStucco, px, 4.2 + (h - 4.2) / 2, 0.2);
    }
    for (const sx of [-1.76, 1.76]) {
      this.addBox(ctx, chamferGroup, 0.48, h - 4.6, 0.24, mats.trioDarkGranite, sx, 4.3 + (h - 4.6) / 2, 0.06, false);
      for (let paneY = 4.9; paneY < h - 0.6; paneY += 0.72) {
        this.addBox(ctx, chamferGroup, 0.4, 0.56, 0.14, mats.alNoorCobaltGlass, sx, paneY, 0.15, false);
        this.addBox(ctx, chamferGroup, 0.48, 0.08, 0.18, mats.damasIvoryStucco, sx, paneY + 0.34, 0.16, false);
      }
    }
    for (let f = 0; f < 4; f++) {
      const wy = 5.85 + f * 3.05;
      this.addBox(ctx, chamferGroup, 1.88, 1.56, 0.16, mats.alNoorCobaltGlass, 0, wy, 0.66, false);
      this.addBox(ctx, chamferGroup, 1.94, 0.08, 0.2, mats.damasIvoryStucco, 0, wy + 0.32, 0.7, false);
      this.addBox(ctx, chamferGroup, 0.08, 1.15, 0.2, mats.damasIvoryStucco, 0, wy - 0.2, 0.7, false);
      this.addBox(ctx, chamferGroup, 2.05, 0.12, 0.24, mats.fillerLimestone, 0, wy - 0.82, 0.72, false);
    }

    // 3 curved horizontal cream architectural pipe ribs bridging across both vertical slit shafts
    for (const side of [-1, 1]) {
      for (const ry of [7.15, 7.56, 7.97]) {
        const curve = new THREE.QuadraticBezierCurve3(
          new THREE.Vector3(side * 1.18, ry, 0.64),
          new THREE.Vector3(side * 1.82, ry, 0.82),
          new THREE.Vector3(side * 2.48, ry, 0.38),
        );
        const tubeGeo = ctx.geometries.trackUnique(new THREE.TubeGeometry(curve, 12, 0.055, 8, false));
        const tube = new THREE.Mesh(tubeGeo, mats.damasIvoryStucco);
        tube.castShadow = true;
        chamferGroup.add(tube);
      }
    }

    // Electrical/AC utility cabinet + parked black bicycle
    this.addBox(ctx, chamferGroup, 1.85, 0.28, 0.95, mats.treeFoliage, 2.05, 0.14, 0.72);
    this.addBox(ctx, chamferGroup, 1.62, 1.52, 0.76, mats.alNoorWhiteCladding, 2.05, 1.04, 0.72);
    this.addBox(ctx, chamferGroup, 1.52, 1.25, 0.06, mats.fillerLimestone, 2.05, 1.06, 1.11, false);
    const madinaBike = new THREE.Group();
    madinaBike.position.set(2.1, 0, 1.32);
    const bikeWheelGeo = ctx.geometries.trackUnique(new THREE.TorusGeometry(0.32, 0.035, 8, 14));
    for (const bx of [-0.5, 0.5]) {
      const wheel = new THREE.Mesh(bikeWheelGeo, mats.tireRubber);
      wheel.position.set(bx, 0.34, 0);
      madinaBike.add(wheel);
    }
    this.addBox(ctx, madinaBike, 1.0, 0.06, 0.06, mats.darkSteel, 0, 0.6, 0, false);
    this.addBox(ctx, madinaBike, 0.38, 0.28, 0.34, mats.deliveryBoxBlue, 0.45, 0.82, 0);
    chamferGroup.add(madinaBike);

    // Dubai Bilingual White Street Sign: "شارع 26 Street | المنطقة 241 COMMUNITY"
    const s26Sign = new THREE.Group();
    s26Sign.position.set(3.85, 0, 1.45);
    for (const px of [-0.42, 0.42]) {
      this.addCylinder(ctx, s26Sign, 0.04, 0.04, 2.25, mats.darkSteel, px, 1.125, 0, 8, false);
    }
    this.addPlane(ctx, s26Sign, 1.75, 0.66, mats.street26CommunitySign, 0, 2.08, 0.05);
    this.addBox(ctx, s26Sign, 1.78, 0.69, 0.05, mats.darkSteel, 0, 2.08, 0.02, false);
    chamferGroup.add(s26Sign);

    group.add(chamferGroup);

    // === FLANKING NORTH (Street 26) & WEST (19A St) WINGS ===
    this.addBox(ctx, group, w - ch - 0.8, 2.85, 0.24, mats.trioDarkGranite, ch / 2, 1.44, fz - 0.04, false);
    this.addPlane(ctx, group, w - ch + 0.1, 1.32, alMadinaArabicSign, ch / 2, 3.56, fz - 0.45, Math.PI);

    this.addBox(ctx, group, 0.24, 2.85, 6.2, mats.trioDarkGranite, fx - 0.04, 1.44, -4.1, false);
    this.addPlane(ctx, group, 6.8, 1.32, alMadinaSupermarketSign, fx - 0.45, 3.56, -4.0, -Math.PI / 2);

    this.addBox(ctx, group, 1.8, 3.0, 3.8, mats.trioDarkGranite, fx + 0.72, 1.5, 1.2, false);
    this.addBox(ctx, group, 1.9, 2.75, 2.8, mats.trioDarkGranite, fx + 0.76, 1.38, 6.8, false);
    for (const gz of [4.2, 9.6, 11.4]) {
      this.addBox(ctx, group, 0.22, 1.95, 1.65, mats.podiumMeshGrille, fx - 0.04, 1.42, gz, false);
    }

    for (const pz of [-6.4, -0.8, 4.8, 10.6]) {
      this.addBox(ctx, group, 0.48, h - 4.0, 0.78, mats.damasIvoryStucco, fx - 0.18, 4.1 + (h - 4.0) / 2, pz);
    }
    for (const px of [-2.2, 2.8, 7.6]) {
      this.addBox(ctx, group, 0.68, h - 4.1, 0.42, mats.damasIvoryStucco, px, 4.15 + (h - 4.1) / 2, fz - 0.14);
    }

    // White sidewalk safety bollards along southern 19A St frontage
    for (let i = 0; i < 6; i++) {
      const bz = -3.8 + i * 2.9;
      this.addCylinder(ctx, group, 0.065, 0.07, 0.88, mats.alNoorWhiteCladding, fx - 2.15, 0.44, bz, 8, false);
      this.addCylinder(ctx, group, 0.072, 0.072, 0.1, mats.barrierRed, fx - 2.15, 0.72, bz, 8, false);
    }

    // 4 Upper Residential Floors
    for (let f = 0; f < 4; f++) {
      const y = 5.75 + f * 3.05;

      this.addChamferedNWPrism(
        ctx,
        group,
        -(hw + 0.16),
        hw + 0.16,
        -(hd + 0.16),
        hd + 0.16,
        ch + 0.08,
        y - 1.32,
        0.2,
        mats.damasIvoryStucco,
        false,
      );

      for (const [idx, bz] of [-3.4, 2.7, 8.8].entries()) {
        if (idx === 0 || idx === 2) {
          this.addBox(ctx, group, 0.32, 1.95, 4.1, mats.trioDarkGranite, fx + 0.04, y + 0.12, bz, false);
          this.addBox(ctx, group, 0.75, 0.34, 4.45, mats.damasIvoryStucco, fx - 0.28, y - 1.06, bz);
          this.addBox(ctx, group, 0.14, 0.88, 4.3, mats.emeraldBalconyGlass, fx - 0.58, y - 0.48, bz, false);
          this.addBox(ctx, group, 0.16, 0.08, 4.35, mats.chromeTrim, fx - 0.58, y - 0.02, bz, false);
        } else {
          for (const off of [-1.15, 1.15]) {
            this.addBox(ctx, group, 0.22, 1.62, 1.55, mats.damasWindowGreen, fx - 0.04, y + 0.16, bz + off, false);
            this.addBox(ctx, group, 0.28, 0.12, 1.72, mats.damasIvoryStucco, fx - 0.06, y - 0.68, bz + off, false);
          }
        }
      }

      this.addBox(ctx, group, 3.6, 1.92, 0.32, mats.trioDarkGranite, 0.3, y + 0.12, fz + 0.04, false);
      this.addBox(ctx, group, 3.9, 0.32, 0.72, mats.damasIvoryStucco, 0.3, y - 1.06, fz - 0.26);
      this.addBox(ctx, group, 3.8, 0.86, 0.14, mats.emeraldBalconyGlass, 0.3, y - 0.48, fz - 0.56, false);
      this.addBox(ctx, group, 3.85, 0.08, 0.16, mats.chromeTrim, 0.3, y - 0.02, fz - 0.56, false);
      this.addBox(ctx, group, 2.4, 1.6, 0.22, mats.damasWindowGreen, 5.2, y + 0.16, fz - 0.04, false);
      this.addBox(ctx, group, 2.6, 0.12, 0.28, mats.damasIvoryStucco, 5.2, y - 0.68, fz - 0.06, false);

      for (const bz of [-7.5, -1.5, 4.5, 9.5]) {
        this.addBox(ctx, group, 0.22, 1.52, 1.85, mats.damasWindowGreen, hw + 0.04, y + 0.14, bz, false);
      }
      for (const wx of [-4.2, 0, 4.2]) {
        this.addBox(ctx, group, 2.0, 1.52, 0.22, mats.damasWindowGreen, wx, y + 0.14, hd + 0.04, false);
      }
    }

    // Matching 5-sided chamfered rooftop parapet crown, penthouse, telecom masts & UAE flag
    this.addChamferedNWPrism(
      ctx,
      group,
      -(hw + 0.28),
      hw + 0.28,
      -(hd + 0.28),
      hd + 0.28,
      ch + 0.12,
      h,
      0.95,
      mats.damasIvoryStucco,
    );
    this.addBox(ctx, group, 6.2, 2.1, 6.8, mats.p557SandBeige, 1.2, h + 1.9, -1.0);
    for (const [ax, az] of [
      [-2.8, -6.4],
      [-4.2, 2.4],
      [3.8, -6.4],
    ]) {
      this.addCylinder(ctx, group, 0.06, 0.08, 4.2, mats.chromeTrim, ax, h + 2.6, az, 8, false);
      this.addBox(ctx, group, 0.18, 1.1, 0.18, mats.alNoorWhiteCladding, ax, h + 4.0, az, false);
    }
    this.addCylinder(ctx, group, 0.045, 0.055, 4.6, mats.chromeTrim, -4.6, h + 2.8, -8.2, 8, false);
    this.addPlane(ctx, group, 1.9, 1.05, mats.uaeFlag, -3.62, h + 4.55, -8.2);
  }
}
