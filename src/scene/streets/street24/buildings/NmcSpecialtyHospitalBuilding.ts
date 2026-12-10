import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-691.0, -20.5);
const FOCUS_CAM = street24LocalToWorld(-691.0, -76.0);
const FOCUS_TGT = street24LocalToWorld(-691.0, -20.5);

/**
 * NMC Specialty Hospital — Al Nahda along Amman St (D97) between Beit Al Khair Society
 * and West Zone Terracotta-Corner Tower (matching 16PNG right, 17PNG, and 18PNG far-left):
 * - Wide 4-5 story modern clinical hospital complex clad in crisp white & brushed architectural silver-grey panels
 * - Signature tall bronze-gold vertical accent pier on the east (+X) wing displaying `50 years` + vertical `nmc` & lotus emblem
 * - Top silver-grey frieze carrying blue-teal `nmc specialty hospital` + lotus emblem + Arabic `مستشفى إن إم سي التخصصي`
 * - Central glowing digital LED billboard (`IS PAIN STOPPING YOUR GAME?`) mounted directly above the recessed
 *   crimson-red `الطوارئ / EMERGENCY` bay and ambulance garage entry
 * - Symmetrical tall vertical blue-reflective glass window slots, secondary east wing facing Beit Al Khair, & UAE flagpole
 */
export class NmcSpecialtyHospitalBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'nmc_specialty_hospital',
    name: 'NMC Specialty Hospital — Al Nahda',
    godotSlug: 'nmc_specialty_hospital',
    street: 'street24',
    category: 'building',
    summary:
      'Landmark NMC Specialty Hospital complex on Amman St (D97) clad in crisp white and brushed silver-grey panels with the bronze-gold 50-year NMC vertical pier, giant digital LED billboard, Emergency ambulance bay, and UAE flagpole.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 46.0, y: 20.5, z: 28.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 11.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 8.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 46.0;
    const d = 28.0;
    const h = 18.6;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Crisp clinical white base hospital massing (full footprint)
    this.addBox(ctx, group, w, h, d, m.alNoorWhiteCladding, 0, h * 0.5, 0);
    // Clean white stepped roof parapet crown
    this.addBox(ctx, group, w + 0.35, 0.55, d + 0.35, m.whiteCompositeGrid, 0, h + 0.25, 0);
    // Slightly taller East (+X) entrance tower wing wrapping the bronze-gold 50-year NMC pier (matching 16PNG & 17PNG!)
    this.addBox(ctx, group, 10.4, h + 1.2, 16.0, m.alNoorWhiteCladding, hw - 5.2, (h + 1.2) * 0.5, -hd + 8.0);

    // 2. Signature brushed architectural silver-grey main front panel (center-to-west, matching 17PNG!)
    const greyW = 30.8;
    const greyCenterX = -2.4;
    this.addBox(ctx, group, greyW, 11.4, 0.48, m.silverCompositeGrid, greyCenterX, 12.6, -hd - 0.16);
    // Crisp white outer vertical border frame on the west (-X) wing (matching 17PNG right of grey panel!)
    this.addBox(ctx, group, 5.2, h, 0.55, m.alNoorWhiteCladding, -hw + 2.6, h * 0.5, -hd - 0.14);

    // 3. Tall vertical reflective blue curtain-glass window slots across front & ground floor
    // Upper tall glass slots inside the silver-grey cladding
    for (const wx of [10.6, 5.2, -5.8, -11.4, -15.4]) {
      this.addBox(ctx, group, 2.35, 6.8, 0.56, m.alNoorCobaltGlass, wx, 11.6, -hd - 0.2);
      this.addBox(ctx, group, 0.12, 6.8, 0.62, m.trioAluminum, wx, 11.6, -hd - 0.23);
    }
    // Tall slot inside the crisp white west edge wing
    this.addBox(ctx, group, 2.4, 11.2, 0.62, m.alNoorCobaltGlass, -hw + 2.6, 8.6, -hd - 0.2);
    // Tall slot flanking the bronze-gold NMC pier on the east wing
    this.addBox(ctx, group, 2.5, 11.8, 0.62, m.alNoorCobaltGlass, hw - 7.8, 9.2, -hd - 0.2);
    this.addBox(ctx, group, 2.3, 11.8, 0.62, m.alNoorCobaltGlass, hw - 1.5, 9.2, -hd - 0.2);

    // Ground-floor double-height hospital glazing bays flanking Emergency
    for (const gx of [10.6, 7.6, 4.6, -8.2, -11.4]) {
      this.addBox(ctx, group, 2.45, 5.8, 0.24, m.sapphireCurtainWall, gx, 3.0, -hd - 0.08);
    }

    // 4. Signature Bronze-Gold vertical 50-Year NMC pier on the East (+X) front wing (matching 16PNG & 17PNG!)
    const goldPierX = hw - 4.6;
    this.addBox(ctx, group, 3.4, h + 0.9, 0.72, m.darAlSahilOchreStucco, goldPierX, (h + 0.9) * 0.5, -hd - 0.24);
    const nmcGoldPierSign = ctx.signage.getOrCreate('nmc_hospital_gold_pier', {
      width: 192,
      height: 768,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.72,
      draw: (c) => {
        c.fillStyle = '#9a845c';
        c.fillRect(0, 0, 192, 768);
        // Gold "50 years" crest near top
        c.fillStyle = '#fef3c7';
        c.font = '900 72px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('50', 96, 124);
        c.font = '700 22px sans-serif';
        c.fillText('YEARS', 96, 174);

        // Vertical stacked NMC wordmark
        c.save();
        c.translate(96, 420);
        c.rotate(-Math.PI / 2);
        c.fillStyle = '#ffffff';
        c.font = '900 92px sans-serif';
        c.fillText('nmc', 0, 0);
        c.restore();

        // Stylized white lotus petals emblem below nmc
        c.strokeStyle = '#ffffff';
        c.lineWidth = 5;
        for (let a = 0; a < 6; a++) {
          const ang = (a * Math.PI) / 3;
          c.beginPath();
          c.ellipse(96 + Math.cos(ang) * 26, 610 + Math.sin(ang) * 26, 14, 24, ang, 0, Math.PI * 2);
          c.stroke();
        }
      },
    });
    this.addPlane(ctx, group, 3.3, h + 0.6, nmcGoldPierSign, goldPierX, (h + 0.6) * 0.5, -hd - 0.62, Math.PI);

    // 5. Top hospital header signage: "nmc specialty hospital  [lotus]  مستشفى إن إم سي التخصصي"
    const nmcHeaderSign = ctx.signage.getOrCreate('nmc_hospital_top_header', {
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

        // Teal lotus emblem
        c.fillStyle = '#0284c7';
        c.beginPath();
        c.arc(542, 64, 22, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#e0f2fe';
        c.beginPath();
        c.arc(542, 64, 9, 0, Math.PI * 2);
        c.fill();

        // Arabic title
        c.fillStyle = '#0369a1';
        c.font = '800 42px sans-serif';
        c.fillText('مستشفى إن إم سي التخصصي', 785, 64);
      },
    });
    this.addPlane(ctx, group, 28.8, 2.2, nmcHeaderSign, greyCenterX, 17.0, -hd - 0.43, Math.PI);

    // 6. Signature giant glowing digital LED billboard mounted center-front (matching 17PNG!)
    this.addBox(ctx, group, 9.6, 5.2, 0.55, m.darkSteel, -0.4, 11.4, -hd - 0.35);
    const nmcBillboardSign = ctx.signage.getOrCreate('nmc_hospital_led_billboard', {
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

        // Glowing accent arc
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
    this.addPlane(ctx, group, 9.2, 4.8, nmcBillboardSign, -0.4, 11.4, -hd - 0.66, Math.PI);

    // 7. Recessed EMERGENCY / الطوارئ entrance canopy & ambulance drop-off bay (matching 17PNG!)
    this.addBox(ctx, group, 10.6, 5.8, 1.8, m.trioDarkGranite, -0.4, 2.9, -hd + 0.8);
    this.addBox(ctx, group, 10.8, 2.2, 0.85, m.silverCompositeGrid, -0.4, 5.2, -hd - 0.25);
    const emergencySign = ctx.signage.getOrCreate('nmc_hospital_emergency', {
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
    this.addPlane(ctx, group, 9.6, 2.0, emergencySign, -0.4, 5.2, -hd - 0.7, Math.PI);

    // Recessed ambulance garage opening to the right (-X) of Emergency
    this.addBox(ctx, group, 5.4, 4.2, 1.6, m.trioDarkGranite, -14.8, 2.1, -hd + 0.6);

    // 8. East (+X) Outpatient Wing facade facing Beit Al Khair Society (matching 16PNG!)
    this.addBox(ctx, group, 0.42, 10.4, 22.0, m.silverCompositeGrid, hw + 0.14, 12.2, 1.0);
    for (const ez of [-6.0, -0.5, 5.0, 10.0]) {
      this.addBox(ctx, group, 0.5, 6.2, 2.4, m.alNoorCobaltGlass, hw + 0.18, 11.4, ez);
    }
    // UAE flagpole standing cleanly at the East hospital forecourt corner (visible in 16PNG!)
    this.addCylinder(ctx, group, 0.09, 0.13, 12.5, m.chromeTrim, hw + 1.8, 6.25, -hd + 3.0, 8);
    this.addPlane(ctx, group, 2.4, 1.25, m.uaeFlag, hw + 1.8, 11.6, -hd + 4.2, Math.PI / 2);

    // Rooftop hospital HVAC & helipad/mechanical penthouses
    this.addBox(ctx, group, 14.0, 2.4, 9.0, m.rooftopConcrete, -2.0, h + 1.2, 3.0);
    for (const ax of [10.0, 13.0, -14.0]) {
      this.addBox(ctx, group, 2.4, 1.6, 2.4, m.acCondenserUnit, ax, h + 0.8, 2.0);
    }
  }
}
