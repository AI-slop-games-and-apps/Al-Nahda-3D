import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../../street24/centerline';

const PEACH_ARCHED_POS = street24LocalToWorld(-45.7, -21.5);

/**
 * Peach Terracotta Commercial-Residential Block (Sundos Al-Nahda / Britesmile Dental Clinic).
 * Modeled directly from reference photography (IMG_155712 & IMG_155718):
 * - 4-story (G + 3) dusty rose-peach stucco facade west of White Stepped Tower
 * - Twin central recessed 3-story clinic/office bays with wide 3-pane emerald-green curtain-wall windows,
 *   rose pilasters, classical dentil cornice frieze, and blue-and-white BRITESMILE DENTAL CLINIC sign
 * - Paired segmental-arched 1st-floor mezzanine windows over the dark underground parking garage portal
 * - Outer left & right projecting chamfered corner bays with 4 stacked windows & 4-bar metallic sun-louvers
 * - Smooth solid recessed peach rooftop parapet wall, waterproofed roof deck, and central square cream stair bulkhead
 */
export class PeachArchedBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'peach_arched_building',
    name: 'Peach Terracotta Residence',
    godotSlug: 'peach_arched_building',
    street: 'street1',
    category: 'building',
    summary:
      '4-story dusty rose-peach commercial-residential block (Sundos Al-Nahda / Britesmile Dental Clinic) across the Street 24 T-junction with twin emerald-green clinic curtain-wall bays, arched mezzanine windows, louvered corner bays, and recessed rooftop parapet.',
    position: { x: PEACH_ARCHED_POS.x, y: 0, z: PEACH_ARCHED_POS.z },
    rotationY: -0.26,
    bounds: { x: 34, y: 22, z: 18 },
    focusCamera: { x: 8, y: 8, z: -54 },
    focusTarget: { x: PEACH_ARCHED_POS.x, y: 9, z: PEACH_ARCHED_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned "BRITESMILE DENTAL CLINIC" blue-and-white clinic sign (IMG_155712)
    const briteMedicalSignMat = ctx.signage.getOrCreate('peach_brite_medical_sign', {
      width: 512,
      height: 112,
      roughness: 0.4,
      metalness: 0.1,
      draw: (c) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 512, 112);
        c.fillStyle = '#1d4ed8';
        c.fillRect(10, 10, 96, 92);
        c.fillStyle = '#ffffff';
        c.font = '900 48px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('✚', 58, 58);
        c.strokeStyle = '#1e40af';
        c.lineWidth = 5;
        c.strokeRect(4, 4, 504, 104);
        c.fillStyle = '#1e3a8a';
        c.font = '900 36px sans-serif';
        c.textAlign = 'center';
        c.fillText('BRITESMILE', 306, 44);
        c.fillStyle = '#0f766e';
        c.font = '700 22px sans-serif';
        c.fillText('DENTAL & MEDICAL CARE', 306, 82);
      },
    });

    const mainH = 16.4;
    const fz = 8.0;

    // 1. Main 4-Story Dusty Rose-Peach Stucco Massing
    this.addBox(ctx, group, 29.6, mainH, 16.0, mats.peachSalmonStucco, 2.0, mainH / 2, 0);

    // Outer Left (-10.0) & Outer Right (+14.0) Projecting Corner Wing Masses (IMG_155712)
    for (const wx of [-9.9, 13.9]) {
      this.addBox(ctx, group, 5.8, mainH + 0.4, 0.72, mats.peachSalmonStucco, wx, (mainH + 0.4) / 2, fz + 0.22);
      this.addBox(ctx, group, 6.1, 0.36, 0.9, mats.damasIvoryStucco, wx, mainH + 0.48, fz + 0.26);
    }

    // Three Full-Height Framing Rose-Terracotta Pilasters dividing the two central recessed clinic bays
    for (const px of [-6.4, 2.0, 10.4]) {
      this.addBox(ctx, group, 1.15, mainH + 0.25, 0.85, mats.alGurgRoseTerracotta, px, (mainH + 0.25) / 2, fz + 0.28);
      this.addBox(ctx, group, 1.45, 0.42, 1.05, mats.damasIvoryStucco, px, mainH + 0.2, fz + 0.34);
    }
    // Classical decorative frieze / dentil cornice across the top of the two central bays
    this.addBox(ctx, group, 16.2, 0.55, 0.75, mats.peachPurpleTrim, 2.0, mainH - 0.52, fz + 0.24);
    this.addBox(ctx, group, 16.6, 0.28, 0.92, mats.damasIvoryStucco, 2.0, mainH - 0.12, fz + 0.3);

    // 2. Ground-Floor & Mezzanine Openings on South (+Z Street 24) Face (IMG_155712)
    // Right-center dark underground car-park entrance portal + red/white chevron wall strip
    this.addBox(ctx, group, 5.4, 2.85, 0.85, mats.trioDarkGranite, 6.2, 1.42, fz - 0.15, false);
    this.addBox(ctx, group, 3.6, 2.85, 0.4, mats.trioDarkGranite, -2.2, 1.42, fz - 0.05, false);
    this.addBox(ctx, group, 2.4, 0.38, 0.12, mats.chevronSign, 14.2, 1.45, fz + 0.62, false);

    // Paired 1st-floor segmental-arched windows above the ground-floor portal (2 per central bay, IMG_155712)
    const segArchTrimGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(0.95, 0.95, 0.28, 12, 1, false, Math.PI / 2, Math.PI),
    );
    const segArchGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(0.78, 0.78, 0.34, 12, 1, false, Math.PI / 2, Math.PI),
    );
    for (const ax of [-4.0, -0.4, 4.4, 8.0]) {
      this.addBox(ctx, group, 1.9, 1.15, 0.26, mats.peachPurpleTrim, ax, 4.15, fz + 0.06, false);
      this.addBox(ctx, group, 1.56, 1.05, 0.32, mats.damasWindowGreen, ax, 4.12, fz + 0.08, false);
      const trim = new THREE.Mesh(segArchTrimGeo, mats.peachPurpleTrim);
      trim.rotation.x = Math.PI / 2;
      trim.position.set(ax, 4.72, fz + 0.06);
      group.add(trim);
      const gl = new THREE.Mesh(segArchGlassGeo, mats.damasWindowGreen);
      gl.rotation.x = Math.PI / 2;
      gl.position.set(ax, 4.68, fz + 0.08);
      group.add(gl);
    }

    // 3. Twin Central 3-Story Emerald-Green Clinic Curtain-Wall Bays (Floors 2, 3, 4 — IMG_155712)
    for (const bx of [-2.2, 6.2]) {
      this.addBox(ctx, group, 7.2, 9.8, 0.42, mats.alGurgRoseTerracotta, bx, 10.6, fz + 0.02);
      for (let floor = 0; floor < 3; floor++) {
        const y = 7.2 + floor * 3.15;
        this.addBox(ctx, group, 6.9, 0.32, 1.05, mats.peachSalmonStucco, bx, y - 1.25, fz + 0.38);
        this.addBox(ctx, group, 6.6, 0.88, 0.1, mats.emeraldBalconyGlass, bx, y - 0.68, fz + 0.84, false);
        this.addBox(ctx, group, 6.5, 2.15, 0.22, mats.emeraldRibbonGlass, bx, y + 0.08, fz + 0.24, false);
      }
    }
    // "BRITESMILE DENTAL CLINIC" fascia above top floor of right-center bay (IMG_155712)
    this.addPlane(ctx, group, 4.2, 0.86, briteMedicalSignMat, 6.2, 15.15, fz + 0.56);

    // 4. Outer Left & Right Corner Bays: 4 Stacked Windows with Curved Hoods & 4-Bar Metallic Louvers (IMG_155712)
    for (const cx of [-9.9, 13.9]) {
      for (let f = 0; f < 4; f++) {
        const y = 3.85 + f * 3.25;
        this.addBox(ctx, group, 2.8, 1.85, 0.24, mats.damasWindowGreen, cx, y, fz + 0.52, false);
        const hood = this.addBox(ctx, group, 3.3, 0.28, 0.68, mats.peachSalmonStucco, cx, y + 1.02, fz + 0.78, false);
        hood.rotation.x = 0.22;
        for (let r = 0; r < 4; r++) {
          this.addBox(ctx, group, 3.0, 0.055, 0.06, mats.chromeTrim, cx, y - 0.68 + r * 0.23, fz + 0.94, false);
        }
        this.addBox(ctx, group, 3.2, 0.24, 0.52, mats.damasIvoryStucco, cx, y - 0.92, fz + 0.72, false);
      }
    }

    // 5. Smooth Solid Recessed Rooftop Parapet Wall, Waterproofed Roof Deck & Square Stair Bulkhead (IMG_155712 & IMG_155718)
    this.addBox(ctx, group, 28.8, 0.16, 15.2, mats.rooftopConcrete, 2.0, mainH + 0.08, 0, false);
    // Recessed smooth warm-peach rooftop screen wall seen prominently in IMG_155712
    this.addBox(ctx, group, 23.6, 2.05, 11.6, mats.apricotPeachStucco, 2.0, mainH + 1.02, -0.4);
    this.addBox(ctx, group, 24.1, 0.24, 12.1, mats.damasIvoryStucco, 2.0, mainH + 2.12, -0.4);
    // Tall square cream stair/elevator tower on left-center roof + horizontal vent louvers & HVAC ducts
    this.addBox(ctx, group, 7.6, 3.4, 6.8, mats.damasIvoryStucco, -1.6, mainH + 3.8, -1.2);
    this.addBox(ctx, group, 7.9, 0.24, 7.1, mats.alNoorWhiteCladding, -1.6, mainH + 5.58, -1.2);
    for (const acX of [4.2, 6.0, 7.8, 9.6]) {
      this.addBox(ctx, group, 0.9, 0.68, 0.4, mats.acCondenserUnit, acX, mainH + 2.55, 1.8, false);
    }

    // 6. North (-Z) Amman St Facade: Sundos Al-Nahda Building + Retail Strip
    for (const px of [-12.2, -4.8, 2.4, 9.6, 16.4]) {
      this.addBox(ctx, group, 1.15, mainH + 0.2, 0.9, mats.peachSalmonStucco, px, (mainH + 0.2) / 2, -8.05);
    }
    for (const bx of [-8.5, -1.2, 6.0, 13.0]) {
      for (let f = 0; f < 3; f++) {
        const y = 6.2 + f * 3.2;
        this.addBox(ctx, group, 5.4, 0.32, 1.1, mats.damasIvoryStucco, bx, y - 1.1, -8.32);
        this.addBox(ctx, group, 5.1, 0.92, 0.14, mats.peachGreenScreen, bx, y - 0.5, -8.82, false);
        this.addBox(ctx, group, 4.4, 1.9, 0.24, mats.damasWindowGreen, bx, y + 0.16, -8.04, false);
      }
    }

    const sundosTitleMat = ctx.signage.getOrCreate('sundos_al_nahda_title_sign', {
      width: 640,
      height: 128,
      emissiveColor: 0xfff5e6,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.72,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e7c6b3';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#7c2d12';
        c.lineWidth = 4;
        c.strokeRect(4, 4, cw - 8, ch - 8);
        c.fillStyle = '#431407';
        c.font = '800 38px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SUNDOS AL-NAHDA  •  سندس النهضة', cw / 2, ch / 2);
      },
    });
    this.addPlane(ctx, group, 11.5, 1.28, sundosTitleMat, 2.4, 15.4, -8.52, Math.PI);

    const mobileCompMat = ctx.signage.getOrCreate('sundos_mobile_comp_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xe0f2fe,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.8,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ffffff';
        c.font = '800 36px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('MOBILE & COMPUTER', cw / 2, 64);
      },
    });
    const lensFramesMat = ctx.signage.getOrCreate('sundos_lens_frames_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xccfbf1,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.84,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0f766e';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ffffff';
        c.font = '900 40px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Lens & Frames', cw / 2, 48);
        c.font = '700 28px serif';
        c.fillText('لينس أند فريمز للبصريات', cw / 2, 94);
      },
    });
    const niceBurgerMat = ctx.signage.getOrCreate('sundos_nice_burger_sign', {
      width: 512,
      height: 128,
      emissiveColor: 0xfef08a,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#18181b';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#facc15';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#facc15';
        c.font = '900 46px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('NICE BURGER', cw / 2, 48);
        c.fillStyle = '#ffffff';
        c.font = '700 28px serif';
        c.fillText('نايس برغر', cw / 2, 94);
      },
    });

    this.addPlane(ctx, group, 7.2, 1.35, mobileCompMat, 12.6, 3.65, -8.12, Math.PI);
    this.addBox(ctx, group, 6.6, 2.75, 0.22, mats.palmInteriorGlow, 12.6, 1.5, -8.02, false);

    this.addPlane(ctx, group, 7.8, 1.35, lensFramesMat, 4.2, 3.65, -8.12, Math.PI);
    this.addBox(ctx, group, 7.2, 2.75, 0.22, mats.palmInteriorGlow, 4.2, 1.5, -8.02, false);

    this.addPlane(ctx, group, 9.2, 1.45, niceBurgerMat, -6.2, 3.65, -8.12, Math.PI);
    this.addBox(ctx, group, 8.6, 2.75, 0.22, mats.palmInteriorGlow, -6.2, 1.5, -8.02, false);
  }
}
