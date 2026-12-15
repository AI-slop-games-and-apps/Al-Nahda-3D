import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { BuildingCollider, StreetAssetMeta } from '../../../core/types';
import type { BaseMaterialPalette } from '../../../materials/BaseMaterialPalette';
import { legacyToRealAngleY, legacyToRealXZ } from '../../../editor/alNahdaScaleTransform';

export type FillerFootprintShape =
  | 'l_shape'
  | 'u_courtyard'
  | 'h_notched'
  | 'curved_bow'
  | 'chamfered_podium'
  | 'stepped_t'
  | 'twin_slab';

export type FillerTone = 'limestone' | 'sandstone' | 'alabaster' | 'peach';

export type FillerFacadeStyle =
  | 'generic'
  | 'royal_blue_arch'
  | 'terracotta_niche'
  | 'charcoal_pergola'
  | 'modern_blue_glass'
  | 'sandstone_grid'
  | 'star_residence_arch'
  | 'west_taupe_oval_tower'
  | 'jabri_camel_tower'
  | 'al_wadi_residence'
  | 'al_gurg_healthhub';

export interface FillerBuildingSpec {
  id: string;
  label: string;
  zone: 'south_row1' | 'south_row2' | 'east_corner' | 'west_row2';
  shape: FillerFootprintShape;
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  rotationY: number;
  tone: FillerTone;
  blueRoofAccent?: boolean;
  facadeStyle?: FillerFacadeStyle;
}

const LEGACY_FILLER_BUILDING_SPECS: FillerBuildingSpec[] = [
  // ================= SOUTH OF 26 ST — FRONT ROW BEHIND MOSQUE, PALM VALLEY & TRIO 2 =================
  {
    id: 'Al_Dona_Building',
    label: 'Al Dona Building (Curved Terracotta Balcony & Arch Crown)',
    zone: 'south_row1',
    shape: 'stepped_t',
    x: 48,
    z: 95,
    width: 20,
    depth: 24,
    height: 41,
    rotationY: 0,
    tone: 'alabaster',
    facadeStyle: 'terracotta_niche',
  },
  {
    id: 'South_26St_Mosque_Block',
    label: 'Ghantoot Tower (Royal-Blue Islamic Arch Behind Palm Valley)',
    zone: 'south_row1',
    shape: 'twin_slab',
    x: 21,
    z: 95,
    width: 20,
    depth: 24,
    height: 42,
    rotationY: 0,
    tone: 'sandstone',
    facadeStyle: 'royal_blue_arch',
  },
  {
    id: 'South_26St_Trio_Corner',
    label: 'Saeed Al Thani Building (White & Blue-Glass Across from Trio 2)',
    zone: 'south_row1',
    shape: 'l_shape',
    x: -18,
    z: 95,
    width: 20,
    depth: 24,
    height: 42,
    rotationY: 0,
    tone: 'alabaster',
    facadeStyle: 'modern_blue_glass',
  },

  // ================= SOUTH OF 26 ST — SECOND ROW =================
  {
    id: 'Saeed_Tower',
    label: 'Saeed Tower',
    zone: 'south_row2',
    shape: 'h_notched',
    x: 84,
    z: 132,
    width: 24,
    depth: 24,
    height: 46,
    rotationY: 0,
    tone: 'limestone',
  },
  {
    id: 'Dar_Al_Barakah_Building',
    label: 'Dar Al Barakah Building',
    zone: 'south_row2',
    shape: 'u_courtyard',
    x: 116,
    z: 134,
    width: 26,
    depth: 24,
    height: 40,
    rotationY: 0,
    tone: 'sandstone',
  },
  {
    id: 'Parking_Plaza_Blue_Annex',
    label: 'Blue-Roofed Courtyard Annex (30 St)',
    zone: 'south_row2',
    shape: 'l_shape',
    x: 86,
    z: 162,
    width: 26,
    depth: 18,
    height: 12,
    rotationY: 0.1,
    tone: 'alabaster',
    blueRoofAccent: true,
  },
  {
    id: 'Block_28St_South',
    label: 'Bait Aseel Building (28 St Behind Al Dona)',
    zone: 'south_row2',
    shape: 'twin_slab',
    x: 34,
    z: 136,
    width: 20,
    depth: 26,
    height: 39,
    rotationY: 0,
    tone: 'limestone',
  },
  {
    id: 'Block_28St_Long_Slab',
    label: 'Razn House (7/3 Behind Street 33 Gap)',
    zone: 'south_row2',
    shape: 'twin_slab',
    x: -12,
    z: 140,
    width: 34,
    depth: 22,
    height: 36,
    rotationY: 0,
    tone: 'alabaster',
  },
  {
    id: 'Gold_2_Building',
    label: 'Gold 2 Building (West of Saeed Al Thani)',
    zone: 'south_row2',
    shape: 'l_shape',
    x: -44,
    z: 96,
    width: 20,
    depth: 22,
    height: 39,
    rotationY: 0,
    tone: 'sandstone',
    facadeStyle: 'charcoal_pergola',
  },
  {
    id: 'Star_Residence',
    label: 'Star Residence (Street 31 Terminus Cream & Terracotta Arch Landmark)',
    zone: 'south_row2',
    shape: 'stepped_t',
    x: -70,
    z: 96,
    width: 22,
    depth: 22,
    height: 46,
    rotationY: 0,
    tone: 'limestone',
    facadeStyle: 'star_residence_arch',
  },

  // ================= WEST SIDE OF 31 ST / EAST SIDE OF 19A ST =================
  {
    id: 'Al_Wasl_West_Block',
    label: 'Al Madar 4 (#7 Long East-West Slab with Dual Driveway Portals)',
    zone: 'west_row2',
    shape: 'chamfered_podium',
    x: -76.5,
    z: -47.5,
    width: 23.0,
    depth: 13.5,
    height: 38,
    rotationY: -0.09,
    tone: 'sandstone',
    facadeStyle: 'west_taupe_oval_tower',
  },
  {
    id: 'Jawaher_West_31St_Block',
    label: 'Mohammad Omar Al Jabri Building (Camel-Tan & Speckled Granite Tower)',
    zone: 'west_row2',
    shape: 'twin_slab',
    x: -84.3,
    z: 3.5,
    width: 21.5,
    depth: 14.0,
    height: 41,
    rotationY: -0.07,
    tone: 'sandstone',
    facadeStyle: 'jabri_camel_tower',
  },
  {
    id: 'Al_Wasl_P545',
    label: 'Al Wadi Residence (Slim Peach-Sand Twin Glass-Spine Tower)',
    zone: 'west_row2',
    shape: 'u_courtyard',
    x: -85.6,
    z: 19.0,
    width: 20.5,
    depth: 12.8,
    height: 40,
    rotationY: -0.05,
    tone: 'peach',
    facadeStyle: 'al_wadi_residence',
  },
];

const OSM_FILLER_OVERRIDES: Readonly<Record<string, { x: number; z: number }>> = {
  Saeed_Tower: { x: 129.9, z: 244.0 },
  Dar_Al_Barakah_Building: { x: 220.0, z: 248.0 },
  Block_28St_South: { x: 50.5, z: 252.0 },
  Block_28St_Long_Slab: { x: -23.4, z: 254.0 },
  Parking_Plaza_Blue_Annex: { x: 133.9, z: 280.0 },
  Al_Wasl_P545: { x: -148.0, z: 96.0 },
};

export const FILLER_BUILDING_SPECS: FillerBuildingSpec[] = LEGACY_FILLER_BUILDING_SPECS.map(
  (spec) => {
    const p = legacyToRealXZ(spec.x, spec.z);
    const ov = OSM_FILLER_OVERRIDES[spec.id];
    return {
      ...spec,
      x: ov ? ov.x : p.x,
      z: ov ? ov.z : p.z,
      rotationY: legacyToRealAngleY(spec.x, spec.z, spec.rotationY),
    };
  },
);

function createFootprintShape(shape: FillerFootprintShape, w: number, d: number): THREE.Shape {
  const hw = w / 2;
  const hd = d / 2;
  const s = new THREE.Shape();

  switch (shape) {
    case 'l_shape': {
      const armW = w * 0.48;
      const armD = d * 0.48;
      s.moveTo(-hw, -hd);
      s.lineTo(hw, -hd);
      s.lineTo(hw, -hd + armD);
      s.lineTo(-hw + armW, -hd + armD);
      s.lineTo(-hw + armW, hd);
      s.lineTo(-hw, hd);
      s.closePath();
      return s;
    }

    case 'u_courtyard': {
      const legW = w * 0.28;
      const barD = d * 0.36;
      s.moveTo(-hw, -hd);
      s.lineTo(hw, -hd);
      s.lineTo(hw, hd);
      s.lineTo(hw - legW, hd);
      s.lineTo(hw - legW, -hd + barD);
      s.lineTo(-hw + legW, -hd + barD);
      s.lineTo(-hw + legW, hd);
      s.lineTo(-hw, hd);
      s.closePath();
      return s;
    }

    case 'h_notched': {
      const wingW = w * 0.32;
      const notchD = d * 0.28;
      s.moveTo(-hw, -hd);
      s.lineTo(-hw + wingW, -hd);
      s.lineTo(-hw + wingW, -hd + notchD);
      s.lineTo(hw - wingW, -hd + notchD);
      s.lineTo(hw - wingW, -hd);
      s.lineTo(hw, -hd);
      s.lineTo(hw, hd);
      s.lineTo(hw - wingW, hd);
      s.lineTo(hw - wingW, hd - notchD);
      s.lineTo(-hw + wingW, hd - notchD);
      s.lineTo(-hw + wingW, hd);
      s.lineTo(-hw, hd);
      s.closePath();
      return s;
    }

    case 'curved_bow': {
      s.moveTo(-hw, -hd * 0.6);
      s.quadraticCurveTo(0, -hd * 1.28, hw, -hd * 0.55);
      s.lineTo(hw, hd * 0.72);
      s.lineTo(hw * 0.2, hd);
      s.lineTo(-hw * 0.85, hd * 0.85);
      s.closePath();
      return s;
    }

    case 'chamfered_podium': {
      const cutX = w * 0.22;
      const cutZ = d * 0.24;
      s.moveTo(-hw + cutX, -hd);
      s.lineTo(hw, -hd);
      s.lineTo(hw, hd - cutZ);
      s.lineTo(hw - cutX, hd);
      s.lineTo(-hw, hd);
      s.lineTo(-hw, -hd + cutZ);
      s.closePath();
      return s;
    }

    case 'stepped_t': {
      const stemW = w * 0.56;
      const capD = d * 0.44;
      s.moveTo(-hw, -hd);
      s.lineTo(hw, -hd);
      s.lineTo(hw, -hd + capD);
      s.lineTo(stemW / 2, -hd + capD);
      s.lineTo(stemW / 2, hd);
      s.lineTo(-stemW / 2, hd);
      s.lineTo(-stemW / 2, -hd + capD);
      s.lineTo(-hw, -hd + capD);
      s.closePath();
      return s;
    }

    case 'twin_slab': {
      const waist = w * 0.14;
      const notchZ = d * 0.18;
      s.moveTo(-hw, -hd);
      s.lineTo(hw, -hd);
      s.lineTo(hw, -notchZ);
      s.lineTo(hw - waist, -notchZ);
      s.lineTo(hw - waist, notchZ);
      s.lineTo(hw, notchZ);
      s.lineTo(hw, hd);
      s.lineTo(-hw, hd);
      s.lineTo(-hw, notchZ);
      s.lineTo(-hw + waist, notchZ);
      s.lineTo(-hw + waist, -notchZ);
      s.lineTo(-hw, -notchZ);
      s.closePath();
      return s;
    }
  }
}

function resolveToneMaterial(mats: BaseMaterialPalette, tone: FillerTone): THREE.MeshStandardMaterial {
  switch (tone) {
    case 'sandstone':
      return mats.fillerSandstone;
    case 'alabaster':
      return mats.fillerAlabaster;
    case 'peach':
      return mats.peachSalmonStucco;
    case 'limestone':
    default:
      return mats.fillerLimestone;
  }
}

/**
 * Surrounding Al Nahda 2 neighborhood building fabric (13 blocks):
 * Al Dona, Ghantoot Tower, Saeed Al Thani, Saeed Tower, Dar Al Barakah,
 * Gold 2, Star Residence, Al Madar 4, Mohammad Omar Al Jabri, Al Wadi Residence, plus Street 33 T-junction wall.
 * Owns building-specific leasing banners and Al Wadi signage via `ctx.signage`.
 */
export class NeighborhoodFillerBlocksAsset extends BaseBuilding {
  readonly autoCollider = false;

  readonly meta: StreetAssetMeta = {
    id: 'neighborhood_filler_blocks',
    name: 'Adjacent Neighborhood Blocks (13 Blocks)',
    godotSlug: 'neighborhood_filler_blocks',
    street: 'street2',
    category: 'building',
    summary:
      '13 surrounding neighborhood blocks (Al Dona, Ghantoot, Saeed Al Thani, Saeed Tower, Dar Al Barakah, Gold 2, Star Residence, Al Wasl P545) with open land preserved north of Amman St.',
    position: { x: 0, y: 0, z: 0 },
    rotationY: 0,
    bounds: { x: 250, y: 48, z: 240 },
    focusCamera: { x: 138, y: 98, z: 142 },
    focusTarget: { x: 64, y: 10, z: 18 },
  };

  override getColliders(): BuildingCollider[] {
    return FILLER_BUILDING_SPECS.map((spec) => {
      const c = Math.abs(Math.cos(spec.rotationY));
      const s = Math.abs(Math.sin(spec.rotationY));
      const halfW = (c * spec.width + s * spec.depth) * 0.48;
      const halfD = (s * spec.width + c * spec.depth) * 0.48;
      return {
        id: `filler_${spec.id}`,
        minX: spec.x - halfW,
        maxX: spec.x + halfW,
        minZ: spec.z - halfD,
        maxZ: spec.z + halfD,
      };
    });
  }

  private extrudeVertical(
    ctx: SceneBuildContext,
    shape: THREE.Shape,
    height: number,
    curveSegments = 8,
  ): THREE.BufferGeometry {
    const geo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(shape, {
        depth: height,
        bevelEnabled: false,
        steps: 1,
        curveSegments,
      }),
    );
    geo.rotateX(-Math.PI / 2);
    geo.computeVertexNormals();
    return geo;
  }

  private buildDetailedPhotoTower(spec: FillerBuildingSpec, ctx: SceneBuildContext): THREE.Group {
    const mats = ctx.materials;
    const group = new THREE.Group();
    group.name = spec.id;
    group.position.set(spec.x, 0, spec.z);
    group.rotation.y = spec.rotationY;

    const w = spec.width;
    const d = spec.depth;
    const h = spec.height;
    const hw = w / 2;
    const hd = d / 2;

    if (spec.facadeStyle === 'royal_blue_arch') {
      this.addBox(ctx, group, w + 0.5, 4.4, d + 0.5, mats.kallosBrownStone, 0, 2.2, 0);
      this.addBox(ctx, group, w, h - 4.4, d, mats.jawaherSandStucco, 0, 4.4 + (h - 4.4) / 2, 0);

      const baseArchGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(2.6, 2.6, 0.4, 16, 1, false, Math.PI / 2, Math.PI),
      );
      for (const faceSign of [-1, 1]) {
        const fz = faceSign * (hd + 0.08);
        this.addBox(ctx, group, 5.2, 7.6, 0.36, mats.alNoorCobaltGlass, 0, 3.8, fz, false);
        const baseArch = new THREE.Mesh(baseArchGeo, mats.alNoorCobaltGlass);
        baseArch.rotation.x = Math.PI / 2;
        baseArch.position.set(0, 7.6, fz);
        group.add(baseArch);

        for (let f = 0; f < 5; f++) {
          const y = 9.2 + f * 3.0;
          this.addBox(ctx, group, w + 0.3, 0.45, 0.36, mats.fillerSandstone, 0, y - 0.9, fz, false);
          for (const cx of [-2.4, 0, 2.4]) {
            this.addBox(ctx, group, 1.5, 1.85, 0.24, mats.alGurgWindowBrown, cx, y + 0.2, fz, false);
          }
          for (const bx of [-7.4, -5.0, 5.0, 7.4]) {
            this.addBox(ctx, group, 1.75, 1.85, 0.24, mats.jawaherBlueGlass, bx, y + 0.2, fz, false);
          }
        }

        for (let f = 0; f < 6; f++) {
          const y = 24.2 + f * 2.9;
          this.addBox(ctx, group, 5.8, 2.35, 0.28, mats.alNoorCobaltGlass, 0, y + 0.35, fz, false);
          this.addBox(ctx, group, 3.4, 0.95, 0.85, mats.jawaherSandStucco, 0, y - 0.55, fz + faceSign * 0.28, false);
          this.addBox(ctx, group, 0.55, 2.4, 0.36, mats.jawaherSandStucco, -1.9, y + 0.35, fz + faceSign * 0.06, false);
          this.addBox(ctx, group, 0.55, 2.4, 0.36, mats.jawaherSandStucco, 1.9, y + 0.35, fz + faceSign * 0.06, false);
          for (const bx of [-7.4, -4.8, 4.8, 7.4]) {
            this.addBox(ctx, group, 1.9, 2.2, 0.26, mats.alNoorCobaltGlass, bx, y + 0.35, fz, false);
            this.addBox(ctx, group, 2.2, 0.55, 0.48, mats.jawaherSandStucco, bx, y - 0.72, fz + faceSign * 0.12, false);
          }
        }
      }

      for (const sideSign of [-1, 1]) {
        const fx = sideSign * (hw + 0.08);
        for (let f = 0; f < 11; f++) {
          const y = 6.5 + f * 3.1;
          this.addBox(ctx, group, 0.32, 0.38, d + 0.3, mats.fillerSandstone, fx, y - 0.9, 0, false);
          for (const bz of [-8.8, -5.2, -1.6, 2.0, 5.6, 9.0]) {
            this.addBox(ctx, group, 0.22, 1.7, 2.1, mats.alGurgWindowBrown, fx, y + 0.2, bz, false);
          }
        }
      }

      this.addBox(ctx, group, w + 0.7, 1.2, d + 0.7, mats.jawaherSandStucco, 0, h + 0.6, 0);
      this.addBox(ctx, group, 7.0, 2.0, d - 1.0, mats.jawaherSandStucco, 0, h + 2.0, 0);
      this.addBox(ctx, group, 4.8, 1.2, 0.35, mats.alNoorCobaltGlass, 0, h + 1.9, -hd - 0.12, false);
      for (const cx of [-hw + 1.3, hw - 1.3]) {
        for (const cz of [-hd + 1.3, hd - 1.3]) {
          this.addBox(ctx, group, 2.6, 2.2, 2.6, mats.jawaherSandStucco, cx, h + 2.1, cz);
        }
      }
      return group;
    }

    if (spec.facadeStyle === 'terracotta_niche') {
      this.addBox(ctx, group, w + 0.5, 4.4, d + 0.5, mats.kallosBrownStone, 0, 2.2, 0);
      this.addBox(ctx, group, 4.8, 3.2, 0.35, mats.trioDarkGranite, 0, 1.6, -hd - 0.26, false);
      this.addBox(ctx, group, w, h - 4.4, d, mats.damasIvoryStucco, 0, 4.4 + (h - 4.4) / 2, 0);

      const fz = -hd - 0.08;
      const curvedBalcGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(2.75, 2.75, 1.08, 18, 1, false, Math.PI / 2, Math.PI),
      );
      const curvedRailGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(2.82, 2.82, 0.22, 18, 1, false, Math.PI / 2, Math.PI),
      );
      for (let f = 0; f < 10; f++) {
        const y = 6.0 + f * 3.05;
        const balc = new THREE.Mesh(curvedBalcGeo, mats.kallosBrownStone);
        balc.position.set(0, y - 0.55, fz + 1.15);
        balc.castShadow = true;
        group.add(balc);
        const rail = new THREE.Mesh(curvedRailGeo, mats.darkSteel);
        rail.position.set(0, y + 0.18, fz + 1.15);
        group.add(rail);
        this.addBox(ctx, group, 4.2, 1.9, 0.24, mats.alGurgWindowBrown, 0, y + 0.35, fz, false);

        for (const bx of [-7.6, -4.8, 4.8, 7.6]) {
          this.addBox(ctx, group, 1.75, 1.7, 0.24, mats.alGurgWindowBrown, bx, y + 0.3, fz, false);
        }
        this.addBox(ctx, group, w + 0.25, 0.28, 0.24, mats.damasIvoryStucco, 0, y - 1.1, fz, false);
      }

      this.addBox(ctx, group, 5.6, 6.2, 0.55, mats.kallosBrownStone, 0, h - 2.6, fz - 0.12, false);
      this.addBox(ctx, group, 3.2, 5.0, 0.65, mats.trioBlueGlass, 0, h - 2.8, fz - 0.18, false);
      const nicheTopArchGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(1.6, 1.6, 0.68, 16, 1, false, Math.PI / 2, Math.PI),
      );
      const nicheTopArch = new THREE.Mesh(nicheTopArchGeo, mats.trioBlueGlass);
      nicheTopArch.rotation.x = Math.PI / 2;
      nicheTopArch.position.set(0, h - 0.3, fz - 0.18);
      group.add(nicheTopArch);

      const archCrownGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(3.0, 3.0, 0.72, 18, 1, false, Math.PI / 2, Math.PI),
      );
      const archCrown = new THREE.Mesh(archCrownGeo, mats.kallosBrownStone);
      archCrown.rotation.x = Math.PI / 2;
      archCrown.position.set(0, h + 0.45, fz - 0.12);
      group.add(archCrown);

      for (const sideSign of [-1, 1]) {
        const fx = sideSign * (hw + 0.08);
        for (let f = 0; f < 11; f++) {
          const y = 6.2 + f * 3.05;
          for (const bz of [-8.4, -4.2, 0, 4.2, 8.4]) {
            this.addBox(ctx, group, 0.22, 1.65, 2.2, mats.alGurgWindowBrown, fx, y + 0.2, bz, false);
          }
        }
      }

      this.addBox(ctx, group, w + 0.7, 1.1, d + 0.7, mats.damasIvoryStucco, 0, h + 0.55, 0);
      this.addBox(ctx, group, 6.4, 1.8, 8.0, mats.damasIvoryStucco, 0, h + 1.8, 2.5);
      return group;
    }

    if (spec.facadeStyle === 'charcoal_pergola') {
      this.addBox(ctx, group, w + 0.5, 4.0, d + 0.5, mats.trioDarkGranite, 0, 2.0, 0);
      this.addBox(ctx, group, w, h - 4.0, d, mats.fillerSandstone, 0, 4.0 + (h - 4.0) / 2, 0);

      for (const cx of [-hw + 0.9, hw - 0.9]) {
        for (const cz of [-hd + 0.9, hd - 0.9]) {
          this.addBox(ctx, group, 2.1, h + 2.6, 2.1, mats.trioDarkGranite, cx, (h + 2.6) / 2, cz);
        }
      }

      for (let f = 0; f < 10; f++) {
        const y = 6.0 + f * 3.1;
        this.addBox(ctx, group, w - 3.2, 1.55, 0.28, mats.carGlass, 0, y, -hd - 0.08, false);
        this.addBox(ctx, group, w - 2.6, 0.45, 0.65, mats.fillerLimestone, 0, y - 0.95, -hd - 0.18, false);
        this.addBox(ctx, group, 0.28, 1.55, d - 3.6, mats.carGlass, -hw - 0.08, y, 0, false);
        this.addBox(ctx, group, 0.28, 1.55, d - 3.6, mats.carGlass, hw + 0.08, y, 0, false);
      }

      this.addBox(ctx, group, w + 0.4, 1.0, 1.2, mats.trioDarkGranite, 0, h + 2.5, -hd + 0.9);
      this.addBox(ctx, group, w + 0.4, 1.0, 1.2, mats.trioDarkGranite, 0, h + 2.5, hd - 0.9);
      this.addBox(ctx, group, 1.2, 1.0, d + 0.4, mats.trioDarkGranite, -hw + 0.9, h + 2.5, 0);
      this.addBox(ctx, group, 1.2, 1.0, d + 0.4, mats.trioDarkGranite, hw - 0.9, h + 2.5, 0);
      return group;
    }

    if (spec.facadeStyle === 'modern_blue_glass') {
      this.addBox(ctx, group, w + 0.4, 5.2, d + 0.4, mats.alNoorWhiteCladding, 0, 2.6, 0);
      this.addBox(ctx, group, 4.6, 3.4, 0.3, mats.trioDarkGranite, -3.5, 1.7, -hd - 0.22, false);
      this.addBox(ctx, group, w, h - 5.2, d, mats.alNoorWhiteCladding, 0, 5.2 + (h - 5.2) / 2, 0);

      this.addBox(ctx, group, 5.6, h - 2.0, 0.36, mats.trioBlueGlass, hw - 3.4, (h + 2.0) / 2, -hd - 0.08, false);
      this.addBox(ctx, group, 0.36, h - 2.0, 6.2, mats.trioBlueGlass, hw + 0.08, (h + 2.0) / 2, -hd + 4.0, false);

      for (let f = 0; f < 11; f++) {
        const y = 6.6 + f * 3.15;
        this.addBox(ctx, group, w - 7.0, 1.6, 0.26, mats.trioBlueGlass, -3.0, y, -hd - 0.08, false);
        this.addBox(ctx, group, w - 6.2, 0.48, 1.15, mats.alNoorWhiteCladding, -3.0, y - 0.92, -hd - 0.48, false);
        this.addBox(ctx, group, w - 6.4, 0.78, 0.1, mats.damasWindowGreen, -3.0, y - 0.35, -hd - 0.98, false);

        this.addBox(ctx, group, 0.26, 1.6, d - 8.0, mats.trioBlueGlass, hw + 0.08, y, 3.4, false);
        this.addBox(ctx, group, 0.95, 0.45, d - 7.4, mats.alNoorWhiteCladding, hw + 0.38, y - 0.92, 3.4, false);
      }

      this.addBox(ctx, group, w + 0.5, 1.1, d + 0.5, mats.alNoorWhiteCladding, 0, h + 0.55, 0);
      this.addBox(ctx, group, 8.5, 2.4, 9.0, mats.alNoorSlateBand, -1.5, h + 2.2, 1.0);
      return group;
    }

    if (spec.facadeStyle === 'star_residence_arch') {
      const fz = -hd;
      const starResToLetBanner = ctx.signage.getOrCreate('star_res_to_let_banner', {
        width: 384,
        height: 112,
        roughness: 0.45,
        metalness: 0.05,
        draw: (c) => {
          c.fillStyle = '#f3f1eb';
          c.fillRect(0, 0, 384, 112);
          c.strokeStyle = '#334155';
          c.lineWidth = 6;
          c.strokeRect(5, 5, 374, 102);
          c.fillStyle = '#1e293b';
          c.font = '700 22px sans-serif';
          c.textAlign = 'center';
          c.fillText('FAMILY BUILDING DIRECT FROM OWNER', 192, 32);
          c.fillStyle = '#0f172a';
          c.font = '800 28px monospace';
          c.fillText('052 935 7182 · 050 703 4965', 192, 74);
        },
      });

      this.addBox(ctx, group, w + 0.4, 4.8, d + 0.4, mats.starResTerracotta, 0, 2.4, 0);
      this.addBox(ctx, group, w - 3.6, 3.4, 1.4, mats.trioDarkGranite, 0, 1.7, fz + 0.5, false);
      this.addBox(ctx, group, w - 4.4, 2.9, 0.2, mats.carGlass, 0, 1.65, fz - 0.14, false);
      this.addPlane(ctx, group, 5.6, 1.35, starResToLetBanner, 0, 4.15, fz - 0.24, Math.PI);

      this.addBox(ctx, group, w - 1.2, h - 4.8, d - 1.2, mats.damasIvoryStucco, 0, 4.8 + (h - 4.8) / 2, 0);

      const cornerDrumGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(2.65, 2.65, 0.92, 16, 1, false, Math.PI * 0.2, Math.PI * 1.15),
      );
      const cornerSlabGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(2.74, 2.74, 0.3, 16, 1, false, Math.PI * 0.2, Math.PI * 1.15),
      );
      const cornerGlassGeo = ctx.geometries.trackUnique(
        new THREE.CylinderGeometry(2.2, 2.2, 1.75, 14, 1, false, Math.PI * 0.25, Math.PI * 1.05),
      );

      for (let f = 0; f < 13; f++) {
        const y = 6.4 + f * 3.0;
        if (f === 5) {
          this.addBox(ctx, group, w - 2.0, 1.95, 0.3, mats.alNoorCobaltGlass, 0, y + 0.2, fz + 0.46, false);
        }

        for (const side of [-1, 1]) {
          const cx = side * (hw - 1.6);
          const cz = fz + 1.8;
          const rotY = side < 0 ? Math.PI * 0.65 : -Math.PI * 0.05;

          const balc = new THREE.Mesh(cornerDrumGeo, mats.starResTerracotta);
          balc.rotation.y = rotY;
          balc.position.set(cx, y - 0.55, cz);
          balc.castShadow = true;
          group.add(balc);

          const slab = new THREE.Mesh(cornerSlabGeo, mats.damasIvoryStucco);
          slab.rotation.y = rotY;
          slab.position.set(cx, y - 1.12, cz);
          group.add(slab);

          const cornerGlass = new THREE.Mesh(cornerGlassGeo, mats.trioBlueGlass);
          cornerGlass.rotation.y = rotY;
          cornerGlass.position.set(cx, y + 0.2, cz);
          group.add(cornerGlass);
        }

        for (const wx of [-5.8, 5.8]) {
          this.addBox(ctx, group, 1.55, 1.65, 0.24, mats.alNoorCobaltGlass, wx, y + 0.2, fz + 0.52, false);
        }

        if (f <= 4) {
          const taper = 1 - f * 0.14;
          const archW = 7.2 * taper;
          this.addBox(ctx, group, archW, 2.85, 0.55, mats.starResTerracotta, 0, y + 0.15, fz + 0.35, false);
          this.addBox(ctx, group, Math.max(1.8, archW - 2.0), 1.65, 0.68, mats.alNoorCobaltGlass, 0, y + 0.25, fz + 0.28, false);
        }
        if (f >= 6) {
          const uStep = (f - 6) / 6;
          const invW = 3.2 + Math.sin(uStep * Math.PI * 0.85) * 4.4;
          this.addBox(ctx, group, invW, 2.85, 0.55, mats.starResTerracotta, 0, y + 0.15, fz + 0.35, false);
          this.addBox(ctx, group, Math.max(1.8, invW - 1.9), 1.6, 0.68, mats.alNoorCobaltGlass, 0, y + 0.25, fz + 0.28, false);
        }

        for (const side of [-1, 1]) {
          const fx = side * (hw - 0.52);
          for (const bz of [-5.2, 0, 5.2]) {
            this.addBox(ctx, group, 0.22, 1.55, 2.2, mats.alGurgWindowBrown, fx, y + 0.15, bz, false);
          }
        }
      }

      this.addBox(ctx, group, w + 0.2, 1.2, d + 0.2, mats.damasIvoryStucco, 0, h + 0.6, 0);
      this.addBox(ctx, group, 8.2, 2.2, 1.2, mats.starResTerracotta, 0, h + 1.8, fz + 0.6);
      this.addBox(ctx, group, 4.8, 1.5, 1.3, mats.alNoorCobaltGlass, 0, h + 1.6, fz + 0.52, false);

      const compoundWall = new THREE.Group();
      compoundWall.position.set(hw + 2.6, 0, fz + 0.6);
      this.addBox(ctx, compoundWall, 5.4, 3.6, 0.55, mats.p557SandBeige, 0, 1.8, 0);
      this.addBox(ctx, compoundWall, 5.6, 0.28, 0.72, mats.damasIvoryStucco, 0, 3.7, 0);
      this.addBox(ctx, compoundWall, 2.4, 2.5, 0.18, mats.louverDoor, 0.8, 1.35, -0.32, false);
      this.addBox(ctx, compoundWall, 2.6, 0.68, 0.14, mats.chevronSign, -1.2, 1.48, -1.05, false);
      for (const px of [-2.2, -0.2]) {
        this.addBox(ctx, compoundWall, 0.1, 1.55, 0.1, mats.chromeTrim, px, 0.78, -1.05, false);
      }
      this.addBox(ctx, compoundWall, 0.08, 2.6, 0.08, mats.chromeTrim, 0.4, 1.3, -1.15, false);
      this.addBox(ctx, compoundWall, 0.55, 0.82, 0.08, mats.rtaSign, 0.4, 2.25, -1.21, false);
      group.add(compoundWall);

      return group;
    }

    if (spec.facadeStyle === 'west_taupe_oval_tower') {
      const fx = hw;
      this.addBox(ctx, group, w - 1.2, 4.2, d - 0.8, mats.p531TaupeStucco, -0.4, 2.1, 0);
      this.addBox(ctx, group, 1.6, 3.2, 5.2, mats.trioDarkGranite, fx - 0.8, 1.6, -2.5, false);
      this.addBox(ctx, group, w + 0.9, 1.35, d + 0.4, mats.p557SandBeige, 0.3, 4.65, 0);
      const ovalGeo = ctx.geometries.cylinder(0.42, 0.42, 0.26, 12);
      for (const oz of [2.4, 4.1, 5.8]) {
        const oval = new THREE.Mesh(ovalGeo, mats.trioDarkGranite);
        oval.rotation.z = Math.PI / 2;
        oval.scale.set(1.25, 1, 0.62);
        oval.position.set(fx + 0.78, 4.65, oz);
        group.add(oval);
      }

      this.addBox(ctx, group, w, h - 5.2, d, mats.p531TaupeStucco, 0, 5.2 + (h - 5.2) / 2, 0);
      this.addBox(ctx, group, w + 0.5, 0.9, d + 0.5, mats.damasIvoryStucco, 0, h + 0.45, 0);

      for (let f = 0; f < 10; f++) {
        const y = 7.0 + f * 3.05;
        for (const wz of [-1.2, 1.6]) {
          this.addBox(ctx, group, 0.22, 1.28, 2.0, mats.trioBlueGlass, fx + 0.06, y + 0.1, wz, false);
          this.addBox(ctx, group, 0.25, 1.36, 0.1, mats.damasIvoryStucco, fx + 0.08, y + 0.1, wz, false);
        }
        for (const bz of [-5.2, 5.2]) {
          this.addBox(ctx, group, 1.2, 0.32, 4.2, mats.damasIvoryStucco, fx + 0.45, y - 1.15, bz);
          this.addBox(ctx, group, 0.25, 2.05, 3.6, mats.trioDarkGranite, fx - 0.04, y - 0.05, bz, false);
          for (const ry of [-0.88, -0.58, -0.28]) {
            this.addBox(ctx, group, 0.08, 0.07, 4.1, mats.alNoorWhiteCladding, fx + 1.0, y + ry, bz, false);
          }
        }
        for (const bx of [-10.0, -6.0, -2.0, 2.0, 6.0, 10.0]) {
          this.addBox(ctx, group, 1.85, 1.32, 0.22, mats.alGurgWindowBrown, bx, y + 0.1, hd + 0.06, false);
          this.addBox(ctx, group, 2.0, 0.1, 0.26, mats.damasIvoryStucco, bx, y - 0.62, hd + 0.08, false);
        }
      }

      this.addBox(ctx, group, w - 2.0, 2.5, 0.45, mats.p557SandBeige, 1.5, 1.25, hd + 3.6);
      this.addBox(ctx, group, w - 1.8, 0.2, 0.58, mats.damasIvoryStucco, 1.5, 2.58, hd + 3.6);

      // 19A St West (-X) Facade of Al Madar 4
      const wfx = -hw;
      this.addBox(ctx, group, 1.15, 1.35, d + 0.5, mats.p557SandBeige, wfx - 0.45, 4.65, 0);
      const pyrGeo = ctx.geometries.cone(0.42, 0.34, 4);
      for (const pz of [-5.2, -3.7, -2.2, 2.2, 3.7, 5.2]) {
        const pyr = new THREE.Mesh(pyrGeo, mats.damasIvoryStucco);
        pyr.rotation.z = Math.PI / 2;
        pyr.rotation.x = Math.PI / 4;
        pyr.position.set(wfx - 1.08, 4.65, pz);
        group.add(pyr);
      }

      this.addBox(ctx, group, 0.22, 2.6, 2.5, mats.louverDoor, wfx - 0.38, 1.35, -3.2, false);
      this.addBox(ctx, group, 2.2, 3.3, 3.6, mats.trioDarkGranite, wfx + 0.6, 1.65, 2.1, false);
      for (let st = 0; st < 4; st++) {
        this.addBox(ctx, group, 0.45 + st * 0.25, 0.16, 3.2, mats.alNoorSlateBand, wfx - 0.35 - st * 0.12, 0.08 + (3 - st) * 0.16, 2.1, false);
      }
      this.addBox(ctx, group, 0.08, 0.32, 0.28, mats.alNoorCobaltGlass, wfx - 0.56, 2.15, 4.4, false);

      this.addBox(ctx, group, 0.32, h - 5.2, 2.2, mats.alGurgWindowBrown, wfx - 0.08, 5.4 + (h - 5.2) / 2, -0.4, false);
      this.addBox(ctx, group, 0.36, h - 5.2, 0.1, mats.damasIvoryStucco, wfx - 0.12, 5.4 + (h - 5.2) / 2, -0.4, false);

      for (let f = 0; f < 10; f++) {
        const y = 7.0 + f * 3.05;
        this.addBox(ctx, group, 0.36, 0.12, 2.25, mats.damasIvoryStucco, wfx - 0.12, y - 0.85, -0.4, false);
        this.addBox(ctx, group, 0.22, 1.48, 1.8, mats.alGurgWindowBrown, wfx - 0.06, y + 0.1, -3.1, false);
        for (const bz of [-5.2, 4.4]) {
          this.addBox(ctx, group, 1.15, 0.32, 3.8, mats.damasIvoryStucco, wfx - 0.42, y - 1.15, bz);
          this.addBox(ctx, group, 0.25, 2.05, 3.2, mats.trioDarkGranite, wfx + 0.04, y - 0.05, bz, false);
          for (const ry of [-0.88, -0.58, -0.28]) {
            this.addBox(ctx, group, 0.08, 0.07, 3.7, mats.alNoorWhiteCladding, wfx - 0.96, y + ry, bz, false);
          }
        }
      }

      const northGateZ = -hd - 2.3;
      this.addBox(ctx, group, 0.75, 4.5, 0.9, mats.p557SandBeige, wfx - 0.35, 2.25, northGateZ - 1.9);
      this.addBox(ctx, group, 0.75, 0.72, 4.6, mats.p557SandBeige, wfx - 0.35, 4.18, northGateZ);
      this.addBox(ctx, group, 0.14, 0.12, 3.6, mats.barrierRed, wfx + 0.45, 1.05, northGateZ, false);
      this.addBox(ctx, group, 0.16, 0.14, 1.6, mats.barrierWhite, wfx + 0.45, 1.05, northGateZ - 0.6, false);
      this.addBox(ctx, group, 0.55, 2.1, 3.2, mats.p557SandBeige, wfx - 0.35, 1.05, northGateZ - 3.8);

      const southGateZ = hd + 2.1;
      this.addBox(ctx, group, 0.82, 4.6, 4.4, mats.p557SandBeige, wfx - 0.35, 2.3, southGateZ + 3.6);
      for (const fzOff of [2.5, 3.55, 4.6]) {
        this.addBox(ctx, group, 0.45, 3.5, 0.55, mats.damasIvoryStucco, wfx - 0.72, 2.85, southGateZ + fzOff, false);
      }
      this.addBox(ctx, group, 0.75, 0.78, 4.2, mats.p557SandBeige, wfx - 0.35, 4.22, southGateZ);
      this.addBox(ctx, group, 0.14, 0.12, 3.4, mats.barrierRed, wfx + 0.45, 1.05, southGateZ, false);
      this.addBox(ctx, group, 0.16, 0.14, 1.5, mats.barrierWhite, wfx + 0.45, 1.05, southGateZ + 0.5, false);
      this.addBox(ctx, group, 0.65, 2.45, 3.4, mats.p557SandBeige, wfx - 0.35, 1.22, southGateZ + 7.2);
      this.addBox(ctx, group, 0.14, 0.72, 0.72, mats.barrierRed, wfx - 0.7, 1.38, southGateZ + 7.2, false);
      this.addBox(ctx, group, w + 1.2, 2.15, 0.42, mats.p557SandBeige, 0.4, 1.08, hd + 3.8);
      this.addBox(ctx, group, w + 1.4, 0.18, 0.54, mats.damasIvoryStucco, 0.4, 2.22, hd + 3.8, false);

      return group;
    }

    if (spec.facadeStyle === 'jabri_camel_tower') {
      const fx = hw;
      const jabriToLetSign = ctx.signage.getOrCreate('jabri_to_let_sign', {
        width: 192,
        height: 256,
        roughness: 0.45,
        metalness: 0.05,
        draw: (c) => {
          c.fillStyle = '#f5f4ef';
          c.fillRect(0, 0, 192, 256);
          c.strokeStyle = '#94a3b8';
          c.lineWidth = 4;
          c.strokeRect(4, 4, 184, 248);
          c.fillStyle = '#1e293b';
          c.font = '800 22px sans-serif';
          c.textAlign = 'center';
          c.fillText('TO LET', 96, 36);
          c.font = '700 18px sans-serif';
          c.fillText('1, 2, 3 BHK FLAT', 96, 66);
          c.fillStyle = '#b91c1c';
          c.font = '800 22px monospace';
          c.fillText('054 444 15 53', 96, 126);
          c.fillText('04 255 56 66', 96, 162);
          c.fillStyle = '#1e3a8a';
          c.font = '700 18px sans-serif';
          c.fillText('DIRECT FROM', 96, 206);
          c.fillText('OWNER', 96, 232);
        },
      });

      this.addBox(ctx, group, w + 0.2, 4.6, d + 0.2, mats.jabriGranite, 0, 2.3, 0);
      this.addBox(ctx, group, 0.22, 2.8, 3.8, mats.saeedBrownPier, fx + 0.14, 1.5, 4.2, false);
      this.addBox(ctx, group, 0.24, 2.5, 3.5, mats.louverDoor, fx + 0.18, 1.5, 4.2, false);
      this.addBox(ctx, group, 1.6, 3.3, 4.2, mats.trioDarkGranite, fx - 0.6, 1.65, -4.4, false);
      this.addBox(ctx, group, 0.16, 2.8, 3.6, mats.carGlass, fx + 0.14, 1.6, -4.4, false);
      this.addPlane(ctx, group, 1.75, 2.35, jabriToLetSign, fx + 1.18, 6.15, -6.0, Math.PI / 2);

      this.addBox(ctx, group, w, h - 4.6, d, mats.jabriCamelStucco, 0, 4.6 + (h - 4.6) / 2, 0);

      for (let f = 0; f < 12; f++) {
        const y = 6.4 + f * 2.95;
        for (const wz of [-2.4, 2.4]) {
          this.addBox(ctx, group, 0.2, 1.65, 1.85, mats.alGurgWindowBrown, fx + 0.06, y + 0.1, wz, false);
          this.addBox(ctx, group, 0.14, 1.88, 2.1, mats.damasIvoryStucco, fx + 0.02, y + 0.1, wz, false);
        }
        for (const sz of [-0.55, 0.55]) {
          this.addBox(ctx, group, 0.2, 0.62, 0.55, mats.trioDarkGranite, fx + 0.06, y + 0.25, sz, false);
        }
        for (const bz of [-6.0, 6.0]) {
          this.addBox(ctx, group, 1.25, 0.34, 3.8, mats.jabriCamelStucco, fx + 0.5, y - 1.08, bz);
          this.addBox(ctx, group, 0.12, 0.88, 3.7, mats.trioBlueGlass, fx + 1.08, y - 0.5, bz, false);
          this.addBox(ctx, group, 0.22, 1.8, 3.0, mats.alGurgWindowBrown, fx + 0.02, y + 0.1, bz, false);
        }
        for (const side of [-1, 1]) {
          const fz = side * (hd + 0.06);
          for (const wx of [-5.4, -1.8, 1.8, 5.4]) {
            this.addBox(ctx, group, 1.85, 1.5, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, fz, false);
          }
        }
      }

      this.addBox(ctx, group, w + 0.5, 0.9, d + 0.5, mats.damasIvoryStucco, 0, h + 0.45, 0);
      this.addBox(ctx, group, w * 0.42, 2.6, d * 0.42, mats.jabriCamelStucco, 0, h + 2.0, 0);

      this.addBox(ctx, group, 3.8, 2.8, 0.35, mats.trioDarkGranite, fx - 1.2, 1.4, hd + 0.2, false);
      this.addBox(ctx, group, 2.6, 0.14, 0.14, mats.barrierRed, fx - 1.0, 1.15, hd + 0.9, false);

      // 19A St West (-X) Facade of Jabri Tower
      const jWfx = -hw;
      this.addBox(ctx, group, 0.28, h - 4.4, d + 0.1, mats.p557SandBeige, jWfx - 0.04, 4.4 + (h - 4.4) / 2, 0, false);
      this.addBox(ctx, group, 0.45, 2.35, d + 2.6, mats.p557SandBeige, jWfx - 1.55, 1.18, -0.3);
      this.addBox(ctx, group, 0.58, 0.18, d + 2.8, mats.damasIvoryStucco, jWfx - 1.55, 2.42, -0.3, false);
      for (let lz = -3.8; lz <= 3.8; lz += 0.95) {
        this.addBox(ctx, group, 0.18, 2.6, 0.24, mats.trioDarkGranite, jWfx - 0.16, 3.2, lz, false);
      }

      this.addBox(ctx, group, 0.42, 14.5, 2.1, mats.darAlSahilOchreStucco, jWfx - 0.22, 11.4, -2.1);
      this.addBox(ctx, group, 0.42, 2.2, 5.8, mats.darAlSahilOchreStucco, jWfx - 0.22, 17.6, -0.2);
      this.addBox(ctx, group, 0.42, 13.8, 2.0, mats.darAlSahilOchreStucco, jWfx - 0.22, 31.2, -1.9);
      this.addBox(ctx, group, 0.42, 2.0, 5.4, mats.darAlSahilOchreStucco, jWfx - 0.22, 37.2, 0.1);

      for (const [bayY, bayH, bayZ, bayD] of [
        [11.4, 8.6, 1.1, 4.6],
        [28.8, 8.4, 1.0, 4.4],
      ]) {
        this.addBox(ctx, group, 0.32, bayH, bayD, mats.carGlass, jWfx - 0.16, bayY, bayZ, false);
        for (let mOff = -bayH / 2 + 1.4; mOff < bayH / 2; mOff += 2.8) {
          this.addBox(ctx, group, 0.36, 0.12, bayD + 0.08, mats.palmBlackSteel, jWfx - 0.2, bayY + mOff, bayZ, false);
        }
        for (const mz of [-bayD * 0.25, bayD * 0.25]) {
          this.addBox(ctx, group, 0.36, bayH + 0.06, 0.12, mats.palmBlackSteel, jWfx - 0.2, bayY, bayZ + mz, false);
        }
      }

      for (let f = 0; f < 12; f++) {
        const y = 6.2 + f * 2.95;
        if (f === 0 || f === 4 || f === 5 || f >= 10) {
          for (const wz of [-2.0, 1.0, 3.6]) {
            this.addBox(ctx, group, 0.24, 1.62, 1.85, mats.carGlass, jWfx - 0.18, y + 0.1, wz, false);
          }
        }
        for (const bz of [-5.4, 5.4]) {
          this.addBox(ctx, group, 1.15, 0.28, 3.1, mats.damasIvoryStucco, jWfx - 0.45, y - 1.06, bz);
          this.addBox(ctx, group, 0.1, 0.88, 3.0, mats.trioBlueGlass, jWfx - 0.98, y - 0.48, bz, false);
          this.addBox(ctx, group, 0.12, 0.06, 3.05, mats.chromeTrim, jWfx - 0.98, y - 0.02, bz, false);
          this.addBox(ctx, group, 0.22, 1.8, 2.5, mats.trioDarkGranite, jWfx - 0.14, y + 0.1, bz, false);
        }
      }

      return group;
    }

    if (spec.facadeStyle === 'al_wadi_residence') {
      const fx = hw;
      const alWadiSign = ctx.signage.getOrCreate('al_wadi_sign', {
        width: 512,
        height: 112,
        roughness: 0.42,
        metalness: 0.12,
        draw: (c) => {
          c.fillStyle = '#c8987b';
          c.fillRect(0, 0, 512, 112);
          c.strokeStyle = 'rgba(92, 62, 44, 0.35)';
          c.lineWidth = 3;
          c.strokeRect(3, 3, 506, 106);
          c.fillStyle = '#241f1c';
          c.font = '800 32px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('AL WADI RESIDENCE   الوادي ريزيدينس', 256, 58);
        },
      });
      const alWadiToLetSign = ctx.signage.getOrCreate('al_wadi_to_let_sign', {
        width: 192,
        height: 160,
        roughness: 0.45,
        metalness: 0.05,
        draw: (c) => {
          c.fillStyle = '#f8f6f2';
          c.fillRect(0, 0, 192, 160);
          c.fillStyle = '#b91c1c';
          c.font = '800 24px sans-serif';
          c.textAlign = 'center';
          c.fillText('TO LET  للايجار', 96, 36);
          c.font = '800 24px monospace';
          c.fillText('04-283 8358', 96, 84);
          c.fillText('050 6785053', 96, 126);
        },
      });

      this.addBox(ctx, group, w + 0.3, 4.6, d + 0.3, mats.alWadiTerracottaStone, 0, 2.3, 0);
      this.addBox(ctx, group, 1.8, 3.4, 5.4, mats.trioDarkGranite, fx - 0.65, 1.7, -3.6, false);
      this.addBox(ctx, group, 0.18, 2.9, 4.8, mats.carGlass, fx + 0.1, 1.65, -3.6, false);
      for (const mz of [0.6, 2.9]) {
        this.addBox(ctx, group, 0.22, 2.35, 1.35, mats.mashrabiyaLattice, fx + 0.18, 2.0, mz, false);
      }
      this.addPlane(ctx, group, 1.15, 0.95, alWadiToLetSign, fx + 0.22, 2.15, 4.6, Math.PI / 2);

      this.addBox(ctx, group, 1.5, 1.25, 11.4, mats.alWadiTerracottaStone, fx + 0.6, 4.45, -0.4);
      this.addPlane(ctx, group, 7.2, 1.15, alWadiSign, fx + 1.38, 4.48, -0.8, Math.PI / 2);

      this.addBox(ctx, group, 2.2, 4.2, 4.2, mats.alWadiTerracottaStone, fx - 0.6, 2.1, hd + 1.4);
      this.addBox(ctx, group, 2.0, 2.9, 2.8, mats.trioDarkGranite, fx - 0.5, 1.45, hd + 1.4, false);

      this.addBox(ctx, group, w, h - 4.6, d, mats.alWadiTerracottaStone, 0, 4.6 + (h - 4.6) / 2, 0);

      for (const gz of [-0.6, 2.0]) {
        this.addBox(ctx, group, 0.32, h - 5.6, 1.75, mats.alNoorCobaltGlass, fx + 0.14, 5.2 + (h - 5.6) / 2, gz, false);
        for (let f = 0; f < 10; f++) {
          this.addBox(ctx, group, 0.36, 0.1, 1.82, mats.chromeTrim, fx + 0.16, 6.2 + f * 3.05, gz, false);
        }
      }

      for (let f = 0; f < 10; f++) {
        const y = 6.6 + f * 3.05;
        for (const bz of [-5.2, 5.4]) {
          this.addBox(ctx, group, 1.45, 0.36, 4.2, mats.alWadiTerracottaStone, fx + 0.6, y - 1.05, bz);
          this.addBox(ctx, group, 0.12, 0.92, 4.1, mats.trioBlueGlass, fx + 1.28, y - 0.45, bz, false);
          this.addBox(ctx, group, 0.14, 0.08, 4.14, mats.chromeTrim, fx + 1.28, y + 0.02, bz, false);
          this.addBox(ctx, group, 0.22, 1.8, 3.2, mats.damasWindowGreen, fx + 0.02, y + 0.12, bz, false);
        }
        for (const side of [-1, 1]) {
          const fz = side * (hd + 0.05);
          for (const wx of [-5.2, -1.6, 2.0, 5.4]) {
            this.addBox(ctx, group, 1.8, 1.55, 0.14, mats.damasIvoryStucco, wx, y + 0.1, fz, false);
            this.addBox(ctx, group, 1.45, 1.25, 0.22, mats.alGurgWindowBrown, wx, y + 0.1, fz + side * 0.03, false);
          }
        }
      }

      this.addBox(ctx, group, w + 0.5, 0.85, d + 0.5, mats.damasIvoryStucco, 0, h + 0.42, 0);
      this.addBox(ctx, group, w * 0.4, 2.4, d * 0.4, mats.alWadiTerracottaStone, 0, h + 1.8, 0);

      // 19A St West (-X) Facade of Al Wadi Residence
      const wWfx = -hw;
      this.addBox(ctx, group, 0.26, h - 4.4, d + 0.1, mats.apricotPeachStucco, wWfx - 0.04, 4.4 + (h - 4.4) / 2, 0, false);
      this.addBox(ctx, group, 0.55, 3.85, d + 2.8, mats.p531TaupeStucco, wWfx - 0.85, 1.92, 0.4);
      this.addBox(ctx, group, 0.68, 0.22, d + 3.0, mats.damasIvoryStucco, wWfx - 0.85, 3.92, 0.4, false);
      for (const mz of [-4.2, -0.4, 3.2]) {
        this.addBox(ctx, group, 0.18, 2.15, 1.35, mats.damasIvoryStucco, wWfx - 1.1, 2.05, mz, false);
        this.addBox(ctx, group, 0.2, 1.95, 1.15, mats.mashrabiyaLattice, wWfx - 1.14, 2.05, mz, false);
      }
      this.addBox(ctx, group, 0.18, 2.45, 2.1, mats.louverDoor, wWfx - 1.12, 1.32, 6.4, false);

      for (const gz of [-1.25, 1.25]) {
        this.addBox(ctx, group, 0.32, h - 4.8, 1.55, mats.trioBlueGlass, wWfx - 0.16, 4.6 + (h - 4.8) / 2, gz, false);
      }
      this.addBox(ctx, group, 0.38, h - 4.5, 0.92, mats.apricotPeachStucco, wWfx - 0.18, 4.5 + (h - 4.5) / 2, 0, false);

      for (let f = 0; f < 11; f++) {
        const y = 6.2 + f * 3.0;
        for (const gz of [-1.25, 1.25]) {
          this.addBox(ctx, group, 0.36, 0.1, 1.62, mats.chromeTrim, wWfx - 0.18, y - 0.35, gz, false);
        }
        for (const bz of [-4.65, 4.65]) {
          this.addBox(ctx, group, 1.35, 0.3, 3.65, mats.damasIvoryStucco, wWfx - 0.58, y - 1.04, bz);
          this.addBox(ctx, group, 0.1, 0.9, 3.58, mats.emeraldBalconyGlass, wWfx - 1.2, y - 0.46, bz, false);
          this.addBox(ctx, group, 0.12, 0.06, 3.62, mats.chromeTrim, wWfx - 1.2, y + 0.0, bz, false);
          this.addBox(ctx, group, 0.22, 1.82, 2.8, mats.damasWindowGreen, wWfx - 0.1, y + 0.12, bz, false);
        }
      }

      return group;
    }

    if (spec.facadeStyle === 'al_gurg_healthhub') {
      // Al Gurg 212 Building: Amman St North face
      // + Street 24 South face
      const podH = 5.4;
      const towerH = h - podH;
      this.addBox(ctx, group, w + 0.8, podH, d + 0.8, mats.alNoorWhiteCladding, 0, podH / 2, 0);
      this.addBox(ctx, group, w, towerH, d, mats.alNoorWhiteCladding, 0, podH + towerH / 2, 0);
      this.addBox(ctx, group, w + 0.6, 1.1, d + 0.6, mats.alNoorSlateBand, 0, h + 0.55, 0);

      // Tall vertical blue-glass stairwell slots & cantilevered glass balconies on North (-z) Amman St & South (+z) Street 24 faces
      this.addBox(ctx, group, 2.8, towerH - 0.8, 0.36, mats.alNoorCobaltGlass, -5.0, podH + towerH / 2, -hd - 0.1, false);
      this.addBox(ctx, group, 2.8, towerH - 0.8, 0.36, mats.alNoorCobaltGlass, 5.0, podH + towerH / 2, -hd - 0.1, false);
      for (let f = 0; f < 10; f++) {
        const y = podH + 1.9 + f * 3.35;
        for (const bx of [-12.6, 0.0, 12.6]) {
          this.addBox(ctx, group, 6.4, 0.34, 1.25, mats.alNoorWhiteCladding, bx, y - 1.1, -hd - 0.48);
          this.addBox(ctx, group, 6.2, 0.94, 0.14, mats.trioBlueGlass, bx, y - 0.5, -hd - 1.04, false);
          this.addBox(ctx, group, 5.4, 1.85, 0.22, mats.trioBlueGlass, bx, y + 0.16, -hd - 0.04, false);

          this.addBox(ctx, group, 6.4, 0.34, 1.15, mats.alNoorWhiteCladding, bx, y - 1.1, hd + 0.44);
          this.addBox(ctx, group, 6.2, 0.94, 0.14, mats.trioBlueGlass, bx, y - 0.5, hd + 0.96, false);
          this.addBox(ctx, group, 5.4, 1.85, 0.22, mats.trioBlueGlass, bx, y + 0.16, hd + 0.04, false);
        }
        for (const bz of [-6.0, 0, 6.0]) {
          this.addBox(ctx, group, 0.24, 1.65, 3.8, mats.trioBlueGlass, -hw - 0.08, y + 0.1, bz, false);
          this.addBox(ctx, group, 0.24, 1.65, 3.8, mats.trioBlueGlass, hw + 0.08, y + 0.1, bz, false);
        }
      }

      // South (+z) Street 24 Podium: iconic long light-grey concrete utility wall with crisp white louvered shutters
      this.addBox(ctx, group, w + 0.9, 4.6, 0.65, mats.alNoorSlateBand, 0, 2.3, hd + 0.25);
      for (let lx = -13.5; lx <= 13.5; lx += 3.0) {
        this.addBox(ctx, group, 2.45, 3.25, 0.22, mats.louverDoor, lx, 1.95, hd + 0.62, false);
      }

      // Amman St (-z) Retail Strip:
      // West (-x) -> HealthHub Clinic | GRAND OUTLET | MALABAR GOLD & DIAMONDS | KALYAN JEWELLERS -> East (+x)
      const healthHubMat = ctx.signage.getOrCreate('algurg_healthhub_clinic_sign', {
        width: 512,
        height: 160,
        emissiveColor: 0xe0f2fe,
        dayEmissiveIntensity: 0.12,
        nightEmissiveIntensity: 0.85,
        draw: (c, cw, ch) => {
          c.fillStyle = '#ffffff';
          c.fillRect(0, 0, cw, ch);
          c.fillStyle = '#0284c7';
          c.fillRect(0, ch - 16, cw, 16);
          c.fillStyle = '#0369a1';
          c.font = '900 46px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('HealthHub', cw / 2, 58);
          c.fillStyle = '#0f766e';
          c.font = '700 28px serif';
          c.fillText('عيادة هيلث هب', cw / 2, 112);
        },
      });
      const grandOutletMat = ctx.signage.getOrCreate('algurg_grand_outlet_sign', {
        width: 512,
        height: 160,
        emissiveColor: 0xffe4e6,
        dayEmissiveIntensity: 0.12,
        nightEmissiveIntensity: 0.85,
        draw: (c, cw, ch) => {
          c.fillStyle = '#18181b';
          c.fillRect(0, 0, cw, ch);
          c.fillStyle = '#ef4444';
          c.fillRect(0, 0, cw, 14);
          c.fillStyle = '#ffffff';
          c.font = '900 46px sans-serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('GRAND OUTLET', cw / 2, 62);
          c.fillStyle = '#fda4af';
          c.font = '700 28px serif';
          c.fillText('جراند أوتليت', cw / 2, 114);
        },
      });
      const malabarMat = ctx.signage.getOrCreate('algurg_malabar_gold_sign', {
        width: 512,
        height: 160,
        emissiveColor: 0xfde68a,
        dayEmissiveIntensity: 0.12,
        nightEmissiveIntensity: 0.88,
        draw: (c, cw, ch) => {
          c.fillStyle = '#4c1d24';
          c.fillRect(0, 0, cw, ch);
          c.strokeStyle = '#d4af37';
          c.lineWidth = 5;
          c.strokeRect(5, 5, cw - 10, ch - 10);
          c.fillStyle = '#fcd34d';
          c.font = '800 44px serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('MALABAR', cw / 2, 58);
          c.fillStyle = '#fef3c7';
          c.font = '700 24px sans-serif';
          c.fillText('GOLD & DIAMONDS  •  مالابار', cw / 2, 114);
        },
      });
      const kalyanMat = ctx.signage.getOrCreate('algurg_kalyan_jewellers_sign', {
        width: 512,
        height: 160,
        emissiveColor: 0xfde68a,
        dayEmissiveIntensity: 0.14,
        nightEmissiveIntensity: 0.9,
        draw: (c, cw, ch) => {
          c.fillStyle = '#5c1a1b';
          c.fillRect(0, 0, cw, ch);
          c.fillStyle = '#f59e0b';
          c.fillRect(0, ch - 10, cw, 10);
          c.fillStyle = '#fde68a';
          c.font = '800 50px serif';
          c.textAlign = 'center';
          c.textBaseline = 'middle';
          c.fillText('KALYAN', cw / 2, 58);
          c.fillStyle = '#fef3c7';
          c.font = '700 30px serif';
          c.fillText('JEWELLERS  •  كاليان', cw / 2, 114);
        },
      });

      const shops: [number, number, THREE.Material, THREE.Material][] = [
        [-13.5, 8.6, healthHubMat, mats.palmInteriorGlow],
        [-4.5, 8.6, grandOutletMat, mats.trioDarkGranite],
        [4.5, 8.6, malabarMat, mats.palmInteriorGlow],
        [13.5, 8.6, kalyanMat, mats.palmInteriorGlow],
      ];
      for (const [sx, sw, signMat, winMat] of shops) {
        this.addPlane(ctx, group, sw, 1.72, signMat, sx, 4.2, -hd - 0.45, Math.PI);
        this.addBox(ctx, group, sw - 0.5, 2.95, 0.24, winMat, sx, 1.65, -hd - 0.34, false);
      }
      return group;
    }

    // Fallback 'sandstone_grid'
    this.addBox(ctx, group, w + 0.4, 3.8, d + 0.4, mats.compoundWallConcrete, 0, 1.9, 0);
    this.addBox(ctx, group, w, h - 3.8, d, mats.fillerSandstone, 0, 3.8 + (h - 3.8) / 2, 0);
    for (let f = 0; f < 9; f++) {
      const y = 6.2 + f * 3.15;
      for (const bz of [-6.0, -2.0, 2.0, 6.0]) {
        this.addBox(ctx, group, 0.24, 1.55, 1.85, mats.trioBlueGlass, hw + 0.08, y, bz, false);
      }
    }
    this.addBox(ctx, group, w + 0.6, 0.9, d + 0.6, mats.fillerLimestone, 0, h + 0.45, 0);
    return group;
  }

  private buildSingleFillerBlock(spec: FillerBuildingSpec, ctx: SceneBuildContext): THREE.Group {
    if (spec.facadeStyle && spec.facadeStyle !== 'generic') {
      return this.buildDetailedPhotoTower(spec, ctx);
    }

    const mats = ctx.materials;
    const group = new THREE.Group();
    group.name = spec.id;
    group.position.set(spec.x, 0, spec.z);
    group.rotation.y = spec.rotationY;

    const bodyMat = resolveToneMaterial(mats, spec.tone);
    const podiumH = Math.min(3.8, spec.height * 0.25);

    const podiumShape = createFootprintShape(spec.shape, spec.width + 1.0, spec.depth + 1.0);
    const podium = new THREE.Mesh(this.extrudeVertical(ctx, podiumShape, podiumH), mats.compoundWallConcrete);
    podium.receiveShadow = true;
    group.add(podium);

    const shaftH = Math.max(4, spec.height - podiumH);
    const shaftShape = createFootprintShape(spec.shape, spec.width, spec.depth);
    const shaft = new THREE.Mesh(this.extrudeVertical(ctx, shaftShape, shaftH), bodyMat);
    shaft.position.y = podiumH;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    const bandShape = createFootprintShape(spec.shape, spec.width + 0.26, spec.depth + 0.26);
    const bandGeo = this.extrudeVertical(ctx, bandShape, 0.72, 6);
    const stepY = spec.height >= 34 ? 5.6 : 4.2;
    for (let y = podiumH + 2.4; y < spec.height - 2.2; y += stepY) {
      const band = new THREE.Mesh(bandGeo, mats.fillerGlassStrip);
      band.position.y = y;
      group.add(band);
    }

    const crownShape = createFootprintShape(spec.shape, spec.width + 0.5, spec.depth + 0.5);
    const crown = new THREE.Mesh(
      this.extrudeVertical(ctx, crownShape, 0.9, 8),
      spec.blueRoofAccent ? mats.alNoorCobaltGlass : mats.alNoorWhiteCladding,
    );
    crown.position.y = spec.height;
    group.add(crown);

    const pentW = spec.width * 0.36;
    const pentD = spec.depth * 0.34;
    const pentH = spec.height >= 32 ? 2.8 : 1.7;
    this.addBox(
      ctx,
      group,
      pentW,
      pentH,
      pentD,
      spec.blueRoofAccent ? mats.trioBlueGlass : mats.fillerSlateRoof,
      0,
      spec.height + 0.9 + pentH / 2,
      0,
      false,
    );

    return group;
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;
    for (const spec of FILLER_BUILDING_SPECS) {
      group.add(this.buildSingleFillerBlock(spec, ctx));
    }

    // Low white compound wall + red-white chevron T-junction sign spanning the open gap at the end of Street 33
    const tJunctionWall = new THREE.Group();
    tJunctionWall.name = 'Street33TJunctionWall';
    const tjPos = legacyToRealXZ(1.5, 82);
    tJunctionWall.position.set(tjPos.x, 0, tjPos.z);
    tJunctionWall.rotation.y = legacyToRealAngleY(1.5, 82, 0);
    this.addBox(ctx, tJunctionWall, 19.0, 2.6, 0.45, mats.alNoorWhiteCladding, 0, 1.3, 0);
    this.addBox(ctx, tJunctionWall, 19.2, 0.25, 0.6, mats.compoundWallConcrete, 0, 2.7, 0);
    this.addBox(ctx, tJunctionWall, 3.6, 0.95, 0.14, mats.chevronSign, 0, 2.05, -0.32, false);
    group.add(tJunctionWall);
  }
}
