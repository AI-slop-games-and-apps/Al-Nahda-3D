import * as THREE from 'three';
import type { StreetMaterialLibrary } from './materials';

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
  | 'al_wadi_residence';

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

/**
 * Surrounding Al Nahda 2 neighborhood buildings and architectural facades
 * behind Palm Valley and across the open fenced lot between Hilly Tower and Jawaher Building.
 * Coordinates use scene convention: North = -Z, South = +Z, East = +X, West = -X.
 */
export const FILLER_BUILDING_SPECS: FillerBuildingSpec[] = [
  // ================= EAST NE CORNER (NEXT TO DAR AL SAHIL) =================
  {
    id: 'Al_Gurg_212_Building',
    label: 'Al Gurg 212 Building (Health Hub)',
    zone: 'east_corner',
    shape: 'curved_bow',
    x: 174,
    z: -48,
    width: 34,
    depth: 26,
    height: 42,
    rotationY: -0.42,
    tone: 'alabaster',
  },

  // ================= SOUTH OF 26 ST — FRONT ROW BEHIND CARMEL, MOSQUE, PALM VALLEY & TRIO 2 =================
  {
    id: 'Old_Lootah_Building',
    label: 'Old Lootah Building',
    zone: 'south_row1',
    shape: 'u_courtyard',
    x: 118,
    z: 96,
    width: 30,
    depth: 20,
    height: 18,
    rotationY: -0.05,
    tone: 'limestone',
  },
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

  // ================= SOUTH OF 26 ST — SECOND ROW (SAEED TOWER, DAR AL BARAKAH, BAIT ASEEL, RAZN HOUSE, GOLD 2, STAR) =================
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

  // ================= WEST SIDE OF 31 ST / EAST SIDE OF 19A ST (AL MADAR 4 -> JABRI -> AL WADI RESIDENCE) =================
  {
    id: 'Al_Wasl_West_Block',
    label: 'Al Madar 4 (#7 Long East-West Slab with Dual Driveway Portals)',
    zone: 'west_row2',
    shape: 'chamfered_podium',
    x: -78.2,
    z: -47.5,
    width: 27.0,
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

/**
 * Generates a centered 2D THREE.Shape footprint in the XY plane (later rotated -PI/2 around X
 * so local X stays X, local Y maps to -Z, and extrusion depth rises cleanly along +Y!).
 */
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
      // Signature Al Gurg 212 rounded bow facade along one side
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

function extrudeVertical(
  shape: THREE.Shape,
  height: number,
  curveSegments = 8,
): THREE.BufferGeometry {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: false,
    steps: 1,
    curveSegments,
  });
  // Rotate so extrusion along +Z becomes vertical +Y, resting flush at y = 0
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

function resolveToneMaterial(
  mats: StreetMaterialLibrary,
  tone: FillerTone,
): THREE.MeshStandardMaterial {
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

function makeBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

/**
 * Builds detailed photo-accurate facades for Ghantoot Tower (directly behind Palm Valley),
 * Al Dona Building (right corner of Street 35 / 26 St), Saeed Al Thani Building (across from Trio 2),
 * Gold 2 Building, and the 31 St sandstone grid tower visible through the Hilly Tower open gap.
 */
function buildDetailedPhotoTower(
  spec: FillerBuildingSpec,
  mats: StreetMaterialLibrary,
): THREE.Group {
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
    // Ghantoot Tower (directly behind Palm Valley Restaurant in Photo C!)
    // Warm sand-stone podium + grand double-height royal-blue arched portal + vivid cobalt-blue upper Islamic arches
    group.add(makeBox(w + 0.5, 4.4, d + 0.5, mats.kallosBrownStone, 0, 2.2, 0));
    group.add(makeBox(w, h - 4.4, d, mats.jawaherSandStucco, 0, 4.4 + (h - 4.4) / 2, 0));

    // North (-Z facing Palm Valley & 26 St!) & South (+Z) elevations
    for (const faceSign of [-1, 1]) {
      const fz = faceSign * (hd + 0.08);
      // Signature double-height royal-blue arched entrance portal at base
      group.add(makeBox(5.2, 7.6, 0.36, mats.alNoorCobaltGlass, 0, 3.8, fz, false));
      const baseArch = new THREE.Mesh(
        new THREE.CylinderGeometry(2.6, 2.6, 0.4, 16, 1, false, Math.PI / 2, Math.PI),
        mats.alNoorCobaltGlass,
      );
      baseArch.rotation.x = Math.PI / 2;
      baseArch.position.set(0, 7.6, fz);
      group.add(baseArch);

      // Lower-mid stepped beige arched window bays (floors 3-6)
      for (let f = 0; f < 5; f++) {
        const y = 9.2 + f * 3.0;
        group.add(makeBox(w + 0.3, 0.45, 0.36, mats.fillerSandstone, 0, y - 0.9, fz, false));
        // Central triple sandstone arched bays
        for (const cx of [-2.4, 0, 2.4]) {
          group.add(makeBox(1.5, 1.85, 0.24, mats.alGurgWindowBrown, cx, y + 0.2, fz, false));
        }
        // Flanking balconies & blue-tinted windows
        for (const bx of [-7.4, -5.0, 5.0, 7.4]) {
          group.add(makeBox(1.75, 1.85, 0.24, mats.jawaherBlueGlass, bx, y + 0.2, fz, false));
        }
      }

      // Upper 6 stories: Signature vibrant cobalt/royal-blue scalloped Islamic arch bays (Photo C!)
      for (let f = 0; f < 6; f++) {
        const y = 24.2 + f * 2.9;
        // Vivid royal-blue central arch zone + flanking blue arch columns
        group.add(makeBox(5.8, 2.35, 0.28, mats.alNoorCobaltGlass, 0, y + 0.35, fz, false));
        // Sandstone projecting center balcony & arch piers framing the royal blue
        group.add(makeBox(3.4, 0.95, 0.85, mats.jawaherSandStucco, 0, y - 0.55, fz + faceSign * 0.28, false));
        group.add(makeBox(0.55, 2.4, 0.36, mats.jawaherSandStucco, -1.9, y + 0.35, fz + faceSign * 0.06, false));
        group.add(makeBox(0.55, 2.4, 0.36, mats.jawaherSandStucco, 1.9, y + 0.35, fz + faceSign * 0.06, false));
        for (const bx of [-7.4, -4.8, 4.8, 7.4]) {
          group.add(makeBox(1.9, 2.2, 0.26, mats.alNoorCobaltGlass, bx, y + 0.35, fz, false));
          group.add(makeBox(2.2, 0.55, 0.48, mats.jawaherSandStucco, bx, y - 0.72, fz + faceSign * 0.12, false));
        }
      }
    }

    // West (-X facing the open Street 33 gap!) & East (+X) detailed sandstone window grids (Photo C!)
    for (const sideSign of [-1, 1]) {
      const fx = sideSign * (hw + 0.08);
      for (let f = 0; f < 11; f++) {
        const y = 6.5 + f * 3.1;
        group.add(makeBox(0.32, 0.38, d + 0.3, mats.fillerSandstone, fx, y - 0.9, 0, false));
        for (const bz of [-8.8, -5.2, -1.6, 2.0, 5.6, 9.0]) {
          group.add(makeBox(0.22, 1.7, 2.1, mats.alGurgWindowBrown, fx, y + 0.2, bz, false));
        }
      }
    }

    // Iconic 4 sandstone corner parapet turrets & stepped crenellated crown (Photo C!)
    group.add(makeBox(w + 0.7, 1.2, d + 0.7, mats.jawaherSandStucco, 0, h + 0.6, 0));
    group.add(makeBox(7.0, 2.0, d - 1.0, mats.jawaherSandStucco, 0, h + 2.0, 0));
    group.add(makeBox(4.8, 1.2, 0.35, mats.alNoorCobaltGlass, 0, h + 1.9, -hd - 0.12, false));
    for (const cx of [-hw + 1.3, hw - 1.3]) {
      for (const cz of [-hd + 1.3, hd - 1.3]) {
        group.add(makeBox(2.6, 2.2, 2.6, mats.jawaherSandStucco, cx, h + 2.1, cz));
      }
    }
    return group;
  }

  if (spec.facadeStyle === 'terracotta_niche') {
    // Al Dona Building (Photo B — right corner of Street 35 / 26 St junction!)
    // Warm sandy-gold stone ground podium + ivory body + curved terracotta-brown central balcony stack + arched terracotta crown!
    group.add(makeBox(w + 0.5, 4.4, d + 0.5, mats.kallosBrownStone, 0, 2.2, 0));
    group.add(makeBox(4.8, 3.2, 0.35, mats.trioDarkGranite, 0, 1.6, -hd - 0.26, false));
    group.add(makeBox(w, h - 4.4, d, mats.damasIvoryStucco, 0, 4.4 + (h - 4.4) / 2, 0));

    const fz = -hd - 0.08;
    // Center stack of curved/bowed TERRACOTTA-BROWN cantilevered balconies (floors 2-10 in Photo B!)
    // thetaStart=PI/2..3PI/2 spans +X -> -Z -> -X, so rotation.y=0 bows straight outward toward Street 35 (-Z)!
    const curvedBalcGeo = new THREE.CylinderGeometry(2.75, 2.75, 1.08, 18, 1, false, Math.PI / 2, Math.PI);
    const curvedRailGeo = new THREE.CylinderGeometry(2.82, 2.82, 0.22, 18, 1, false, Math.PI / 2, Math.PI);
    for (let f = 0; f < 10; f++) {
      const y = 6.0 + f * 3.05;
      // Bowed terracotta balcony projecting ~1.6m outward toward -Z (Street 35!)
      const balc = new THREE.Mesh(curvedBalcGeo, mats.kallosBrownStone);
      balc.position.set(0, y - 0.55, fz + 1.15);
      balc.castShadow = true;
      group.add(balc);
      const rail = new THREE.Mesh(curvedRailGeo, mats.darkSteel);
      rail.position.set(0, y + 0.18, fz + 1.15);
      group.add(rail);
      // Dark glazing behind curved balcony
      group.add(makeBox(4.2, 1.9, 0.24, mats.alGurgWindowBrown, 0, y + 0.35, fz, false));

      // Two clean vertical columns of bronze-framed square windows flanking each side (Photo B!)
      for (const bx of [-7.6, -4.8, 4.8, 7.6]) {
        group.add(makeBox(1.75, 1.7, 0.24, mats.alGurgWindowBrown, bx, y + 0.3, fz, false));
      }
      // Subtle ivory horizontal stringcourse
      group.add(makeBox(w + 0.25, 0.28, 0.24, mats.damasIvoryStucco, 0, y - 1.1, fz, false));
    }

    // Upper center signature tall cobalt/slate arched glass niche inside rounded terracotta-brown crown (Photo B top!)
    group.add(makeBox(5.6, 6.2, 0.55, mats.kallosBrownStone, 0, h - 2.6, fz - 0.12, false));
    group.add(makeBox(3.2, 5.0, 0.65, mats.trioBlueGlass, 0, h - 2.8, fz - 0.18, false));
    const nicheTopArch = new THREE.Mesh(
      new THREE.CylinderGeometry(1.6, 1.6, 0.68, 16, 1, false, Math.PI / 2, Math.PI),
      mats.trioBlueGlass,
    );
    nicheTopArch.rotation.x = Math.PI / 2;
    nicheTopArch.position.set(0, h - 0.3, fz - 0.18);
    group.add(nicheTopArch);

    const archCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(3.0, 3.0, 0.72, 18, 1, false, Math.PI / 2, Math.PI),
      mats.kallosBrownStone,
    );
    archCrown.rotation.x = Math.PI / 2;
    archCrown.position.set(0, h + 0.45, fz - 0.12);
    group.add(archCrown);

    // Side elevations (+X facing Street 35 gap & -X facing Ghantoot Tower) gridded square windows
    for (const sideSign of [-1, 1]) {
      const fx = sideSign * (hw + 0.08);
      for (let f = 0; f < 11; f++) {
        const y = 6.2 + f * 3.05;
        for (const bz of [-8.4, -4.2, 0, 4.2, 8.4]) {
          group.add(makeBox(0.22, 1.65, 2.2, mats.alGurgWindowBrown, fx, y + 0.2, bz, false));
        }
      }
    }

    // Stepped ivory rooftop cornice flanking the central terracotta arch
    group.add(makeBox(w + 0.7, 1.1, d + 0.7, mats.damasIvoryStucco, 0, h + 0.55, 0));
    group.add(makeBox(6.4, 1.8, 8.0, mats.damasIvoryStucco, 0, h + 1.8, 2.5));
    return group;
  }

  if (spec.facadeStyle === 'charcoal_pergola') {
    // Gold 2 Building (West of Saeed Al Thani): Warm Taupe-Cream Tower with Charcoal Corner Piers & Rooftop Pergola
    group.add(makeBox(w + 0.5, 4.0, d + 0.5, mats.trioDarkGranite, 0, 2.0, 0));
    group.add(makeBox(w, h - 4.0, d, mats.fillerSandstone, 0, 4.0 + (h - 4.0) / 2, 0));

    for (const cx of [-hw + 0.9, hw - 0.9]) {
      for (const cz of [-hd + 0.9, hd - 0.9]) {
        group.add(makeBox(2.1, h + 2.6, 2.1, mats.trioDarkGranite, cx, (h + 2.6) / 2, cz));
      }
    }

    for (let f = 0; f < 10; f++) {
      const y = 6.0 + f * 3.1;
      group.add(makeBox(w - 3.2, 1.55, 0.28, mats.carGlass, 0, y, -hd - 0.08, false));
      group.add(makeBox(w - 2.6, 0.45, 0.65, mats.fillerLimestone, 0, y - 0.95, -hd - 0.18, false));
      group.add(makeBox(0.28, 1.55, d - 3.6, mats.carGlass, -hw - 0.08, y, 0, false));
      group.add(makeBox(0.28, 1.55, d - 3.6, mats.carGlass, hw + 0.08, y, 0, false));
    }

    group.add(makeBox(w + 0.4, 1.0, 1.2, mats.trioDarkGranite, 0, h + 2.5, -hd + 0.9));
    group.add(makeBox(w + 0.4, 1.0, 1.2, mats.trioDarkGranite, 0, h + 2.5, hd - 0.9));
    group.add(makeBox(1.2, 1.0, d + 0.4, mats.trioDarkGranite, -hw + 0.9, h + 2.5, 0));
    group.add(makeBox(1.2, 1.0, d + 0.4, mats.trioDarkGranite, hw - 0.9, h + 2.5, 0));
    return group;
  }

  if (spec.facadeStyle === 'modern_blue_glass') {
    // Saeed Al Thani Building (Photo C right-center — directly across 26 St from The Trio 2!)
    // Crisp white concrete podium + bold vertical teal-blue corner glass curtain wall + stacked horizontal white balconies!
    group.add(makeBox(w + 0.4, 5.2, d + 0.4, mats.alNoorWhiteCladding, 0, 2.6, 0));
    group.add(makeBox(4.6, 3.4, 0.3, mats.trioDarkGranite, -3.5, 1.7, -hd - 0.22, false));
    group.add(makeBox(w, h - 5.2, d, mats.alNoorWhiteCladding, 0, 5.2 + (h - 5.2) / 2, 0));

    // Bold vertical reflective teal-blue glass curtain wall spine on North-East corner (facing Street 33 gap!)
    group.add(makeBox(5.6, h - 2.0, 0.36, mats.trioBlueGlass, hw - 3.4, (h + 2.0) / 2, -hd - 0.08, false));
    group.add(makeBox(0.36, h - 2.0, 6.2, mats.trioBlueGlass, hw + 0.08, (h + 2.0) / 2, -hd + 4.0, false));

    // Crisp horizontal white balcony slabs + blue-green tinted railings across 11 floors facing 26 St (-Z) & East (+X)
    for (let f = 0; f < 11; f++) {
      const y = 6.6 + f * 3.15;
      group.add(makeBox(w - 7.0, 1.6, 0.26, mats.trioBlueGlass, -3.0, y, -hd - 0.08, false));
      group.add(makeBox(w - 6.2, 0.48, 1.15, mats.alNoorWhiteCladding, -3.0, y - 0.92, -hd - 0.48, false));
      group.add(makeBox(w - 6.4, 0.78, 0.1, mats.damasWindowGreen, -3.0, y - 0.35, -hd - 0.98, false));

      // East (+X) facing the Street 33 open gap
      group.add(makeBox(0.26, 1.6, d - 8.0, mats.trioBlueGlass, hw + 0.08, y, 3.4, false));
      group.add(makeBox(0.95, 0.45, d - 7.4, mats.alNoorWhiteCladding, hw + 0.38, y - 0.92, 3.4, false));
    }

    group.add(makeBox(w + 0.5, 1.1, d + 0.5, mats.alNoorWhiteCladding, 0, h + 0.55, 0));
    group.add(makeBox(8.5, 2.4, 9.0, mats.alNoorSlateBand, -1.5, h + 2.2, 1.0));
    return group;
  }

  if (spec.facadeStyle === 'star_residence_arch') {
    // Star Residence (Dead ahead across Street 26 at the South T-junction of Street 31 — Photos 16-10-38 to 16-11-07!)
    // 16-story warm cream & terracotta-peach Islamic landmark tower with:
    // - Dark glazed ground retail lobby with "FAMILY BUILDING DIRECT FROM OWNER" leasing banner
    // - Giant central lower upright terracotta pointed-arch + upper inverted terracotta teardrop bay framing royal-blue glass windows
    // - Twin semi-circular rounded terracotta-banded corner balcony towers on NW & NE corners
    // - Low beige compound wall extending East (+X, left when facing south from 31 St!) with white louvers, RTA P post & red-white chevron barrier!
    const fz = -hd; // North face (-Z) looking straight back up Street 31!

    // Ground-floor warm terracotta-beige arcade & dark glazed retail lobby
    group.add(makeBox(w + 0.4, 4.8, d + 0.4, mats.starResTerracotta, 0, 2.4, 0));
    group.add(makeBox(w - 3.6, 3.4, 1.4, mats.trioDarkGranite, 0, 1.7, fz + 0.5, false));
    group.add(makeBox(w - 4.4, 2.9, 0.2, mats.carGlass, 0, 1.65, fz - 0.14, false));
    // Crisp white leasing banner above the central lobby entrance (Photos 16-10-59 & 16-11-07!)
    const banner = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 1.35), mats.starResToLetBanner);
    banner.rotation.y = Math.PI;
    banner.position.set(0, 4.15, fz - 0.24);
    group.add(banner);

    // Main 15-story warm cream stucco shaft
    group.add(makeBox(w - 1.2, h - 4.8, d - 1.2, mats.damasIvoryStucco, 0, 4.8 + (h - 4.8) / 2, 0));

    // Twin semi-circular rounded terracotta-banded corner balcony drums on NE (+X) and NW (-X) corners!
    const cornerDrumGeo = new THREE.CylinderGeometry(2.65, 2.65, 0.92, 16, 1, false, Math.PI * 0.2, Math.PI * 1.15);
    for (let f = 0; f < 13; f++) {
      const y = 6.4 + f * 3.0;
      const isMidBand = f === 5;

      // Continuous royal-blue horizontal glass ribbon at mid-tower belt (exact match to Photo 16-10-59!)
      if (isMidBand) {
        group.add(makeBox(w - 2.0, 1.95, 0.3, mats.alNoorCobaltGlass, 0, y + 0.2, fz + 0.46, false));
      }

      // Twin rounded corner balcony stacks (alternating warm cream slabs & terracotta solid balustrades)
      for (const side of [-1, 1]) {
        const cx = side * (hw - 1.6);
        const cz = fz + 1.8;
        const balc = new THREE.Mesh(cornerDrumGeo, mats.starResTerracotta);
        balc.rotation.y = side < 0 ? Math.PI * 0.65 : -Math.PI * 0.05;
        balc.position.set(cx, y - 0.55, cz);
        balc.castShadow = true;
        group.add(balc);

        const slab = new THREE.Mesh(
          new THREE.CylinderGeometry(2.74, 2.74, 0.3, 16, 1, false, Math.PI * 0.2, Math.PI * 1.15),
          mats.damasIvoryStucco,
        );
        slab.rotation.y = side < 0 ? Math.PI * 0.65 : -Math.PI * 0.05;
        slab.position.set(cx, y - 1.12, cz);
        group.add(slab);

        // Dark recessed glazing inside rounded corner balconies
        const cornerGlass = new THREE.Mesh(
          new THREE.CylinderGeometry(2.2, 2.2, 1.75, 14, 1, false, Math.PI * 0.25, Math.PI * 1.05),
          mats.trioBlueGlass,
        );
        cornerGlass.rotation.y = side < 0 ? Math.PI * 0.65 : -Math.PI * 0.05;
        cornerGlass.position.set(cx, y + 0.2, cz);
        group.add(cornerGlass);
      }

      // Flanking vertical columns of royal-blue square punched windows on North (-Z) face
      for (const wx of [-5.8, 5.8]) {
        group.add(makeBox(1.55, 1.65, 0.24, mats.alNoorCobaltGlass, wx, y + 0.2, fz + 0.52, false));
      }

      // Central iconic sculptural terracotta arch & inverted teardrop bay (Photos 16-10-59 & 16-11-07!)
      // Lower 5 floors (f = 0..4): upright terracotta pointed arch tapering inward as y rises
      if (f <= 4) {
        const taper = 1 - f * 0.14;
        const archW = 7.2 * taper;
        group.add(makeBox(archW, 2.85, 0.55, mats.starResTerracotta, 0, y + 0.15, fz + 0.35, false));
        group.add(makeBox(Math.max(1.8, archW - 2.0), 1.65, 0.68, mats.alNoorCobaltGlass, 0, y + 0.25, fz + 0.28, false));
      }
      // Upper 6 floors (f = 6..12): inverted terracotta teardrop / amphora arch widening upward toward crown!
      if (f >= 6) {
        const uStep = (f - 6) / 6;
        const invW = 3.2 + Math.sin(uStep * Math.PI * 0.85) * 4.4;
        group.add(makeBox(invW, 2.85, 0.55, mats.starResTerracotta, 0, y + 0.15, fz + 0.35, false));
        group.add(makeBox(Math.max(1.8, invW - 1.9), 1.6, 0.68, mats.alNoorCobaltGlass, 0, y + 0.25, fz + 0.28, false));
      }

      // Side elevations (+X & -X) gridded punched windows
      for (const side of [-1, 1]) {
        const fx = side * (hw - 0.52);
        for (const bz of [-5.2, 0, 5.2]) {
          group.add(makeBox(0.22, 1.55, 2.2, mats.alGurgWindowBrown, fx, y + 0.15, bz, false));
        }
      }
    }

    // Ornate scalloped terracotta-and-cream rooftop crown & twin corner finials
    group.add(makeBox(w + 0.2, 1.2, d + 0.2, mats.damasIvoryStucco, 0, h + 0.6, 0));
    group.add(makeBox(8.2, 2.2, 1.2, mats.starResTerracotta, 0, h + 1.8, fz + 0.6));
    group.add(makeBox(4.8, 1.5, 1.3, mats.alNoorCobaltGlass, 0, h + 1.6, fz + 0.52, false));

    // Low beige compound wall extending East (+X, bridging the 5m gap between Star Residence and Gold 2 Building — Photos 16-10-59 & 16-11-07!)
    // Includes white louvered utility doors + red-white T-junction chevron barrier + RTA parking post!
    const compoundWall = new THREE.Group();
    compoundWall.position.set(hw + 2.6, 0, fz + 0.6);
    compoundWall.add(makeBox(5.4, 3.6, 0.55, mats.p557SandBeige, 0, 1.8, 0));
    compoundWall.add(makeBox(5.6, 0.28, 0.72, mats.damasIvoryStucco, 0, 3.7, 0));
    // White louvered utility doors built into the compound wall
    compoundWall.add(makeBox(2.4, 2.5, 0.18, mats.louverDoor, 0.8, 1.35, -0.32, false));
    // Red-and-white chevron barrier standing right in front of the wall facing Street 31
    compoundWall.add(makeBox(2.6, 0.68, 0.14, mats.chevronSign, -1.2, 1.48, -1.05, false));
    for (const px of [-2.2, -0.2]) {
      compoundWall.add(makeBox(0.1, 1.55, 0.1, mats.chromeTrim, px, 0.78, -1.05, false));
    }
    // Blue RTA parking sign post standing beside chevron
    compoundWall.add(makeBox(0.08, 2.6, 0.08, mats.chromeTrim, 0.4, 1.3, -1.15, false));
    compoundWall.add(makeBox(0.55, 0.82, 0.08, mats.rtaSign, 0.4, 2.25, -1.21, false));
    group.add(compoundWall);

    return group;
  }

  // 'west_taupe_oval_tower' — 12-story Warm Taupe-Beige Tower with 3 Oval Podium Cutouts & White-Bar Balconies (Photos 18-40-08 & 18-40-17!)
  if (spec.facadeStyle === 'west_taupe_oval_tower') {
    const fx = hw; // East face overlooking Street 31!
    // Ground recessed parking & retail podium + cantilevered 1st-floor cornice with 3 dark elliptical cutouts ("000")
    group.add(makeBox(w - 1.2, 4.2, d - 0.8, mats.p531TaupeStucco, -0.4, 2.1, 0));
    group.add(makeBox(1.6, 3.2, 5.2, mats.trioDarkGranite, fx - 0.8, 1.6, -2.5, false));
    // Projecting 1st-floor slab + 3 elliptical oval cutouts on the South-East corner (Photo 18-40-17!)
    group.add(makeBox(w + 0.9, 1.35, d + 0.4, mats.p557SandBeige, 0.3, 4.65, 0));
    for (const oz of [2.4, 4.1, 5.8]) {
      const oval = new THREE.Mesh(
        new THREE.CylinderGeometry(0.42, 0.42, 0.26, 12),
        mats.trioDarkGranite,
      );
      oval.rotation.z = Math.PI / 2;
      oval.scale.set(1.25, 1, 0.62);
      oval.position.set(fx + 0.78, 4.65, oz);
      group.add(oval);
    }

    // Main 11-story warm taupe-beige shaft
    group.add(makeBox(w, h - 5.2, d, mats.p531TaupeStucco, 0, 5.2 + (h - 5.2) / 2, 0));
    // Crisp top parapet cornice
    group.add(makeBox(w + 0.5, 0.9, d + 0.5, mats.damasIvoryStucco, 0, h + 0.45, 0));

    // 10 upper residential floors facing Street 31 (+X):
    // Stacked white-horizontal-bar corner balconies on north & south flanks + paired horizontal blue windows in center!
    for (let f = 0; f < 10; f++) {
      const y = 7.0 + f * 3.05;
      // Central paired horizontal windows + small square service windows
      for (const wz of [-1.2, 1.6]) {
        group.add(makeBox(0.22, 1.28, 2.0, mats.trioBlueGlass, fx + 0.06, y + 0.1, wz, false));
        group.add(makeBox(0.25, 1.36, 0.1, mats.damasIvoryStucco, fx + 0.08, y + 0.1, wz, false));
      }
      // North & South recessed corner balconies with crisp white horizontal bar railings!
      for (const bz of [-5.2, 5.2]) {
        group.add(makeBox(1.2, 0.32, 4.2, mats.damasIvoryStucco, fx + 0.45, y - 1.15, bz));
        group.add(makeBox(0.25, 2.05, 3.6, mats.trioDarkGranite, fx - 0.04, y - 0.05, bz, false));
        for (const ry of [-0.88, -0.58, -0.28]) {
          group.add(makeBox(0.08, 0.07, 4.1, mats.alNoorWhiteCladding, fx + 1.0, y + ry, bz, false));
        }
      }
      // Long South flank (-hw..+hw overlooking the wide open gravel parking lot — Photos 20-04-27 & 20-04-22!)
      for (const bx of [-10.0, -6.0, -2.0, 2.0, 6.0, 10.0]) {
        group.add(makeBox(1.85, 1.32, 0.22, mats.alGurgWindowBrown, bx, y + 0.1, hd + 0.06, false));
        group.add(makeBox(2.0, 0.1, 0.26, mats.damasIvoryStucco, bx, y - 0.62, hd + 0.08, false));
      }
    }

    // Long tan perimeter wall running East along the South side of Al Madar 4 bordering the open gravel parking lot (Photo 20-04-27 left!)
    group.add(makeBox(w - 2.0, 2.5, 0.45, mats.p557SandBeige, 1.5, 1.25, hd + 3.6));
    group.add(makeBox(w - 1.8, 0.2, 0.58, mats.damasIvoryStucco, 1.5, 2.58, hd + 3.6));

    // === 19A ST WEST (-X) FACADE OF AL MADAR 4 (#7 — Photos 20-04-44, 20-04-40 & 20-04-34!) ===
    const wfx = -hw;
    // Projecting West 1st-floor cornice beam with signature protruding pyramidal/diamond stone bosses (3 left + 3 right — Photo 20-04-40!)
    group.add(makeBox(1.15, 1.35, d + 0.5, mats.p557SandBeige, wfx - 0.45, 4.65, 0));
    const pyrGeo = new THREE.ConeGeometry(0.42, 0.34, 4);
    for (const pz of [-5.2, -3.7, -2.2, 2.2, 3.7, 5.2]) {
      const pyr = new THREE.Mesh(pyrGeo, mats.damasIvoryStucco);
      pyr.rotation.z = Math.PI / 2;
      pyr.rotation.x = Math.PI / 4;
      pyr.position.set(wfx - 1.08, 4.65, pz);
      group.add(pyr);
    }

    // Ground floor: White double louvered utility doors (left) + recessed dark-marble stepped entrance stairs with blue "#7" plaque (right — Photo 20-04-40!)
    group.add(makeBox(0.22, 2.6, 2.5, mats.louverDoor, wfx - 0.38, 1.35, -3.2, false));
    group.add(makeBox(2.2, 3.3, 3.6, mats.trioDarkGranite, wfx + 0.6, 1.65, 2.1, false));
    for (let st = 0; st < 4; st++) {
      group.add(makeBox(0.45 + st * 0.25, 0.16, 3.2, mats.alNoorSlateBand, wfx - 0.35 - st * 0.12, 0.08 + (3 - st) * 0.16, 2.1, false));
    }
    // Signature small blue "#7" plaque on South entrance pier
    group.add(makeBox(0.08, 0.32, 0.28, mats.alNoorCobaltGlass, wfx - 0.56, 2.15, 4.4, false));

    // Tall central vertical dark-framed gridded glass stairwell shaft rising up 19A St face (Photo 20-04-40!)
    group.add(makeBox(0.32, h - 5.2, 2.2, mats.alGurgWindowBrown, wfx - 0.08, 5.4 + (h - 5.2) / 2, -0.4, false));
    group.add(makeBox(0.36, h - 5.2, 0.1, mats.damasIvoryStucco, wfx - 0.12, 5.4 + (h - 5.2) / 2, -0.4, false));

    // 10 upper floors facing 19A St (-X): horizontal mullions across stairwell + flanking dark-framed windows & white-horizontal-bar corner balconies
    for (let f = 0; f < 10; f++) {
      const y = 7.0 + f * 3.05;
      group.add(makeBox(0.36, 0.12, 2.25, mats.damasIvoryStucco, wfx - 0.12, y - 0.85, -0.4, false));
      group.add(makeBox(0.22, 1.48, 1.8, mats.alGurgWindowBrown, wfx - 0.06, y + 0.1, -3.1, false));
      for (const bz of [-5.2, 4.4]) {
        group.add(makeBox(1.15, 0.32, 3.8, mats.damasIvoryStucco, wfx - 0.42, y - 1.15, bz));
        group.add(makeBox(0.25, 2.05, 3.2, mats.trioDarkGranite, wfx + 0.04, y - 0.05, bz, false));
        for (const ry of [-0.88, -0.58, -0.28]) {
          group.add(makeBox(0.08, 0.07, 3.7, mats.alNoorWhiteCladding, wfx - 0.96, y + ry, bz, false));
        }
      }
    }

    // === NORTH DRIVEWAY PORTAL ARCHWAY & RED-WHITE BOOM GATE (Between Smart Cut & Al Madar 4 — Photo 20-04-44!) ===
    const northGateZ = -hd - 2.3;
    group.add(makeBox(0.75, 4.5, 0.9, mats.p557SandBeige, wfx - 0.35, 2.25, northGateZ - 1.9));
    group.add(makeBox(0.75, 0.72, 4.6, mats.p557SandBeige, wfx - 0.35, 4.18, northGateZ));
    group.add(makeBox(0.14, 0.12, 3.6, mats.barrierRed, wfx + 0.45, 1.05, northGateZ, false));
    group.add(makeBox(0.16, 0.14, 1.6, mats.barrierWhite, wfx + 0.45, 1.05, northGateZ - 0.6, false));
    // Low tan compound wall extending North toward Smart Cut
    group.add(makeBox(0.55, 2.1, 3.2, mats.p557SandBeige, wfx - 0.35, 1.05, northGateZ - 3.8));

    // === SOUTH DRIVEWAY PORTAL ARCHWAY, 3-FIN VERTICAL PILASTER WALL & FIRE-HOSE BOX (Photo 20-04-34!) ===
    const southGateZ = hd + 2.1;
    // Tall sand-tan gateway pier with 3 recessed vertical fin pilasters flanking the South driveway!
    group.add(makeBox(0.82, 4.6, 4.4, mats.p557SandBeige, wfx - 0.35, 2.3, southGateZ + 3.6));
    for (const fzOff of [2.5, 3.55, 4.6]) {
      group.add(makeBox(0.45, 3.5, 0.55, mats.damasIvoryStucco, wfx - 0.72, 2.85, southGateZ + fzOff, false));
    }
    // Overhead portal lintel bridging from Al Madar 4 South wall to the 3-fin pier
    group.add(makeBox(0.75, 0.78, 4.2, mats.p557SandBeige, wfx - 0.35, 4.22, southGateZ));
    // Striped red-white driveway boom barrier inside South portal
    group.add(makeBox(0.14, 0.12, 3.4, mats.barrierRed, wfx + 0.45, 1.05, southGateZ, false));
    group.add(makeBox(0.16, 0.14, 1.5, mats.barrierWhite, wfx + 0.45, 1.05, southGateZ + 0.5, false));
    // Lower tan wing wall with recessed red fire-hose cabinet box bordering the open gravel parking lot
    group.add(makeBox(0.65, 2.45, 3.4, mats.p557SandBeige, wfx - 0.35, 1.22, southGateZ + 7.2));
    group.add(makeBox(0.14, 0.72, 0.72, mats.barrierRed, wfx - 0.7, 1.38, southGateZ + 7.2, false));
    // Continuous low tan perimeter compound wall running East along the north edge of the open gravel lot
    group.add(makeBox(w + 1.2, 2.15, 0.42, mats.p557SandBeige, 0.4, 1.08, hd + 3.8));
    group.add(makeBox(w + 1.4, 0.18, 0.54, mats.damasIvoryStucco, 0.4, 2.22, hd + 3.8, false));

    return group;
  }

  // 'jabri_camel_tower' — 14-Story Mohammad Omar Al Jabri Building (Warm Camel-Tan + Speckled Banded Granite Base — Photos 18-40-56 & 18-41-07!)
  if (spec.facadeStyle === 'jabri_camel_tower') {
    const fx = hw; // East face overlooking Street 31!
    // Ground floor: rich speckled brown-gold & charcoal banded polished granite cladding (Photo 18-41-07!)
    group.add(makeBox(w + 0.2, 4.6, d + 0.2, mats.jabriGranite, 0, 2.3, 0));
    // Dark brown louvered double utility doors ("SS 18576") + recessed dark residential lobby on East (+X) face
    group.add(makeBox(0.22, 2.8, 3.8, mats.saeedBrownPier, fx + 0.14, 1.5, 4.2, false));
    group.add(makeBox(0.24, 2.5, 3.5, mats.louverDoor, fx + 0.18, 1.5, 4.2, false));
    // Dark recessed residential lobby on NE half + white vertical "TO LET 1, 2, 3 BHK FLAT · 054 444 15 53" banner hung cleanly on outer 2nd-floor balcony face (Photo 18-40-56!)
    group.add(makeBox(1.6, 3.3, 4.2, mats.trioDarkGranite, fx - 0.6, 1.65, -4.4, false));
    group.add(makeBox(0.16, 2.8, 3.6, mats.carGlass, fx + 0.14, 1.6, -4.4, false));
    const toLetPlane = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 2.35), mats.jabriToLetSign);
    toLetPlane.rotation.y = Math.PI / 2;
    toLetPlane.position.set(fx + 1.18, 6.15, -6.0);
    group.add(toLetPlane);

    // Main 13-story warm camel-tan / sandy-ochre tower shaft
    group.add(makeBox(w, h - 4.6, d, mats.jabriCamelStucco, 0, 4.6 + (h - 4.6) / 2, 0));

    // Twin central recessed vertical dark-brown window spines + cream-framed dark square windows + glass corner balconies
    for (let f = 0; f < 12; f++) {
      const y = 6.4 + f * 2.95;
      // Twin dark-brown vertical window recesses flanking center
      for (const wz of [-2.4, 2.4]) {
        group.add(makeBox(0.2, 1.65, 1.85, mats.alGurgWindowBrown, fx + 0.06, y + 0.1, wz, false));
        // Crisp light-cream window trim border (signature detail in Photo 18-41-07!)
        group.add(makeBox(0.14, 1.88, 2.1, mats.damasIvoryStucco, fx + 0.02, y + 0.1, wz, false));
      }
      // Small paired service vents along center spine
      for (const sz of [-0.55, 0.55]) {
        group.add(makeBox(0.2, 0.62, 0.55, mats.trioDarkGranite, fx + 0.06, y + 0.25, sz, false));
      }
      // Flanking NE & SE glass-railed balconies
      for (const bz of [-6.0, 6.0]) {
        group.add(makeBox(1.25, 0.34, 3.8, mats.jabriCamelStucco, fx + 0.5, y - 1.08, bz));
        group.add(makeBox(0.12, 0.88, 3.7, mats.trioBlueGlass, fx + 1.08, y - 0.5, bz, false));
        group.add(makeBox(0.22, 1.8, 3.0, mats.alGurgWindowBrown, fx + 0.02, y + 0.1, bz, false));
      }
      // North (-Z) & South (+Z) flank gridded windows
      for (const side of [-1, 1]) {
        const fz = side * (hd + 0.06);
        for (const wx of [-5.4, -1.8, 1.8, 5.4]) {
          group.add(makeBox(1.85, 1.5, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, fz, false));
        }
      }
    }

    // Stepped camel parapet & penthouse
    group.add(makeBox(w + 0.5, 0.9, d + 0.5, mats.damasIvoryStucco, 0, h + 0.45, 0));
    group.add(makeBox(w * 0.42, 2.6, d * 0.42, mats.jabriCamelStucco, 0, h + 2.0, 0));

    // South underground garage entrance with red-white boom barrier separating Jabri & Al Wadi (Photo 18-41-07!)
    group.add(makeBox(3.8, 2.8, 0.35, mats.trioDarkGranite, fx - 1.2, 1.4, hd + 0.2, false));
    group.add(makeBox(2.6, 0.14, 0.14, mats.barrierRed, fx - 1.0, 1.15, hd + 0.9, false));

    // === 19A ST WEST (-X) FACADE OF JABRI TOWER: ASYMMETRIC OCHRE-GOLD L-BANDS & DARK SMOKY-GLASS BAYS ===
    const jWfx = -hw;
    // Smooth warm sand-cream front architectural cladding panel on 19A St face
    group.add(makeBox(0.28, h - 4.4, d + 0.1, mats.p557SandBeige, jWfx - 0.04, 4.4 + (h - 4.4) / 2, 0, false));
    // Clean low warm-tan perimeter compound wall & front gravel setback apron along 19A St
    group.add(makeBox(0.45, 2.35, d + 2.6, mats.p557SandBeige, jWfx - 1.55, 1.18, -0.3));
    group.add(makeBox(0.58, 0.18, d + 2.8, mats.damasIvoryStucco, jWfx - 1.55, 2.42, -0.3, false));
    // Vertical louvered ground bays tucked behind compound wall
    for (let lz = -3.8; lz <= 3.8; lz += 0.95) {
      group.add(makeBox(0.18, 2.6, 0.24, mats.trioDarkGranite, jWfx - 0.16, 3.2, lz, false));
    }

    // SIGNATURE ASYMMETRIC OCHRE-GOLD / MUSTARD-AMBER L-SHAPED & STEPPED VERTICAL CLADDING BANDS!
    // Lower L-band wrapping floors 1..5 along north-center & bridging horizontally across floor 5
    group.add(makeBox(0.42, 14.5, 2.1, mats.darAlSahilOchreStucco, jWfx - 0.22, 11.4, -2.1));
    group.add(makeBox(0.42, 2.2, 5.8, mats.darAlSahilOchreStucco, jWfx - 0.22, 17.6, -0.2));
    // Upper stepped ochre-gold band wrapping floors 7..11
    group.add(makeBox(0.42, 13.8, 2.0, mats.darAlSahilOchreStucco, jWfx - 0.22, 31.2, -1.9));
    group.add(makeBox(0.42, 2.0, 5.4, mats.darAlSahilOchreStucco, jWfx - 0.22, 37.2, 0.1));

    // Two bold multi-story dark smoky-charcoal reflective glass curtain bays tucked into the ochre-gold frames!
    for (const [bayY, bayH, bayZ, bayD] of [
      [11.4, 8.6, 1.1, 4.6],
      [28.8, 8.4, 1.0, 4.4],
    ]) {
      group.add(makeBox(0.32, bayH, bayD, mats.carGlass, jWfx - 0.16, bayY, bayZ, false));
      // Crisp charcoal mullions subdividing each multi-story dark glass curtain block
      for (let mOff = -bayH / 2 + 1.4; mOff < bayH / 2; mOff += 2.8) {
        group.add(makeBox(0.36, 0.12, bayD + 0.08, mats.palmBlackSteel, jWfx - 0.2, bayY + mOff, bayZ, false));
      }
      for (const mz of [-bayD * 0.25, bayD * 0.25]) {
        group.add(makeBox(0.36, bayH + 0.06, 0.12, mats.palmBlackSteel, jWfx - 0.2, bayY, bayZ + mz, false));
      }
    }

    // Rhythmic dark punched windows & recessed smoky-glass corner balconies along North (-5.4) & South (+5.4) corners
    for (let f = 0; f < 12; f++) {
      const y = 6.2 + f * 2.95;
      // Central punched dark windows where not covered by multi-story curtain glass
      if (f === 0 || f === 4 || f === 5 || f >= 10) {
        for (const wz of [-2.0, 1.0, 3.6]) {
          group.add(makeBox(0.24, 1.62, 1.85, mats.carGlass, jWfx - 0.18, y + 0.1, wz, false));
        }
      }
      // Flanking NW & SW recessed corner glass balconies
      for (const bz of [-5.4, 5.4]) {
        group.add(makeBox(1.15, 0.28, 3.1, mats.damasIvoryStucco, jWfx - 0.45, y - 1.06, bz));
        group.add(makeBox(0.1, 0.88, 3.0, mats.trioBlueGlass, jWfx - 0.98, y - 0.48, bz, false));
        group.add(makeBox(0.12, 0.06, 3.05, mats.chromeTrim, jWfx - 0.98, y - 0.02, bz, false));
        group.add(makeBox(0.22, 1.8, 2.5, mats.trioDarkGranite, jWfx - 0.14, y + 0.1, bz, false));
      }
    }

    return group;
  }

  // 'al_wadi_residence' — 12-Story Al Wadi Residence (Rich Grooved Terracotta Stone, Twin Reflective Glass Shafts & Signage — Photos 18-41-10 to 18-41-20!)
  if (spec.facadeStyle === 'al_wadi_residence') {
    const fx = hw; // East face overlooking Street 31!
    // Ground-floor grooved warm terracotta-stone podium (4.6m tall)
    group.add(makeBox(w + 0.3, 4.6, d + 0.3, mats.alWadiTerracottaStone, 0, 2.3, 0));
    // Dark recessed residential lobby on NE half + twin white Mashrabiya lattice window panels + red/white TO LET sign!
    group.add(makeBox(1.8, 3.4, 5.4, mats.trioDarkGranite, fx - 0.65, 1.7, -3.6, false));
    group.add(makeBox(0.18, 2.9, 4.8, mats.carGlass, fx + 0.1, 1.65, -3.6, false));
    for (const mz of [0.6, 2.9]) {
      group.add(makeBox(0.22, 2.35, 1.35, mats.mashrabiyaLattice, fx + 0.18, 2.0, mz, false));
    }
    const awToLet = new THREE.Mesh(new THREE.PlaneGeometry(1.15, 0.95), mats.alWadiToLetSign);
    awToLet.rotation.y = Math.PI / 2;
    awToLet.position.set(fx + 0.22, 2.15, 4.6);
    group.add(awToLet);

    // Projecting warm terracotta entrance canopy with raised "AL WADI RESIDENCE · الوادي ريزيدينس" fascia sign!
    group.add(makeBox(1.5, 1.25, 11.4, mats.alWadiTerracottaStone, fx + 0.6, 4.45, -0.4));
    const awSign = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.15), mats.alWadiSign);
    awSign.rotation.y = Math.PI / 2;
    awSign.position.set(fx + 1.38, 4.48, -0.8);
    group.add(awSign);

    // South ground garage/service wall portal linking toward the Peach Curved-Balcony Building (Photo 18-41-20!)
    group.add(makeBox(2.2, 4.2, 4.2, mats.alWadiTerracottaStone, fx - 0.6, 2.1, hd + 1.4));
    group.add(makeBox(2.0, 2.9, 2.8, mats.trioDarkGranite, fx - 0.5, 1.45, hd + 1.4, false));

    // Main 11-story warm grooved terracotta-brown residential shaft
    group.add(makeBox(w, h - 4.6, d, mats.alWadiTerracottaStone, 0, 4.6 + (h - 4.6) / 2, 0));

    // SIGNATURE FEATURE: Twin full-height vertical reflective blue-glass stairwell shafts down the center-east face (Photos 18-41-15 & 18-41-20!)
    for (const gz of [-0.6, 2.0]) {
      group.add(makeBox(0.32, h - 5.6, 1.75, mats.alNoorCobaltGlass, fx + 0.14, 5.2 + (h - 5.6) / 2, gz, false));
      // Horizontal chrome glass-curtain mullions every floor
      for (let f = 0; f < 10; f++) {
        group.add(makeBox(0.36, 0.1, 1.82, mats.chromeTrim, fx + 0.16, 6.2 + f * 3.05, gz, false));
      }
    }

    // 10 upper floors: reflective blue-glass cantilevered corner balconies (NE & SE) + cream-trimmed windows on flanks
    for (let f = 0; f < 10; f++) {
      const y = 6.6 + f * 3.05;
      for (const bz of [-5.2, 5.4]) {
        group.add(makeBox(1.45, 0.36, 4.2, mats.alWadiTerracottaStone, fx + 0.6, y - 1.05, bz));
        group.add(makeBox(0.12, 0.92, 4.1, mats.trioBlueGlass, fx + 1.28, y - 0.45, bz, false));
        group.add(makeBox(0.14, 0.08, 4.14, mats.chromeTrim, fx + 1.28, y + 0.02, bz, false));
        group.add(makeBox(0.22, 1.8, 3.2, mats.damasWindowGreen, fx + 0.02, y + 0.12, bz, false));
      }
      // North (-Z) & South (+Z) flank windows with crisp cream frames (Photo 18-41-10!)
      for (const side of [-1, 1]) {
        const fz = side * (hd + 0.05);
        for (const wx of [-5.2, -1.6, 2.0, 5.4]) {
          group.add(makeBox(1.8, 1.55, 0.14, mats.damasIvoryStucco, wx, y + 0.1, fz, false));
          group.add(makeBox(1.45, 1.25, 0.22, mats.alGurgWindowBrown, wx, y + 0.1, fz + side * 0.03, false));
        }
      }
    }

    // Clean top cornice & mechanical core
    group.add(makeBox(w + 0.5, 0.85, d + 0.5, mats.damasIvoryStucco, 0, h + 0.42, 0));
    group.add(makeBox(w * 0.4, 2.4, d * 0.4, mats.alWadiTerracottaStone, 0, h + 1.8, 0));

    // === 19A ST WEST (-X) FACADE OF AL WADI RESIDENCE: SLIM PEACH-TAN TOWER WITH TWIN VERTICAL GLASS SPINE ===
    const wWfx = -hw;
    // Warm sunlit peach-sand architectural cladding panel on slim West face
    group.add(makeBox(0.26, h - 4.4, d + 0.1, mats.apricotPeachStucco, wWfx - 0.04, 4.4 + (h - 4.4) / 2, 0, false));
    // Tall solid taupe-tan ground podium wall spanning slightly wider than shaft with 3 ornate white-framed Mashrabiya grilles & South white double doors
    group.add(makeBox(0.55, 3.85, d + 2.8, mats.p531TaupeStucco, wWfx - 0.85, 1.92, 0.4));
    group.add(makeBox(0.68, 0.22, d + 3.0, mats.damasIvoryStucco, wWfx - 0.85, 3.92, 0.4, false));
    for (const mz of [-4.2, -0.4, 3.2]) {
      group.add(makeBox(0.18, 2.15, 1.35, mats.damasIvoryStucco, wWfx - 1.1, 2.05, mz, false));
      group.add(makeBox(0.2, 1.95, 1.15, mats.mashrabiyaLattice, wWfx - 1.14, 2.05, mz, false));
    }
    // White double louvered utility doors on far South edge of podium wall
    group.add(makeBox(0.18, 2.45, 2.1, mats.louverDoor, wWfx - 1.12, 1.32, 6.4, false));

    // SIGNATURE TWIN FULL-HEIGHT VERTICAL TEAL-BLUE REFLECTIVE GLASS CURTAIN STRIPS down dead center!
    for (const gz of [-1.25, 1.25]) {
      group.add(makeBox(0.32, h - 4.8, 1.55, mats.trioBlueGlass, wWfx - 0.16, 4.6 + (h - 4.8) / 2, gz, false));
    }
    // Slim central peach-tan vertical divider pier between the twin glass strips
    group.add(makeBox(0.38, h - 4.5, 0.92, mats.apricotPeachStucco, wWfx - 0.18, 4.5 + (h - 4.5) / 2, 0, false));

    // 11 stacked upper residential floors: horizontal glass mullions + symmetrical cantilevered emerald-glass corner balconies
    for (let f = 0; f < 11; f++) {
      const y = 6.2 + f * 3.0;
      for (const gz of [-1.25, 1.25]) {
        group.add(makeBox(0.36, 0.1, 1.62, mats.chromeTrim, wWfx - 0.18, y - 0.35, gz, false));
      }
      for (const bz of [-4.65, 4.65]) {
        group.add(makeBox(1.35, 0.3, 3.65, mats.damasIvoryStucco, wWfx - 0.58, y - 1.04, bz));
        group.add(makeBox(0.1, 0.9, 3.58, mats.emeraldBalconyGlass, wWfx - 1.2, y - 0.46, bz, false));
        group.add(makeBox(0.12, 0.06, 3.62, mats.chromeTrim, wWfx - 1.2, y + 0.0, bz, false));
        group.add(makeBox(0.22, 1.82, 2.8, mats.damasWindowGreen, wWfx - 0.1, y + 0.12, bz, false));
      }
    }

    return group;
  }

  // Fallback 'sandstone_grid'
  group.add(makeBox(w + 0.4, 3.8, d + 0.4, mats.compoundWallConcrete, 0, 1.9, 0));
  group.add(makeBox(w, h - 3.8, d, mats.fillerSandstone, 0, 3.8 + (h - 3.8) / 2, 0));
  for (let f = 0; f < 9; f++) {
    const y = 6.2 + f * 3.15;
    for (const bz of [-6.0, -2.0, 2.0, 6.0]) {
      group.add(makeBox(0.24, 1.55, 1.85, mats.trioBlueGlass, hw + 0.08, y, bz, false));
    }
  }
  group.add(makeBox(w + 0.6, 0.9, d + 0.6, mats.fillerLimestone, 0, h + 0.45, 0));

  return group;
}

function buildSingleFillerBlock(
  spec: FillerBuildingSpec,
  mats: StreetMaterialLibrary,
): THREE.Group {
  if (spec.facadeStyle && spec.facadeStyle !== 'generic') {
    return buildDetailedPhotoTower(spec, mats);
  }

  const group = new THREE.Group();
  group.name = spec.id;
  group.position.set(spec.x, 0, spec.z);
  group.rotation.y = spec.rotationY;

  const bodyMat = resolveToneMaterial(mats, spec.tone);
  const podiumH = Math.min(3.8, spec.height * 0.25);

  // 1. Grounded slightly wider podium base
  const podiumShape = createFootprintShape(spec.shape, spec.width + 1.0, spec.depth + 1.0);
  const podium = new THREE.Mesh(extrudeVertical(podiumShape, podiumH), mats.compoundWallConcrete);
  podium.receiveShadow = true;
  group.add(podium);

  // 2. Shaped main extruded architectural shaft
  const shaftH = Math.max(4, spec.height - podiumH);
  const shaftShape = createFootprintShape(spec.shape, spec.width, spec.depth);
  const shaft = new THREE.Mesh(extrudeVertical(shaftShape, shaftH), bodyMat);
  shaft.position.y = podiumH;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  group.add(shaft);

  // 3. Recessed horizontal architectural window/slab reveal bands (clean massing cadence)
  const bandShape = createFootprintShape(spec.shape, spec.width + 0.26, spec.depth + 0.26);
  const bandGeo = extrudeVertical(bandShape, 0.72, 6);
  const stepY = spec.height >= 34 ? 5.6 : 4.2;
  for (let y = podiumH + 2.4; y < spec.height - 2.2; y += stepY) {
    const band = new THREE.Mesh(bandGeo, mats.fillerGlassStrip);
    band.position.y = y;
    group.add(band);
  }

  // 4. Stepped parapet crown trim + roof cap
  const crownShape = createFootprintShape(spec.shape, spec.width + 0.5, spec.depth + 0.5);
  const crown = new THREE.Mesh(
    extrudeVertical(crownShape, 0.9, 8),
    spec.blueRoofAccent ? mats.alNoorCobaltGlass : mats.alNoorWhiteCladding,
  );
  crown.position.y = spec.height;
  group.add(crown);

  // 5. Rooftop mechanical penthouse / elevator core (breaks flat boxy silhouettes)
  const pentW = spec.width * 0.36;
  const pentD = spec.depth * 0.34;
  const pentH = spec.height >= 32 ? 2.8 : 1.7;
  const pent = new THREE.Mesh(
    new THREE.BoxGeometry(pentW, pentH, pentD),
    spec.blueRoofAccent ? mats.trioBlueGlass : mats.fillerSlateRoof,
  );
  pent.position.set(0, spec.height + 0.9 + pentH / 2, 0);
  group.add(pent);

  return group;
}

/**
 * Builds the surrounding Al Nahda 2 neighborhood filler building fabric,
 * including detailed towers behind Palm Valley (Ghantoot, Al Dona, Saeed Al Thani)
 * and the open Street 33 T-junction perimeter wall with red-white chevron sign.
 */
export function buildNeighborhoodFillerBlocks(mats: StreetMaterialLibrary): THREE.Group {
  const root = new THREE.Group();
  root.name = 'NeighborhoodFillerBlocks';

  for (const spec of FILLER_BUILDING_SPECS) {
    root.add(buildSingleFillerBlock(spec, mats));
  }

  // Low white compound wall + red-white chevron T-junction sign spanning the open gap at the end of Street 33
  const tJunctionWall = new THREE.Group();
  tJunctionWall.name = 'Street33TJunctionWall';
  tJunctionWall.position.set(1.5, 0, 82);
  tJunctionWall.add(makeBox(19.0, 2.6, 0.45, mats.alNoorWhiteCladding, 0, 1.3, 0));
  tJunctionWall.add(makeBox(19.2, 0.25, 0.6, mats.compoundWallConcrete, 0, 2.7, 0));
  tJunctionWall.add(makeBox(3.6, 0.95, 0.14, mats.chevronSign, 0, 2.05, -0.32, false));
  root.add(tJunctionWall);

  return root;
}
