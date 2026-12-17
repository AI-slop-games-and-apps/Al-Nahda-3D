import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';
import {
  legacyToRealAngleY,
  legacyToRealXZ,
  transformAssetMetaTo1to1,
} from '../../../editor/alNahdaScaleTransform';

const PANOOR_1TO1_POS = legacyToRealXZ(274.2, 159.8);
const PANOOR_1TO1_ROT = legacyToRealAngleY(274.2, 159.8, 0.085);

/**
 * Pure Node-safe placement & massing specification for Panoor & Ahl Al Mandi Terracotta Wave Tower,
 * located immediately south of Ahli House C Twin Spire Towers (SAVA) along Amman St Service Road (D97).
 */
export const PANOOR_TOWER_SPEC = {
  position: { x: PANOOR_1TO1_POS.x, y: 0, z: PANOOR_1TO1_POS.z },
  rotationY: PANOOR_1TO1_ROT,
  depthX: 24.6,
  widthZ: 13.4,
  podiumH: 5.4,
  floors: 11,
  floorH: 3.16,
  towerTopY: 5.4 + 11 * 3.16, // 40.16m
  crownTopY: 44.6,
} as const;

export function getPanoorTowerWorldAABB(): BuildingCollider {
  const { position, rotationY, depthX, widthZ } = PANOOR_TOWER_SPEC;
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  const hx = (depthX * 0.5 + 1.4) * c + (widthZ * 0.5) * s;
  const hz = (depthX * 0.5 + 1.4) * s + (widthZ * 0.5) * c;
  return {
    id: 'panoor_terracotta_tower',
    minX: position.x - hx,
    maxX: position.x + hx,
    minZ: position.z - hz,
    maxZ: position.z + hz,
  };
}

const PANOOR_META_1TO1 = transformAssetMetaTo1to1({
  id: 'panoor_terracotta_tower',
  name: 'Panoor & Ahl Al Mandi Terracotta Wave Tower',
  godotSlug: 'panoor_terracotta_tower',
  street: 'street2',
  category: 'building',
  summary:
    '11-story terracotta and dark-bronze banded residential tower on Amman St (D97) between Ahli House C (SAVA) and Al Nahda Residence, featuring stacked curved salmon-terracotta balconies, dark-espresso horizontal striped side walls, flared terracotta rooftop crown, and Ahl Al Mandi & Panoor Restaurant.',
  position: { x: 274.2, y: 0, z: 159.8 },
  rotationY: 0.085,
  bounds: { x: 27.5, y: 45.0, z: 14.2 },
  focusCamera: { x: 322.0, y: 9.5, z: 160.0 },
  focusTarget: { x: 274.2, y: 20.0, z: 159.8 },
});

/**
 * Panoor & Ahl Al Mandi Terracotta Wave Tower
 */
export class PanoorTerracottaTowerBuilding extends BaseBuilding {
  readonly autoCollider = false;
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    ...PANOOR_META_1TO1,
    position: { ...PANOOR_TOWER_SPEC.position },
    rotationY: PANOOR_TOWER_SPEC.rotationY,
  };

  override getColliders(): BuildingCollider[] {
    return [getPanoorTowerWorldAABB()];
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    const spec = PANOOR_TOWER_SPEC;
    const hx = spec.depthX * 0.5; // 12.3
    const hz = spec.widthZ * 0.5; // 6.7
    const podH = spec.podiumH;
    const fH = spec.floorH;
    const topY = spec.towerTopY;
    const towerH = topY - podH;

    // 1. Building-owned procedural textures: salmon-terracotta, dark-bronze striped side walls, ochre core
    const terracottaMat = ctx.signage.getOrCreate('panoor_terracotta_stucco_v1', {
      width: 256,
      height: 256,
      roughness: 0.78,
      metalness: 0.05,
      repeatX: 3,
      repeatY: 5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#bc6f57';
        c.fillRect(0, 0, cw, ch);
        for (let y = 0; y < ch; y += 32) {
          c.fillStyle = y % 64 === 0 ? 'rgba(90, 38, 24, 0.14)' : 'rgba(255, 224, 206, 0.09)';
          c.fillRect(0, y, cw, 3);
        }
        for (let i = 0; i < 380; i++) {
          c.fillStyle = i % 2 === 0 ? 'rgba(255,220,202,0.06)' : 'rgba(84,36,24,0.08)';
          c.fillRect((i * 53) % cw, (i * 37) % ch, 3, 2);
        }
      },
    });

    const ochreCoreMat = ctx.signage.getOrCreate('panoor_ochre_core_v1', {
      width: 128,
      height: 128,
      roughness: 0.82,
      metalness: 0.04,
      draw: (c, cw, ch) => {
        c.fillStyle = '#c8b392';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(72, 54, 40, 0.12)';
        c.fillRect(0, ch - 8, cw, 8);
      },
    });

    const darkBronzeMat = ctx.signage.getOrCreate('panoor_dark_bronze_v1', {
      width: 128,
      height: 128,
      roughness: 0.72,
      metalness: 0.12,
      draw: (c, cw, ch) => {
        c.fillStyle = '#3b302a';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = 'rgba(255, 232, 210, 0.05)';
        c.fillRect(0, 0, cw, 4);
      },
    });

    // Iconic bold alternating dark-bronze & warm-cream horizontal banded side wall (TESR7, TESR4, TESR3!)
    const stripedSideWallMat = ctx.signage.getOrCreate('panoor_striped_side_v1', {
      width: 512,
      height: 512,
      roughness: 0.76,
      metalness: 0.06,
      emissiveColor: 0xffdea0,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.44,
      draw: (c, cw, ch) => {
        c.fillStyle = '#ddd0ba';
        c.fillRect(0, 0, cw, ch);
        const rows = 11;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          // Bold dark espresso-bronze horizontal spandrel band across full side wall
          c.fillStyle = '#3b302a';
          c.fillRect(0, y0 + rowH * 0.56, cw, rowH * 0.36);
          // Punched bronze-framed dark windows in the cream band
          for (let col = 0; col < 5; col++) {
            const wx = 32 + col * 94;
            c.fillStyle = '#2d2622';
            c.fillRect(wx, y0 + 6, 48, rowH * 0.44);
            c.fillStyle = '#3c545b';
            c.fillRect(wx + 4, y0 + 9, 40, rowH * 0.36);
          }
        }
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        const rows = 11;
        const rowH = ch / rows;
        for (let r = 0; r < rows; r++) {
          const y0 = r * rowH;
          for (let col = 0; col < 5; col++) {
            if ((r * 7 + col * 3) % 3 === 0) continue;
            const wx = 32 + col * 94;
            c.fillStyle = (r + col) % 2 === 0 ? '#f0c478' : '#d8e9f2';
            c.fillRect(wx + 6, y0 + 11, 36, rowH * 0.32);
          }
        }
      },
    });

    const frontWinLitMat = ctx.signage.getOrCreate('panoor_front_win_lit_v1', {
      width: 128,
      height: 128,
      roughness: 0.16,
      metalness: 0.34,
      emissiveColor: 0xffdda0,
      dayEmissiveIntensity: 0.0,
      nightEmissiveIntensity: 0.5,
      draw: (c, cw, ch) => {
        c.fillStyle = '#362c27';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#2a3d45';
        c.fillRect(8, 8, cw - 16, ch - 16);
        c.fillStyle = '#735a4b';
        c.fillRect(cw * 0.5 - 2, 8, 4, ch - 16);
      },
      drawEmissive: (c, cw, ch) => {
        c.fillStyle = '#000000';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#ecb96b';
        c.fillRect(10, 10, cw - 20, ch - 20);
      },
    });

    const frontWinDarkMat = ctx.signage.getOrCreate('panoor_front_win_dark_v1', {
      width: 128,
      height: 128,
      roughness: 0.16,
      metalness: 0.34,
      draw: (c, cw, ch) => {
        c.fillStyle = '#362c27';
        c.fillRect(0, 0, cw, ch);
        c.fillStyle = '#1f2e34';
        c.fillRect(8, 8, cw - 16, ch - 16);
      },
    });

    // Ground-floor retail fascia: Left (+Z South) = PANOOR RESTAURANT | Right (-Z North) = AHL AL MANDI RESTAURANT
    const panoorFasciaMat = ctx.signage.getOrCreate('panoor_ahl_al_mandi_fascia_v1', {
      width: 1024,
      height: 192,
      roughness: 0.34,
      metalness: 0.1,
      emissiveColor: 0xffe8c2,
      dayEmissiveIntensity: 0.06,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        // Left 46% (+Z South): PANOOR RESTAURANT warm golden-sandstone fascia
        c.fillStyle = '#c8a675';
        c.fillRect(0, 0, cw * 0.46, ch);
        c.fillStyle = '#472c1c';
        c.fillRect(0, 0, cw * 0.46, 10);
        c.fillRect(0, ch - 10, cw * 0.46, 10);
        c.fillStyle = '#3a2214';
        c.font = '900 54px sans-serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('PANOOR  بانور', cw * 0.23, ch * 0.46);
        c.fillStyle = '#5c3a22';
        c.font = '700 22px sans-serif';
        c.fillText('KERALAN & ARABIAN RESTAURANT', cw * 0.23, ch * 0.77);

        // Right 54% (-Z North): AHL AL MANDI RESTAURANT deep mahogany-terracotta & gold
        c.fillStyle = '#5b2319';
        c.fillRect(cw * 0.46, 0, cw * 0.54, ch);
        c.fillStyle = '#e0a94c';
        c.fillRect(cw * 0.46, 0, cw * 0.54, 10);
        c.fillRect(cw * 0.46, ch - 10, cw * 0.54, 10);
        c.fillStyle = '#fde6ad';
        c.font = '800 40px sans-serif';
        c.fillText('AHL AL MANDI  مطعم أهل المندي', cw * 0.73, ch * 0.46);
        c.fillStyle = '#f2c772';
        c.font = '700 22px sans-serif';
        c.fillText('TRADITIONAL MANDI & GRILLS', cw * 0.73, ch * 0.77);
      },
    });

    // 2. Main structural shaft & dark-bronze retail podium
    this.addBox(ctx, group, spec.depthX, towerH, spec.widthZ, ochreCoreMat, 0, podH + towerH * 0.5, 0);
    this.addBox(ctx, group, spec.depthX + 0.8, podH, spec.widthZ + 0.2, darkBronzeMat, 0.35, podH * 0.5, 0);
    this.addBox(ctx, group, spec.depthX + 1.2, 0.5, spec.widthZ + 0.5, terracottaMat, 0.45, podH + 0.15, 0);

    // 3. Signature Amman St (+X) facade: Twin sweeping stacked terracotta curved/faceted balcony wings flanking a recessed central bay!
    for (let fl = 0; fl < spec.floors; fl++) {
      const ySlab = podH + fl * fH;
      const yMid = ySlab + fH * 0.55;

      // Dark bronze horizontal spandrel stripe across entire front recessed wall
      this.addBox(ctx, group, 0.28, 0.58, spec.widthZ + 0.12, darkBronzeMat, hx + 0.04, ySlab + 0.28, 0, false);

      // Twin projecting bowed salmon-terracotta balcony wings (North bay at -4.25, South bay at +4.25)
      for (const bayZ of [-4.25, 4.25]) {
        // Main projecting terracotta balcony floor & solid sloped parapet wall
        this.addBox(ctx, group, 1.55, 0.26, 4.6, terracottaMat, hx + 0.72, ySlab + 0.14, bayZ, false);
        this.addBox(ctx, group, 0.32, 1.12, 4.45, terracottaMat, hx + 1.38, ySlab + 0.68, bayZ, false);
        // Protruding curved/beveled center bow facet on each balcony for unmistakable wavy profile (TESR8 & TESR4!)
        this.addBox(ctx, group, 0.42, 1.12, 2.55, terracottaMat, hx + 1.56, ySlab + 0.68, bayZ, false);
        // Dark-bronze metal handrail cap along top of terracotta parapet
        this.addBox(ctx, group, 0.14, 0.12, 4.5, darkBronzeMat, hx + 1.44, ySlab + 1.3, bayZ, false);
        // Recessed glazed balcony doors behind the wave balcony
        const isLit = (fl * 5 + (bayZ > 0 ? 1 : 0)) % 3 !== 0;
        this.addPlane(ctx, group, 3.2, 2.05, isLit ? frontWinLitMat : frontWinDarkMat, hx + 0.06, yMid, bayZ, Math.PI / 2);
      }

      // Central recessed ochre bay between the twin terracotta wings (with slim dark-bronze balcony rail)
      this.addBox(ctx, group, 0.55, 0.2, 3.3, ochreCoreMat, hx + 0.26, ySlab + 0.12, 0, false);
      this.addBox(ctx, group, 0.12, 0.92, 3.15, darkBronzeMat, hx + 0.48, ySlab + 0.62, 0, false);
      this.addPlane(ctx, group, 2.5, 1.95, fl % 2 === 0 ? frontWinLitMat : frontWinDarkMat, hx + 0.06, yMid, 0, Math.PI / 2);
    }

    // Vertical dark-bronze accent fins framing the central bay
    for (const finZ of [-1.75, 1.75]) {
      this.addBox(ctx, group, 0.55, towerH, 0.34, darkBronzeMat, hx + 0.2, podH + towerH * 0.5, finZ);
    }

    // 4. Sculpted Flared Terracotta Rooftop Crown Cap (iconic stepped cornice silhouette in TESR8 & TESR7!)
    this.addBox(ctx, group, spec.depthX + 0.8, 1.35, spec.widthZ + 0.5, terracottaMat, 0.3, topY + 0.65, 0);
    // Projecting curved terracotta canopy brow over the twin balcony columns
    for (const bayZ of [-4.25, 4.25]) {
      this.addBox(ctx, group, 2.1, 1.45, 4.9, terracottaMat, hx + 0.72, topY + 0.85, bayZ);
    }
    // Tall central stepped terracotta rooftop penthouse crown
    this.addBox(ctx, group, 9.8, 3.2, 6.2, terracottaMat, 3.2, topY + 2.6, 0);
    this.addBox(ctx, group, 10.6, 0.55, 6.9, terracottaMat, 3.4, spec.crownTopY - 0.2, 0);

    // 5. North (-Z) & South (+Z) bold horizontal dark-bronze & cream striped side walls (TESR7 & TESR4!)
    this.addPlane(ctx, group, spec.depthX - 0.4, towerH - 0.3, stripedSideWallMat, 0, podH + towerH * 0.5, hz + 0.05, 0);
    this.addPlane(ctx, group, spec.depthX - 0.4, towerH - 0.3, stripedSideWallMat, 0, podH + towerH * 0.5, -hz - 0.05, Math.PI);

    // Rear west (-X) punched windows
    for (let fl = 0; fl < spec.floors; fl++) {
      const yMid = podH + fl * fH + fH * 0.55;
      for (const wz of [-4.2, 0, 4.2]) {
        this.addPlane(ctx, group, 2.0, 1.75, (fl + Math.round(wz)) % 2 === 0 ? frontWinLitMat : frontWinDarkMat, -hx - 0.04, yMid, wz, -Math.PI / 2);
      }
    }

    // 6. Ground-floor retail signage & illuminated shopfront windows facing Amman St (+X)
    this.addPlane(ctx, group, spec.widthZ, 2.0, panoorFasciaMat, hx + 0.78, podH - 1.05, 0, Math.PI / 2);
    for (const wz of [-4.6, -1.6, 1.6, 4.6]) {
      this.addPlane(ctx, group, 2.4, 2.6, mats.palmInteriorGlow, hx + 0.77, 1.55, wz, Math.PI / 2);
    }

    // Paved interlocking brick storefront threshold connecting Panoor & Ahl Al Mandi to Amman Service Road sidewalk
    this.addBox(ctx, group, 1.8, 0.14, spec.widthZ + 0.6, mats.brickSidewalk, hx + 1.2, 0.07, 0, false);
  }
}
