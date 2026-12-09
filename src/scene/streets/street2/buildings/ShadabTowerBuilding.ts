import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Pure Node-safe placement & massing specification for BMS Connect / Shadab Tower,
 * located immediately south of Al Reem Building along the Amman St Service Road (D97).
 *
 * Local convention (before `rotationY = +0.085` matching the Amman Service Rd tilt):
 * - `+X`: Amman St Service Road frontage (SHADAB RESTAURANT LLC · GHAZAL, bowed central balcony bay flanked by green-teal glass curtain-wall columns)
 * - `-Z`: North elevation adjacent to Al Reem Building (Sangeetha side)
 * - `+Z`: South elevation facing Ahli House C Twin Spire Towers (SAVA)
 * - `-X`: Rear west elevation facing the 28 St East Loop courtyard
 */
export const SHADAB_TOWER_SPEC = {
  position: { x: 270.0, y: 0, z: 122.4 },
  rotationY: 0.085,
  depthX: 25.0,
  widthZ: 14.4,
  podiumH: 5.2,
  floors: 11,
  floorH: 3.15,
  towerTopY: 5.2 + 11 * 3.15, // 39.85m
  crownTopY: 42.6,
} as const;

export function getShadabTowerWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = SHADAB_TOWER_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 0.8) * c + (widthZ * 0.5) * s;
  const hz = (depthX * 0.5 + 0.8) * s + (widthZ * 0.5) * c;
  return {
    id: 'shadab_bms_tower',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

/**
 * BMS Connect / Shadab Tower (Shadab Restaurant LLC · Ghazal)
 * 12-story warm sand-beige residential tower immediately south of Al Reem Building on Amman St (D97),
 * featuring a gently curved projecting central balcony bay framed by twin full-height green-teal
 * reflective curtain-wall glass strips, side balcony stacks, arched crown parapet, and dark-bronze retail podium.
 */
export class ShadabTowerBuilding extends BaseBuilding {
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'shadab_bms_tower',
    name: 'BMS Connect / Shadab Tower (Shadab · Ghazal)',
    godotSlug: 'shadab_bms_tower',
    street: 'street2',
    category: 'building',
    summary:
      '12-story warm sand-beige tower directly south of Al Reem Building on Amman St (D97), featuring a bowed central balcony bay flanked by full-height green-teal glass curtain-wall columns, side balcony stacks, and Shadab Restaurant LLC & Ghazal ground-floor shops.',
    position: { ...SHADAB_TOWER_SPEC.position },
    rotationY: SHADAB_TOWER_SPEC.rotationY,
    bounds: { x: 26.5, y: 43, z: 15.0 },
    focusCamera: { x: 318.0, y: 9.0, z: 121.0 },
    focusTarget: { x: 272.0, y: 18.0, z: 122.4 },
  };

  override getColliders(): BuildingCollider[] {
    return [getShadabTowerWorldAABB()];
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = SHADAB_TOWER_SPEC;
    const hx = spec.depthX * 0.5; // 12.5
    const hz = spec.widthZ * 0.5; // 7.2
    const podH = spec.podiumH;
    const fH = spec.floorH;
    const topY = spec.towerTopY;

    // 1. Building-owned procedural textures & night-glow windows
    const beigeStuccoMat = ctx.signage.getOrCreate('shadab_beige_stucco_v1', {
      width: 256,
      height: 256,
      roughness: 0.82,
      metalness: 0.04,
      repeatX: 4,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d3c4a7';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 32) {
          c.fillStyle = y % 64 === 0 ? 'rgba(120, 102, 74, 0.09)' : 'rgba(255, 250, 236, 0.07)';
          c.fillRect(0, y, cw, 2);
        }
        for (let i = 0; i < 420; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,252,240,0.06)' : 'rgba(118,100,72,0.07)';
          c.fillRect((i * 59) % cw, (i * 43) % ch, 3, 2);
        }
      },
    });

    const creamTrimMat = ctx.signage.getOrCreate('shadab_cream_trim_v1', {
      width: 128,
      height: 128,
      roughness: 0.72,
      metalness: 0.05,
      draw: (c, cw, ch) => {
        c.fillStyle = '#e5dac3';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(130, 114, 88, 0.1)';
        c.fillRect(0, ch - 6, cw, 6);
      },
    });

    const greenGlassMat = ctx.signage.getOrCreate('shadab_green_curtain_glass_v1', {
      width: 256,
      height: 512,
      roughness: 0.14,
      metalness: 0.42,
      emissiveColor: 0xffe4b3,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.45,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#366960');
        g.addColorStop(0.5, '#254e49');
        g.addColorStop(1, '#1d3e3b');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        // Horizontal spandrel & transom mullions across 11 floors
        const rows = 11;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          c.fillStyle = '#5c7f77';
          c.fillRect(0, y0, cw, 5);
          c.fillStyle = 'rgba(175, 224, 212, 0.16)';
          c.fillRect(8, y0 + 8, cw - 16, rowH * 0.45);
          c.fillStyle = '#203d3a';
          c.fillRect(0, y0 + rowH - 8, cw, 8);
        }
        // Vertical aluminum mullions
        c.fillStyle = '#738d86';
        c.fillRect(0, 0, 5, ch);
        c.fillRect(cw * 0.5 - 2, 0, 4, ch);
        c.fillRect(cw - 5, 0, 5, ch);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const rows = 11;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          if ((r * 7 + 3) % 3 === 0) continue;
          const y0 = r * rowH;
          c.fillStyle = r % 2 === 0 ? '#f2c87e' : '#d6e8f2';
          c.fillRect(10, y0 + 8, cw * 0.5 - 14, rowH * 0.56);
          if ((r * 5 + 1) % 2 === 0) {
            c.fillRect(cw * 0.5 + 4, y0 + 8, cw * 0.5 - 14, rowH * 0.56);
          }
        }
      },
    });

    const sideWinLitMat = ctx.signage.getOrCreate('shadab_side_win_lit_v1', {
      width: 128,
      height: 128,
      roughness: 0.16,
      metalness: 0.35,
      emissiveColor: 0xffdfa2,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.52,
      draw: (c, cw, ch) => {
        c.fillStyle = '#4e5d59';
        c.fillRect(0, 0, cw, ch);
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#36685f');
        g.addColorStop(1, '#204542');
        c.fillStyle = g;
        c.fillRect(7, 7, cw - 14, ch - 14);
        c.fillStyle = '#c8beaa';
        c.fillRect(cw * 0.5 - 2, 7, 4, ch - 14);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#e7be76';
        c.fillRect(10, 10, cw - 20, ch - 20);
      },
    });

    const sideWinDarkMat = ctx.signage.getOrCreate('shadab_side_win_dark_v1', {
      width: 128,
      height: 128,
      roughness: 0.16,
      metalness: 0.35,
      draw: (c, cw, ch) => {
        c.fillStyle = '#4e5d59';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#254a46';
        c.fillRect(7, 7, cw - 14, ch - 14);
        c.fillStyle = '#c8beaa';
        c.fillRect(cw * 0.5 - 2, 7, 4, ch - 14);
      },
    });

    // Ground-floor bilingual storefront sign: GHAZAL (left/South +Z) + SHADAB RESTAURANT LLC (right/North -Z)
    const retailSignMat = ctx.signage.getOrCreate('shadab_ghazal_fascia_v1', {
      width: 1024,
      height: 192,
      roughness: 0.34,
      metalness: 0.12,
      emissiveColor: 0xfff0d4,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        // Left 44% (+Z South): GHAZAL dark espresso/charcoal fascia + red café strip on far south edge
        c.fillStyle = '#7e2222';
        c.fillRect(0, 0, cw * 0.08, ch);
        c.fillStyle = '#23201e';
        c.fillRect(cw * 0.08, 0, cw * 0.37, ch);
        c.fillStyle = '#c8a35a';
        c.fillRect(cw * 0.08, 0, cw * 0.37, 8);
        c.fillRect(cw * 0.08, ch - 8, cw * 0.37, 8);
        c.fillStyle = '#f2e3bc';
        c.font = '800 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('GHAZAL  غزال', cw * 0.265, ch * 0.48);
        c.fillStyle = '#cdb482';
        c.font = '600 22px sans-serif';
        c.fillText('RESTAURANT & GRILL', cw * 0.265, ch * 0.77);

        // Right 55% (-Z North, adjacent to Sangeetha): SHADAB RESTAURANT LLC deep chocolate-brown & gold
        c.fillStyle = '#382218';
        c.fillRect(cw * 0.45, 0, cw * 0.55, ch);
        c.fillStyle = '#d4a657';
        c.fillRect(cw * 0.45, 0, cw * 0.55, 8);
        c.fillRect(cw * 0.45, ch - 8, cw * 0.55, 8);
        c.fillStyle = '#f8e6bd';
        c.font = '900 62px sans-serif';
        c.fillText('SHADAB  شاداب', cw * 0.725, ch * 0.44);
        c.fillStyle = '#e2bf79';
        c.font = '700 24px sans-serif';
        c.fillText('RESTAURANT L.L.C  ·  SERVING INDIA\'S FINEST', cw * 0.725, ch * 0.76);
      },
    });

    // 2. Main structural shaft & stepped podium
    this.addBox(ctx, group, spec.depthX, topY - podH, spec.widthZ, beigeStuccoMat, 0, podH + (topY - podH) * 0.5, 0);
    // Ground-floor podium base (slightly projecting east toward service road)
    this.addBox(ctx, group, spec.depthX + 0.6, podH, spec.widthZ + 0.2, mats.darkSteel, 0.2, podH * 0.5, 0);
    // Warm cream podium cornice band
    this.addBox(ctx, group, spec.depthX + 1.0, 0.55, spec.widthZ + 0.5, creamTrimMat, 0.3, podH + 0.15, 0);

    // 3. Signature Amman St (+X) facade: bowed central balcony stack flanked by twin full-height green-teal curtain-wall bays!
    const towerH = topY - podH;
    const towerMidY = podH + towerH * 0.5;

    // Twin full-height green-teal glass curtain-wall bays flanking the central bowed balcony column
    for (const glassZ of [-3.95, 3.95]) {
      this.addBox(ctx, group, 0.65, towerH, 2.75, mats.darkSteel, hx + 0.12, towerMidY, glassZ);
      this.addPlane(ctx, group, 2.65, towerH - 0.3, greenGlassMat, hx + 0.47, towerMidY, glassZ, Math.PI / 2);
    }

    // Outer cream corner pilasters flanking the glass columns
    for (const pilZ of [-6.3, 6.3]) {
      this.addBox(ctx, group, 0.5, towerH + 1.5, 1.75, creamTrimMat, hx + 0.08, towerMidY + 0.75, pilZ);
    }

    // Broad gently-bowed central balcony bay (z = -2.4..+2.4) across all 11 residential floors
    for (let fl = 0; fl < spec.floors; fl++) {
      const ySlab = podH + fl * fH;
      const yMid = ySlab + fH * 0.5;
      // Gently faceted curved balcony slab & solid cream parapet (3-part bowed projection)
      this.addBox(ctx, group, 1.35, 0.24, 4.9, creamTrimMat, hx + 0.62, ySlab + 0.12, 0, false);
      this.addBox(ctx, group, 0.28, 1.08, 4.75, creamTrimMat, hx + 1.18, ySlab + 0.66, 0, false);
      // Center protruding bow facet for smooth curved look
      this.addBox(ctx, group, 0.38, 1.08, 2.8, creamTrimMat, hx + 1.32, ySlab + 0.66, 0, false);
      // Recessed balcony glazed doors
      const winMat = (fl * 3 + 1) % 3 === 0 ? sideWinDarkMat : sideWinLitMat;
      this.addPlane(ctx, group, 3.6, 2.05, winMat, hx + 0.06, yMid + 0.2, 0, Math.PI / 2);

      // Subtle horizontal cream floor belt across the flanking corner piers
      this.addBox(ctx, group, 0.3, 0.18, spec.widthZ + 0.25, creamTrimMat, hx + 0.15, ySlab + 0.1, 0, false);
    }

    // Gently stepped & curved central rooftop crown parapet (iconic silhouette in TESR2!)
    this.addBox(ctx, group, spec.depthX + 0.4, 1.4, spec.widthZ + 0.3, creamTrimMat, 0.1, topY + 0.7, 0);
    // Raised arched/stepped center crown over the bowed balcony bay
    this.addBox(ctx, group, 1.8, 2.75, 8.6, beigeStuccoMat, hx - 0.1, topY + 1.35, 0);
    this.addBox(ctx, group, 2.1, 0.45, 9.0, creamTrimMat, hx + 0.05, spec.crownTopY, 0);
    // Rooftop mechanical penthouse & parapet trim
    this.addBox(ctx, group, 10.5, 2.8, 7.6, beigeStuccoMat, -2.5, topY + 1.4, 0);

    // 4. North (-Z) and South (+Z) side elevations with punched windows & recessed side balconies (matching TESR2 & TESR9)
    for (const sideSign of [-1, 1]) {
      const wallZ = sideSign * (hz + 0.04);
      const rotY = sideSign > 0 ? 0 : Math.PI;
      for (let fl = 0; fl < spec.floors; fl++) {
        const ySlab = podH + fl * fH;
        const yMid = ySlab + fH * 0.56;
        // Side balcony bay near front-middle (x = +4.0)
        this.addBox(ctx, group, 4.4, 0.22, 1.0, creamTrimMat, 4.0, ySlab + 0.12, sideSign * (hz + 0.42), false);
        this.addBox(ctx, group, 4.3, 1.02, 0.18, creamTrimMat, 4.0, ySlab + 0.64, sideSign * (hz + 0.85), false);
        // Punched window columns along depth
        for (const wx of [-9.0, -5.0, -1.0, 4.0, 8.8]) {
          const isLit = (fl * 5 + Math.abs(Math.round(wx)) + (sideSign > 0 ? 1 : 0)) % 3 !== 0;
          this.addPlane(
            ctx,
            group,
            wx === 4.0 ? 3.2 : 1.9,
            1.75,
            isLit ? sideWinLitMat : sideWinDarkMat,
            wx,
            yMid,
            wallZ,
            rotY,
          );
        }
      }
    }

    // Rear west (-X) elevation windows
    for (let fl = 0; fl < spec.floors; fl++) {
      const yMid = podH + fl * fH + fH * 0.56;
      for (const wz of [-4.6, -1.6, 1.6, 4.6]) {
        const isLit = (fl * 3 + Math.abs(Math.round(wz))) % 3 !== 0;
        this.addPlane(ctx, group, 1.85, 1.7, isLit ? sideWinLitMat : sideWinDarkMat, -hx - 0.04, yMid, wz, -Math.PI / 2);
      }
    }

    // 5. Ground-floor retail fascia & glowing shopfront windows facing Amman St Service Road (+X)
    this.addPlane(ctx, group, spec.widthZ, 1.85, retailSignMat, hx + 0.54, podH - 1.02, 0, Math.PI / 2);
    // Warm lit restaurant display windows below sign
    for (const wz of [-5.2, -2.4, 0.8, 3.8, 5.9]) {
      this.addPlane(ctx, group, 2.15, 2.55, mats.palmInteriorGlow, hx + 0.53, 1.5, wz, Math.PI / 2);
    }

    // Paved interlocking brick storefront apron linking Shadab/Ghazal seamlessly to Amman Service Road west sidewalk
    this.addBox(ctx, group, 6.8, 0.14, spec.widthZ + 1.2, mats.brickSidewalk, hx + 3.6, 0.07, 0, false);
  }
}
