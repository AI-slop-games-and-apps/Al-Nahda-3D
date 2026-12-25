import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';

/**
 * Pure Node-safe 1:1 OSM placement & massing specification for BMS Connect / Shadab Tower
 * (Shadab Restaurant LLC · Ghazal), located immediately north of Ahli House C North Twin (Way 377464200)
 * along Amman St Service Road (D97) — OSM Way 377464109 (51.0 m × 23.0 m).
 */
export const SHADAB_TOWER_SPEC = {
  position: { x: 348.49, y: 0, z: 169.61 },
  rotationY: 0.58,
  depthX: 51.0,
  widthZ: 23.0,
  podiumH: 5.4,
  floors: 11,
  floorH: 3.22,
  towerTopY: 5.4 + 11 * 3.22, // 40.82 m
  crownTopY: 44.2,
} as const;

export function getShadabTowerWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = SHADAB_TOWER_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 0.6) * c + (widthZ * 0.5 + 0.4) * s;
  const hz = (depthX * 0.5 + 0.6) * s + (widthZ * 0.5 + 0.4) * c;
  return {
    id: 'shadab_bms_tower',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

/**
 * BMS Connect / Shadab Tower (Shadab Restaurant LLC · Ghazal) — Native 1:1 OSM Scale (Way 377464200).
 *
 * Photo-matched architecture (Capture14, Capture15, Capture16):
 * - 12-story (G+11, ~44.2 m) warm sand-beige residential tower built natively at exact 50.4 m × 20.9 m
 *   OSM footprint with zero non-uniform stretching
 * - Gently bowed central beige balcony bay (true circular arc) flanked on both sides by full-height
 *   emerald-green reflective glass curtain-wall columns with aluminum mullions
 * - Outer beige corner piers with neat vertical punched windows & curved arched cream crown parapet
 * - Long 50.4 m North & South side walls with rhythmic 10-column window & recessed balcony grid
 * - Ground-floor retail podium on Amman St (+X): GHAZAL (black & gold) + SHADAB (maroon & gold)
 */
export class ShadabTowerBuilding extends BaseBuilding {
  readonly autoCollider = false;
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'shadab_bms_tower',
    name: 'BMS Connect / Shadab Tower (Shadab · Ghazal)',
    godotSlug: 'shadab_bms_tower',
    street: 'street2',
    category: 'building',
    summary:
      '1:1 OSM 12-story warm sand-beige tower on Amman St (D97) (Way 377464200, 50.4 m × 20.9 m) featuring a bowed central balcony bay flanked by full-height emerald-green glass curtain-wall columns, arched crown parapet, 10-column side elevations, and Ghazal & Shadab Restaurant ground-floor retail.',
    position: { ...SHADAB_TOWER_SPEC.position },
    rotationY: SHADAB_TOWER_SPEC.rotationY,
    bounds: { x: SHADAB_TOWER_SPEC.depthX, y: SHADAB_TOWER_SPEC.crownTopY, z: SHADAB_TOWER_SPEC.widthZ },
    focusCamera: { x: 408.0, y: 14.0, z: 188.0 },
    focusTarget: { x: 348.49, y: 20.0, z: 169.61 },
  };

  override getColliders(): BuildingCollider[] {
    return [getShadabTowerWorldAABB()];
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = SHADAB_TOWER_SPEC;
    const hx = spec.depthX * 0.5; // 25.2
    const hz = spec.widthZ * 0.5; // 10.45
    const podH = spec.podiumH;
    const fH = spec.floorH;
    const topY = spec.towerTopY;
    const towerH = topY - podH;

    // 1. Building-owned procedural finishes & Amman St retail signage (Capture15!)
    const beigeStuccoMat = ctx.signage.getOrCreate('shadab_beige_stucco_v2', {
      width: 256,
      height: 256,
      roughness: 0.8,
      metalness: 0.04,
      repeatX: 6,
      repeatY: 6,
      draw: (c, cw, ch) => {
        c.fillStyle = '#d4c5a8';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = 'rgba(120, 102, 74, 0.14)';
        c.lineWidth = 2;
        for (let y = 0; y < ch; y += 32) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
      },
    });

    const emeraldGlassMat = ctx.signage.getOrCreate('shadab_emerald_curtain_v2', {
      width: 256,
      height: 512,
      roughness: 0.14,
      metalness: 0.45,
      emissiveColor: 0xffe4aa,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.32,
      draw: (c, cw, ch) => {
        const g = c.createLinearGradient(0, 0, cw, ch);
        g.addColorStop(0, '#2c685e');
        g.addColorStop(0.5, '#1f5048');
        g.addColorStop(1, '#163c36');
        c.fillStyle = g;
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#c8c4b8';
        c.lineWidth = 4;
        for (let y = 0; y < ch; y += 42) {
          c.beginPath();
          c.moveTo(0, y);
          c.lineTo(cw, y);
          c.stroke();
        }
        c.lineWidth = 3;
        for (let x = 0; x < cw; x += 64) {
          c.beginPath();
          c.moveTo(x, 0);
          c.lineTo(x, ch);
          c.stroke();
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        for (let row = 0; row < 11; row++) {
          if (row % 3 === 1) continue;
          c.fillStyle = '#e8c47a';
          c.fillRect(10, row * 44 + 8, cw - 20, 26);
        }
      },
    });

    // Ground retail fascia matching green-circled photo:
    // Left (+Z South, 0..48%): GHAZAL / مطعم غزال (matte black & gold with center diamond crest)
    // Middle (48..64%): bright cream/white corner shop
    // Right (-Z North, 64..100%): SHADAB / شاداب (deep charcoal-maroon & gold)
    const shadabFasciaMat = ctx.signage.getOrCreate('shadab_ghazal_retail_fascia_v3', {
      width: 1024,
      height: 192,
      roughness: 0.32,
      metalness: 0.1,
      emissiveColor: 0xffe8c0,
      dayEmissiveIntensity: 0.07,
      nightEmissiveIntensity: 0.84,
      draw: (c, cw, ch) => {
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        // 1. Left 48%: GHAZAL / مطعم غزال sleek matte black & gold
        c.fillStyle = '#161619';
        c.fillRect(0, 0, cw * 0.48, ch);
        c.fillStyle = '#d4af37';
        c.fillRect(0, 0, cw * 0.48, 8);
        c.fillRect(0, ch - 8, cw * 0.48, 8);
        c.fillStyle = '#f5e2a8';
        c.font = '900 46px Georgia, serif';
        c.fillText('GHAZAL', cw * 0.13, ch * 0.46);
        // Decorative gold diamond emblem in center of Ghazal fascia
        c.save();
        c.translate(cw * 0.24, ch * 0.48);
        c.rotate(Math.PI / 4);
        c.fillStyle = '#c89e42';
        c.fillRect(-16, -16, 32, 32);
        c.restore();
        c.fillStyle = '#f5e2a8';
        c.font = '900 44px sans-serif';
        c.fillText('مطعم غزال', cw * 0.365, ch * 0.46);
        c.font = '700 18px sans-serif';
        c.fillText('RESTAURANT', cw * 0.13, ch * 0.76);

        // 2. Middle 16% (48..64%): bright cream/off-white shop fascia clearly visible between Ghazal & Shadab!
        c.fillStyle = '#ebe4d8';
        c.fillRect(cw * 0.48, 0, cw * 0.16, ch);
        c.fillStyle = '#334155';
        c.font = '800 22px sans-serif';
        c.fillText('TYPING', cw * 0.56, ch * 0.44);
        c.font = '700 18px sans-serif';
        c.fillText('& TRAVEL', cw * 0.56, ch * 0.68);

        // 3. Right 36% (64..100%): SHADAB / شاداب rich dark maroon-charcoal & gold
        c.fillStyle = '#3b181d';
        c.fillRect(cw * 0.64, 0, cw * 0.36, ch);
        c.fillStyle = '#e2b659';
        c.fillRect(cw * 0.64, 0, cw * 0.36, 8);
        c.fillRect(cw * 0.64, ch - 8, cw * 0.36, 8);
        c.fillStyle = '#fde6ad';
        c.font = '900 44px sans-serif';
        c.fillText('SHADAB  شاداب', cw * 0.82, ch * 0.48);
        c.font = '700 18px sans-serif';
        c.fillText('SHADAB RESTAURANT LLC', cw * 0.82, ch * 0.76);
      },
    });

    // 2. Full 1:1 OSM Ground Podium & Main 11-Story Tower Shaft (50.4 m × 20.9 m)
    this.addBox(ctx, group, spec.depthX, podH, spec.widthZ, mats.trioDarkGranite, 0, podH * 0.5, 0);
    this.addBox(ctx, group, spec.depthX + 0.5, 0.48, spec.widthZ + 0.4, mats.damasIvoryStucco, 0, podH + 0.16, 0, false);
    this.addBox(ctx, group, spec.depthX - 0.8, towerH, spec.widthZ - 0.4, beigeStuccoMat, 0, podH + towerH * 0.5, 0);

    // 3. Signature Bowed Central Balcony Column + Twin Full-Height Emerald-Green Curtain-Wall Columns on BOTH Front (+X) & Rear (-X) (Photo B & Capture14/15!)
    const bowR = 4.2;
    for (const xSign of [1, -1] as const) {
      const faceX = xSign * (hx - 0.4);
      const startTheta = xSign > 0 ? 0 : Math.PI;

      const bowSlabGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(bowR, bowR, 0.34, 18, 1, false, startTheta, Math.PI),
      );
      bowSlabGeo.scale(0.42, 1, 1);
      const bowWallGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(bowR - 0.06, bowR - 0.06, 0.84, 18, 1, true, startTheta, Math.PI),
      );
      bowWallGeo.scale(0.42, 1, 1);
      const bowRailGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(bowR + 0.04, bowR + 0.04, 0.14, 18, 1, true, startTheta, Math.PI),
      );
      bowRailGeo.scale(0.42, 1, 1);

      // Twin full-height emerald-green reflective glass curtain-wall columns flanking the bowed center bay
      for (const gz of [-6.0, 6.0]) {
        this.addBox(ctx, group, 0.65, towerH + 0.4, 3.6, emeraldGlassMat, faceX + xSign * 0.15, podH + towerH * 0.5 + 0.2, gz);
      }

      // Bowed central cream-ivory balcony stack (11 floors) with true smooth circular-arc front projection (Photo B!)
      for (let fl = 0; fl < spec.floors; fl++) {
        const ySlab = podH + fl * fH;
        const yMid = ySlab + fH * 0.55;
        const slab = new THREE.Mesh(bowSlabGeo, mats.damasIvoryStucco);
        slab.position.set(faceX + xSign * 0.05, ySlab + 0.16, 0);
        slab.castShadow = true;
        group.add(slab);
        const wall = new THREE.Mesh(bowWallGeo, beigeStuccoMat);
        wall.position.set(faceX + xSign * 0.05, ySlab + 0.66, 0);
        group.add(wall);
        const rail = new THREE.Mesh(bowRailGeo, mats.darkSteel);
        rail.position.set(faceX + xSign * 0.05, ySlab + 1.12, 0);
        group.add(rail);
        this.addBox(ctx, group, 0.22, 1.95, 6.4, mats.damasWindowGreen, faceX + xSign * 0.04, yMid, 0, false);

        // Outer left & right corner pier windows (Photo B & Capture15!)
        for (const wz of [-9.1, 9.1]) {
          this.addBox(ctx, group, 0.24, 1.85, 1.85, mats.damasWindowGreen, faceX + xSign * 0.04, yMid, wz, false);
        }
      }

      // Sculpted smooth arched cream crown parapet over the bowed central bay (Photo B top!)
      const crownArcGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(bowR + 0.1, bowR + 0.1, 1.95, 18, 1, false, startTheta, Math.PI),
      );
      crownArcGeo.scale(0.42, 1, 1);
      const crownArc = new THREE.Mesh(crownArcGeo, mats.damasIvoryStucco);
      crownArc.position.set(faceX + xSign * 0.05, topY + 1.0, 0);
      crownArc.castShadow = true;
      group.add(crownArc);
      this.addBox(ctx, group, 1.35, 1.05, 6.2, beigeStuccoMat, faceX + xSign * 0.42, topY + 2.4, 0);
    }

    // Continuous white perimeter compound wall with rhythmic vertical posts along Rear (-X) parking lot edge (Photo B bottom!)
    this.addBox(ctx, group, 0.42, 2.35, spec.widthZ + 2.4, mats.alNoorWhiteCladding, -(hx + 0.22), 1.175, 0, true);
    for (let pz = -spec.widthZ * 0.5; pz <= spec.widthZ * 0.5; pz += 3.8) {
      this.addBox(ctx, group, 0.62, 2.65, 0.36, mats.damasIvoryStucco, -(hx + 0.25), 1.325, pz, false);
    }

    // Continuous top roofline parapet & recessed rooftop MEP penthouse
    this.addBox(ctx, group, spec.depthX, 1.35, spec.widthZ, mats.damasIvoryStucco, 0, topY + 0.68, 0);
    this.addBox(ctx, group, 20.0, 2.4, 9.6, mats.rooftopConcrete, 0, topY + 1.8, 0, false);

    // 4. Long 50.4 m North (-Z) & South (+Z) Side Elevations: 10-Column Dense Window & Recessed Balcony Grid (Capture14 & Capture15!)
    for (const zSign of [-1, 1] as const) {
      const sideZ = zSign * (hz - 0.18);
      for (let fl = 0; fl < spec.floors; fl++) {
        const yMid = podH + fl * fH + fH * 0.55;
        for (let wx = -21.0; wx <= 21.0; wx += 4.65) {
          const isBalc = Math.abs(wx) < 12.0 && Math.round(wx) % 2 === 0;
          this.addBox(ctx, group, isBalc ? 2.6 : 1.9, 1.75, 0.22, mats.alGurgWindowBrown, wx, yMid, sideZ, false);
          if (isBalc) {
            this.addBox(ctx, group, 2.75, 0.95, 0.65, mats.damasIvoryStucco, wx, yMid - 0.55, sideZ + zSign * 0.25, false);
          }
        }
      }
      // Subtle vertical cream pilaster ribs dividing the long flank
      for (const px of [-14.0, 0, 14.0]) {
        this.addBox(ctx, group, 0.85, towerH, 0.35, mats.damasIvoryStucco, px, podH + towerH * 0.5, sideZ + zSign * 0.12);
      }
    }

    // 5. Ground-Floor Retail Signage & Lit Glazing on Amman St (+X) Face (Capture15!)
    this.addPlane(ctx, group, spec.widthZ - 0.4, 2.15, shadabFasciaMat, hx + 0.08, podH - 1.15, 0, Math.PI / 2);
    for (const wz of [-7.5, -3.5, 0.5, 4.5, 8.0]) {
      this.addPlane(ctx, group, 3.1, 2.55, mats.palmInteriorGlow, hx + 0.07, 1.55, wz, Math.PI / 2);
    }
    this.addBox(ctx, group, 2.0, 0.14, spec.widthZ + 0.4, mats.brickSidewalk, hx + 1.0, 0.07, 0, false);
  }
}
