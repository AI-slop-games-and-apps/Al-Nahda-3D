import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../centerline';

const WORLD_POS = street24LocalToWorld(-301.4, -21.8);
const FOCUS_CAM = street24LocalToWorld(-298.4, -68);
const FOCUS_TGT = street24LocalToWorld(-301.4, -22);

/**
 * Emarat Petrol Station & Fasttrack Auto Service Center on Amman St (D97) west of Haji Ali Building.
 * Built natively at true 1:1 compound scale (46.0 m × 48.0 m, uniformScale = 1, ZERO blocking podium box):
 * - Open paved asphalt forecourt + wide interlocking-brick East entry apron + low white perimeter compound walls
 *   and red/white No-Entry exit island bollard facing Amman St (Photos 1, 4 & 5)
 * - Iconic wide Emarat forest-green & cobalt-blue canopy (26 m × 12.6 m) with white bilingual "Emarat امارات"
 *   fascia on all 4 sides, recessed under-canopy LED soffit panels, white structural steel columns, 3 parallel
 *   fuel pump islands with green-white dispensers, overhead fuel-grade boards, and orange safety cones
 * - Rear Emarat FreshPlus convenience store (East) + navy-blue & vivid-orange "fasttrack فاست تراك" auto service
 *   center with 3 recessed hydraulic garage bays (West), backed by the 2-story pale-cream Emarat annex block
 * - Tall 10.6 m roadside slate/blue/orange Fasttrack & Emarat fuel price totem pylon on the NW/West exit edge
 */
export class EmaratPetrolStationBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'emarat_petrol_station',
    name: 'Emarat Petrol Station & Fasttrack',
    godotSlug: 'emarat_petrol_station',
    street: 'street24',
    category: 'building',
    summary:
      'Full 1:1 Emarat Petrol Station compound west of Haji Ali along Amman St (D97) with open paved forecourt, wide green/blue Emarat canopy, 3 fuel pump islands, FreshPlus mart, Fasttrack 3-bay auto service center, 2-story rear service annex, low white perimeter walls, and tall blue-orange Fasttrack totem pylon.',
    position: { x: WORLD_POS.x, y: 0, z: WORLD_POS.z },
    rotationY: -0.2619,
    bounds: { x: 46.0, y: 11.2, z: 48.0 },
    focusCamera: { x: FOCUS_CAM.x, y: 9.0, z: FOCUS_CAM.z },
    focusTarget: { x: FOCUS_TGT.x, y: 5.0, z: FOCUS_TGT.z },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const m = ctx.materials;
    const w = 46.0;
    const d = 48.0;
    const hw = w * 0.5; // 23.0 m
    const hd = d * 0.5; // 24.0 m

    // ==================== 1. OPEN PAVED FORECOURT, INTERLOCK DRIVEWAYS & LOW WHITE COMPOUND WALLS ====================
    // Main asphalt forecourt deck (cleanly open with zero blocking podium slab!)
    this.addBox(ctx, group, w, 0.08, d, m.asphalt, 0, 0.04, 0, false);
    // Wide grey interlocking-brick entry & exit apron along Amman St (-Z) and East (+X) driveway beside Haji Ali (Photo 4!)
    this.addBox(ctx, group, w - 0.6, 0.1, 4.4, m.brickSidewalk, 0, 0.06, -hd + 2.2, false);
    this.addBox(ctx, group, 9.5, 0.1, 24.0, m.brickSidewalk, hw - 5.2, 0.06, -8.0, false);

    // Crisp low white concrete perimeter walls along West exit edge (Photo 5!) & East driveway border (Photo 1!)
    this.addBox(ctx, group, 0.36, 1.35, 34.0, m.alNoorWhiteCladding, -hw + 0.35, 0.68, 4.2);
    this.addBox(ctx, group, 0.42, 0.14, 34.2, m.alGurgCreamStucco, -hw + 0.35, 1.38, 4.2, false);
    this.addBox(ctx, group, 0.36, 1.35, 22.0, m.alNoorWhiteCladding, hw - 0.35, 0.68, 9.5);
    // Low angled white concrete retaining wall along North-West frontage beside totem (Photo 5!)
    this.addBox(ctx, group, 14.5, 1.25, 0.36, m.alNoorWhiteCladding, -hw + 7.6, 0.63, -hd + 3.2);

    // Short red/white No-Entry exit bollard pedestal on the North Amman St median island (Photo 4 foreground!)
    const noEntryMat = ctx.signage.getOrCreate('emarat_no_entry_bollard', {
      width: 128,
      height: 128,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.35,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f8fafc';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dc2626';
        c.beginPath();
        c.arc(cw * 0.5, ch * 0.5, 44, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(cw * 0.5 - 30, ch * 0.5 - 9, 60, 18);
      },
    });
    this.addBox(ctx, group, 0.68, 1.12, 0.32, m.alNoorWhiteCladding, 6.2, 0.56, -hd + 2.4, false);
    this.addPlane(ctx, group, 0.58, 0.58, noEntryMat, 6.2, 0.72, -hd + 2.22, Math.PI);
    // Row of low white safety bollards along the forecourt entry kerb (Photo 4!)
    for (const bx of [8.4, 11.2, -4.5, -8.5]) {
      this.addCylinder(ctx, group, 0.09, 0.1, 0.92, m.alNoorWhiteCladding, bx, 0.46, -hd + 3.2, 8, false);
    }

    // ==================== 2. ICONIC EMARAT FOREST-GREEN & COBALT-BLUE FUELING CANOPY ====================
    // Positioned cleanly in the front-center/west half of the lot (Photos 4 & 5!)
    const canopyW = 26.8;
    const canopyD = 13.4;
    const canopyY = 5.65;
    const canopyX = -2.2;
    const canopyZ = -8.6;

    const emaratGreenMat = ctx.signage.getOrCreate('emarat_canopy_fascia_front_v2', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        // Iconic Emarat deep forest-green upper fascia
        c.fillStyle = '#0c7c48';
        c.fillRect(0, 0, cw, ch - 30);
        // Signature bright cobalt-blue bottom accent ribbon
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, ch - 30, cw, 30);
        // Crisp white bilingual "Emarat  امارات" logos left & right (matching Photos 4 & 5!)
        c.fillStyle = '#ffffff';
        c.font = '800 58px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('Emarat   امارات', 56, (ch - 30) * 0.52);
        c.textAlign = 'right';
        c.fillText('Emarat   امارات', cw - 56, (ch - 30) * 0.52);
      },
    });

    const emaratSideMat = ctx.signage.getOrCreate('emarat_canopy_fascia_side_v2', {
      width: 512,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0c7c48';
        c.fillRect(0, 0, cw, ch - 30);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, ch - 30, cw, 30);
        c.fillStyle = '#ffffff';
        c.font = '800 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Emarat   امارات', cw * 0.5, (ch - 30) * 0.52);
      },
    });

    // Canopy roof box + bright white soffit + 4 glowing bilingual fascias
    this.addBox(ctx, group, canopyW, 1.15, canopyD, m.alNoorWhiteCladding, canopyX, canopyY, canopyZ);
    this.addPlane(ctx, group, canopyW, 1.18, emaratGreenMat, canopyX, canopyY, canopyZ - canopyD * 0.5 - 0.04, Math.PI);
    this.addPlane(ctx, group, canopyW, 1.18, emaratGreenMat, canopyX, canopyY, canopyZ + canopyD * 0.5 + 0.04, 0);
    this.addPlane(ctx, group, canopyD, 1.18, emaratSideMat, canopyX + canopyW * 0.5 + 0.04, canopyY, canopyZ, Math.PI / 2);
    this.addPlane(ctx, group, canopyD, 1.18, emaratSideMat, canopyX - canopyW * 0.5 - 0.04, canopyY, canopyZ, -Math.PI / 2);

    // Bright recessed LED canopy soffit light strips
    for (const lx of [-9.5, -4.5, 0.5, 5.5, 10.0]) {
      for (const lz of [-3.4, 0, 3.4]) {
        this.addBox(ctx, group, 2.0, 0.06, 0.85, m.lampEmissive, canopyX + lx, canopyY - 0.59, canopyZ + lz, false);
      }
    }

    // 3 Parallel Raised Fuel Pump Islands (running East-West parallel to Amman St, matching Photos 4 & 5!)
    const colH = canopyY - 0.55;
    for (const iz of [-3.5, 0.0, 3.5]) {
      const islandZ = canopyZ + iz;
      // Raised concrete pump island curb
      this.addBox(ctx, group, 18.4, 0.22, 1.35, m.curbstone, canopyX, 0.14, islandZ, false);

      // Pair of sleek white structural steel columns on outer & center islands with green base guards
      for (const cxOff of [-5.8, 5.8]) {
        if (iz !== 0) {
          this.addBox(ctx, group, 0.46, colH, 0.46, m.alNoorWhiteCladding, canopyX + cxOff, colH * 0.5, islandZ);
          this.addBox(ctx, group, 0.54, 1.15, 0.54, m.damasRoofTileGreen, canopyX + cxOff, 0.65, islandZ, false);
        }
      }

      // 3 Modern Emarat green-and-white multi-grade fuel dispensers per island
      for (const dxOff of [-7.2, 0.0, 7.2]) {
        const px = canopyX + dxOff;
        this.addBox(ctx, group, 0.88, 1.85, 0.68, m.alNoorWhiteCladding, px, 1.12, islandZ);
        this.addBox(ctx, group, 0.94, 0.36, 0.72, m.damasRoofTileGreen, px, 1.98, islandZ);
        this.addBox(ctx, group, 0.72, 0.52, 0.72, m.palmBlackSteel, px, 1.42, islandZ, false);
        // Dark rubber pump hose loops on dispenser sides
        this.addBox(ctx, group, 0.08, 0.95, 0.08, m.darkSteel, px + 0.48, 1.18, islandZ, false);
      }

      // Protective chrome/dark safety bumper hoops at both island ends
      this.addCylinder(ctx, group, 0.08, 0.08, 0.92, m.darkSteel, canopyX - 9.0, 0.64, islandZ, 8, false);
      this.addCylinder(ctx, group, 0.08, 0.08, 0.92, m.darkSteel, canopyX + 9.0, 0.64, islandZ, 8, false);
    }

    // Row of orange traffic cones near the East pump approach lane (clearly visible in Photo 4!)
    for (let i = 0; i < 4; i++) {
      this.addCone(ctx, group, 0.16, 0.56, m.coneOrange, canopyX + 11.4, 0.32, canopyZ - 2.4 + i * 1.35, 8, false);
    }

    // ==================== 3. REAR FASTTRACK AUTO SERVICE CENTER + EMARAT FRESHPLUS MART (Photos 1, 4 & 5) ====================
    const shopW = 36.4;
    const shopD = 9.2;
    const shopH = 5.0;
    const shopX = -0.5;
    const shopZ = 9.2;
    this.addBox(ctx, group, shopW, shopH, shopD, m.alNoorWhiteCladding, shopX, shopH * 0.5, shopZ);
    this.addBox(ctx, group, shopW + 0.3, 0.24, shopD + 0.3, m.alGurgCreamStucco, shopX, shopH + 0.1, shopZ, false);

    // East (+X) half of service building: Emarat FreshPlus / Station Mart (green & blue fascia + bright glazed storefront)
    const freshPlusMat = ctx.signage.getOrCreate('emarat_freshplus_fascia_v2', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.8,
      draw: (c, cw, ch) => {
        c.fillStyle = '#0c7c48';
        c.fillRect(0, 0, cw, ch - 24);
        c.fillStyle = '#1d4ed8';
        c.fillRect(0, ch - 24, cw, 24);
        c.fillStyle = '#ffffff';
        c.font = '800 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('FreshPlus   •   امارات', cw * 0.5, (ch - 24) * 0.52);
      },
    });
    this.addPlane(ctx, group, 16.4, 1.24, freshPlusMat, shopX + 9.4, shopH - 0.68, shopZ - shopD * 0.5 - 0.05, Math.PI);
    this.addBox(ctx, group, 15.2, 3.05, 0.18, m.trioBlueGlass, shopX + 9.4, 1.62, shopZ - shopD * 0.5 - 0.04, false);
    this.addBox(ctx, group, 15.0, 2.85, 0.1, m.palmInteriorGlow, shopX + 9.4, 1.62, shopZ - shopD * 0.5 + 0.04, false);

    // West (-X) half: Iconic navy-blue & vivid-orange "fasttrack فاست تراك" Auto Service Center + 3 service bays!
    const fasttrackMat = ctx.signage.getOrCreate('emarat_fasttrack_fascia_v2', {
      width: 1024,
      height: 192,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1e3a6e';
        c.fillRect(0, 0, cw, ch - 24);
        c.fillStyle = '#f97316';
        c.fillRect(0, ch - 24, cw, 24);
        // Orange swoosh box icon in center-left
        c.fillStyle = '#f97316';
        c.beginPath();
        c.roundRect(44, 34, 96, 96, 12);
        c.fill();
        c.fillStyle = '#1e3a6e';
        c.beginPath();
        c.moveTo(56, 114);
        c.quadraticCurveTo(96, 56, 128, 92);
        c.lineTo(128, 116);
        c.closePath();
        c.fill();

        c.fillStyle = '#ffffff';
        c.font = '900 58px sans-serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('fasttrack', 164, 84);
        c.fillStyle = '#fb923c';
        c.font = '800 46px sans-serif';
        c.textAlign = 'right';
        c.fillText('فاست تراك', cw - 42, 84);
      },
    });
    this.addPlane(ctx, group, 18.6, 1.28, fasttrackMat, shopX - 8.6, shopH - 0.68, shopZ - shopD * 0.5 - 0.05, Math.PI);
    // 3 deep dark recessed hydraulic auto-service bays with overhead roll-up shutter headers
    for (const bx of [-14.2, -8.6, -3.0]) {
      this.addBox(ctx, group, 4.2, 3.25, 0.28, m.palmBlackSteel, shopX + bx, 1.65, shopZ - shopD * 0.5 - 0.04, false);
      this.addBox(ctx, group, 4.3, 0.45, 0.32, m.louverDoor, shopX + bx, 3.1, shopZ - shopD * 0.5 - 0.06, false);
    }

    // ==================== 4. 2-STORY REAR EMARAT SERVICE & OFFICE ANNEX (Visible behind Fasttrack in Photos 1, 4 & 5) ====================
    const annexW = 34.0;
    const annexD = 8.4;
    const annexH = 9.2;
    const annexX = 1.0;
    const annexZ = 18.2;
    this.addBox(ctx, group, annexW, annexH, annexD, m.alGurgCreamStucco, annexX, annexH * 0.5, annexZ);
    this.addBox(ctx, group, annexW + 0.25, 0.28, annexD + 0.25, m.alNoorWhiteCladding, annexX, annexH + 0.12, annexZ, false);
    // Crisp rows of upper-floor rectangular green-tinted windows facing the forecourt (-Z) and South (+Z)
    for (const fy of [6.4, 8.0]) {
      for (let i = 0; i < 8; i++) {
        const wx = annexX - 13.5 + i * 3.85;
        this.addBox(ctx, group, 2.0, 1.15, 0.16, m.damasWindowGreen, wx, fy, annexZ - annexD * 0.5 - 0.04, false);
        this.addBox(ctx, group, 2.0, 1.15, 0.16, m.damasWindowGreen, wx, fy, annexZ + annexD * 0.5 + 0.04, false);
      }
    }

    // ==================== 5. TALL ROADSIDE BLUE/ORANGE FASTTRACK & EMARAT TOTEM PYLON (Photo 5!) ====================
    const totemX = -18.8;
    const totemZ = -17.2;
    const totemH = 10.6;
    this.addBox(ctx, group, 2.0, totemH, 0.62, m.alNoorSlateBand, totemX, totemH * 0.5, totemZ);
    this.addBox(ctx, group, 2.3, 0.35, 0.95, m.curbstone, totemX, 0.18, totemZ, false);

    const totemMat = ctx.signage.getOrCreate('emarat_fasttrack_totem_sign_v2', {
      width: 256,
      height: 1024,
      emissiveColor: 0xffffff,
      nightEmissiveIntensity: 0.88,
      draw: (c, cw, ch) => {
        // Bold navy-blue top Fasttrack emblem cap with iconic vivid-orange swoosh (Photo 5!)
        c.fillStyle = '#1e3a8a';
        c.fillRect(0, 0, cw, 248);
        c.fillStyle = '#f97316';
        c.beginPath();
        c.roundRect(34, 26, cw - 68, 134, 16);
        c.fill();
        c.fillStyle = '#1e3a8a';
        c.beginPath();
        c.moveTo(48, 136);
        c.quadraticCurveTo(132, 48, cw - 48, 112);
        c.lineTo(cw - 48, 144);
        c.closePath();
        c.fill();
        c.fillStyle = '#ffffff';
        c.font = '900 36px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('fasttrack', cw * 0.5, 202);

        // Sleek dark-slate Emarat service & fuel price directory rows
        c.fillStyle = '#334155';
        c.fillRect(0, 248, cw, ch - 248);
        const rows = [
          { bg: '#0c7c48', label: 'Emarat امارات' },
          { bg: '#1e40af', label: 'Super 98' },
          { bg: '#0f766e', label: 'Special 95' },
          { bg: '#374151', label: 'E-Plus 91' },
          { bg: '#475569', label: 'Diesel' },
          { bg: '#0c7c48', label: 'FreshPlus' },
          { bg: '#1d4ed8', label: 'Auto Wash' },
        ];
        rows.forEach((r, idx) => {
          const y = 266 + idx * 104;
          c.fillStyle = r.bg;
          c.fillRect(16, y, cw - 32, 86);
          c.fillStyle = '#ffffff';
          c.font = '700 28px sans-serif';
          c.fillText(r.label, cw * 0.5, y + 43);
        });
      },
    });
    this.addPlane(ctx, group, 1.94, totemH - 0.2, totemMat, totemX, totemH * 0.5, totemZ - 0.33, Math.PI);
    this.addPlane(ctx, group, 1.94, totemH - 0.2, totemMat, totemX, totemH * 0.5, totemZ + 0.33, 0);
  }
}
