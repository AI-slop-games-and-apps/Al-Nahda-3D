import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

const WORLD_POS = { x: -1046.56, z: -359.69 };
const FOCUS_CAM = { x: -1042.0, z: -444.0 };
const FOCUS_TGT = { x: WORLD_POS.x, z: -372.0 };

/**
 * NMC Specialty Hospital — Al Nahda along Amman St (D97) between Beit Al Khair Society
 * and West Zone Terracotta-Corner Tower (OSM Way 377464248).
 * Rebuilt natively at 1:1 OSM scale (51.0 m × 55.6 m × 20.5 m, uniformScale = 1):
 * - 4-story modern clinical hospital complex clad in crisp white & brushed silver-grey panels
 * - Exact OSM NE-chamfered East corner pier displaying the bronze-gold `50 YEARS` + vertical `nmc` & lotus emblem
 * - Top silver-grey frieze carrying `nmc specialty hospital` + lotus emblem + `مستشفى إن إم سي التخصصي`
 * - Central glowing digital LED billboard mounted above the recessed crimson `الطوارئ / EMERGENCY` ambulance bay
 * - Full 55.6 m clinical depth with East Outpatient Wing facing Beit Al Khair & UAE flagpole
 */
export class NmcSpecialtyHospitalBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'nmc_specialty_hospital',
    name: 'NMC Specialty Hospital — Al Nahda',
    godotSlug: 'nmc_specialty_hospital',
    street: 'street24',
    category: 'building',
    summary:
      '1:1 4-story NMC Specialty Hospital complex on Amman St (D97) clad in crisp white and brushed silver-grey panels with the NE bronze-gold 50-year NMC pier, digital LED billboard, Emergency bay, and UAE flagpole.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: 0.0605,
    bounds: { x: 51.0, y: 20.8, z: 55.6 },
    focusCamera: { x: FOCUS_CAM.x, y: 12.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 9.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 51.0;
    const d = 55.6;
    const h = 18.8;
    const hw = w * 0.5; // 25.5
    const hd = d * 0.5; // 27.8

    // 1. Crisp clinical white base hospital massing with NE chamfer matching OSM Way 377464248
    const polyPts: ReadonlyArray<readonly [number, number]> = [
      [-hw, -hd],
      [hw - 7.0, -hd],
      [hw, -hd + 7.2],
      [hw, hd],
      [-hw, hd],
    ];
    const shape = new THREE.Shape();
    shape.moveTo(polyPts[0][0], -polyPts[0][1]);
    for (let i = 1; i < polyPts.length; i++) {
      shape.lineTo(polyPts[i][0], -polyPts[i][1]);
    }
    shape.closePath();
    const bodyGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: h, bevelEnabled: false }),
    );
    bodyGeo.rotateX(-Math.PI / 2);
    const bodyMesh = new THREE.Mesh(bodyGeo, m.alNoorWhiteCladding);
    bodyMesh.castShadow = true;
    bodyMesh.receiveShadow = true;
    group.add(bodyMesh);

    // Clean roof parapet coping
    const capGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: 0.55, bevelEnabled: false }),
    );
    capGeo.rotateX(-Math.PI / 2);
    const capMesh = new THREE.Mesh(capGeo, m.whiteCompositeGrid);
    capMesh.position.y = h;
    group.add(capMesh);

    // 2. Signature brushed architectural silver-grey main front panel (center-to-west)
    const greyW = 34.4;
    const greyCenterX = -3.0;
    this.addBox(ctx, group, greyW, 11.6, 0.48, m.silverCompositeGrid, greyCenterX, 12.7, -hd - 0.16);
    // Crisp white outer vertical border frame on the west (-X) wing
    this.addBox(ctx, group, 5.4, h, 0.55, m.alNoorWhiteCladding, -hw + 2.7, h * 0.5, -hd - 0.14);

    // 3. Tall vertical reflective blue curtain-glass window slots across front & ground floor
    for (const wx of [11.6, 6.0, -6.2, -12.0, -16.8]) {
      this.addBox(ctx, group, 2.5, 7.0, 0.56, m.alNoorCobaltGlass, wx, 11.7, -hd - 0.2);
      this.addBox(ctx, group, 0.12, 7.0, 0.62, m.trioAluminum, wx, 11.7, -hd - 0.23);
    }
    // Tall slot inside the crisp white west edge wing
    this.addBox(ctx, group, 2.5, 11.6, 0.62, m.alNoorCobaltGlass, -hw + 2.7, 8.8, -hd - 0.2);
    // Tall slot flanking the bronze-gold NMC pier on the east wing
    this.addBox(ctx, group, 2.5, 12.2, 0.62, m.alNoorCobaltGlass, hw - 9.4, 9.4, -hd - 0.2);

    // Ground-floor double-height hospital glazing bays flanking Emergency
    for (const gx of [11.6, 8.4, 5.2, -8.8, -12.2]) {
      this.addBox(ctx, group, 2.5, 5.8, 0.24, m.sapphireCurtainWall, gx, 3.0, -hd - 0.08);
    }

    // 4. Signature Bronze-Gold 50-Year NMC vertical pier mounted cleanly on the NE chamfer (visible in Photos 3 & 4!)
    const chamferMidX = hw - 3.5;
    const chamferMidZ = -hd + 3.6;
    const chamferRotY = -Math.PI / 4; // faces NE
    const nmcGoldPierSign = ctx.signage.getOrCreate('nmc_hospital_gold_pier_v2', {
      width: 224,
      height: 768,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.76,
      draw: (c) => {
        c.fillStyle = '#9a845c';
        c.fillRect(0, 0, 224, 768);
        c.fillStyle = '#fef3c7';
        c.font = '900 84px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('50', 112, 128);
        c.font = '700 24px sans-serif';
        c.fillText('YEARS', 112, 184);

        c.save();
        c.translate(112, 430);
        c.rotate(-Math.PI / 2);
        c.fillStyle = '#ffffff';
        c.font = '900 100px sans-serif';
        c.fillText('nmc', 0, 0);
        c.restore();

        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          c.beginPath();
          c.ellipse(112 + Math.cos(ang) * 28, 620 + Math.sin(ang) * 28, 15, 25, ang, 0, Math.PI * 2);
          c.stroke();
        }
      },
    });
    // Backing bronze-gold chamfered pier
    this.addBox(ctx, group, 5.6, h + 1.0, 0.85, m.darAlSahilOchreStucco, chamferMidX, (h + 1.0) * 0.5, chamferMidZ, false, chamferRotY);
    this.addPlane(
      ctx,
      group,
      5.2,
      h + 0.6,
      nmcGoldPierSign,
      chamferMidX + 0.34,
      (h + 0.6) * 0.5,
      chamferMidZ - 0.34,
      Math.PI * 0.75,
    );

    // 5. Top hospital header signage: "nmc specialty hospital  [lotus]  مستشفى إن إم سي التخصصي"
    const nmcHeaderSign = ctx.signage.getOrCreate('nmc_hospital_top_header_v2', {
      width: 1024,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c) => {
        c.fillStyle = '#9ca3af';
        c.fillRect(0, 0, 1024, 128);
        c.fillStyle = '#0369a1';
        c.font = '800 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('nmc specialty hospital', 290, 64);

        c.fillStyle = '#0284c7';
        c.beginPath();
        c.arc(542, 64, 22, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#e0f2fe';
        c.beginPath();
        c.arc(542, 64, 9, 0, Math.PI * 2);
        c.fill();

        c.fillStyle = '#0369a1';
        c.font = '800 42px sans-serif';
        c.fillText('مستشفى إن إم سي التخصصي', 785, 64);
      },
    });
    this.addPlane(ctx, group, 31.0, 2.3, nmcHeaderSign, greyCenterX, 17.2, -hd - 0.43, Math.PI);

    // 6. Signature giant glowing digital LED billboard mounted center-front
    this.addBox(ctx, group, 10.4, 5.4, 0.55, m.darkSteel, -0.4, 11.5, -hd - 0.35);
    const nmcBillboardSign = ctx.signage.getOrCreate('nmc_hospital_led_billboard_v2', {
      width: 512,
      height: 288,
      emissiveColor: 0x38bdf8,
      nightEmissiveIntensity: 0.95,
      draw: (c) => {
        const grad = c.createLinearGradient(0, 0, 512, 288);
        grad.addColorStop(0, '#1e3a8a');
        grad.addColorStop(0.55, '#2563eb');
        grad.addColorStop(1, '#0f172a');
        c.fillStyle = grad;
        c.fillRect(0, 0, 512, 288);
        c.fillStyle = 'rgba(239, 68, 68, 0.55)';
        c.beginPath();
        c.arc(340, 120, 65, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '900 38px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('IS PAIN', 32, 72);
        c.fillText('STOPPING YOUR', 32, 118);
        c.fillStyle = '#93c5fd';
        c.fillText('GAME?', 32, 164);
        c.fillStyle = '#e0f2fe';
        c.font = '700 18px sans-serif';
        c.fillText('EXPERT ORTHOPEDICS CARE', 32, 224);
        c.fillStyle = '#ffffff';
        c.font = '800 22px sans-serif';
        c.fillText('nmc  •  800 6624', 32, 258);
      },
    });
    this.addPlane(ctx, group, 10.0, 5.0, nmcBillboardSign, -0.4, 11.5, -hd - 0.66, Math.PI);

    // 7. Recessed EMERGENCY / الطوارئ entrance canopy & ambulance drop-off bay
    this.addBox(ctx, group, 11.2, 5.8, 1.8, m.trioDarkGranite, -0.4, 2.9, -hd + 0.8);
    this.addBox(ctx, group, 11.4, 2.2, 0.85, m.silverCompositeGrid, -0.4, 5.2, -hd - 0.25);
    const emergencySign = ctx.signage.getOrCreate('nmc_hospital_emergency_v2', {
      width: 512,
      height: 160,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.9,
      draw: (c) => {
        c.fillStyle = '#cbd5e1';
        c.fillRect(0, 0, 512, 160);
        c.fillStyle = '#b91c1c';
        c.font = '900 50px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('الطوارئ', 256, 54);
        c.font = '900 46px sans-serif';
        c.fillText('EMERGENCY', 256, 114);
      },
    });
    this.addPlane(ctx, group, 10.2, 2.0, emergencySign, -0.4, 5.2, -hd - 0.7, Math.PI);

    // Recessed ambulance garage opening to the right (-X) of Emergency
    this.addBox(ctx, group, 5.6, 4.2, 1.6, m.trioDarkGranite, -16.4, 2.1, -hd + 0.6);

    // 8. Long East (+X, Outpatient Wing facing Beit Al Khair) & West (-X) clinical facades along full 55.6 m depth
    this.addBox(ctx, group, 0.42, 11.2, 44.0, m.silverCompositeGrid, hw + 0.14, 12.2, 4.0);
    for (let ez = -14.0; ez <= 22.0; ez += 6.0) {
      this.addBox(ctx, group, 0.5, 6.8, 2.6, m.alNoorCobaltGlass, hw + 0.18, 11.4, ez);
      this.addBox(ctx, group, 0.4, 6.6, 2.6, m.alNoorCobaltGlass, -hw - 0.12, 11.4, ez);
    }
    // UAE flagpole standing cleanly at the East hospital forecourt corner
    this.addCylinder(ctx, group, 0.09, 0.13, 12.5, m.chromeTrim, hw + 1.4, 6.25, -hd + 6.5, 8);
    this.addPlane(ctx, group, 2.4, 1.25, m.uaeFlag, hw + 1.4, 11.6, -hd + 7.7, Math.PI / 2);

    // Rooftop hospital HVAC & mechanical penthouses
    this.addBox(ctx, group, 18.0, 2.6, 14.0, m.rooftopConcrete, -2.0, h + 1.3, 4.0);
    for (const ax of [12.0, 15.5, -16.0]) {
      this.addBox(ctx, group, 2.6, 1.6, 2.6, m.acCondenserUnit, ax, h + 0.8, 8.0);
    }
  }
}
