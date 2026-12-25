import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Exact 10-vertex 1:1 OpenStreetMap L-shaped footprint polygon for Al Magrudy Residence /
 * Al Nahda Residence (OSM Way 377464363, 49.06 m × 34.66 m, centered at (430.51, 320.64), rotY = 0.2871):
 * - East Wing (+X = 5.8..24.53, Z = -17.33..+9.04) fronting Amman St Service Rd
 * - South-East Recessed Corner Plaza (X = 17.38..24.53, Z = +9.0..+17.3) framing the monumental
 *   terracotta-red "AL MAGRUDY RESIDENCE / المجرودي ريزيدينس" grand arch portal!
 * - Long South Wing (X = -24.51..+17.38, Z = -3.74..+17.3) fronting 32 Street
 */
export const AL_MAGRUDY_OSM_POLYGON: ReadonlyArray<readonly [number, number]> = [
  [-24.51, -3.74],
  [5.72, -3.61],
  [5.84, -17.21],
  [24.48, -17.33],
  [24.53, 9.04],
  [17.3, 9.0],
  [17.38, 17.3],
  [8.5, 17.23],
  [8.47, 14.55],
  [-24.49, 14.66],
];

/**
 * Pure Node-safe 1:1 OSM placement & massing specification for Al Magrudy Residence / Al Nahda Residence
 * (Nawaes Al Madina · Med 7 Pharmacy · LuLu Exchange), positioned on the NW corner of
 * 32 Street × Amman St Service Road directly south of Panoor Restaurant (OSM Way 377464363).
 */
export const AL_NAHDA_RESIDENCE_SPEC = {
  position: { x: 430.51, y: 0, z: 320.64 },
  rotationY: 0.2871,
  depthX: 49.06,
  widthZ: 34.66,
  podiumH: 5.2,
  mezzH: 3.6,
  upperFloors: 8,
  floorH: 3.22,
  mainRoofY: 5.2 + 3.6 + 8 * 3.22, // 34.56 m
  pedimentTopY: 38.2,
} as const;

export function getAlNahdaResidenceWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = AL_NAHDA_RESIDENCE_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 0.5) * c + (widthZ * 0.5 + 0.5) * s;
  const hz = (depthX * 0.5 + 0.5) * s + (widthZ * 0.5 + 0.5) * c;
  return {
    id: 'al_nahda_residence_nawaes',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

/**
 * Al Magrudy Residence / Al Nahda Residence (Nawaes Al Madina · Med 7 Pharmacy · LuLu Exchange)
 * Built natively at 1:1 scale on its exact 10-vertex L-shaped OSM footprint (Way 377464363).
 *
 * Photo-matched architecture across all 6 reference elevations:
 * - Exact SE corner recessed brick plaza ([17.3..24.5, 9.0..17.3]) framing the monumental 2.5-story
 *   terracotta-red grand arch atrium ("AL MAGRUDY RESIDENCE / المجرودي ريزيدينس"), crowned by a
 *   4-column white colonnade + teak pergola, 6 stacked balconies with UAE flag, and curved arch hood
 * - Amman St (+X) 4-bay stepped classical elevation:
 *   - Ground retail: rusticated corner pier (TOLET 050-5015299 & #39), projecting 3D royal-blue
 *     LuLu Exchange box, white/green PHARMACY MED 7* with perpendicular blade sign, and full-length
 *     matte charcoal NAWAES AL MADINA SUPERMARKET (nms) extending across a 1-story rose-stone northern
 *     terrace wing topped by a 6-column wooden pergola right up to Panoor Restaurant
 *   - Carved floral-arch mezzanine with circular stone spandrel medallions, 2nd-floor wooden pergola,
 *     and stepped 8-to-10-story upper bays crowned by arched top-floor windows & classical pediment
 * - 32 Street (+Z) 49 m classical South elevation:
 *   - Terracotta-rose 2-story arched podium with west basement garage portal, 7 narrow white-framed
 *     arched windows with medallions, twin grand white-arch pavilions over white louvered shutters,
 *     and 3 tiers of horizontal teak pergola trellises climbing the stepped upper terraces
 */
export class AlNahdaResidenceBuilding extends BaseBuilding {
  readonly autoCollider = false;
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'al_nahda_residence_nawaes',
    name: 'Al Magrudy / Al Nahda Residence (Nawaes · Med 7 · LuLu)',
    godotSlug: 'al_nahda_residence_nawaes',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 10-vertex L-shaped classical Emirati-Arabesque palace residence at Amman St × 32 St (Way 377464363, 49.06 m × 34.66 m) featuring the recessed SE corner terracotta-red AL MAGRUDY RESIDENCE grand arch atrium, multi-tier teak pergola terraces, carved floral stone arches & medallions, LuLu Exchange 3D canopy, Med 7 Pharmacy blade sign, and Nawaes Al Madina Supermarket.',
    position: { ...AL_NAHDA_RESIDENCE_SPEC.position },
    rotationY: AL_NAHDA_RESIDENCE_SPEC.rotationY,
    bounds: {
      x: AL_NAHDA_RESIDENCE_SPEC.depthX,
      y: AL_NAHDA_RESIDENCE_SPEC.pedimentTopY,
      z: AL_NAHDA_RESIDENCE_SPEC.widthZ,
    },
    focusCamera: { x: 486.0, y: 14.0, z: 342.0 },
    focusTarget: { x: 430.51, y: 17.0, z: 320.64 },
  };

  override getColliders(): BuildingCollider[] {
    return [getAlNahdaResidenceWorldAABB()];
  }

  private extrudePoly(
    ctx: SceneBuildContext,
    pts: ReadonlyArray<readonly [number, number]>,
    height: number,
    yBottom: number,
    mat: THREE.Material,
  ): THREE.Mesh {
    const shape = new THREE.Shape();
    pts.forEach(([px, pz], idx) => {
      if (idx === 0) shape.moveTo(px, -pz);
      else shape.lineTo(px, -pz);
    });
    shape.closePath();
    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false }),
    );
    geo.rotateX(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mat);
    mesh.position.y = yBottom;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  }

  private addPergolaTrellis(
    ctx: SceneBuildContext,
    parent: THREE.Object3D,
    cx: number,
    baseY: number,
    cz: number,
    spanX: number,
    spanZ: number,
    colCount: number,
    alongZ: boolean,
    colMat: THREE.Material,
    woodMat: THREE.Material,
  ): void {
    const colH = 2.05;
    for (let i = 0; i < colCount; i++) {
      const t = colCount === 1 ? 0 : i / (colCount - 1) - 0.5;
      const px = alongZ ? cx : cx + t * (spanX - 0.5);
      const pz = alongZ ? cz + t * (spanZ - 0.5) : cz;
      this.addCylinder(ctx, parent, 0.16, 0.19, colH, colMat, px, baseY + colH * 0.5, pz, 10);
      this.addBox(ctx, parent, 0.46, 0.16, 0.46, colMat, px, baseY + colH + 0.06, pz, false);
    }
    // Primary bearer beam
    this.addBox(
      ctx,
      parent,
      alongZ ? 0.26 : spanX + 0.4,
      0.22,
      alongZ ? spanZ + 0.4 : 0.26,
      woodMat,
      cx,
      baseY + colH + 0.24,
      cz,
      false,
    );
    // Cross-rafters with classical notched pergola tails
    const rafters = Math.max(5, Math.round((alongZ ? spanZ : spanX) / 0.72));
    for (let r = 0; r <= rafters; r++) {
      const u = r / rafters - 0.5;
      const rx = alongZ ? cx : cx + u * (spanX + 0.2);
      const rz = alongZ ? cz + u * (spanZ + 0.2) : cz;
      this.addBox(
        ctx,
        parent,
        alongZ ? spanX + 0.5 : 0.12,
        0.2,
        alongZ ? 0.12 : spanZ + 0.5,
        woodMat,
        rx,
        baseY + colH + 0.42,
        rz,
        false,
      );
    }
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = AL_NAHDA_RESIDENCE_SPEC;
    const podH = spec.podiumH; // 5.2
    const mezzH = spec.mezzH; // 3.6
    const mezzTopY = podH + mezzH; // 8.8
    const fH = spec.floorH; // 3.22

    // -------------------------------------------------------------------------
    // 1. HIGH-DETAIL PROCEDURAL STONEWORK, CARVED ARCHES & STOREFRONT TEXTURES
    // -------------------------------------------------------------------------
    const limestoneLightMat = ctx.signage.getOrCreate('magrudy_limestone_light_v2', {
      width: 256,
      height: 256,
      roughness: 0.78,
      metalness: 0.04,
      repeatX: 5,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ddd2be';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(128, 112, 92, 0.16)';
        c.lineWidth = 2;
        for (let y = 0; y <= ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    const warmTaupeStoneMat = ctx.signage.getOrCreate('magrudy_warm_taupe_stone_v2', {
      width: 256,
      height: 256,
      roughness: 0.8,
      metalness: 0.04,
      repeatX: 4,
      repeatY: 5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#bfb1a0';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(92, 78, 64, 0.16)';
        c.lineWidth = 2;
        for (let y = 0; y <= ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    const roseRusticatedPodiumMat = ctx.signage.getOrCreate('magrudy_rose_rusticated_v2', {
      width: 256,
      height: 256,
      roughness: 0.76,
      metalness: 0.05,
      repeatX: 4,
      repeatY: 3,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c4967c';
        c.fillRect(0, 0, cw, ch);
        // Horizontal rusticated ashlar stone grooves (Photo 3 & Photo 4!)
        c.fillStyle = 'rgba(96, 62, 46, 0.24)';
        for (let y = 0; y < ch; y += 28) {
          c.fillRect(0, y, cw, 4);
        }
      },
    });

    const creamMoldingMat = ctx.signage.getOrCreate('magrudy_cream_molding_v2', {
      width: 128,
      height: 128,
      roughness: 0.68,
      metalness: 0.05,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f0e7d6';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(130, 114, 92, 0.18)';
        c.fillRect(0, ch - 12, cw, 12);
      },
    });

    // Monumental 2.5-Story Terracotta-Red Grand Arched Entrance Portal (Photos 3 & 5!)
    const grandArchPortalMat = ctx.signage.getOrCreate('magrudy_red_grand_arch_v2', {
      width: 768,
      height: 768,
      roughness: 0.38,
      metalness: 0.16,
      emissiveColor: 0xffe4b0,
      dayEmissiveIntensity: 0.05,
      nightEmissiveIntensity: 0.68,
      draw: (c, cw, ch) => {
        // Rich terracotta-crimson portal surround (#a8483c in Photos 3 & 5!)
        c.fillStyle = '#a8483c';
        c.fillRect(0, 0, cw, ch);
        // Crisp white carved arabesque outer border pilasters & top cornice
        c.fillStyle = '#f4efe6';
        c.fillRect(0, 0, cw, 34);
        c.fillRect(0, 0, 32, ch);
        c.fillRect(cw - 32, 0, 32, ch);

        // Two white carved circular medallions in the upper arch spandrels (Photo 5!)
        for (const mx of [92, cw - 92]) {
          c.beginPath();
          c.arc(mx, 146, 22, 0, Math.PI * 2);
          c.fill();
        }

        // Bilingual gold-cream 3D signage: AL MAGRUDY RESIDENCE (left) | المجرودي ريزيدينس (right)
        c.fillStyle = '#f7efe0';
        c.font = '900 30px Georgia, serif';
        c.textAlign = 'left';
        c.textBaseline = 'middle';
        c.fillText('AL MAGRUDY', 54, 66);
        c.fillText('RESIDENCE', 62, 102);
        c.textAlign = 'right';
        c.font = '900 34px sans-serif';
        c.fillText('الـمـجـرودي', cw - 54, 66);
        c.fillText('ريـزيـديـنـس', cw - 54, 104);

        // Crisp white carved arch molding
        const cx = cw * 0.5;
        const archY = 330;
        const outerR = 238;
        c.fillStyle = '#f5f0e6';
        c.beginPath();
        c.arc(cx, archY, outerR, Math.PI, 0, false);
        c.lineTo(cx + outerR, ch);
        c.lineTo(cx - outerR, ch);
        c.closePath();
        c.fill();

        // Towering reflective green-blue gridded glass atrium inside the arch (Photos 3 & 5!)
        const innerR = 210;
        const g = c.createLinearGradient(cx - innerR, archY - innerR, cx + innerR, ch);
        g.addColorStop(0, '#496e73');
        g.addColorStop(0.5, '#263e44');
        g.addColorStop(1, '#18282d');
        c.fillStyle = g;
        c.beginPath();
        c.arc(cx, archY, innerR, Math.PI, 0, false);
        c.lineTo(cx + innerR, ch);
        c.lineTo(cx - innerR, ch);
        c.closePath();
        c.fill();

        // Crisp silver-white curtain-wall grid & double glass entrance doors at ground level
        c.strokeStyle = '#dce6e8';
        c.lineWidth = 5;
        for (const gx of [-140, -70, 0, 70, 140]) {
          c.beginPath();
          c.moveTo(cx + gx, archY - Math.sqrt(Math.max(0, innerR * innerR - gx * gx)));
          c.lineTo(cx + gx, ch);
          c.stroke();
        }
        for (let gy = archY - 140; gy < ch; gy += 84) {
          c.beginPath();
          c.moveTo(cx - innerR, gy);
          c.lineTo(cx + innerR, gy);
          c.stroke();
        }
        c.lineWidth = 8;
        c.strokeRect(cx - 70, ch - 168, 140, 168);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const cx = cw * 0.5;
        const archY = 330;
        const innerR = 202;
        c.fillStyle = '#e7c17c';
        c.beginPath();
        c.arc(cx, archY, innerR, Math.PI, 0, false);
        c.lineTo(cx + innerR, ch - 8);
        c.lineTo(cx - innerR, ch - 8);
        c.closePath();
        c.fill();
      },
    });

    // Carved floral-scroll stone semicircular mezzanine arch + circular medallion + wrought-iron railing (Photos 1 & 2!)
    const carvedMezzArchMat = ctx.signage.getOrCreate('magrudy_carved_mezz_arch_v2', {
      width: 256,
      height: 256,
      roughness: 0.36,
      metalness: 0.16,
      emissiveColor: 0xffe0a4,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.45,
      draw: (c, cw, ch) => {
        c.fillStyle = '#bfb1a0';
        c.fillRect(0, 0, cw, ch);
        // Circular carved stone spandrel medallions at top-left & top-right
        c.fillStyle = '#e8dfd0';
        for (const mx of [24, cw - 24]) {
          c.beginPath();
          c.arc(mx, 34, 16, 0, Math.PI * 2);
          c.fill();
        }
        // Thick carved cream stone archivolts
        c.fillStyle = '#dfd5c3';
        c.beginPath();
        c.arc(cw * 0.5, 118, 96, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 96, ch - 12);
        c.lineTo(cw * 0.5 - 96, ch - 12);
        c.closePath();
        c.fill();
        // Recessed dark arch window
        c.fillStyle = '#2b3d42';
        c.beginPath();
        c.arc(cw * 0.5, 122, 68, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 68, ch - 18);
        c.lineTo(cw * 0.5 - 68, ch - 18);
        c.closePath();
        c.fill();
        // Ornate white wrought-iron Juliette balustrade across lower half of arch
        c.strokeStyle = '#f8fafc';
        c.lineWidth = 4;
        c.strokeRect(cw * 0.5 - 66, ch - 92, 132, 72);
        for (let sx = -52; sx <= 52; sx += 26) {
          c.beginPath();
          c.arc(cw * 0.5 + sx, ch - 56, 12, 0, Math.PI * 2);
          c.stroke();
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#dfb56d';
        c.beginPath();
        c.arc(cw * 0.5, 122, 64, Math.PI, 0, false);
        c.lineTo(cw * 0.5 + 64, ch - 20);
        c.lineTo(cw * 0.5 - 64, ch - 20);
        c.closePath();
        c.fill();
      },
    });

    // 32 Street (+Z) Rose-Terracotta Podium Twin White-Carved Arch + White Louvered Ground Shutter Texture (Photo 4!)
    const southRoseArchPodiumMat = ctx.signage.getOrCreate('magrudy_south_rose_arch_podium_v2', {
      width: 512,
      height: 512,
      roughness: 0.55,
      metalness: 0.08,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c9997e';
        c.fillRect(0, 0, cw, ch);
        for (let i = 0; i < 2; i++) {
          const cx = cw * (0.25 + i * 0.5);
          // White circular stone medallion above arch
          c.fillStyle = '#f7f3eb';
          c.beginPath();
          c.arc(cx, 32, 18, 0, Math.PI * 2);
          c.fill();
          // Tall crisp white carved arch frame reaching down to ground!
          c.fillStyle = '#f7f3eb';
          c.beginPath();
          c.arc(cx, 150, 102, Math.PI, 0, false);
          c.lineTo(cx + 102, ch);
          c.lineTo(cx - 102, ch);
          c.closePath();
          c.fill();
          // Warm recessed tan inner wall
          c.fillStyle = '#cfa389';
          c.beginPath();
          c.arc(cx, 152, 82, Math.PI, 0, false);
          c.lineTo(cx + 82, 305);
          c.lineTo(cx - 82, 305);
          c.closePath();
          c.fill();
          // Upper arched dark window + white wrought-iron balcony box + corbel brackets
          c.fillStyle = '#33414a';
          c.beginPath();
          c.arc(cx, 154, 58, Math.PI, 0, false);
          c.lineTo(cx + 58, 255);
          c.lineTo(cx - 58, 255);
          c.closePath();
          c.fill();
          c.fillStyle = '#f8fafc';
          c.fillRect(cx - 64, 252, 128, 18);
          // Ground-floor wide crisp white louvered shutters (y = 318..506)
          c.fillStyle = '#f1f5f9';
          c.fillRect(cx - 82, 318, 164, 188);
          c.strokeStyle = '#cbd5e1';
          c.lineWidth = 3;
          for (let ly = 328; ly < 500; ly += 12) {
            c.beginPath();
            c.moveTo(cx - 76, ly);
            c.lineTo(cx + 76, ly);
            c.stroke();
          }
        }
      },
    });

    const squareWinLitMat = ctx.signage.getOrCreate('magrudy_sq_win_lit_v2', {
      width: 128,
      height: 160,
      roughness: 0.18,
      metalness: 0.3,
      emissiveColor: 0xffe2a8,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.48,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ede4d3';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#2c464e';
        c.fillRect(12, 14, cw - 24, ch - 30);
        c.fillStyle = '#f2eadb';
        c.fillRect(cw * 0.5 - 3, 14, 6, ch - 30);
        c.fillRect(4, ch - 16, cw - 8, 12);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ebbf74';
        c.fillRect(14, 16, cw - 28, ch - 34);
      },
    });

    const squareWinDarkMat = ctx.signage.getOrCreate('magrudy_sq_win_dark_v2', {
      width: 128,
      height: 160,
      roughness: 0.18,
      metalness: 0.3,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ede4d3';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1e333a';
        c.fillRect(12, 14, cw - 24, ch - 30);
        c.fillStyle = '#f2eadb';
        c.fillRect(cw * 0.5 - 3, 14, 6, ch - 30);
        c.fillRect(4, ch - 16, cw - 8, 12);
      },
    });

    // LuLu Exchange 3D Royal-Blue Canopy Sign (Photo 3!)
    const luluSignMat = ctx.signage.getOrCreate('magrudy_lulu_exchange_v2', {
      width: 512,
      height: 192,
      roughness: 0.28,
      metalness: 0.12,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#1e4ea8';
        c.fillRect(0, 0, cw, ch);
        // White starburst fan emblem on left
        c.strokeStyle = '#ffffff';
        c.lineWidth = 7;
        for (let a = -0.9; a <= 0.1; a += 0.25) {
          c.beginPath();
          c.moveTo(78, 118);
          c.lineTo(78 + Math.cos(a) * 58, 118 + Math.sin(a) * 58);
          c.stroke();
        }
        c.fillStyle = '#ffffff';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.font = '800 42px sans-serif';
        c.fillText('لولو للصرافة', cw * 0.62, 62);
        c.font = '800 44px sans-serif';
        c.fillText('LuLu Exchange', cw * 0.62, 126);
      },
    });

    // PHARMACY MED 7* White & Emerald-Green Storefront + Blade Sign (Photos 1 & 3!)
    const med7FasciaMat = ctx.signage.getOrCreate('magrudy_med7_pharmacy_v2', {
      width: 768,
      height: 224,
      roughness: 0.3,
      metalness: 0.08,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.08,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#f1f5f9';
        c.fillRect(0, 0, cw, ch * 0.66);
        c.fillStyle = '#475569';
        c.fillRect(0, ch * 0.66, cw, ch * 0.34);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillStyle = '#5bb450';
        c.font = '900 48px sans-serif';
        c.fillText('PHARMACY', cw * 0.2, ch * 0.35);

        // MED 7* green/black badge in center
        c.fillStyle = '#7cc242';
        c.fillRect(cw * 0.39, 24, 96, 88);
        c.fillStyle = '#ffffff';
        c.font = '900 32px sans-serif';
        c.fillText('MED', cw * 0.39 + 48, 68);
        c.fillStyle = '#1e293b';
        c.font = '900 78px sans-serif';
        c.fillText('7*', cw * 0.565, 72);

        c.fillStyle = '#5bb450';
        c.font = '900 50px sans-serif';
        c.fillText('صـيـدلـيـة', cw * 0.8, ch * 0.35);

        c.fillStyle = '#e2e8f0';
        c.font = '700 22px sans-serif';
        c.fillText('ARDH AL NASEEM PHARMACY LLC', cw * 0.24, ch * 0.83);
        c.fillText('صيدلية أرض النسيم ذ.م.م', cw * 0.78, ch * 0.83);
      },
    });

    // NAWAES AL MADINA SUPERMARKET (nms) Full Matte-Charcoal Fascia & Almarai Storefront (Photos 1 & 2!)
    const nawaesFullFrontMat = ctx.signage.getOrCreate('magrudy_nawaes_full_front_v2', {
      width: 2048,
      height: 512,
      roughness: 0.34,
      metalness: 0.1,
      emissiveColor: 0xffffff,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.76,
      draw: (c, cw, ch) => {
        c.fillStyle = '#383e42';
        c.fillRect(0, 0, cw, ch);
        // Upper matte charcoal fascia board (y = 0..190)
        c.fillStyle = '#43494e';
        c.fillRect(0, 0, cw, 186);
        c.fillStyle = '#1e2226';
        c.fillRect(0, 182, cw, 12);

        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // Giant bold white NAWAES
        c.fillStyle = '#f8fafc';
        c.font = '900 108px sans-serif';
        c.fillText('NAWAES', cw * 0.16, 98);

        // AL MADINA (white) above SUPERMARKET (red)
        c.fillStyle = '#f8fafc';
        c.font = '900 58px sans-serif';
        c.fillText('AL MADINA', cw * 0.39, 62);
        c.fillStyle = '#c82525';
        c.font = '900 52px sans-serif';
        c.fillText('SUPERMARKET', cw * 0.39, 132);

        // Circular white/grey (nms) emblem in center
        c.fillStyle = '#e2e8f0';
        c.beginPath();
        c.arc(cw * 0.56, 96, 56, 0, Math.PI * 2);
        c.fill();
        c.strokeStyle = '#334155';
        c.lineWidth = 6;
        c.stroke();
        c.fillStyle = '#1e293b';
        c.font = '900 44px sans-serif';
        c.fillText('nms', cw * 0.56, 98);

        // Arabic نواعس المدينة (white) + سوبر ماركت (red) on right
        c.fillStyle = '#f8fafc';
        c.font = '900 78px sans-serif';
        c.fillText('نواعس المدينة', cw * 0.74, 96);
        c.fillStyle = '#c82525';
        c.font = '900 46px sans-serif';
        c.fillText('سوبر ماركت', cw * 0.915, 112);

        // Lower storefront windows: produce window, green Almarai poster, dark entrance, & 3 blue Almarai posters (Photos 1 & 2!)
        // Window 1: glass window
        c.fillStyle = '#263238';
        c.fillRect(36, 222, 240, 175);
        // Window 2: yellow bananas + green Almarai poster
        c.fillStyle = '#ca8a04';
        c.fillRect(320, 222, 250, 110);
        c.fillStyle = '#15803d';
        c.fillRect(320, 332, 250, 168);
        // Supermarket entrance doorway
        c.fillStyle = '#111827';
        c.fillRect(620, 218, 320, ch - 218);
        // 3 vibrant blue/white Almarai dairy poster windows on the northern half (Photo 2!)
        for (let p = 0; p < 3; p++) {
          const px = 1020 + p * 330;
          c.fillStyle = p === 2 ? '#e7e0d6' : '#1d6fa5';
          c.fillRect(px, 224, 285, ch - 242);
          c.fillStyle = '#1e3a8a';
          c.fillRect(px + 24, 248, 86, 44);
          c.fillStyle = '#ffffff';
          c.font = '800 22px sans-serif';
          c.fillText('Almarai', px + 67, 272);
        }
      },
    });

    // -------------------------------------------------------------------------
    // 2. EXACT 10-VERTEX 1:1 OSM L-SHAPED PODIUM & STEPPED UPPER TOWER MASSING
    // -------------------------------------------------------------------------
    // Ground floor (y = 0..5.2m) & Mezzanine (y = 5.2..8.8m) extruded directly from Way 377464363!
    group.add(this.extrudePoly(ctx, AL_MAGRUDY_OSM_POLYGON, podH, 0, roseRusticatedPodiumMat));
    group.add(this.extrudePoly(ctx, AL_MAGRUDY_OSM_POLYGON, mezzH, podH, warmTaupeStoneMat));
    // Classical cream podium & mezzanine cornice moldings
    group.add(this.extrudePoly(ctx, AL_MAGRUDY_OSM_POLYGON, 0.42, podH - 0.1, creamMoldingMat));
    group.add(this.extrudePoly(ctx, AL_MAGRUDY_OSM_POLYGON, 0.52, mezzTopY - 0.1, creamMoldingMat));

    // Upper L-shaped residential wings (inset ~0.6m behind mezzanine balustrade):
    // A. East Amman Wing (X = 6.2..23.9, Z = -16.6..+9.0) — stepped 4-bay heights matching Photo 6!
    const upperBaseY = mezzTopY;
    // Bay 1: SE Corner Tower Shaft (X = 15.5..24.2, Z = +1.5..+9.04, 8 upper floors + tall classical pediment = 38.2m!)
    const bay1H = 8 * fH + 2.8;
    this.addBox(ctx, group, 8.7, bay1H, 7.6, warmTaupeStoneMat, 19.85, upperBaseY + bay1H * 0.5, 5.22);
    this.addBox(ctx, group, 9.2, 0.55, 8.1, creamMoldingMat, 19.85, upperBaseY + bay1H, 5.22);
    // Classical pediment crown with twin vertical slots on SE tower bay (Photo 6!)
    this.addBox(ctx, group, 1.4, 1.4, 4.4, warmTaupeStoneMat, 23.6, upperBaseY + bay1H + 0.7, 5.22);

    // Bay 2: Mid-South Light Limestone Recessed Bay (X = 6.4..23.7, Z = -6.8..+1.5, 8 upper floors = 34.56m)
    const bay2H = 8 * fH;
    this.addBox(ctx, group, 17.3, bay2H, 8.3, limestoneLightMat, 15.05, upperBaseY + bay2H * 0.5, -2.65);
    this.addBox(ctx, group, 17.7, 0.52, 8.6, creamMoldingMat, 15.05, upperBaseY + bay2H, -2.65);

    // Bay 3 & 4: North-East Amman Bay above Nawaes (X = 6.4..23.9, Z = -16.7..-6.8, 7.5 upper floors = 33.0m, stepping back behind 2nd-floor pergola!)
    const bay4H = 7.5 * fH;
    this.addBox(ctx, group, 16.2, bay4H, 9.9, warmTaupeStoneMat, 14.5, upperBaseY + bay4H * 0.5, -11.75);
    this.addBox(ctx, group, 16.6, 0.5, 10.2, creamMoldingMat, 14.5, upperBaseY + bay4H, -11.75);

    // B. South 32 Street Wing (X = -24.0..+17.2, Z = -3.2..+14.1, plus SE projecting bay X = 8.6..17.2, Z = 9.0..17.1)
    const southWingH = 8 * fH;
    this.addBox(ctx, group, 40.8, southWingH, 16.8, limestoneLightMat, -3.6, upperBaseY + southWingH * 0.5, 5.4);
    this.addBox(ctx, group, 41.2, 0.52, 17.2, creamMoldingMat, -3.6, upperBaseY + southWingH, 5.4);
    // Projecting SE 32-St Tower Bay (X = 8.6..17.2, Z = 8.8..17.1, 8.5 upper floors = 36.2m, Photo 4 right & Photo 5 left!)
    const seProjH = 8.5 * fH;
    this.addBox(ctx, group, 8.6, seProjH, 8.3, warmTaupeStoneMat, 12.9, upperBaseY + seProjH * 0.5, 12.95);
    this.addBox(ctx, group, 9.0, 0.55, 8.7, creamMoldingMat, 12.9, upperBaseY + seProjH, 12.95);

    // -------------------------------------------------------------------------
    // 3. SE RECESSED CORNER PLAZA & MONUMENTAL TERRACOTTA-RED GRAND ARCH PORTAL (PHOTOS 3 & 5!)
    // -------------------------------------------------------------------------
    // Paved red-brick corner entrance plaza filling the SE corner recess (X = 17.3..25.8, Z = 9.0..18.2)
    this.addBox(ctx, group, 9.2, 0.14, 9.6, mats.brickSidewalk, 21.6, 0.07, 13.6, false);

    // Monumental 2.5-story terracotta-red grand arch portal on the south face of East Wing (X = 17.3..24.53, Z = 9.04)
    const archCx = 20.92;
    const archZ = 9.12;
    this.addBox(ctx, group, 7.3, 10.5, 0.45, roseRusticatedPodiumMat, archCx, 5.25, archZ);
    this.addPlane(ctx, group, 7.15, 10.4, grandArchPortalMat, archCx, 5.25, archZ + 0.26, 0);

    // 4-Column White Classical Colonnade + Teak Wooden Pergola directly crowning the Red Arch Portal (Photo 5!)
    this.addPergolaTrellis(ctx, group, archCx, 10.55, archZ + 0.55, 6.2, 1.5, 4, false, creamMoldingMat, mats.palmTeakWood);

    // 6 Stacked Cantilevered White Balconies + UAE Flag + Curved White Arch Crown Hood above the Portal (Photo 5 & 6!)
    for (let fl = 1; fl < 7; fl++) {
      const by = upperBaseY + 1.4 + fl * fH;
      this.addBox(ctx, group, 4.6, 0.26, 1.35, creamMoldingMat, archCx, by, archZ + 0.65);
      this.addBox(ctx, group, 4.5, 0.92, 0.14, mats.alNoorWhiteCladding, archCx, by + 0.55, archZ + 1.26, false);
      this.addPlane(ctx, group, 3.2, 2.05, fl % 2 === 0 ? squareWinLitMat : squareWinDarkMat, archCx, by + 1.15, archZ + 0.06, 0);
    }
    // UAE Flag flying proudly from the 4th balcony above the grand arch (Photo 5 & Photo 6!)
    this.addBox(ctx, group, 0.06, 1.6, 0.06, mats.chromeTrim, archCx + 0.2, 23.6, archZ + 1.65, false);
    this.addBox(ctx, group, 0.08, 0.65, 1.1, mats.uaeFlag, archCx + 0.2, 23.95, archZ + 2.15, false);
    // Curved white arched penthouse crown hood at top of central portal shaft (Photo 5!)
    const hoodCyl = new THREE.Mesh(ctx.geometries.cylinder(2.4, 2.4, 1.6, 16), creamMoldingMat);
    hoodCyl.rotation.x = Math.PI / 2;
    hoodCyl.position.set(archCx, upperBaseY + 7 * fH + 1.6, archZ + 0.35);
    group.add(hoodCyl);

    // -------------------------------------------------------------------------
    // 4. AMMAN ST (+X = 24.5) STOREFRONTS, 1-STORY NORTHERN PERGOLA WING & UPPER FACADE (PHOTOS 1, 2, 3, 6)
    // -------------------------------------------------------------------------
    const ammanX = 24.52;

    // A. Corner rusticated stone pier (Z = +5.6..+9.04): TOLET 050-5015299 plaque + fire box + #39 plaque (Photo 3!)
    this.addBox(ctx, group, 0.55, 0.68, 0.48, creamMoldingMat, ammanX + 0.05, 1.05, 6.65, false);
    this.addBox(ctx, group, 0.06, 0.24, 0.28, mats.rtaSign, ammanX + 0.06, 1.95, 8.65, false);

    // B. Projecting 3D Royal-Blue "LuLu Exchange" Canopy Box (Z = +1.4..+5.6, Photo 3!)
    this.addBox(ctx, group, 1.45, 1.85, 4.2, mats.rtaSign, ammanX + 0.68, 4.15, 3.5);
    this.addPlane(ctx, group, 4.15, 1.8, luluSignMat, ammanX + 1.42, 4.15, 3.5, Math.PI / 2);
    this.addPlane(ctx, group, 1.4, 1.8, luluSignMat, ammanX + 0.68, 4.15, 5.62, 0);
    // Blue portal columns & recessed glass entrance underneath LuLu Exchange
    this.addBox(ctx, group, 0.35, 3.2, 0.35, mats.rtaSign, ammanX + 0.18, 1.6, 5.4);
    this.addBox(ctx, group, 0.35, 3.2, 0.35, mats.rtaSign, ammanX + 0.18, 1.6, 1.6);
    this.addPlane(ctx, group, 3.4, 3.0, mats.palmInteriorGlow, ammanX + 0.06, 1.55, 3.5, Math.PI / 2);

    // C. White & Green "PHARMACY MED 7*" Storefront + Perpendicular Double-Sided Blade Sign (Z = -3.8..+1.4, Photos 1 & 3!)
    this.addBox(ctx, group, 0.55, 1.75, 5.2, mats.alNoorWhiteCladding, ammanX + 0.25, 4.15, -1.2);
    this.addPlane(ctx, group, 5.15, 1.7, med7FasciaMat, ammanX + 0.54, 4.15, -1.2, Math.PI / 2);
    this.addPlane(ctx, group, 4.6, 3.0, mats.palmInteriorGlow, ammanX + 0.06, 1.55, -1.2, Math.PI / 2);
    // Projecting double-sided MED 7* blade sign above Pharmacy right edge (Photos 1 & 3!)
    this.addBox(ctx, group, 1.25, 1.55, 0.18, mats.alNoorWhiteCladding, ammanX + 0.85, 5.65, 1.25);
    this.addPlane(ctx, group, 1.2, 1.5, med7FasciaMat, ammanX + 0.85, 5.65, 1.36, 0);
    this.addPlane(ctx, group, 1.2, 1.5, med7FasciaMat, ammanX + 0.85, 5.65, 1.14, Math.PI);

    // D. 1-Story Northern Rose-Stone Terrace Wing + 6-Column Wooden Pergola + Full 19.6 m NAWAES AL MADINA Storefront (Photos 1 & 2!)
    const northAnnexLen = 6.2; // extends from Z = -17.33 to Z = -23.53 right up to Panoor Restaurant!
    const northAnnexZ = -17.33 - northAnnexLen * 0.5;
    this.addBox(ctx, group, 11.5, podH + 1.15, northAnnexLen, roseRusticatedPodiumMat, ammanX - 5.75, (podH + 1.15) * 0.5, northAnnexZ);
    this.addBox(ctx, group, 11.9, 0.36, northAnnexLen + 0.3, creamMoldingMat, ammanX - 5.75, podH + 1.22, northAnnexZ, false);
    // 6-column white classical pergola on the roof of the 1-story northern Nawaes terrace wing (Photo 2!)
    this.addPergolaTrellis(ctx, group, ammanX - 2.4, podH + 1.38, northAnnexZ, 3.2, northAnnexLen - 0.8, 3, true, creamMoldingMat, mats.palmTeakWood);

    // Full 19.7 m Matte-Charcoal NAWAES AL MADINA SUPERMARKET (nms) fascia & Almarai poster windows (Z = -23.5..-3.8)
    const nawaesSpanZ = 19.7;
    const nawaesCenterZ = -3.8 - nawaesSpanZ * 0.5; // -13.65
    this.addBox(ctx, group, 0.65, podH - 0.1, nawaesSpanZ, mats.darkSteel, ammanX + 0.28, (podH - 0.1) * 0.5, nawaesCenterZ);
    this.addPlane(ctx, group, nawaesSpanZ, podH - 0.15, nawaesFullFrontMat, ammanX + 0.62, (podH - 0.15) * 0.5, nawaesCenterZ, Math.PI / 2);

    // Paved interlocking red-brick Amman St sidewalk promenade
    this.addBox(ctx, group, 2.8, 0.14, 33.2, mats.brickSidewalk, ammanX + 1.4, 0.07, -7.0, false);

    // E. Carved Floral-Scroll Arched Mezzanine & 2nd-Floor Pergola along Amman St (+X, Photos 1 & 6!)
    for (const az of [2.4, -0.8, -6.2, -9.6, -13.0]) {
      this.addPlane(ctx, group, 3.0, 3.2, carvedMezzArchMat, ammanX + 0.05, podH + mezzH * 0.5, az, Math.PI / 2);
    }
    // 2nd-floor white-columned wooden pergola terrace on North-East bay (Photo 1 & Photo 6!)
    this.addPergolaTrellis(ctx, group, ammanX - 0.95, mezzTopY + fH, -11.6, 2.0, 8.2, 4, true, creamMoldingMat, mats.palmTeakWood);

    // F. Amman St (+X) Upper Windows, Cantilevered Classical Balconies & Top-Floor Arched Windows (Photo 6!)
    for (let fl = 0; fl < 8; fl++) {
      const ySlab = upperBaseY + fl * fH;
      const yMid = ySlab + fH * 0.55;
      const isTop = fl === 7;

      // Bay 1 (SE projecting shaft, Z = +3.2, +7.0): paired balcony windows & cantilevered classical balconies
      for (const wz of [3.4, 7.0]) {
        this.addPlane(ctx, group, 2.3, 2.05, (fl + Math.round(wz)) % 2 === 0 ? squareWinLitMat : squareWinDarkMat, 24.24, yMid, wz, Math.PI / 2);
        if (fl < 3) {
          this.addBox(ctx, group, 1.05, 0.24, 2.6, creamMoldingMat, 24.65, ySlab + 0.12, wz);
          this.addBox(ctx, group, 0.14, 0.88, 2.5, mats.alNoorWhiteCladding, 25.12, ySlab + 0.58, wz, false);
        }
      }

      // Bay 2 (Light limestone 4-column bay, Z = -5.4, -3.5, -1.6, +0.2; top floor has 2 arched windows!)
      if (isTop) {
        for (const wz of [-4.5, -0.7]) {
          this.addPlane(ctx, group, 2.4, 2.4, carvedMezzArchMat, 23.74, yMid, wz, Math.PI / 2);
        }
      } else {
        for (const wz of [-5.4, -3.6, -1.8, 0.0]) {
          this.addPlane(ctx, group, 1.35, 1.95, (fl + Math.round(wz)) % 3 !== 0 ? squareWinLitMat : squareWinDarkMat, 23.74, yMid, wz, Math.PI / 2);
        }
      }

      // Bay 4 (North-East bay above Nawaes, Z = -14.2, -9.8; starts above 2nd-floor pergola, top floor has 2 arched windows!)
      if (fl >= 1 && fl < 7) {
        const winMat = fl === 6 ? carvedMezzArchMat : fl % 2 === 0 ? squareWinLitMat : squareWinDarkMat;
        for (const wz of [-14.2, -9.8]) {
          this.addPlane(ctx, group, 2.35, 2.1, winMat, 22.64, yMid, wz, Math.PI / 2);
        }
      }
    }

    // -------------------------------------------------------------------------
    // 5. LONG 49m SOUTH (+Z, 32 STREET) CLASSICAL ELEVATION & 3-TIER PERGOLAS (PHOTO 4!)
    // -------------------------------------------------------------------------
    const southZ = 14.66;

    // A. Far-West Basement Garage Portal (X = -21.2, y = 0..3.6m) + 7 Narrow White-Framed Arches Above (Photo 4 left!)
    this.addBox(ctx, group, 5.4, 3.5, 1.8, mats.trioDarkGranite, -20.8, 1.75, southZ - 0.5);
    this.addBox(ctx, group, 5.8, 0.25, 0.4, creamMoldingMat, -20.8, 3.55, southZ + 0.08, false);
    for (let i = 0; i < 7; i++) {
      const ax = -23.2 + i * 1.95;
      this.addPlane(ctx, group, 1.55, 2.85, carvedMezzArchMat, ax, podH + mezzH * 0.45, southZ + 0.08, 0);
    }

    // B. Two Grand Twin-Arch Rose-Stone Pavilions with White Carved Arch Frames & Louvered Shutters (Photo 4 center & right!)
    // Pavilion 1: X = -10.5..-2.5 | Pavilion 2: X = +0.5..+8.4
    this.addBox(ctx, group, 8.2, mezzTopY + fH, 0.65, roseRusticatedPodiumMat, -6.5, (mezzTopY + fH) * 0.5, southZ + 0.25);
    this.addPlane(ctx, group, 8.0, mezzTopY - 0.2, southRoseArchPodiumMat, -6.5, (mezzTopY - 0.2) * 0.5, southZ + 0.62, 0);

    this.addBox(ctx, group, 8.0, mezzTopY, 0.65, roseRusticatedPodiumMat, 4.45, mezzTopY * 0.5, southZ + 0.25);
    this.addPlane(ctx, group, 7.8, mezzTopY - 0.2, southRoseArchPodiumMat, 4.45, (mezzTopY - 0.2) * 0.5, southZ + 0.62, 0);

    // Center recessed link louvered shutter between the twin-arch pavilions (X = -1.0)
    this.addBox(ctx, group, 2.6, 2.8, 0.16, mats.louverDoor, -1.0, 1.4, southZ + 0.06, false);

    // C. 3 Tiers of Horizontal Teak Wooden Pergola Trellises Climbing the Stepped 32-St Terrace Bays (Photo 4!)
    this.addPergolaTrellis(ctx, group, -6.5, mezzTopY + fH + 0.1, southZ + 0.1, 7.4, 1.6, 4, false, creamMoldingMat, mats.palmTeakWood);
    this.addPergolaTrellis(ctx, group, -8.5, mezzTopY + 4 * fH + 0.1, southZ - 0.15, 11.2, 1.6, 5, false, creamMoldingMat, mats.palmTeakWood);
    this.addPergolaTrellis(ctx, group, -8.5, mezzTopY + 7 * fH + 0.1, southZ - 0.2, 13.5, 1.6, 6, false, creamMoldingMat, mats.palmTeakWood);

    // D. Upper 32-Street Windows & East Projecting Balcony Stack (Photo 4!)
    for (let fl = 0; fl < 8; fl++) {
      const ySlab = upperBaseY + fl * fH;
      const yMid = ySlab + fH * 0.55;

      // Far-West paired window shaft (X = -21.5, -18.2)
      for (const wx of [-21.6, -18.4]) {
        this.addPlane(ctx, group, 1.9, 1.85, (fl + Math.round(wx)) % 2 === 0 ? squareWinLitMat : squareWinDarkMat, wx, yMid, 13.84, 0);
      }
      // Mid-West recessed terrace windows & staggered white balconies (X = -14.2, -10.5, -6.5)
      for (const wx of [-14.2, -10.4, -6.4]) {
        this.addPlane(ctx, group, 2.0, 1.85, (fl + Math.round(wx)) % 3 !== 0 ? squareWinLitMat : squareWinDarkMat, wx, yMid, 13.84, 0);
        if (fl % 2 === 1 && wx < -8.0) {
          this.addBox(ctx, group, 2.8, 0.24, 1.15, creamMoldingMat, wx, ySlab + 0.12, 14.35);
          this.addBox(ctx, group, 2.7, 0.85, 0.12, mats.alNoorWhiteCladding, wx, ySlab + 0.55, 14.86, false);
        }
      }
      // Mid-East 4-column window shaft (X = +1.4, +3.4, +5.6, +7.4)
      for (const wx of [1.4, 3.4, 5.6, 7.4]) {
        this.addPlane(ctx, group, 1.35, 1.85, (fl + Math.round(wx)) % 2 === 0 ? squareWinLitMat : squareWinDarkMat, wx, yMid, 13.84, 0);
      }
      // Projecting SE 32-St Wing (Z = +17.12, X = +10.6, +15.0): stacked cantilevered double white balconies (Photo 4 far right & Photo 5 left!)
      for (const bx of [10.8, 15.0]) {
        this.addBox(ctx, group, 3.3, 0.26, 1.35, creamMoldingMat, bx, ySlab + 0.12, 17.65);
        this.addBox(ctx, group, 3.2, 0.9, 0.14, mats.alNoorWhiteCladding, bx, ySlab + 0.58, 18.26, false);
        this.addPlane(ctx, group, 2.3, 1.95, fl % 2 === 0 ? squareWinLitMat : squareWinDarkMat, bx, yMid, 17.14, 0);
      }
      // East return wall of the SE projecting wing (X = +17.24, facing across the red arch corner plaza, Photo 3 & 5!)
      this.addBox(ctx, group, 1.3, 0.26, 3.4, creamMoldingMat, 17.8, ySlab + 0.12, 13.2);
      this.addBox(ctx, group, 0.14, 0.9, 3.3, mats.alNoorWhiteCladding, 18.38, ySlab + 0.58, 13.2, false);
      this.addPlane(ctx, group, 2.4, 1.95, fl % 2 === 1 ? squareWinLitMat : squareWinDarkMat, 17.24, yMid, 13.2, Math.PI / 2);

      // Rear North (-Z) & West (-X) inner courtyard windows
      for (const wx of [-20.0, -14.0, -8.0, -2.0, 4.0]) {
        this.addPlane(ctx, group, 1.9, 1.85, (fl + Math.round(wx)) % 3 !== 0 ? squareWinLitMat : squareWinDarkMat, wx, yMid, -3.05, Math.PI);
      }
      for (const wz of [1.0, 6.0, 11.0]) {
        this.addPlane(ctx, group, 1.9, 1.85, fl % 2 === 0 ? squareWinLitMat : squareWinDarkMat, -24.05, yMid, wz, -Math.PI / 2);
      }
    }

    // Rooftop mechanical penthouses tucked cleanly behind the classical cornices
    this.addBox(ctx, group, 14.0, 2.4, 8.0, limestoneLightMat, -6.0, upperBaseY + southWingH + 1.2, 5.0, false);
    this.addBox(ctx, group, 8.0, 2.2, 10.0, limestoneLightMat, 14.5, upperBaseY + bay2H + 1.1, -4.0, false);
  }
}
