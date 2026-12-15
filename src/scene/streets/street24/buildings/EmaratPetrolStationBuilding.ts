import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-301.4, -21.8);
const FOCUS_CAM = street24LocalToWorld(-298.4, -64);
const FOCUS_TGT = street24LocalToWorld(-301.4, -22);

/**
 * Emarat Petrol Station & Fasttrack Emarat Auto Service Center on Amman St (D97) west of Haji Ali Building:
 * - Paved asphalt forecourt + interlocking brick entrance aprons + low white perimeter walls
 * - Iconic Emarat green & blue canopy with bilingual "Emarat امارات" fascia on all sides & white columns
 * - 3 raised fuel pump islands with green-white dispensers & safety cones
 * - Rear Emarat FreshPlus convenience store + blue/orange fasttrack auto service garage + tall roadside totem pylon
 */
export class EmaratPetrolStationBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'emarat_petrol_station',
    name: 'Emarat Petrol Station & Fasttrack',
    godotSlug: 'emarat_petrol_station',
    street: 'street24',
    category: 'building',
    summary:
      'Emarat Petrol Station west of Haji Ali along Amman St (D97) with green/blue Emarat canopy, 3 fuel pump islands, FreshPlus mart, Fasttrack auto service bays, and tall blue-orange totem pylon.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.26,
    bounds: { x: 28, y: 11.5, z: 24 },
    focusCamera: { x: FOCUS_CAM.x, y: 7.5, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 4.5, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 28.0;
    const d = 24.0;
    const hw = w * 0.5;
    const hd = d * 0.5;

    // 1. Paved station forecourt apron & perimeter low white compound walls
    this.addBox(ctx, group, w, 0.08, d, m.asphalt, 0, 0.04, 0, false);
    this.addBox(ctx, group, w - 0.6, 0.1, 2.2, m.brickSidewalk, 0, 0.06, -hd + 1.1, false);
    this.addBox(ctx, group, 0.35, 1.35, d - 4.0, m.compoundWallConcrete, hw - 0.25, 0.68, 1.5);
    this.addBox(ctx, group, 0.35, 1.35, d - 5.5, m.compoundWallConcrete, -hw + 0.25, 0.68, 2.2);

    // 2. Iconic Emarat Green & Blue Canopy (centered in front half of lot: z = -3.0)
    const canopyW = 20.5;
    const canopyD = 10.6;
    const canopyY = 5.45;
    const canopyZ = -3.0;

    const emaratGreenMat = ctx.signage.getOrCreate('emarat_canopy_fascia_front', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        // Signature Emarat forest green upper fascia
        c.fillStyle = '#0d7a47';
        c.fillRect(0, 0, cw, ch - 26);
        // Signature bright cobalt-blue bottom accent stripe
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, ch - 26, cw, 26);
        // Crisp white bilingual Emarat امارات logos left & right
        c.fillStyle = '#ffffff';
        c.font = '800 58px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('Emarat  امارات', 56, (ch - 26) * 0.52);
        c.textAlign = 'right';
        c.fillText('Emarat  امارات', cw - 56, (ch - 26) * 0.52);
      },
    });

    const emaratSideMat = ctx.signage.getOrCreate('emarat_canopy_fascia_side', {
      width: 512,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0d7a47';
        c.fillRect(0, 0, cw, ch - 26);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, ch - 26, cw, 26);
        c.fillStyle = '#ffffff';
        c.font = '800 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Emarat  امارات', cw * 0.5, (ch - 26) * 0.52);
      },
    });

    // Canopy core roof deck + bright white soffit ceiling
    this.addBox(ctx, group, canopyW, 1.05, canopyD, m.alNoorWhiteCladding, 0, canopyY, canopyZ);
    this.addPlane(ctx, group, canopyW, 1.08, emaratGreenMat, 0, canopyY, canopyZ - canopyD * 0.5 - 0.03, Math.PI);
    this.addPlane(ctx, group, canopyW, 1.08, emaratGreenMat, 0, canopyY, canopyZ + canopyD * 0.5 + 0.03, 0);
    this.addPlane(ctx, group, canopyD, 1.08, emaratSideMat, canopyW * 0.5 + 0.03, canopyY, canopyZ, Math.PI / 2);
    this.addPlane(ctx, group, canopyD, 1.08, emaratSideMat, -canopyW * 0.5 - 0.03, canopyY, canopyZ, -Math.PI / 2);

    // Recessed under-canopy LED soffit light panels
    for (const lx of [-6.8, -2.2, 2.2, 6.8]) {
      for (const lz of [canopyZ - 2.4, canopyZ + 2.4]) {
        this.addBox(ctx, group, 1.8, 0.05, 0.9, m.lampEmissive, lx, canopyY - 0.54, lz, false);
      }
    }

    // 4 white structural steel canopy columns + 3 raised fuel pump islands
    for (const px of [-6.4, 0, 6.4]) {
      // Raised concrete pump island
      this.addBox(ctx, group, 1.4, 0.22, 6.8, m.curbstone, px, 0.14, canopyZ, false);
      // Canopy support columns (outer & center)
      if (px !== 0) {
        this.addBox(ctx, group, 0.45, canopyY - 0.5, 0.45, m.alNoorWhiteCladding, px, (canopyY - 0.5) * 0.5, canopyZ - 1.6);
        this.addBox(ctx, group, 0.45, canopyY - 0.5, 0.45, m.alNoorWhiteCladding, px, (canopyY - 0.5) * 0.5, canopyZ + 1.6);
      } else {
        this.addBox(ctx, group, 0.48, canopyY - 0.5, 0.48, m.alNoorWhiteCladding, px, (canopyY - 0.5) * 0.5, canopyZ);
      }
      // Twin fuel dispensers per island
      for (const dz of [-2.2, 2.2]) {
        this.addBox(ctx, group, 0.9, 1.75, 0.65, m.alNoorWhiteCladding, px, 1.08, canopyZ + dz);
        this.addBox(ctx, group, 0.94, 0.34, 0.69, m.damasRoofTileGreen, px, 1.88, canopyZ + dz);
        this.addBox(ctx, group, 0.72, 0.48, 0.68, m.palmBlackSteel, px, 1.38, canopyZ + dz, false);
      }
      // Yellow/black bumper bollards at island ends
      this.addCylinder(ctx, group, 0.08, 0.08, 0.9, m.darkSteel, px, 0.65, canopyZ - 3.25, 8, false);
      this.addCylinder(ctx, group, 0.08, 0.08, 0.9, m.darkSteel, px, 0.65, canopyZ + 3.25, 8, false);
    }

    // Row of orange traffic cones near east pump lane (matching 5PNG)
    for (let i = 0; i < 4; i++) {
      this.addCone(ctx, group, 0.16, 0.52, m.coneOrange, 8.6, 0.3, canopyZ - 1.6 + i * 0.95, 8, false);
    }

    // 3. Rear Station Convenience Store (FreshPlus) + Fasttrack Auto Service Bays (z = +7.5)
    const shopW = 24.5;
    const shopD = 7.4;
    const shopH = 4.6;
    const shopZ = 7.6;
    this.addBox(ctx, group, shopW, shopH, shopD, m.alNoorWhiteCladding, 0, shopH * 0.5, shopZ);

    // Left (East) half: Emarat FreshPlus Convenience Store
    const freshPlusMat = ctx.signage.getOrCreate('emarat_freshplus_fascia', {
      width: 512,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.78,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0d7a47';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, ch - 16, cw, 16);
        c.fillStyle = '#ffffff';
        c.font = '800 42px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('FreshPlus  ·  امارات', cw * 0.5, (ch - 16) * 0.52);
      },
    });
    this.addPlane(ctx, group, 11.4, 1.15, freshPlusMat, 6.2, shopH - 0.62, shopZ - shopD * 0.5 - 0.05, Math.PI);
    this.addBox(ctx, group, 10.6, 2.75, 0.16, m.trioBlueGlass, 6.2, 1.5, shopZ - shopD * 0.5 - 0.04, false);

    // Right (West) half: Fasttrack Auto Service Center (navy blue + vivid orange swoosh & 3 service bays)
    const fasttrackMat = ctx.signage.getOrCreate('emarat_fasttrack_fascia', {
      width: 512,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.76,
      draw: (c, cw, ch) => {
        c.fillStyle = '#243b6b';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f97316';
        c.fillRect(0, ch - 18, cw, 18);
        c.fillStyle = '#ffffff';
        c.font = '900 44px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('fasttrack', 30, 56);
        c.fillStyle = '#f97316';
        c.font = '800 34px sans-serif';
        c.textAlign = 'right';
        c.fillText('فاست تراك', cw - 28, 56);
      },
    });
    this.addPlane(ctx, group, 12.2, 1.18, fasttrackMat, -5.8, shopH - 0.62, shopZ - shopD * 0.5 - 0.05, Math.PI);
    for (const bx of [-9.4, -5.8, -2.2]) {
      this.addBox(ctx, group, 2.9, 2.9, 0.22, m.palmBlackSteel, bx, 1.55, shopZ - shopD * 0.5 - 0.04, false);
    }

    // 4. Tall Roadside Blue/Orange Fasttrack & Emarat Fuel Price Totem Pylon on West Exit Edge (matching 5PNG & 6PNG)
    const totemX = -11.6;
    const totemZ = -7.8;
    this.addBox(ctx, group, 1.55, 8.8, 0.52, m.alNoorSlateBand, totemX, 4.4, totemZ);
    const totemMat = ctx.signage.getOrCreate('emarat_fasttrack_totem_sign', {
      width: 256,
      height: 1024,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        // Top blue Fasttrack logo cap
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, cw, 240);
        c.fillStyle = '#f97316';
        c.beginPath();
        c.roundRect(38, 28, cw - 76, 124, 14);
        c.fill();
        c.fillStyle = '#1e3a8a';
        c.beginPath();
        c.moveTo(54, 130);
        c.quadraticCurveTo(130, 50, cw - 52, 108);
        c.lineTo(cw - 52, 136);
        c.closePath();
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '800 34px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('fasttrack', cw * 0.5, 198);

        // Dark charcoal service & fuel price rows
        c.fillStyle = '#334155';
        c.fillRect(0, 240, cw, ch - 240);
        const rows = [
          { bg: '#0d7a47', label: 'Emarat' },
          { bg: '#1e40af', label: 'Super 98' },
          { bg: '#0f766e', label: 'Special 95' },
          { bg: '#374151', label: 'Diesel' },
          { bg: '#0d7a47', label: 'FreshPlus' },
          { bg: '#1d4ed8', label: 'Car Wash' },
        ];
        rows.forEach((r, idx) => {
          const y = 264 + idx * 116;
          c.fillStyle = r.bg;
          c.fillRect(18, y, cw - 36, 94);
          c.fillStyle = '#ffffff';
          c.font = '700 32px sans-serif';
          c.fillText(r.label, cw * 0.5, y + 48);
        });
      },
    });
    this.addPlane(ctx, group, 1.5, 8.6, totemMat, totemX, 4.4, totemZ - 0.28, Math.PI);
    this.addPlane(ctx, group, 1.5, 8.6, totemMat, totemX, 4.4, totemZ + 0.28, 0);
  }
}
