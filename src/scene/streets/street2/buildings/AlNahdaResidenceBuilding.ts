import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Pure Node-safe placement & massing specification for Al Nahda Residence
 * (Nawaes Al Madina · Pharmacy 7 · LuLu Exchange), positioned on the NW corner of
 * 32 St Inner × Amman St Service Road directly south of Panoor Terracotta Tower.
 *
 * Signature architectural highlight:
 * - 3-story monumental MAROON-FRAMED GRAND ARCHED ENTRANCE PORTAL on the South (+Z) corner facing 32 St Inner
 * - Warm limestone/sandstone Emirati-Arabesque facade with pointed-arch mezzanine arcade & classical roof pediments
 * - Nawaes Al Madina (black/white), Pharmacy 7 (green/white), and LuLu Exchange (royal blue) storefronts along Amman St (+X)
 */
export const AL_NAHDA_RESIDENCE_SPEC = {
  position: { x: 275.4, y: 0, z: 175.0 },
  rotationY: 0.085,
  depthX: 26.8,
  widthZ: 14.4,
  podiumH: 5.0,
  mezzH: 3.4,
  upperFloors: 7,
  floorH: 3.25,
  mainRoofY: 5.0 + 3.4 + 7 * 3.25, // 31.15m
  pedimentTopY: 35.2,
} as const;

export function getAlNahdaResidenceWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = AL_NAHDA_RESIDENCE_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 0.8) * c + (widthZ * 0.5 + 0.6) * s;
  const hz = (depthX * 0.5 + 0.8) * s + (widthZ * 0.5 + 0.6) * c;
  return {
    id: 'al_nahda_residence_nawaes',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

/**
 * Al Nahda Residence (Nawaes Al Madina · Pharmacy 7 · LuLu Exchange)
 * Classical 8-story warm sandstone/limestone Arabesque residence on the corner of 32 St Inner & Amman St (D97),
 * featuring a monumental 3-story burgundy-maroon grand arched entrance portal facing 32 St Inner,
 * pointed-arch mezzanine arcade, classical recessed balconies, terracotta-trimmed gable pediments,
 * and Nawaes Al Madina, Pharmacy 7, and LuLu Exchange ground-floor retail storefronts.
 */
export class AlNahdaResidenceBuilding extends BaseBuilding {
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'al_nahda_residence_nawaes',
    name: 'Al Nahda Residence (Nawaes Al Madina · Pharmacy 7 · LuLu)',
    godotSlug: 'al_nahda_residence_nawaes',
    street: 'street2',
    category: 'building',
    summary:
      'Classical 8-story Emirati-Arabesque warm limestone residence on the corner of Amman St (D97) & 32 St Inner, featuring a monumental 3-story maroon-framed grand arched entrance portal, pointed-arch mezzanine arcade, classical roof pediments, and Nawaes Al Madina, Pharmacy 7, & LuLu Exchange shops.',
    position: { ...AL_NAHDA_RESIDENCE_SPEC.position },
    rotationY: AL_NAHDA_RESIDENCE_SPEC.rotationY,
    bounds: { x: 28.0, y: 36.0, z: 15.6 },
    focusCamera: { x: 320.0, y: 8.5, z: 196.0 },
    focusTarget: { x: 276.0, y: 15.0, z: 176.0 },
  };

  override getColliders(): BuildingCollider[] {
    return [getAlNahdaResidenceWorldAABB()];
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = AL_NAHDA_RESIDENCE_SPEC;
    const hx = spec.depthX * 0.5; // 13.4
    const hz = spec.widthZ * 0.5; // 7.2
    const podH = spec.podiumH;
    const mezzTopY = podH + spec.mezzH; // 8.4
    const fH = spec.floorH;
    const roofY = spec.mainRoofY;

    // 1. Building-owned procedural classical stone, maroon arch portal, arched windows & retail signage
    const limestoneMat = ctx.signage.getOrCreate('nahda_res_limestone_v1', {
      width: 256,
      height: 256,
      roughness: 0.82,
      metalness: 0.03,
      repeatX: 4,
      repeatY: 5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d7cab4';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(130, 114, 92, 0.14)';
        c.lineWidth = 2;
        for (let y = 0; y < ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        for (let i = 0; i < 360; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,252,242,0.07)' : 'rgba(116,100,80,0.07)';
          c.fillRect((i * 61) % cw, (i * 37) % ch, 3, 2);
        }
      },
    });

    const taupeMezzMat = ctx.signage.getOrCreate('nahda_res_taupe_mezz_v1', {
      width: 256,
      height: 128,
      roughness: 0.8,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b4a391';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#e7dcc8';
        c.fillRect(0, 0, cw, 10);
        c.fillRect(0, ch - 8, cw, 8);
      },
    });

    const creamMoldingMat = ctx.signage.getOrCreate('nahda_res_molding_v1', {
      width: 128,
      height: 128,
      roughness: 0.72,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ebe1cd';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(130, 115, 92, 0.14)';
        c.fillRect(0, ch - 10, cw, 10);
      },
    });

    // Monumental 3-story Maroon-Framed Grand Arched Entrance Portal (focal centerpiece of TESR7 & TESR5!)
    const grandArchPortalMat = ctx.signage.getOrCreate('nahda_res_maroon_grand_arch_v1', {
      width: 512,
      height: 512,
      roughness: 0.42,
      metalness: 0.16,
      emissiveColor: 0xffe4b0,
      dayEmissiveIntensity: 0.04,
      nightEmissiveIntensity: 0.62,
      draw: (c, cw, ch) => {
        // Deep burgundy-maroon stone portal surround
        c.fillStyle = '#7e2f30';
        c.fillRect(0, 0, cw, ch);
        // Cream outer classical cornice & pilasters
        c.fillStyle = '#e8dec9';
        c.fillRect(0, 0, cw, 28);
        c.fillRect(0, 0, 22, ch);
        c.fillRect(cw - 22, 0, 22, ch);
        // Gold/cream building title plaque above arch: AL NAHDA RESIDENCE
        c.fillStyle = '#f2e4c2';
        c.font = '800 26px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('AL NAHDA RESIDENCE', cw * 0.5, 58);

        // Crisp white inner arched frame molding
        const cx = cw * 0.5;
        const archY = 230;
        const outerR = 162;
        c.fillStyle = '#f5efe2';
        c.beginPath();
        c.arc(cx, archY, outerR, Math.PI, 0, false);
        c.lineTo(cx + outerR, ch);
        c.lineTo(cx - outerR, ch);
        c.closePath();
        c.fill();

        // Towering recessed reflective glass atrium inside the arch
        const innerR = 142;
        const g = c.createLinearGradient(cx - innerR, archY - innerR, cx + innerR, ch);
        g.addColorStop(0, '#3e6268');
        g.addColorStop(0.5, '#253d44');
        g.addColorStop(1, '#1a2a30');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx, archY, innerR, Math.PI, 0, false);
        c.lineTo(cx + innerR, ch);
        c.lineTo(cx - innerR, ch);
        c.closePath();
        c.fill();

        // Fine white radial arch mullions & lobby revolving-door frame
        c.strokeStyle = '#d7e2e4';
        c.lineWidth = 5;
        c.beginPath();
        c.moveTo(cx, archY - innerR);
        c.lineTo(cx, ch);
        c.moveTo(cx - innerR, archY);
        c.lineTo(cx + innerR, archY);
        c.moveTo(cx - innerR, archY + 115);
        c.lineTo(cx + innerR, archY + 115);
        c.moveTo(cx - 72, archY - 122);
        c.lineTo(cx - 72, ch);
        c.moveTo(cx + 72, archY - 122);
        c.lineTo(cx + 72, ch);
        c.stroke();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const cx = cw * 0.5;
        const archY = 230;
        const innerR = 136;
        c.fillStyle = '#e7c17c';
        c.beginPath();
        c.arc(cx, archY, innerR, Math.PI, 0, false);
        c.lineTo(cx + innerR, ch - 8);
        c.lineTo(cx - innerR, ch - 8);
        c.closePath();
        c.fill();
      },
    });

    // Ornate pointed-arch mezzanine window (signature 2nd-floor arcade in TESR5 & TESR4!)
    const mezzArchWinMat = ctx.signage.getOrCreate('nahda_res_mezz_arch_v1', {
      width: 128,
      height: 160,
      roughness: 0.24,
      metalness: 0.22,
      emissiveColor: 0xffe0a4,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.45,
      draw: (c, cw, ch) => {
        c.fillStyle = '#b4a391';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#eee5d4';
        c.beginPath();
        c.arc(cw * 0.5, 58, 48, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 48, ch - 10);
        c.lineTo(cw * 0.5 - 48, ch - 10);
        c.closePath();
        c.fill();
        c.fillStyle = '#2f4549';
        c.beginPath();
        c.arc(cw * 0.5, 60, 38, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 38, ch - 16);
        c.lineTo(cw * 0.5 - 38, ch - 16);
        c.closePath();
        c.fill();
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dfb56d';
        c.beginPath();
        c.arc(cw * 0.5, 60, 36, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 36, ch - 18);
        c.lineTo(cw * 0.5 - 36, ch - 18);
        c.closePath();
        c.fill();
      },
    });

    const archedWinLitMat = ctx.signage.getOrCreate('nahda_res_win_lit_v1', {
      width: 128,
      height: 160,
      roughness: 0.18,
      metalness: 0.3,
      emissiveColor: 0xffe2a8,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d7cab4';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f2eadb';
        c.beginPath();
        c.arc(cw * 0.5, 48, 42, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 42, ch - 12);
        c.lineTo(cw * 0.5 - 42, ch - 12);
        c.closePath();
        c.fill();
        c.fillStyle = '#2d4b52';
        c.beginPath();
        c.arc(cw * 0.5, 50, 34, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 34, ch - 18);
        c.lineTo(cw * 0.5 - 34, ch - 18);
        c.closePath();
        c.fill();
        c.fillStyle = '#efe7d8';
        c.fillRect(cw * 0.5 - 2, 16, 4, ch - 34);
        c.fillRect(cw * 0.5 - 34, 54, 68, 4);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ebbf74';
        c.beginPath();
        c.arc(cw * 0.5, 50, 32, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 32, ch - 20);
        c.lineTo(cw * 0.5 - 32, ch - 20);
        c.closePath();
        c.fill();
      },
    });

    const archedWinDarkMat = ctx.signage.getOrCreate('nahda_res_win_dark_v1', {
      width: 128,
      height: 160,
      roughness: 0.18,
      metalness: 0.3,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d7cab4';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#f2eadb';
        c.beginPath();
        c.arc(cw * 0.5, 48, 42, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 42, ch - 12);
        c.lineTo(cw * 0.5 - 42, ch - 12);
        c.closePath();
        c.fill();
        c.fillStyle = '#20383e';
        c.beginPath();
        c.arc(cw * 0.5, 50, 34, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 34, ch - 18);
        c.lineTo(cw * 0.5 - 34, ch - 18);
        c.closePath();
        c.fill();
      },
    });

    // Ground-floor Amman St (+X) retail fascia:
    // Left (+Z South): LuLu Exchange (royal blue) -> PHARMACY 7 (green/white) -> NAWAES AL MADINA (matte black/cyan, Right/-Z North!)
    const nawaesFasciaMat = ctx.signage.getOrCreate('nahda_res_nawaes_fascia_v1', {
      width: 1024,
      height: 192,
      roughness: 0.3,
      metalness: 0.1,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        // 1. Left (+Z South corner, 0..20%): LuLu Exchange deep royal-blue
        c.fillStyle = '#18479e';
        c.fillRect(0, 0, cw * 0.2, ch);
        c.fillStyle = '#ffffff';
        c.font = '800 30px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('LuLu', cw * 0.1, ch * 0.38);
        c.font = '600 22px sans-serif';
        c.fillText('EXCHANGE', cw * 0.1, ch * 0.68);

        // 2. Mid-Left (20..40%): PHARMACY 7 rich emerald green & crisp white lettering (sharp day & night!)
        c.fillStyle = '#157a4a';
        c.fillRect(cw * 0.2, 0, cw * 0.2, ch);
        c.fillStyle = '#b9f3d3';
        c.fillRect(cw * 0.2, 0, cw * 0.2, 12);
        c.fillRect(cw * 0.2, ch - 12, cw * 0.2, 12);
        c.fillStyle = '#ffffff';
        c.font = '900 26px sans-serif';
        c.fillText('PHARMACY 7', cw * 0.3, ch * 0.42);
        c.font = '700 22px sans-serif';
        c.fillStyle = '#d8f8e7';
        c.fillText('صيدلية 7', cw * 0.3, ch * 0.72);

        // 3. Right 60% (-Z North): NAWAES AL MADINA sleek matte charcoal-black with well-spaced white/cyan lettering & nms emblem
        c.fillStyle = '#1b2128';
        c.fillRect(cw * 0.4, 0, cw * 0.6, ch);
        c.fillStyle = '#53b7d8';
        c.fillRect(cw * 0.4, ch - 10, cw * 0.6, 10);
        c.fillStyle = '#ffffff';
        c.font = '900 32px sans-serif';
        c.fillText('NAWAES AL MADINA', cw * 0.568, ch * 0.49);
        // Circular nms badge cleanly separated from English & Arabic text
        c.beginPath();
        c.arc(cw * 0.77, ch * 0.5, 24, 0, Math.PI * 2);
        c.strokeStyle = '#53b7d8';
        c.lineWidth = 4;
        c.stroke();
        c.font = '800 20px sans-serif';
        c.fillStyle = '#8ad8f0';
        c.fillText('nms', cw * 0.77, ch * 0.51);
        c.fillStyle = '#e2eef4';
        c.font = '800 30px sans-serif';
        c.fillText('نواعس المدينة', cw * 0.898, ch * 0.5);
      },
    });

    // 2. Main classical limestone massing: podium + arched taupe mezzanine + 7 residential floors
    this.addBox(ctx, group, spec.depthX + 0.5, podH, spec.widthZ + 0.2, mats.darkSteel, 0.2, podH * 0.5, 0);
    this.addBox(ctx, group, spec.depthX + 0.4, spec.mezzH, spec.widthZ + 0.2, taupeMezzMat, 0.15, podH + spec.mezzH * 0.5, 0);
    const upperH = roofY - mezzTopY;
    this.addBox(ctx, group, spec.depthX, upperH, spec.widthZ, limestoneMat, 0, mezzTopY + upperH * 0.5, 0);

    // Classical horizontal cornice moldings separating podium, mezzanine, and roofline
    this.addBox(ctx, group, spec.depthX + 1.0, 0.45, spec.widthZ + 0.6, creamMoldingMat, 0.25, podH + 0.12, 0);
    this.addBox(ctx, group, spec.depthX + 1.1, 0.55, spec.widthZ + 0.8, creamMoldingMat, 0.25, mezzTopY + 0.12, 0);
    this.addBox(ctx, group, spec.depthX + 1.2, 0.72, spec.widthZ + 0.9, creamMoldingMat, 0.25, roofY + 0.25, 0);

    // 3. Amman St (+X) elevation: pointed-arch mezzanine arcade + classical balconies & arched upper windows
    for (const az of [-5.2, -2.6, 0.0, 2.6, 5.2]) {
      this.addPlane(ctx, group, 2.1, 2.55, mezzArchWinMat, hx + 0.38, podH + spec.mezzH * 0.5, az, Math.PI / 2);
    }

    for (let fl = 0; fl < spec.upperFloors; fl++) {
      const ySlab = mezzTopY + fl * fH;
      const yMid = ySlab + fH * 0.55;

      // Projecting classical corner balcony bay (z = +2.8..+5.8) & mid-north balcony bay (z = -5.4..-2.4)
      for (const bz of [-3.9, 4.1]) {
        this.addBox(ctx, group, 0.95, 0.22, 3.2, creamMoldingMat, hx + 0.44, ySlab + 0.12, bz, false);
        this.addBox(ctx, group, 0.18, 0.96, 3.1, creamMoldingMat, hx + 0.84, ySlab + 0.62, bz, false);
      }

      // 5 rhythmic arched upper windows per floor
      for (const wz of [-5.4, -2.7, 0.0, 2.7, 5.4]) {
        const isLit = (fl * 5 + Math.abs(Math.round(wz))) % 3 !== 0;
        this.addPlane(ctx, group, 1.85, 2.15, isLit ? archedWinLitMat : archedWinDarkMat, hx + 0.05, yMid, wz, Math.PI / 2);
      }
    }

    // 4. Iconic South (+Z) Elevation facing 32 St Inner: Monumental 3-Story Maroon-Framed Grand Arched Entrance Portal!
    // Projecting classical entrance bay on the east-south corner (x = +3.5..+11.5)
    this.addBox(ctx, group, 8.2, roofY + 2.2, 0.9, limestoneMat, 6.2, (roofY + 2.2) * 0.5, hz + 0.35);
    this.addPlane(ctx, group, 7.6, 11.4, grandArchPortalMat, 6.2, 5.75, hz + 0.84, 0);

    // Pointed-arch mezzanine arcade continuing along the South (+Z) facade west of the grand maroon arch
    for (const mx of [-9.4, -5.4, -1.4]) {
      this.addPlane(ctx, group, 2.2, 2.55, mezzArchWinMat, mx, podH + spec.mezzH * 0.5, hz + 0.14, 0);
    }

    // Upper classical balconies & windows stacked directly above the maroon arch portal & west wing along 32 St Inner (+Z)
    for (let fl = 0; fl < spec.upperFloors; fl++) {
      const ySlab = mezzTopY + fl * fH;
      const yMid = ySlab + fH * 0.55;
      // Balcony directly above the grand maroon arch portal (starting floor 1+ above y = 11.4m)
      if (ySlab >= 11.2) {
        this.addBox(ctx, group, 4.4, 0.22, 0.95, creamMoldingMat, 6.2, ySlab + 0.12, hz + 1.15, false);
        this.addBox(ctx, group, 4.3, 0.98, 0.18, creamMoldingMat, 6.2, ySlab + 0.62, hz + 1.56, false);
        this.addPlane(ctx, group, 3.0, 2.1, fl % 2 === 0 ? archedWinLitMat : archedWinDarkMat, 6.2, yMid, hz + 0.84, 0);
      }
      // West wing arched windows facing 32 St Inner
      for (const wx of [-9.4, -5.4, -1.4]) {
        const isLit = (fl * 3 + Math.abs(Math.round(wx))) % 3 !== 0;
        this.addPlane(ctx, group, 1.95, 2.1, isLit ? archedWinLitMat : archedWinDarkMat, wx, yMid, hz + 0.05, 0);
      }
    }

    // Classical stepped roof pediments with warm terracotta cap trim (TESR7 & TESR5!)
    this.addBox(ctx, group, 8.8, 2.4, 1.4, limestoneMat, 6.2, roofY + 2.4, hz + 0.3);
    this.addBox(ctx, group, 9.2, 0.45, 1.7, mats.terracottaRoofTile, 6.2, spec.pedimentTopY - 1.4, hz + 0.35);
    // East Amman-facing scalloped central roof pediment
    this.addBox(ctx, group, 1.6, 2.8, 7.6, limestoneMat, hx - 0.3, roofY + 1.8, 0);
    this.addBox(ctx, group, 2.0, 0.42, 8.2, mats.terracottaRoofTile, hx - 0.2, roofY + 3.3, 0);
    // Rooftop mechanical room
    this.addBox(ctx, group, 11.0, 2.6, 7.2, limestoneMat, -3.5, roofY + 1.3, 0);

    // North (-Z) & West (-X) regular classical windows
    for (let fl = 0; fl < spec.upperFloors; fl++) {
      const yMid = mezzTopY + fl * fH + fH * 0.55;
      for (const wx of [-8.8, -4.4, 0, 4.4, 8.8]) {
        const isLit = (fl * 4 + Math.abs(Math.round(wx))) % 3 !== 0;
        this.addPlane(ctx, group, 1.85, 2.0, isLit ? archedWinLitMat : archedWinDarkMat, wx, yMid, -hz - 0.05, Math.PI);
      }
      for (const wz of [-4.4, 0, 4.4]) {
        this.addPlane(ctx, group, 1.85, 2.0, fl % 2 === 0 ? archedWinLitMat : archedWinDarkMat, -hx - 0.05, yMid, wz, -Math.PI / 2);
      }
    }

    // 5. Ground-floor retail fascia (Nawaes Al Madina · Pharmacy 7 · LuLu Exchange) + glowing shop windows
    this.addPlane(ctx, group, spec.widthZ, 1.9, nawaesFasciaMat, hx + 0.48, podH - 0.98, 0, Math.PI / 2);
    for (const wz of [-5.2, -2.4, 0.6, 3.6, 5.8]) {
      this.addPlane(ctx, group, 2.2, 2.55, mats.palmInteriorGlow, hx + 0.47, 1.48, wz, Math.PI / 2);
    }

    // Paved interlocking brick storefront promenade connecting Nawaes Al Madina to Amman Service Road sidewalk
    this.addBox(ctx, group, 6.2, 0.14, spec.widthZ + 1.2, mats.brickSidewalk, hx + 3.4, 0.07, 0, false);
  }
}
