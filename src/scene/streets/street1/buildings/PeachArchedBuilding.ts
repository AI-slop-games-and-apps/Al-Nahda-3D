import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { street24LocalToWorld } from '../../street24/centerline';

const PEACH_ARCHED_POS = street24LocalToWorld(-45.7, -21.5);

/**
 * Peach Terracotta Residence — Street 1 North T-Junction.
 * 6-story salmon-peach apartment block with purple-trimmed arched windows,
 * corner Juliet guardrails, twin dusty-mauve balcony frames, and BRITE MEDICAL CARE signage.
 */
export class PeachArchedBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'peach_arched_building',
    name: 'Peach Terracotta Residence',
    godotSlug: 'peach_arched_building',
    street: 'street1',
    category: 'building',
    summary:
      '6-story salmon-peach apartment block across the north T-junction with purple-trimmed arched windows and recessed balconies.',
    position: { x: PEACH_ARCHED_POS.x, y: 0, z: PEACH_ARCHED_POS.z },
    rotationY: -0.26,
    bounds: { x: 34, y: 22, z: 18 },
    focusCamera: { x: 8, y: 8, z: -54 },
    focusTarget: { x: PEACH_ARCHED_POS.x, y: 9, z: PEACH_ARCHED_POS.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Building-owned "BRITE MEDICAL CARE" white-blue clinic sign
    const briteMedicalSignMat = ctx.signage.getOrCreate('peach_brite_medical_sign', {
      width: 384,
      height: 96,
      roughness: 0.45,
      metalness: 0.08,
      draw: (c) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, 384, 96);
        c.strokeStyle = '#1e40af';
        c.lineWidth = 6;
        c.strokeRect(4, 4, 376, 88);
        c.fillStyle = '#1e3a8a';
        c.font = 'bold 34px sans-serif';
        c.textAlign = 'center';
        c.fillText('BRITE MEDICAL CARE', 192, 60);
      },
    });

    // Main 6-story salmon-peach tiled stucco building
    this.addBox(ctx, group, 30.0, 20.4, 16.0, mats.peachSalmonStucco, 2.0, 10.2, 0);

    // Vertical fluted pilasters with stepped capitals dividing facade into bays
    for (const px of [-12.2, -4.8, 2.4, 9.6, 16.4]) {
      this.addBox(ctx, group, 1.2, 20.8, 1.2, mats.peachSalmonStucco, px, 10.4, 8.1);
      this.addBox(ctx, group, 1.65, 0.55, 1.55, mats.peachSalmonStucco, px, 20.5, 8.2);
    }

    // Ground-floor openings: West service bay, Center white double utility doors, East purple-trimmed arched garage
    this.addBox(ctx, group, 4.6, 3.2, 0.3, mats.trioDarkGranite, -8.5, 1.6, 8.08, false);
    this.addBox(ctx, group, 4.4, 3.2, 0.32, mats.alNoorWhiteCladding, 6.0, 1.6, 8.08, false);
    this.addBox(ctx, group, 0.12, 3.2, 0.38, mats.darkSteel, 6.0, 1.6, 8.1, false);
    this.addBox(ctx, group, 5.2, 3.5, 0.42, mats.peachPurpleTrim, 13.0, 1.75, 8.06, false);
    this.addBox(ctx, group, 4.4, 3.15, 0.48, mats.trioDarkGranite, 13.0, 1.58, 8.12, false);
    for (let i = 0; i < 6; i++) {
      this.addBox(
        ctx,
        group,
        0.58,
        0.13,
        0.12,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        11.2 + i * 0.58,
        1.15,
        8.45,
        false,
      );
    }
    this.addBox(ctx, group, 0.35, 1.15, 0.35, mats.barrierRed, 14.9, 0.58, 8.45, false);

    // Level 2: Signature purple-trimmed semicircular arched windows
    const archTrimGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(1.7, 1.7, 0.35, 14, 1, false, Math.PI / 2, Math.PI),
    );
    const archGlassGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(1.35, 1.35, 0.42, 14, 1, false, Math.PI / 2, Math.PI),
    );
    for (const ax of [-8.5, -1.2, 6.0]) {
      this.addBox(ctx, group, 3.4, 1.4, 0.35, mats.peachPurpleTrim, ax, 5.1, 8.06, false);
      this.addBox(ctx, group, 2.7, 1.25, 0.42, mats.damasWindowGreen, ax, 5.05, 8.08, false);
      const archTrim = new THREE.Mesh(archTrimGeo, mats.peachPurpleTrim);
      archTrim.rotation.x = Math.PI / 2;
      archTrim.position.set(ax, 5.8, 8.06);
      group.add(archTrim);
      const archGlass = new THREE.Mesh(archGlassGeo, mats.damasWindowGreen);
      archGlass.rotation.x = Math.PI / 2;
      archGlass.position.set(ax, 5.72, 8.08);
      group.add(archGlass);
    }

    // Outer corner bays (Floors 2-6): royal-purple mini-eyebrow hoods + 4-bar chrome Juliet guardrails
    for (const cx of [-8.5, 13.0]) {
      for (let f = 0; f < 5; f++) {
        const y = 5.6 + f * 3.0;
        this.addBox(ctx, group, 3.6, 1.95, 0.28, mats.damasWindowGreen, cx, y, 8.06, false);
        this.addBox(ctx, group, 0.12, 1.95, 0.32, mats.alNoorWhiteCladding, cx, y, 8.08, false);
        const hood = this.addBox(ctx, group, 4.1, 0.38, 0.82, mats.peachPurpleTrim, cx, y + 1.12, 8.38, false);
        hood.rotation.x = 0.28;
        for (let r = 0; r < 4; r++) {
          this.addBox(ctx, group, 3.8, 0.06, 0.06, mats.chromeTrim, cx, y - 0.72 + r * 0.25, 8.58, false);
        }
        this.addBox(ctx, group, 4.0, 0.28, 0.65, mats.peachSalmonStucco, cx, y - 0.96, 8.35, false);
      }
    }

    // Twin Dusty-Mauve Protruding Center Balcony Frames
    for (const bx of [-1.2, 6.0]) {
      this.addBox(ctx, group, 6.2, 13.6, 0.65, mats.alGurgRoseTerracotta, bx, 13.4, 8.18);
      for (let floor = 0; floor < 4; floor++) {
        const y = 8.8 + floor * 3.0;
        this.addBox(ctx, group, 5.8, 0.36, 1.35, mats.damasIvoryStucco, bx, y - 1.15, 8.45);
        this.addBox(
          ctx,
          group,
          5.3,
          1.05,
          0.14,
          floor === 1 && bx === 6.0 ? mats.peachGreenScreen : mats.damasWindowGreen,
          bx,
          y - 0.5,
          9.02,
          false,
        );
        this.addBox(ctx, group, 4.6, 1.9, 0.22, mats.damasWindowGreen, bx, y + 0.1, 8.55, false);
      }
    }

    // "BRITE MEDICAL CARE" clinic fascia on upper center-right bay
    this.addPlane(ctx, group, 4.4, 0.92, briteMedicalSignMat, 6.0, 18.8, 9.15);

    // Stepped rooftop cornice & cream mechanical stair penthouse
    this.addBox(ctx, group, 30.8, 1.1, 16.8, mats.peachSalmonStucco, 2.0, 20.9, 0);
    this.addBox(ctx, group, 10.5, 3.2, 8.5, mats.damasIvoryStucco, 2.5, 22.8, -1.0);

    // North (-z) Amman St Facade: Sundos Al-Nahda Building
    for (const px of [-12.2, -4.8, 2.4, 9.6, 16.4]) {
      this.addBox(ctx, group, 1.2, 20.8, 1.0, mats.peachSalmonStucco, px, 10.4, -8.1);
    }
    for (const bx of [-8.5, -1.2, 6.0, 13.0]) {
      for (let f = 0; f < 4; f++) {
        const y = 6.2 + f * 3.45;
        this.addBox(ctx, group, 5.4, 0.34, 1.15, mats.damasIvoryStucco, bx, y - 1.15, -8.35);
        this.addBox(ctx, group, 5.1, 0.96, 0.14, mats.peachGreenScreen, bx, y - 0.52, -8.88, false);
        this.addBox(ctx, group, 4.4, 1.95, 0.24, mats.damasWindowGreen, bx, y + 0.18, -8.04, false);
      }
    }

    // Upper Sundos Al-Nahda fascia sign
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
    this.addPlane(ctx, group, 11.5, 1.35, sundosTitleMat, 2.4, 19.3, -8.55, Math.PI);

    // Ground-floor Amman St shops (East +x to West -x): Mobile & Computer -> Lens & Frames -> Nice Burger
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
