import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Pure Node-safe placement & massing specification for the Aster Pharmacy & Shoe Republic Tower
 * located immediately south across 32 St Inner (`z = 192`) from Al Nahda Residence along Amman St (D97).
 *
 * Distinct modern stepped salmon-pink, warm-cream & deep reflective blue-glass tower with:
 * - Twin full-height blue-glass curtain-wall bays framed in salmon-coral concrete
 * - Corner black-and-yellow `SHOE REPUBLIC` ground-floor retail bay facing 32 St Inner (`-Z`) & Amman St (`+X`)
 * - Signature 1-story projecting teal-mint & white `Aster PHARMACY` wing extending south (`+Z`)
 */
export const ASTER_SHOE_REPUBLIC_SPEC = {
  position: { x: 280.0, y: 0, z: 213.5 },
  rotationY: 0.085,
  depthX: 25.0,
  /** Main upper tower width along Z (`zLocal = -10.0..+4.6`, 14.6m wide). */
  towerWidthZ: 14.6,
  /** Total ground-floor width along Z including the projecting 1-story Aster Pharmacy south wing (`-10.0..+10.0`, 20.0m). */
  totalWidthZ: 20.0,
  podiumH: 5.1,
  floors: 10,
  floorH: 3.15,
  towerTopY: 5.1 + 10 * 3.15, // 36.6m
  crownTopY: 39.6,
} as const;

export function getAsterShoeRepublicWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, totalWidthZ } = ASTER_SHOE_REPUBLIC_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 1.0) * c + (totalWidthZ * 0.5) * s;
  const hz = (depthX * 0.5 + 1.0) * s + (totalWidthZ * 0.5) * c;
  return {
    id: 'aster_shoe_republic_tower',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

/**
 * Aster Pharmacy & Shoe Republic Tower (Pink-Coral, Cream & Blue-Glass Corner Tower)
 * Located on the SW corner of 32 St Inner × Amman St (D97) immediately across the cross-street
 * from Al Nahda Residence. Features salmon-coral stepped concrete framing, warm cream infill panels,
 * twin tall reflective blue-glass curtain walls, bold black/yellow Shoe Republic corner retail,
 * and the unmistakable projecting 1-story teal-mint & white Aster Pharmacy annex.
 */
export class AsterShoeRepublicBuilding extends BaseBuilding {
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'aster_shoe_republic_tower',
    name: 'Aster Pharmacy & Shoe Republic Tower',
    godotSlug: 'aster_shoe_republic_tower',
    street: 'street2',
    category: 'building',
    summary:
      '10-story salmon-pink, cream, and reflective blue-glass corner tower across 32 St Inner from Al Nahda Residence on Amman St (D97), featuring twin vertical blue-glass curtain-wall bays, a bold black-and-yellow Shoe Republic corner store, and a projecting 1-story mint-teal & white Aster Pharmacy wing.',
    position: { ...ASTER_SHOE_REPUBLIC_SPEC.position },
    rotationY: ASTER_SHOE_REPUBLIC_SPEC.rotationY,
    bounds: { x: 26.8, y: 40.0, z: 20.8 },
    focusCamera: { x: 332.0, y: 8.5, z: 208.0 },
    focusTarget: { x: 280.0, y: 17.0, z: 213.5 },
  };

  override getColliders(): BuildingCollider[] {
    return [getAsterShoeRepublicWorldAABB()];
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = ASTER_SHOE_REPUBLIC_SPEC;
    const hx = spec.depthX * 0.5; // 12.5
    const podH = spec.podiumH;
    const fH = spec.floorH;
    const topY = spec.towerTopY;
    const towerH = topY - podH;

    // Upper tower is offset slightly north (`zLocal = -10.0 .. +4.6`, center `z = -2.7`)
    // leaving `zLocal = +4.6 .. +10.0` (5.4m) for the projecting 1-story Aster Pharmacy south annex!
    const towerCenterZ = -2.7;
    const towerHalfZ = spec.towerWidthZ * 0.5; // 7.3

    // 1. Building-owned procedural textures: salmon-pink concrete frame, cream stucco, deep blue curtain glass & signage
    const salmonPinkMat = ctx.signage.getOrCreate('aster_salmon_pink_v1', {
      width: 256,
      height: 256,
      roughness: 0.78,
      metalness: 0.04,
      repeatX: 3,
      repeatY: 5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d89a8d';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 32) {
          c.fillStyle = y % 64 === 0 ? 'rgba(128, 66, 56, 0.1)' : 'rgba(255, 232, 224, 0.08)';
          c.fillRect(0, y, cw, 2);
        }
        for (let i = 0; i < 320; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,235,228,0.06)' : 'rgba(122,64,54,0.07)';
          c.fillRect((i * 47) % cw, (i * 31) % ch, 3, 2);
        }
      },
    });

    const creamInfillMat = ctx.signage.getOrCreate('aster_cream_infill_v1', {
      width: 256,
      height: 256,
      roughness: 0.8,
      metalness: 0.03,
      repeatX: 3,
      repeatY: 5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e5d7be';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 32) {
          c.fillStyle = 'rgba(130, 114, 88, 0.09)';
          c.fillRect(0, y, cw, 2);
        }
      },
    });

    const blueCurtainMat = ctx.signage.getOrCreate('aster_blue_curtain_v1', {
      width: 256,
      height: 512,
      roughness: 0.14,
      metalness: 0.46,
      emissiveColor: 0xdceeff,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.44,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#326391');
        g.addColorStop(0.55, '#224870');
        g.addColorStop(1, '#183554');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        const rows = 10;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          c.fillStyle = '#7f98b0';
          c.fillRect(0, y0, cw, 6);
          c.fillStyle = '#1b3858';
          c.fillRect(0, y0 + rowH - 9, cw, 9);
          c.fillStyle = 'rgba(165, 215, 255, 0.18)';
          c.fillRect(8, y0 + 9, cw - 16, rowH * 0.42);
        }
        c.fillStyle = '#8fa4b8';
        for (let x = 0; x <= cw; x += cw / 3) {
          c.fillRect(x - 2, 0, 4, ch);
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const rows = 10;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          if ((r * 5 + 1) % 3 === 0) continue;
          const y0 = r * rowH;
          c.fillStyle = r % 2 === 0 ? '#f5cf84' : '#cbe6ff';
          c.fillRect(10, y0 + 10, cw - 20, rowH * 0.5);
        }
      },
    });

    const blueWinLitMat = ctx.signage.getOrCreate('aster_win_lit_v1', {
      width: 128,
      height: 128,
      roughness: 0.16,
      metalness: 0.36,
      emissiveColor: 0xffe0a6,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#4c5e70';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#244e7a';
        c.fillRect(8, 8, cw - 16, ch - 16);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ecc278';
        c.fillRect(10, 10, cw - 20, ch - 20);
      },
    });

    const blueWinDarkMat = ctx.signage.getOrCreate('aster_win_dark_v1', {
      width: 128,
      height: 128,
      roughness: 0.16,
      metalness: 0.36,
      draw: (c, cw, ch) => {
        c.fillStyle = '#4c5e70';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#183757';
        c.fillRect(8, 8, cw - 16, ch - 16);
      },
    });

    // Bright Teal-Mint & White Aster PHARMACY Wrap-Around Fascia (iconic centerpiece in TESR7 & TESR6!)
    const asterPharmacyFasciaMat = ctx.signage.getOrCreate('aster_pharmacy_fascia_v1', {
      width: 1024,
      height: 192,
      roughness: 0.24,
      metalness: 0.08,
      emissiveColor: 0xdffef7,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.92,
      draw: (c, cw, ch) => {
        // Fresh crisp white & mint-teal Aster Pharmacy header
        c.fillStyle = '#f2fbf9';
        c.fillRect(0, 0, cw, ch);
        // Bottom bright Aster teal stripe
        c.fillStyle = '#168d7d';
        c.fillRect(0, ch - 34, cw, 34);
        // Right teal accent block holding PHARMACY in white
        c.fillStyle = '#168d7d';
        c.fillRect(cw * 0.56, 22, cw * 0.38, ch - 76);

        // Aster 4-petal blue/green cross star emblem
        c.fillStyle = '#168d7d';
        c.beginPath();
        c.arc(cw * 0.14, ch * 0.42, 34, 0, Math.PI * 2);
        c.fill();
        c.fillStyle = '#ffffff';
        c.fillRect(cw * 0.14 - 8, ch * 0.42 - 22, 16, 44);
        c.fillRect(cw * 0.14 - 22, ch * 0.42 - 8, 44, 16);

        // Bold dark-navy "Aster" wordmark
        c.fillStyle = '#134074';
        c.font = '900 76px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('Aster', cw * 0.36, ch * 0.44);

        // Bold white "PHARMACY" on teal block
        c.fillStyle = '#ffffff';
        c.font = '800 44px sans-serif';
        c.fillText('PHARMACY', cw * 0.75, ch * 0.43);

        c.fillStyle = '#e4fff8';
        c.font = '700 18px sans-serif';
        c.fillText('WE\'LL TREAT YOU WELL  ·  صيدلية أستر', cw * 0.5, ch - 17);
      },
    });

    // Bold Black & Yellow SHOE REPUBLIC corner fascia (TESR7 & TESR5!)
    const shoeRepublicFasciaMat = ctx.signage.getOrCreate('aster_shoe_republic_fascia_v1', {
      width: 512,
      height: 160,
      roughness: 0.3,
      metalness: 0.14,
      emissiveColor: 0xfff0a8,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.85,
      draw: (c, cw, ch) => {
        c.fillStyle = '#15171a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f2c726';
        c.fillRect(0, 0, cw, 10);
        c.fillRect(0, ch - 10, cw, 10);
        c.fillStyle = '#f5cb2b';
        c.font = '900 50px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('SHOE REPUBLIC', cw * 0.5, ch * 0.44);
        c.fillStyle = '#ffffff';
        c.font = '700 28px sans-serif';
        c.fillText('شو ريبابليك', cw * 0.5, ch * 0.76);
      },
    });

    // Bright cyan-white lit pharmacy interior display windows for the Aster Pharmacy annex
    const pharmacyWindowMat = ctx.signage.getOrCreate('aster_pharmacy_win_v1', {
      width: 512,
      height: 160,
      roughness: 0.22,
      metalness: 0.12,
      emissiveColor: 0xdffcf7,
      dayEmissiveIntensity: 0.14,
      nightEmissiveIntensity: 0.8,
      draw: (c, cw, ch) => {
        c.fillStyle = '#186b64';
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 4; i++) {
          const x0 = 14 + i * 124;
          c.fillStyle = '#d9f5f0';
          c.fillRect(x0, 12, 108, ch - 24);
          c.fillStyle = '#1d9182';
          c.fillRect(x0 + 10, 26, 88, 28);
          c.fillStyle = '#88cbc2';
          c.fillRect(x0 + 10, 68, 88, 56);
        }
      },
    });

    // 2. Main 10-story warm-cream tower core (`z = -10.0 .. +4.6`)
    this.addBox(ctx, group, spec.depthX, towerH, spec.towerWidthZ, creamInfillMat, 0, podH + towerH * 0.5, towerCenterZ);
    // Ground-floor dark podium under the main tower (`Shoe Republic` corner)
    this.addBox(ctx, group, spec.depthX + 0.4, podH, spec.towerWidthZ + 0.2, mats.darkSteel, 0.15, podH * 0.5, towerCenterZ);

    // 3. Signature Salmon-Coral Concrete Frame & Corner Piers wrapping the cream infill & blue glass!
    // Vertical salmon-pink corner pilasters on East (+X) facade
    for (const pilZ of [-9.45, -4.6, 3.85]) {
      const w = pilZ === -4.6 ? 2.1 : 1.35;
      this.addBox(ctx, group, 0.75, towerH + 2.2, w, salmonPinkMat, hx + 0.15, podH + (towerH + 2.2) * 0.5, pilZ);
    }
    // Lower salmon-pink 4-floor podium corner wrap on North-East (`Shoe Republic` side) & South-East (above Aster Pharmacy)
    this.addBox(ctx, group, 1.1, 12.8, 3.8, salmonPinkMat, hx - 0.15, podH + 6.4, -8.15);
    this.addBox(ctx, group, 5.2, 12.6, 1.1, salmonPinkMat, hx - 2.4, podH + 6.3, 4.2);

    // 4. Twin Full-Height Reflective Blue-Glass Curtain-Wall Bays on Amman St (+X) Face!
    // Bay 1: Broad South-Center blue-glass facade (`zLocal = -3.4 .. +3.0`, 6.4m wide!)
    this.addBox(ctx, group, 0.55, towerH - 0.6, 6.5, mats.darkSteel, hx + 0.08, podH + towerH * 0.5, -0.2);
    this.addPlane(ctx, group, 6.2, towerH - 1.0, blueCurtainMat, hx + 0.38, podH + towerH * 0.5, -0.2, Math.PI / 2);

    // Bay 2: Tall stepped North-East Corner blue-glass tower (`zLocal = -8.7 .. -5.8`, rising higher to crown!)
    this.addBox(ctx, group, 0.85, towerH + 1.8, 3.1, salmonPinkMat, hx + 0.2, podH + (towerH + 1.8) * 0.5, -7.25);
    this.addPlane(ctx, group, 2.55, towerH + 0.8, blueCurtainMat, hx + 0.65, podH + (towerH + 1.0) * 0.5, -7.25, Math.PI / 2);

    // Horizontal salmon-pink roof cornice frame & stepped rooftop crown (`TESR7` & `TESR6`!)
    this.addBox(ctx, group, spec.depthX + 0.7, 1.8, spec.towerWidthZ + 0.6, salmonPinkMat, 0.2, topY + 0.9, towerCenterZ);
    this.addBox(ctx, group, 9.4, 2.8, 7.6, salmonPinkMat, 3.8, topY + 2.4, -5.2);
    this.addBox(ctx, group, 10.0, 2.4, 6.2, creamInfillMat, -4.5, topY + 1.2, towerCenterZ);

    // Punched window columns on North (-Z, facing 32 St Inner), South (+Z, facing open lot), & West (-X) faces
    for (let fl = 0; fl < spec.floors; fl++) {
      const yMid = podH + fl * fH + fH * 0.55;
      // North (-Z, facing 32 St Inner): cream bays + pink vertical corner strip
      for (const wx of [-8.8, -4.8, -0.8, 3.4, 7.8]) {
        const isLit = (fl * 5 + Math.abs(Math.round(wx))) % 3 !== 0;
        this.addPlane(ctx, group, 1.85, 1.8, isLit ? blueWinLitMat : blueWinDarkMat, wx, yMid, towerCenterZ - towerHalfZ - 0.05, Math.PI);
      }
      // South (+Z, overlooking Aster Pharmacy roof & open sand lot — visible in TESR6!)
      for (const wx of [-8.8, -4.4, 0.0, 4.4, 8.6]) {
        const isLit = (fl * 3 + Math.abs(Math.round(wx))) % 3 !== 0;
        this.addPlane(ctx, group, 1.9, 1.8, isLit ? blueWinLitMat : blueWinDarkMat, wx, yMid, towerCenterZ + towerHalfZ + 0.05, 0);
      }
      // West (-X)
      for (const wz of [-7.4, -2.7, 2.0]) {
        this.addPlane(ctx, group, 1.9, 1.8, fl % 2 === 0 ? blueWinLitMat : blueWinDarkMat, -hx - 0.05, yMid, wz, -Math.PI / 2);
      }
    }

    // 5. Iconic Projecting 1-Story Teal-Mint & White `Aster PHARMACY` Annex (zLocal = +1.0..+10.0, jutting East +2.2m!)
    const annexCenterZ = 5.4;
    const annexWidthZ = 9.2;
    const annexDepthX = 11.4;
    const annexCenterX = hx - 3.5; // projects +2.2m past hx to x = +14.7!
    const annexFrontX = annexCenterX + annexDepthX * 0.5; // +14.7
    this.addBox(ctx, group, annexDepthX, podH, annexWidthZ, salmonPinkMat, annexCenterX, podH * 0.5, annexCenterZ);
    // Clean white rooftop parapet cap on the 1-story pharmacy wing
    this.addBox(ctx, group, annexDepthX + 0.3, 0.36, annexWidthZ + 0.3, mats.alNoorWhiteCladding, annexCenterX, podH + 0.18, annexCenterZ);

    // Aster Pharmacy glowing wrap-around fascia & bright pharmacy windows on East (+X) & South (+Z) faces
    this.addPlane(ctx, group, annexWidthZ + 0.1, 1.75, asterPharmacyFasciaMat, annexFrontX + 0.05, podH - 0.9, annexCenterZ, Math.PI / 2);
    this.addPlane(ctx, group, annexWidthZ - 0.4, 2.85, pharmacyWindowMat, annexFrontX + 0.04, 1.55, annexCenterZ, Math.PI / 2);
    this.addPlane(ctx, group, annexDepthX * 0.68, 1.75, asterPharmacyFasciaMat, annexCenterX + 1.6, podH - 0.9, annexCenterZ + annexWidthZ * 0.5 + 0.05, 0);

    // 6. Bold Black & Yellow `SHOE REPUBLIC` Corner Retail Bay facing Amman St (+X) & 32 St Inner (-Z)
    this.addPlane(ctx, group, 10.6, 1.75, shoeRepublicFasciaMat, hx + 0.42, podH - 0.9, -4.7, Math.PI / 2);
    for (const wz of [-8.4, -5.6, -2.6, -0.4]) {
      this.addPlane(ctx, group, 2.1, 2.65, mats.palmInteriorGlow, hx + 0.41, 1.5, wz, Math.PI / 2);
    }
    this.addPlane(ctx, group, 9.2, 1.75, shoeRepublicFasciaMat, hx - 4.8, podH - 0.9, -10.14, Math.PI);

    // Paved interlocking brick storefront apron & gravel shoulder border outside Aster Pharmacy & Shoe Republic
    this.addBox(ctx, group, 6.2, 0.14, spec.totalWidthZ + 1.4, mats.brickSidewalk, annexFrontX + 3.2, 0.07, 0, false);
  }
}
