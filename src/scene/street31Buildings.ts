import * as THREE from 'three';
import type { StreetMaterialLibrary } from './materials';
import { sampleStreet31Centerline } from './streetData';
import {
  buildDubaiStreetlamp,
  buildHiAceVan,
  buildParkTree,
  buildRtaParkingPost,
  buildTrafficCone,
  buildVehicle,
} from './props';

function makeBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = receiveShadow;
  return m;
}

/**
 * Helper: striped red-and-white underground garage boom barrier along Z
 */
function makeBoomGateZ(
  mats: StreetMaterialLibrary,
  x: number,
  y: number,
  zCenter: number,
  length = 3.4,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, zCenter);
  g.add(makeBox(0.28, 1.08, 0.28, mats.barrierRed, 0, -0.5, -length / 2 - 0.14, false));
  const segs = 6;
  const segLen = length / segs;
  for (let i = 0; i < segs; i++) {
    g.add(
      makeBox(
        0.1,
        0.12,
        segLen - 0.02,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        0,
        0,
        -length / 2 + (i + 0.5) * segLen,
        false,
      ),
    );
  }
  return g;
}

/**
 * Helper: single parked Dubai delivery motorbike with colored rear cargo box (blue or orange)
 */
function makeStreet31DeliveryBike(
  mats: StreetMaterialLibrary,
  boxColor: 'blue' | 'orange',
): THREE.Group {
  const bike = new THREE.Group();
  const wheelGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.12, 12);
  for (const wz of [0.6, -0.56]) {
    const w = new THREE.Mesh(wheelGeo, mats.tireRubber);
    w.rotation.z = Math.PI / 2;
    w.position.set(0, 0.27, wz);
    bike.add(w);
  }
  bike.add(makeBox(0.32, 0.44, 1.28, mats.darkSteel, 0, 0.6, 0));
  bike.add(makeBox(0.66, 0.06, 0.08, mats.chromeTrim, 0, 1.0, 0.46, false));
  bike.add(
    makeBox(
      0.5,
      0.5,
      0.5,
      boxColor === 'blue' ? mats.deliveryBoxBlue : mats.deliveryBoxOrange,
      0,
      1.06,
      -0.5,
    ),
  );
  return bike;
}

/**
 * 1. Al Wasl P526 Al Nahda 2 (East side of Street 31 — Photos 16-09-52 & 16-10-00!)
 * 4-story warm cream Andalusian / Mediterranean low-rise building featuring:
 * - Pitched red-clay terracotta tile roof eaves capping the stepped facade bays
 * - Projecting cream balcony loggias with white cylindrical classical columns & capitals
 * - Warm terracotta-brown ornamental geometric balcony railings
 * - Ground-floor white louvered utility doors shaded by a lush tall street tree,
 *   wide arched underground garage portal with boom gate, and white diamond-grid ground grilles
 */
export function buildAlWaslP526(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlWaslP526AlNahda2';

  const w = 15.2;
  const h = 14.8;
  const d = 17.6;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking Street 31!

  // Ground podium & main 4-story warm ivory-cream Andalusian stucco mass
  group.add(makeBox(w, 3.8, d, mats.damasIvoryStucco, 0, 1.9, 0));
  group.add(makeBox(w, h - 3.8, d, mats.alGurgCreamStucco, 0, 3.8 + (h - 3.8) / 2, 0));

  // === WEST (-X) STREET 31 ELEVATION ===
  // North ground utility bay: crisp white louvered doors shaded by lush tall street tree (Photo 16-09-52!)
  group.add(makeBox(0.18, 2.75, 4.0, mats.louverDoor, fx - 0.04, 1.5, -5.8, false));

  // Central wide arched underground garage entrance with dark interior & striped boom gate
  group.add(makeBox(2.2, 2.8, 4.4, mats.trioDarkGranite, fx + 0.9, 1.4, -0.6, false));
  const garageArch = new THREE.Mesh(
    new THREE.CylinderGeometry(2.2, 2.2, 0.55, 16, 1, false, Math.PI / 2, Math.PI),
    mats.damasIvoryStucco,
  );
  garageArch.rotation.z = Math.PI / 2;
  garageArch.rotation.y = Math.PI / 2;
  garageArch.position.set(fx - 0.14, 2.75, -0.6);
  group.add(garageArch);
  group.add(makeBoomGateZ(mats, fx - 0.35, 1.15, -0.6, 3.6));

  // South ground bay: recessed white diamond-grid security window grilles (Photo 16-10-00!)
  group.add(makeBox(0.2, 2.2, 3.8, mats.mashrabiyaLattice, fx - 0.06, 1.65, 5.4, false));
  group.add(makeBox(0.24, 0.2, 4.0, mats.damasIvoryStucco, fx - 0.08, 2.8, 5.4, false));

  // 3 stacked upper residential balcony tiers across 3 rhythmic bays (z = -5.5, 0, +5.5)
  const bayZs = [-5.4, 0.0, 5.4];
  for (let floor = 0; floor < 3; floor++) {
    const y = 5.4 + floor * 3.15;
    for (const bz of bayZs) {
      // Cantilevered warm cream balcony floor slab + side wing walls
      group.add(makeBox(1.55, 0.38, 4.4, mats.damasIvoryStucco, fx - 0.62, y - 1.25, bz));
      group.add(makeBox(1.45, 1.02, 0.32, mats.damasIvoryStucco, fx - 0.58, y - 0.62, bz - 2.04));
      group.add(makeBox(1.45, 1.02, 0.32, mats.damasIvoryStucco, fx - 0.58, y - 0.62, bz + 2.04));
      // Warm terracotta-brown ornamental geometric railing panel
      group.add(makeBox(0.14, 0.96, 3.85, mats.p526WoodRailing, fx - 1.32, y - 0.62, bz, false));
      // Recessed balcony glazed door & dark shadow recess
      group.add(makeBox(0.22, 2.15, 3.4, mats.damasWindowGreen, fx + 0.02, y - 0.08, bz, false));

      // Top-floor classical white cylindrical columns supporting pitched red terracotta eaves (Photos 16-09-52 & 16-10-00!)
      if (floor === 2) {
        for (const cz of [bz - 1.85, bz + 1.85]) {
          const col = new THREE.Mesh(
            new THREE.CylinderGeometry(0.18, 0.21, 2.4, 12),
            mats.alNoorWhiteCladding,
          );
          col.position.set(fx - 1.15, y + 0.55, cz);
          col.castShadow = true;
          group.add(col);
          // Classical capital block
          group.add(makeBox(0.48, 0.24, 0.48, mats.alNoorWhiteCladding, fx - 1.15, y + 1.78, cz, false));
        }
      }
    }
    // Small square stair/service windows between bays
    for (const wz of [-2.7, 2.7]) {
      group.add(makeBox(0.18, 1.1, 1.0, mats.alGurgWindowBrown, fx - 0.04, y + 0.1, wz, false));
    }
  }

  // Iconic sloped red-clay terracotta barrel-tile Andalusian roof eaves crowning the facade!
  const roofOverhang = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.26, d + 0.8),
    mats.terracottaRoofTile,
  );
  roofOverhang.position.set(fx - 0.72, h + 0.48, 0);
  roofOverhang.rotation.z = 0.36;
  roofOverhang.castShadow = true;
  group.add(roofOverhang);

  // Main parapet & terracotta perimeter roof trim
  group.add(makeBox(w + 0.4, 0.7, d + 0.4, mats.damasIvoryStucco, 0, h + 0.35, 0));
  group.add(makeBox(w + 0.8, 0.42, d + 0.8, mats.terracottaRoofTile, 0, h + 0.9, 0));

  // South (+Z) and North (-Z) side punched windows facing alleys toward P531 & P527
  for (const side of [-1, 1]) {
    const fz = side * (hd + 0.05);
    for (let floor = 0; floor < 3; floor++) {
      const y = 5.4 + floor * 3.15;
      for (const wx of [-4.2, 0, 4.2]) {
        group.add(makeBox(1.6, 1.45, 0.2, mats.alGurgWindowBrown, wx, y, fz, false));
      }
    }
  }

  // Lush tall green shade tree right outside the North louvered wall (exact match to Photo 16-09-52!)
  const frontTree = buildParkTree(mats, 1.38);
  frontTree.position.set(fx - 1.9, 0.16, -5.8);
  group.add(frontTree);

  return group;
}

/**
 * 2. Al Nahda Building (P531) (East side of Street 31 — Photos 16-10-00, 16-10-10 & 16-10-14!)
 * 14-story sleek taupe-grey & beige curved residential tower featuring:
 * - Warm terracotta-brown grooved stone ground podium with dark glazed lobby & entrance steps
 * - Full-height vertical reflective blue-glass stairwell strip down the center-north spine
 * - Gently curved south-west corner facade wrapped with stacked silver-railed balconies
 * - Crisp yellow-framed "TO LET" wall plaque & RTA parking post at the curb
 */
export function buildAlNahdaP531(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlNahdaBuildingP531';

  const w = 15.6;
  const h = 42.8;
  const d = 17.8;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking Street 31!

  // Ground-floor warm terracotta-brown grooved stone podium (4.8m tall — Photos 16-10-10 & 16-10-14!)
  group.add(makeBox(w + 0.3, 4.8, d + 0.3, mats.p531BrownStone, 0, 2.4, 0));

  // Recessed dark glazed residential entrance lobby on West (-X) face with wide entry steps
  group.add(makeBox(1.8, 3.6, 6.2, mats.trioDarkGranite, fx + 0.65, 1.9, 1.4, false));
  group.add(makeBox(0.18, 3.1, 5.4, mats.carGlass, fx + 0.05, 1.85, 1.4, false));
  // Silver lobby mullions
  for (const mz of [-0.6, 1.4, 3.4]) {
    group.add(makeBox(0.24, 3.2, 0.12, mats.chromeTrim, fx - 0.02, 1.85, mz, false));
  }
  // Wide entry steps
  group.add(makeBox(0.9, 0.24, 5.6, mats.compoundWallConcrete, fx - 0.48, 0.12, 1.4, false));
  // North ground parking entry & louvered utility doors + yellow TO LET plaque
  group.add(makeBox(0.2, 2.9, 3.4, mats.louverDoor, fx - 0.08, 1.55, -5.6, false));
  group.add(makeBox(0.14, 0.9, 1.3, mats.alNoorToLetSign, fx - 0.18, 2.35, -3.1, false));

  // Main 13-story sleek taupe-grey residential shaft
  const shaftH = h - 4.8;
  group.add(makeBox(w, shaftH, d, mats.p531TaupeStucco, 0, 4.8 + shaftH / 2, 0));

  // === SIGNATURE FULL-HEIGHT VERTICAL REFLECTIVE BLUE-GLASS STAIRWELL STRIP (Photos 16-10-00 & 16-10-14!) ===
  const stripZ = -3.8;
  group.add(makeBox(0.32, shaftH - 0.4, 2.55, mats.trioBlueGlass, fx - 0.08, 4.8 + shaftH / 2, stripZ, false));
  // Flanking crisp taupe-silver vertical framing piers
  for (const pz of [stripZ - 1.5, stripZ + 1.5]) {
    group.add(makeBox(0.52, shaftH + 0.6, 0.45, mats.p531TaupeStucco, fx - 0.16, 4.8 + shaftH / 2 + 0.2, pz));
  }

  // 12 stacked upper floors: sleek recessed taupe balconies with crisp silver horizontal rails!
  for (let f = 0; f < 12; f++) {
    const y = 6.5 + f * 3.0;
    // Horizontal silver transom across the vertical glass stairwell strip
    group.add(makeBox(0.38, 0.2, 2.6, mats.alNoorSlateBand, fx - 0.12, y - 1.15, stripZ, false));

    // Wide south-west stacked balconies (Photos 16-10-10 & 16-10-14!)
    for (const [bz, bd] of [
      [1.8, 5.2],
      [6.4, 3.8],
    ]) {
      group.add(makeBox(1.15, 0.34, bd, mats.p531TaupeStucco, fx - 0.48, y - 1.15, bz));
      // Sleek silver horizontal rail bars (2 bars + top rail)
      group.add(makeBox(0.08, 0.1, bd - 0.1, mats.chromeTrim, fx - 0.98, y - 0.22, bz, false));
      group.add(makeBox(0.08, 0.08, bd - 0.1, mats.chromeTrim, fx - 0.98, y - 0.54, bz, false));
      group.add(makeBox(0.08, 0.08, bd - 0.1, mats.chromeTrim, fx - 0.98, y - 0.84, bz, false));
      group.add(makeBox(0.2, 1.9, bd - 0.5, mats.carGlass, fx + 0.02, y + 0.05, bz, false));
    }

    // North-west corner balcony stack (Photo 16-10-00!)
    group.add(makeBox(1.05, 0.32, 3.2, mats.p531TaupeStucco, fx - 0.42, y - 1.15, -7.2));
    group.add(makeBox(0.08, 0.82, 3.0, mats.chromeTrim, fx - 0.9, y - 0.62, -7.2, false));
    group.add(makeBox(0.2, 1.85, 2.6, mats.trioBlueGlass, fx + 0.02, y + 0.05, -7.2, false));

    // North (-Z) and South (+Z) side elevations: rhythmic square punched windows
    for (const side of [-1, 1]) {
      const fz = side * (hd + 0.06);
      for (const wx of [-4.6, -1.4, 1.8, 4.8]) {
        group.add(makeBox(1.85, 1.55, 0.2, mats.alGurgWindowBrown, wx, y, fz, false));
      }
    }
  }

  // Rooftop cornice + sleek curved parapet crown & elevator core
  group.add(makeBox(w + 0.6, 1.2, d + 0.6, mats.p531TaupeStucco, 0, h + 0.6, 0));
  group.add(makeBox(w - 3.6, 2.2, d - 4.0, mats.alNoorSlateBand, 0.6, h + 2.0, 0));

  return group;
}

/**
 * 3. Rashid Bakhit Silver Building Hassani 16 (East side of Street 31 — Photos 16-10-23 & 16-10-29!)
 * 6-story dusty salmon-pink / terracotta-rose residential block featuring:
 * - Smooth warm cream grooved stone ground plinth with dual dark recessed garage entrances,
 *   stainless stair handrail, and white louvered service doors
 * - Projecting salmon-pink stair tower on the north-west flank
 * - Recessed rectangular balcony bays with crisp white floor slabs and reflective blue-tinted glass railings
 */
export function buildHassani16Building(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'RashidBakhitHassani16';

  const w = 15.6;
  const h = 21.8;
  const d = 19.6;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking Street 31!

  // Smooth cream-beige grooved ground plinth (4.2m tall — Photos 16-10-23 & 16-10-29!)
  group.add(makeBox(w + 0.35, 4.2, d + 0.35, mats.damasIvoryStucco, 0, 2.1, 0));

  // Dual recessed dark underground garage entrances + pedestrian metal rail + boom gate (Photo 16-10-29!)
  for (const gz of [-2.4, 3.8]) {
    group.add(makeBox(2.4, 3.2, 4.0, mats.trioDarkGranite, fx + 0.95, 1.6, gz, false));
  }
  // Chrome pedestrian stair handrail inside north garage portal
  group.add(makeBox(0.08, 0.92, 1.6, mats.chromeTrim, fx - 0.1, 0.9, -3.2, false));
  group.add(makeBoomGateZ(mats, fx - 0.25, 1.15, 3.8, 3.2));
  // North ground white louvered utility doors
  group.add(makeBox(0.18, 2.65, 3.0, mats.louverDoor, fx - 0.14, 1.45, -7.2, false));

  // Main 5 upper stories: unmistakable dusty salmon-pink / terracotta-rose stucco!
  const upperH = h - 4.2;
  group.add(makeBox(w, upperH, d, mats.hassaniSalmonStucco, 0, 4.2 + upperH / 2, 0));

  // Stepped projecting salmon-pink stair tower volume at north-west flank (Photo 16-10-23!)
  group.add(makeBox(2.2, upperH + 1.4, 4.6, mats.hassaniSalmonStucco, fx + 0.3, 4.2 + (upperH + 1.4) / 2, -6.8));

  // 5 residential upper floors along West (-X) Street 31 elevation
  for (let f = 0; f < 5; f++) {
    const y = 5.9 + f * 3.35;

    // Cream vertical framing pilaster strip + 2-pane windows on north projecting bay
    group.add(makeBox(0.32, 2.5, 2.1, mats.damasIvoryStucco, fx - 0.78, y, -6.8, false));
    group.add(makeBox(0.24, 1.55, 1.65, mats.trioBlueGlass, fx - 0.88, y + 0.2, -6.8, false));

    // Twin central recessed balcony bays with CRISP WHITE floor slabs & BLUE-TINTED GLASS railings (Photo 16-10-29!)
    for (const bz of [-1.2, 4.4]) {
      // Crisp white cantilevered floor slab
      group.add(makeBox(1.25, 0.38, 4.6, mats.alNoorWhiteCladding, fx - 0.55, y - 1.28, bz));
      // Reflective blue-tinted glass balustrade + slim white top rail
      group.add(makeBox(0.12, 0.92, 4.4, mats.trioBlueGlass, fx - 1.08, y - 0.64, bz, false));
      group.add(makeBox(0.16, 0.1, 4.48, mats.alNoorWhiteCladding, fx - 1.08, y - 0.14, bz, false));
      // Recessed shaded balcony window wall
      group.add(makeBox(0.24, 2.1, 3.6, mats.alGurgWindowBrown, fx + 0.02, y + 0.05, bz, false));
    }

    // South punched window stack near alley toward Al Wasl P557
    group.add(makeBox(0.2, 1.55, 1.55, mats.alGurgWindowBrown, fx - 0.04, y + 0.15, 8.2, false));

    // Side elevations (+Z facing P557 alley, -Z facing P531 alley)
    for (const side of [-1, 1]) {
      const fz = side * (hd + 0.05);
      for (const wx of [-4.2, 0, 4.2]) {
        group.add(makeBox(1.9, 1.5, 0.2, mats.alGurgWindowBrown, wx, y, fz, false));
      }
    }
  }

  // Crisp stepped salmon parapet cornice & cream coping
  group.add(makeBox(w + 0.5, 1.15, d + 0.5, mats.hassaniSalmonStucco, 0, h + 0.55, 0));
  group.add(makeBox(w + 0.7, 0.28, d + 0.7, mats.damasIvoryStucco, 0, h + 1.2, 0));

  return group;
}

/**
 * 4. Al Wasl P557 - Building 9 (East side of Street 31 — Photos 16-10-34, 16-10-38, 16-10-43 & 16-10-50!)
 * 14-story tall warm sand-beige residential tower featuring:
 * - Low cream-beige concrete ground podium projecting forward to the sidewalk with white louvered doors,
 *   dark underground garage ramp with red-white boom gate, and small upper ventilation slits
 * - Tall uninterrupted sand-beige shear wall on the north half, flanked on the north edge by a clean
 *   twin-column vertical grid of dark-blue square punched windows (iconic in Photo 16-10-38!)
 * - Long south stack of projecting sand-beige balconies with dark-tinted glass balustrades
 */
export function buildAlWaslP557(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlWaslP557Building9';

  const w = 15.6;
  const h = 43.6;
  const d = 19.6;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking Street 31!

  // Low projecting cream-beige parking podium extending slightly west to sidewalk (Photos 16-10-38 & 16-10-43!)
  group.add(makeBox(w + 1.6, 4.4, d + 0.4, mats.p557SandBeige, -0.5, 2.2, 0));
  group.add(makeBox(w + 1.9, 0.35, d + 0.7, mats.damasIvoryStucco, -0.5, 4.45, 0));

  // Podium West (-X) details: white louvered substation doors (north), dark garage ramp + barrier (mid), ventilation slits
  group.add(makeBox(0.2, 2.8, 2.8, mats.louverDoor, fx - 1.32, 1.5, -7.2, false));
  group.add(makeBox(2.2, 3.1, 4.4, mats.trioDarkGranite, fx - 0.3, 1.55, 0.2, false));
  group.add(makeBoomGateZ(mats, fx - 1.45, 1.15, 0.2, 3.5));
  for (const vz of [-4.2, -2.8, 3.8, 5.4, 7.2]) {
    group.add(makeBox(0.22, 0.65, 1.1, mats.trioDarkGranite, fx - 1.32, 3.15, vz, false));
  }

  // Main 13-story warm sand-beige residential tower shaft
  const shaftH = h - 4.4;
  group.add(makeBox(w, shaftH, d, mats.p557SandBeige, 0, 4.4 + shaftH / 2, 0));

  // Iconic taller parapet wing on the north shear-wall half (Photo 16-10-38!)
  group.add(makeBox(w - 1.0, 3.2, d * 0.44, mats.p557SandBeige, 0.2, h + 1.6, -hd * 0.52));

  // 12 upper residential floors
  for (let f = 0; f < 12; f++) {
    const y = 6.2 + f * 3.08;

    // North-west vertical twin-column grid of dark-blue square punched windows beside the wide blank beige shear wall (Photo 16-10-38!)
    for (const wz of [-8.4, -6.2]) {
      group.add(makeBox(0.22, 1.35, 1.35, mats.alNoorCobaltGlass, fx - 0.06, y, wz, false));
    }
    // Single recessed vertical slot window right between shear wall and balcony stack
    group.add(makeBox(0.22, 1.4, 0.95, mats.alGurgWindowBrown, fx - 0.06, y, -0.4, false));

    // South-west long projecting sand-beige balconies with dark-tinted glass railings (Photos 16-10-38 & 16-10-43!)
    for (const bz of [3.2, 7.6]) {
      group.add(makeBox(1.55, 0.4, 4.1, mats.p557SandBeige, fx - 0.72, y - 1.18, bz));
      group.add(makeBox(0.14, 0.92, 3.95, mats.carGlass, fx - 1.42, y - 0.56, bz, false));
      group.add(makeBox(0.18, 0.1, 4.02, mats.alNoorSlateBand, fx - 1.42, y - 0.08, bz, false));
      group.add(makeBox(0.22, 1.9, 3.3, mats.alGurgWindowBrown, fx + 0.02, y + 0.1, bz, false));
    }

    // North (-Z) elevation (highly visible from Hassani 16 looking south — Photo 16-10-34 & 16-10-38!):
    // Twin columns of crisp dark-blue square punched windows + flanking blank beige shear wall!
    for (const wx of [-5.8, -3.4, 4.2]) {
      group.add(makeBox(1.45, 1.4, 0.22, mats.alNoorCobaltGlass, wx, y, -hd - 0.06, false));
    }
    // South (+Z) elevation overlooking alley toward Ahmad Building N2
    for (const wx of [-4.6, 0, 4.6]) {
      group.add(makeBox(2.2, 1.5, 0.22, mats.alGurgWindowBrown, wx, y, hd + 0.06, false));
    }
  }

  // Stepped sand-beige rooftop cornice
  group.add(makeBox(w + 0.5, 1.0, d + 0.5, mats.p557SandBeige, 0, h + 0.5, 0));

  return group;
}

/**
 * 5. Ahmad Building N2 (NE corner of Street 31 / Street 26 — Photos 16-10-50, 16-10-59 & 16-11-07!)
 * 10-story stepped cream-and-peach wedding-cake residential tower featuring:
 * - Warm salmon-peach corner & setback walls paired with crisp cream front/side window faces
 * - Regular 3-column grid of dark-brown 4-pane square windows on the Street 31 (-X) & Street 26 (+Z) facades
 * - Stepped wrap-around corner balconies with dark metallic balustrades at lower and upper terraces
 * - Warm peach-tan ground plinth with recessed parking ramp & sidewalk bollards
 */
export function buildAhmadBuildingN2(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AhmadBuildingN2';

  const w = 17.6;
  const h = 32.2;
  const d = 19.6;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking Street 31!
  const fz = hd;  // South face overlooking Street 26!

  // Ground-floor warm peach-tan commercial/parking podium (4.0m tall)
  group.add(makeBox(w + 0.4, 4.0, d + 0.4, mats.hassaniSalmonStucco, 0, 2.0, 0));
  group.add(makeBox(w + 0.8, 0.36, d + 0.8, mats.damasIvoryStucco, 0, 4.15, 0));
  // Recessed dark parking garage & lobby openings on West & South podium
  group.add(makeBox(1.8, 2.9, 4.6, mats.trioDarkGranite, fx + 0.7, 1.45, -3.2, false));
  group.add(makeBox(4.8, 2.9, 1.8, mats.trioDarkGranite, 2.2, 1.45, fz - 0.7, false));

  // Main stepped cream-and-peach massing:
  // Full-width lower/mid residential body (floors 2-7 -> y = 4.0..23.2)
  group.add(makeBox(w, 19.2, d, mats.damasIvoryStucco, 0, 4.0 + 9.6, 0));
  // Warm peach side & SW corner accent cladding (iconic two-tone cream + peach look in Photo 16-10-59!)
  group.add(makeBox(5.28, 23.0, 5.48, mats.hassaniSalmonStucco, fx + 2.58, 4.0 + 11.5, fz - 2.68));
  // Upper setback wedding-cake penthouse stories (floors 8-10 -> y = 23.2..32.2)
  group.add(makeBox(w - 3.6, 9.0, d - 3.6, mats.damasIvoryStucco, 0.6, 23.2 + 4.5, -0.6));
  group.add(makeBox(w - 7.6, 2.6, d - 7.6, mats.hassaniSalmonStucco, 0.6, h + 1.3, -0.6));

  // 8 residential floors with signature grids of dark-brown 4-pane square windows & dark-railed wrap balconies!
  for (let f = 0; f < 8; f++) {
    const y = 5.8 + f * 3.1;
    const isUpper = f >= 6;
    const xFace = isUpper ? fx + 2.4 : fx;
    const zFace = isUpper ? fz - 2.4 : fz;

    // West (-X facing Street 31!) crisp 3-column grid of dark-brown square windows
    for (const wz of [-6.4, -2.6, 1.2]) {
      group.add(makeBox(0.22, 1.65, 2.05, mats.alGurgWindowBrown, xFace - 0.06, y, wz, false));
      // Crisp cream window cross-mullion
      group.add(makeBox(0.26, 1.65, 0.09, mats.damasIvoryStucco, xFace - 0.08, y, wz, false));
    }

    // SW wrap-around cantilevered corner balconies with dark railings (prominent in Photo 16-10-59!)
    if (!isUpper) {
      // West-South balcony terrace slab + dark bronze railing
      group.add(makeBox(1.4, 0.36, 4.8, mats.damasIvoryStucco, fx - 0.6, y - 1.15, fz - 2.8));
      group.add(makeBox(0.12, 0.92, 4.7, mats.darkSteel, fx - 1.24, y - 0.54, fz - 2.8, false));

      // South (+Z facing Street 26!) cantilevered balconies & square window grids
      group.add(makeBox(6.8, 0.36, 1.35, mats.damasIvoryStucco, -3.2, y - 1.15, fz + 0.58));
      group.add(makeBox(6.6, 0.92, 0.12, mats.darkSteel, -3.2, y - 0.54, fz + 1.2, false));
      for (const wx of [2.4, 5.8]) {
        group.add(makeBox(2.05, 1.65, 0.22, mats.alGurgWindowBrown, wx, y, fz + 0.06, false));
      }
    } else {
      for (const wx of [-3.4, 0.4, 4.2]) {
        group.add(makeBox(1.85, 1.55, 0.22, mats.alGurgWindowBrown, wx, y, zFace + 0.06, false));
      }
    }
  }

  // Prominent curved terrace parapet band at floor 2 (above podium)
  group.add(makeBox(w + 1.2, 0.95, 0.22, mats.damasIvoryStucco, 0, 4.65, fz + 0.5, false));
  group.add(makeBox(0.22, 0.95, d + 1.2, mats.damasIvoryStucco, fx - 0.5, 4.65, 0, false));

  return group;
}

/**
 * 6. Novo Pharmacy / Nahda Sahara Corner Building (NW corner of Street 31 / Street 26 — Photos 18-41-35 to 18-41-57!)
 * 5-story warm cream-beige residential-retail corner block on the West side of Street 31 featuring:
 * - North projecting flat parking podium with 4 square relief blocks, wide open car cutout (white SUV inside) & dark garage ramp with boom barrier
 * - Stepped vertical stone pilaster, recessed rectangular balconies & SE bowed curved balcony stack with embossed square reliefs & white tubular top rails
 * - Tall white double louvered utility doors (SS 5397) and crisp plum-and-navy "novo · NAHDA SAHARA PHARMACY L.L.C" corner signage
 */
export function buildNovoPharmacyCorner(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'NovoPharmacyNahdaSahara';

  const w = 19.0;
  const h = 18.2;
  const d = 17.6;
  const hw = w / 2;
  const hd = d / 2;
  const fx = hw; // East face overlooking Street 31!
  const fz = hd; // South face overlooking Street 26!

  // Ground grooved warm-limestone plinth & main 5-story warm cream-beige upper residential body
  group.add(makeBox(w, 4.0, d, mats.fillerLimestone, 0, 2.0, 0));
  group.add(makeBox(w, h - 4.0, d, mats.damasIvoryStucco, 0, 4.0 + (h - 4.0) / 2, 0));

  // Fine horizontal stone reveal courses across ground plinth
  for (const gy of [1.0, 2.0, 3.0, 3.95]) {
    group.add(makeBox(w + 0.14, 0.08, d + 0.14, mats.compoundWallConcrete, 0, gy, 0, false));
  }

  // North projecting flat parking podium extension (Photo 18-41-38 right foreground!)
  // Projects cleanly into the small gap north of the main block without touching W5 Peach Curved
  const podDepth = 2.0;
  const podZ = -hd - podDepth / 2 + 0.2;
  group.add(makeBox(w - 1.2, 4.7, podDepth, mats.fillerLimestone, -0.4, 2.35, podZ));
  // 4 square recessed decorative relief blocks along top parapet fascia of north podium
  for (let i = 0; i < 4; i++) {
    group.add(
      makeBox(0.14, 0.56, 0.56, mats.damasIvoryStucco, fx - 0.96, 4.1, podZ - 1.05 + i * 0.7, false),
    );
  }
  // Wide open rectangular parking cutout on East face of north podium + white SUV peeking out
  group.add(makeBox(1.8, 2.15, 2.5, mats.trioDarkGranite, fx - 1.5, 2.05, podZ, false));
  group.add(makeBox(1.1, 0.88, 1.55, mats.carWhite, fx - 1.25, 1.42, podZ + 0.25, false));
  group.add(makeBox(0.9, 0.45, 1.38, mats.carGlass, fx - 1.38, 1.98, podZ + 0.25, false));

  // Dark recessed underground garage portal immediately south of the north podium (z = -6.0) with red-white boom barrier!
  group.add(makeBox(1.6, 3.15, 3.6, mats.trioDarkGranite, fx - 0.72, 1.58, -6.0, false));
  group.add(makeBox(1.1, 0.9, 1.5, mats.carCharcoal, fx - 1.0, 0.65, -6.1, false));
  group.add(makeBoomGateZ(mats, fx + 0.04, 1.05, -6.0, 3.2));

  // Tall white double louvered utility doors (SS 5397) & dark glazed retail storefront along Street 31 (+X) and Street 26 (+Z)
  group.add(makeBox(0.18, 2.65, 2.2, mats.louverDoor, fx + 0.04, 1.45, -1.6, false));
  group.add(makeBox(0.26, 2.95, 7.6, mats.trioDarkGranite, fx - 0.02, 1.55, 5.2, false));
  group.add(makeBox(w - 2.4, 2.95, 0.26, mats.trioDarkGranite, 0.4, 1.55, fz - 0.02, false));

  // Crisp upgraded plum-and-navy "novo · NAHDA SAHARA PHARMACY L.L.C" corner fascia signage (Photo 18-41-54!)
  const eastSign = new THREE.Mesh(new THREE.PlaneGeometry(7.6, 1.3), mats.novoPharmacySign);
  eastSign.rotation.y = Math.PI / 2;
  eastSign.position.set(fx + 0.16, 3.45, 5.2);
  group.add(eastSign);
  group.add(makeBox(0.18, 1.38, 7.72, mats.alNoorWhiteCladding, fx + 0.05, 3.45, 5.2, false));

  const southSign = new THREE.Mesh(new THREE.PlaneGeometry(7.8, 1.3), mats.novoPharmacySign);
  southSign.position.set(3.4, 3.45, fz + 0.16);
  group.add(southSign);
  group.add(makeBox(7.92, 1.38, 0.18, mats.alNoorWhiteCladding, 3.4, 3.45, fz + 0.05, false));

  // Prominent stepped vertical stone pilaster & subtle arched parapet crown separating central & SE bowed balconies (Photo 18-41-38!)
  group.add(makeBox(0.75, h - 3.6, 1.35, mats.fillerLimestone, fx + 0.18, 4.0 + (h - 3.6) / 2, 1.65));
  group.add(makeBox(0.86, 1.15, 2.4, mats.damasIvoryStucco, fx + 0.22, h + 0.55, 1.65));

  // 4 upper residential floors (5-story total — exact match to Photo 18-41-38!)
  const bowBalcGeo = new THREE.CylinderGeometry(2.35, 2.35, 0.94, 16, 1, false, 0, Math.PI);
  const bowRailGeo = new THREE.TorusGeometry(2.35, 0.045, 8, 18, Math.PI);
  for (let f = 0; f < 4; f++) {
    const y = 5.65 + f * 3.08;

    // North-East bay: paired recessed rectangular dark-green/brown windows (Photo 18-41-38!)
    for (const wz of [-6.8, -4.4]) {
      group.add(makeBox(0.24, 1.62, 1.18, mats.damasWindowGreen, fx + 0.04, y + 0.18, wz, false));
      group.add(makeBox(0.32, 0.12, 1.32, mats.fillerLimestone, fx + 0.06, y - 0.66, wz, false));
    }

    // Center-East recessed rectangular balcony with embossed square reliefs & crisp white tubular top rail
    group.add(makeBox(0.95, 0.94, 3.45, mats.damasIvoryStucco, fx + 0.35, y - 0.62, -0.8));
    for (let r = 0; r < 3; r++) {
      group.add(
        makeBox(0.12, 0.44, 0.55, mats.fillerLimestone, fx + 0.84, y - 0.62, -1.9 + r * 1.1, false),
      );
    }
    group.add(makeBox(0.08, 0.08, 3.45, mats.alNoorWhiteCladding, fx + 0.84, y - 0.04, -0.8, false));
    group.add(makeBox(0.2, 1.75, 2.65, mats.alGurgWindowBrown, fx + 0.04, y + 0.22, -0.8, false));

    // South-East bowed curved balcony stack with embossed relief blocks & white tubular top rail!
    const bow = new THREE.Mesh(bowBalcGeo, mats.damasIvoryStucco);
    bow.position.set(fx - 0.62, y - 0.62, 4.95);
    bow.castShadow = true;
    group.add(bow);
    const rail = new THREE.Mesh(bowRailGeo, mats.alNoorWhiteCladding);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = -Math.PI / 2;
    rail.position.set(fx - 0.62, y - 0.04, 4.95);
    group.add(rail);
    group.add(makeBox(0.22, 1.78, 3.1, mats.alGurgWindowBrown, fx + 0.04, y + 0.24, 4.95, false));

    // Narrow corner window south of bowed balcony
    group.add(makeBox(0.22, 1.55, 0.95, mats.damasWindowGreen, fx + 0.05, y + 0.18, 8.2, false));

    // North (-Z) elevation neat square windows overlooking W5 Peach Curved Building
    for (const wx of [-4.6, -1.0, 2.6, 6.0]) {
      group.add(makeBox(1.45, 1.48, 0.22, mats.damasWindowGreen, wx, y + 0.18, -hd - 0.05, false));
    }

    // South (+Z) elevation overlooking Street 26 (skip SW bays on floor 1 covered by panoramic glazing)
    for (const wx of f === 0 ? [2.2, 6.0] : [-5.8, -1.8, 2.2, 6.0]) {
      group.add(makeBox(2.05, 1.55, 0.22, mats.damasWindowGreen, wx, y + 0.18, fz + 0.05, false));
    }

    // Subtle horizontal cream stringcourse molding
    group.add(makeBox(w + 0.34, 0.2, d + 0.34, mats.fillerLimestone, 0, y - 1.24, 0, false));
  }

  // Stepped rooftop parapet cornice
  group.add(makeBox(w + 0.64, 0.92, d + 0.64, mats.damasIvoryStucco, 0, h + 0.46, 0));

  // === 19A ST WEST (-X) & SW CORNER: WASL BUILDING P519 (NAHDA GARDENS RESTAURANT 24H) ===
  const wfx = -hw;

  // Low single-story cream projecting parking wing extension on North-West flank
  group.add(makeBox(4.2, 4.0, 2.2, mats.damasIvoryStucco, wfx + 2.1, 2.0, -hd - 0.9));
  group.add(makeBox(1.8, 1.4, 0.25, mats.trioDarkGranite, wfx - 0.02, 2.6, -hd - 0.9, false));

  // Dark recessed West garage portal on North-West flank with striped boom barrier
  group.add(makeBox(1.6, 3.05, 3.4, mats.trioDarkGranite, wfx + 0.65, 1.55, -5.6, false));
  group.add(makeBoomGateZ(mats, wfx - 0.15, 1.05, -5.6, 3.0));

  // North-West smooth ivory wing: 2 vertical columns of crisp square blue-green windows across all 4 upper floors + 5 parapet frieze recesses
  for (let f = 0; f < 4; f++) {
    const y = 5.65 + f * 3.08;
    for (const wz of [-7.1, -4.6]) {
      group.add(makeBox(0.22, 1.52, 1.38, mats.trioBlueGlass, wfx - 0.04, y + 0.18, wz, false));
      group.add(makeBox(0.26, 0.1, 1.5, mats.fillerLimestone, wfx - 0.06, y - 0.6, wz, false));
    }
  }
  for (let r = 0; r < 5; r++) {
    group.add(makeBox(0.14, 0.42, 0.56, mats.fillerLimestone, wfx - 0.06, h - 0.45, -7.8 + r * 1.15, false));
  }

  // GRAND CENTRAL SYMMETRICAL PORTAL (z = -2.8..+2.8): twin full-height pilasters, 4 stacked curved white-railed balconies & arched roof pediment!
  for (const pz of [-2.75, 2.75]) {
    group.add(makeBox(0.95, h - 3.6, 1.05, mats.damasIvoryStucco, wfx - 0.35, 4.0 + (h - 3.6) / 2, pz));
    group.add(makeBox(1.06, 0.24, 1.18, mats.fillerLimestone, wfx - 0.38, h + 0.55, pz, false));
  }
  // Curved ogee/semicircular arched cream roof pediment crowning the central 19A St portal
  const centerPedShape = new THREE.Shape();
  centerPedShape.moveTo(-3.2, 0);
  centerPedShape.lineTo(3.2, 0);
  centerPedShape.lineTo(3.2, 0.65);
  centerPedShape.quadraticCurveTo(0, 2.55, -3.2, 0.65);
  centerPedShape.closePath();
  const centerPedGeo = new THREE.ExtrudeGeometry(centerPedShape, { depth: 0.95, bevelEnabled: false });
  centerPedGeo.rotateY(-Math.PI / 2);
  const centerPed = new THREE.Mesh(centerPedGeo, mats.damasIvoryStucco);
  centerPed.position.set(wfx + 0.1, h + 0.45, 0);
  centerPed.castShadow = true;
  group.add(centerPed);

  // 4 stacked gently-bowed white-railed balconies inside the central portal
  const cBowSlabGeo = new THREE.CylinderGeometry(2.35, 2.35, 0.34, 14, 1, false, Math.PI, Math.PI);
  const cBowParapetGeo = new THREE.CylinderGeometry(2.32, 2.32, 0.88, 14, 1, true, Math.PI, Math.PI);
  const cBowRailGeo = new THREE.TorusGeometry(2.33, 0.04, 8, 16, Math.PI);
  for (let f = 0; f < 4; f++) {
    const y = 5.65 + f * 3.08;
    const cSlab = new THREE.Mesh(cBowSlabGeo, mats.damasIvoryStucco);
    cSlab.position.set(wfx + 1.4, y - 1.18, 0);
    cSlab.castShadow = true;
    group.add(cSlab);
    const cParapet = new THREE.Mesh(cBowParapetGeo, mats.alNoorWhiteCladding);
    cParapet.position.set(wfx + 1.4, y - 0.62, 0);
    group.add(cParapet);
    const cRail = new THREE.Mesh(cBowRailGeo, mats.alNoorWhiteCladding);
    cRail.rotation.x = Math.PI / 2;
    cRail.rotation.z = Math.PI / 2;
    cRail.position.set(wfx + 1.4, y - 0.06, 0);
    group.add(cRail);
    group.add(makeBox(0.24, 1.85, 4.1, mats.trioBlueGlass, wfx - 0.04, y + 0.18, 0, false));
    group.add(makeBox(0.28, 0.1, 4.15, mats.alNoorWhiteCladding, wfx - 0.08, y + 0.18, 0, false));
  }

  // Crisp 90-degree protruding single-story SW corner retail podium (Nahda Gardens Restaurant wrapping 19A St & Street 26!)
  const podW = 10.6;
  const podD = 11.8;
  const podLeftX = wfx - 1.15;
  const podSouthZ = fz + 0.85;
  const podCenterX = podLeftX + podW / 2;
  const podCenterZ = podSouthZ - podD / 2;
  group.add(makeBox(podW, 4.25, podD, mats.fillerLimestone, podCenterX, 2.125, podCenterZ));
  // Subtle dark-steel parapet cap along top of protruding corner retail podium
  group.add(makeBox(podW + 0.22, 0.16, podD + 0.22, mats.palmBlackSteel, podCenterX, 4.28, podCenterZ, false));
  // Signature dark-crimson vertical left framing pier flanking Nahda Gardens West entry
  group.add(makeBox(0.52, 4.25, 1.35, mats.barrierRed, podLeftX + 0.08, 2.125, podCenterZ - podD / 2 + 0.68));

  // Dark glazed 24H restaurant storefront with dark-tinted glass, vertical mullions & red-gold banner strip
  group.add(makeBox(0.24, 2.85, podD - 1.8, mats.trioDarkGranite, podLeftX - 0.04, 1.48, podCenterZ + 0.5, false));
  group.add(makeBox(0.12, 2.35, podD - 2.3, mats.alGurgWindowBrown, podLeftX - 0.12, 1.38, podCenterZ + 0.5, false));
  group.add(makeBox(0.16, 0.34, podD - 2.0, mats.barrierRed, podLeftX - 0.14, 2.66, podCenterZ + 0.5, false));
  group.add(makeBox(0.15, 0.52, podD - 2.4, mats.palmInteriorGlow, podLeftX - 0.14, 0.62, podCenterZ + 0.5, false));
  for (let mz = -3.8; mz <= 4.6; mz += 2.1) {
    group.add(makeBox(0.18, 2.52, 0.1, mats.palmBlackSteel, podLeftX - 0.15, 1.36, podCenterZ + mz, false));
  }
  // South (Street 26) glazed restaurant return storefront
  group.add(makeBox(podW - 1.2, 2.85, 0.24, mats.trioDarkGranite, podCenterX - 0.1, 1.48, podSouthZ + 0.04, false));
  group.add(makeBox(podW - 1.8, 2.35, 0.12, mats.alGurgWindowBrown, podCenterX - 0.1, 1.38, podSouthZ + 0.12, false));
  group.add(makeBox(podW - 2.0, 0.52, 0.15, mats.palmInteriorGlow, podCenterX - 0.1, 0.62, podSouthZ + 0.14, false));
  for (let mx = -3.4; mx <= 3.4; mx += 2.25) {
    group.add(makeBox(0.1, 2.52, 0.18, mats.palmBlackSteel, podCenterX - 0.1 + mx, 1.36, podSouthZ + 0.15, false));
  }

  // Corrugated charcoal & dark-crimson "Nahda Gardens RESTAURANT LLC · 24 HOURS OPEN" West (19A St) fascia
  const ngWestSign = new THREE.Mesh(new THREE.PlaneGeometry(podD + 0.1, 1.44), mats.nahdaGardensSign);
  ngWestSign.rotation.y = -Math.PI / 2;
  ngWestSign.position.set(podLeftX - 0.2, 3.56, podCenterZ);
  group.add(ngWestSign);
  group.add(makeBox(0.22, 1.52, podD + 0.24, mats.palmBlackSteel, podLeftX - 0.08, 3.56, podCenterZ, false));

  // Matching Street 26 South corner return fascia with yellow circular NGR cutlery logo & Arabic title
  const ngSouthSign = new THREE.Mesh(new THREE.PlaneGeometry(podW + 0.1, 1.44), mats.nahdaGardensCornerSign);
  ngSouthSign.position.set(podCenterX, 3.56, podSouthZ + 0.2);
  group.add(ngSouthSign);
  group.add(makeBox(podW + 0.24, 1.52, 0.22, mats.palmBlackSteel, podCenterX, 3.56, podSouthZ + 0.08, false));

  // SMOOTH QUARTER-CYLINDER ROUNDED SW UPPER CORNER TOWER (floors 2..5 directly above the crisp 90-deg retail podium!)
  // Quarter-cylinder spanning SW quadrant (-X to +Z: thetaStart = -PI/2, thetaLength = PI/2)
  const swDrumCx = wfx + 2.35;
  const swDrumCz = fz - 2.35;
  const swDrumR = 3.1;
  const swDrumBody = new THREE.Mesh(
    new THREE.CylinderGeometry(swDrumR, swDrumR, h - 4.2, 18, 1, false, -Math.PI / 2, Math.PI / 2),
    mats.damasIvoryStucco,
  );
  swDrumBody.position.set(swDrumCx, 4.2 + (h - 4.2) / 2, swDrumCz);
  swDrumBody.castShadow = true;
  group.add(swDrumBody);
  // Curved parapet cap on rounded SW corner
  const swDrumCap = new THREE.Mesh(
    new THREE.CylinderGeometry(swDrumR + 0.18, swDrumR + 0.18, 0.88, 18, 1, false, -Math.PI / 2, Math.PI / 2),
    mats.damasIvoryStucco,
  );
  swDrumCap.position.set(swDrumCx, h + 0.44, swDrumCz);
  group.add(swDrumCap);

  // 4 stacked curved horizontal blue-glass gridded ribbon window bands around the rounded SW corner drum!
  const swGlassBandGeo = new THREE.CylinderGeometry(swDrumR + 0.06, swDrumR + 0.06, 1.82, 18, 1, true, -Math.PI / 2 + 0.06, Math.PI / 2 - 0.12);
  const swBandTrimGeo = new THREE.CylinderGeometry(swDrumR + 0.1, swDrumR + 0.1, 0.14, 18, 1, true, -Math.PI / 2, Math.PI / 2);
  for (let f = 0; f < 4; f++) {
    const y = 5.7 + f * 3.08;
    const bandH = f === 0 ? 2.25 : 1.82;
    const bandGeo =
      f === 0
        ? new THREE.CylinderGeometry(swDrumR + 0.06, swDrumR + 0.06, bandH, 18, 1, true, -Math.PI / 2 + 0.05, Math.PI / 2 - 0.1)
        : swGlassBandGeo;
    const glassBand = new THREE.Mesh(bandGeo, mats.trioBlueGlass);
    glassBand.position.set(swDrumCx, y + 0.1, swDrumCz);
    group.add(glassBand);

    for (const dy of [-bandH / 2, bandH / 2]) {
      const trim = new THREE.Mesh(swBandTrimGeo, mats.alNoorWhiteCladding);
      trim.position.set(swDrumCx, y + 0.1 + dy, swDrumCz);
      group.add(trim);
    }
    // Crisp white vertical mullions distributed along the curved corner glazing
    for (let m = 0; m <= 5; m++) {
      const ang = -Math.PI / 2 + 0.08 + (m / 5) * (Math.PI / 2 - 0.16);
      const mull = makeBox(0.09, bandH + 0.06, 0.09, mats.alNoorWhiteCladding, swDrumCx + Math.sin(ang) * (swDrumR + 0.09), y + 0.1, swDrumCz + Math.cos(ang) * (swDrumR + 0.09), false);
      group.add(mull);
    }

    // Recessed rectangular side balcony immediately north of the curved corner (z = 4.5)
    group.add(makeBox(0.75, 0.88, 2.2, mats.damasIvoryStucco, wfx - 0.25, y - 0.62, 4.4));
    group.add(makeBox(0.08, 0.08, 2.2, mats.alNoorWhiteCladding, wfx - 0.64, y - 0.06, 4.4, false));
    group.add(makeBox(0.22, 1.72, 1.9, mats.trioBlueGlass, wfx - 0.04, y + 0.18, 4.4, false));
  }

  // Black-Steel Slatted Outdoor Dining Pergola hugging the West Nahda Gardens frontage
  const pergola = new THREE.Group();
  pergola.position.set(podLeftX - 1.55, 0.16, podCenterZ - 0.4);
  for (const px of [-1.45, 1.45]) {
    for (const pz of [-4.0, 0, 4.0]) {
      pergola.add(makeBox(0.11, 2.85, 0.11, mats.palmBlackSteel, px, 1.425, pz));
    }
  }
  // Louvered dark-steel overhang frame + horizontal shade slats
  pergola.add(makeBox(3.15, 0.14, 8.35, mats.palmBlackSteel, 0, 2.88, 0));
  for (let s = -3.7; s <= 3.7; s += 0.62) {
    pergola.add(makeBox(2.98, 0.05, 0.12, mats.darkSteel, 0, 2.95, s, false));
  }
  // Terracotta planter troughs along the outer 19A St edge overflowing with dense green hedges
  for (let bz = -3.1; bz <= 3.1; bz += 1.55) {
    pergola.add(makeBox(0.56, 0.56, 1.42, mats.starResTerracotta, -1.5, 0.28, bz));
    const shrub = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.44, 0),
      Math.round(bz) % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
    );
    shrub.scale.set(0.95, 0.85, 1.38);
    shrub.position.set(-1.5, 0.82, bz);
    pergola.add(shrub);
  }
  // White outdoor AC condenser unit tucked along left/north planter edge
  pergola.add(makeBox(0.52, 0.92, 0.98, mats.alNoorWhiteCladding, -1.65, 0.58, -2.5));
  pergola.add(makeBox(0.06, 0.62, 0.72, mats.darkSteel, -1.92, 0.6, -2.5, false));
  // Parked black commuter bicycle with yellow rear crate leaning outside the planters
  const bikeGroup = new THREE.Group();
  bikeGroup.position.set(-1.96, 0, 1.4);
  for (const wz of [-0.52, 0.52]) {
    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.035, 8, 14), mats.tireRubber);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(0, 0.34, wz);
    bikeGroup.add(wheel);
  }
  bikeGroup.add(makeBox(0.06, 0.06, 1.05, mats.darkSteel, 0, 0.62, 0, false));
  bikeGroup.add(makeBox(0.36, 0.34, 0.42, mats.deliveryBoxYellow, 0, 0.86, -0.45));
  pergola.add(bikeGroup);
  // Dark green street waste bin right beside the pergola corner
  const trashBin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.88, 10), mats.treeFoliage);
  trashBin.position.set(-1.55, 0.44, 3.9);
  pergola.add(trashBin);
  // Outdoor café tables beneath pergola
  for (const tz of [-2.0, 0.4, 2.6]) {
    pergola.add(makeBox(0.85, 0.06, 0.85, mats.palmTeakWood, 0.15, 0.76, tz, false));
    pergola.add(makeBox(0.1, 0.74, 0.1, mats.palmBlackSteel, 0.15, 0.37, tz, false));
  }
  group.add(pergola);

  // Red Octagonal Bilingual "قف / STOP" Sign on SW Corner Apron (facing SW toward 19A St traffic)
  const stopPost = new THREE.Group();
  stopPost.position.set(podLeftX - 2.95, 0.16, podSouthZ + 0.95);
  const sPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.55, 8), mats.chromeTrim);
  sPole.position.y = 1.28;
  stopPost.add(sPole);
  const sBoard = new THREE.Mesh(new THREE.PlaneGeometry(0.84, 0.84), mats.stopSign);
  sBoard.position.set(-0.045, 2.42, 0.045);
  sBoard.rotation.y = -Math.PI * 0.25;
  stopPost.add(sBoard);
  group.add(stopPost);

  return group;
}

/**
 * 7. West Street 31 14-Story Cool Slate-Blue / Periwinkle Chrome-Ribbon Tower (W2 — Photos 18-40-29, 18-40-42, 18-40-51!)
 * Distinctive modern slate-blue high-rise south of the open sandy parking lot featuring:
 * - Solid cool-grey / taupe ground compound wall along Street 31 (+X) and sandy lot (-Z)
 * - Full-height vertical reflective blue-glass curtain-wall ribbon on Street 31 (+X) face framed by a tall cylindrical chrome pole
 * - Stacked bowed balconies trimmed with horizontal brushed-chrome bands & tinted blue glass balustrades
 * - North flank bright blue square windows flanking a central recessed blue-glass balcony column
 */
export function buildStreet31WestGreyChromeTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street31WestGreyChromeTower';

  const w = 21.6;
  const h = 42.0;
  const d = 14.2;
  const hw = w / 2;
  const hd = d / 2;
  const fx = hw; // East face overlooking Street 31!

  // Solid cool-grey / taupe ground podium & street-facing compound wall (Photos 18-40-29 & 18-40-42!)
  group.add(makeBox(w + 0.4, 4.2, d + 0.4, mats.p531TaupeStucco, 0, 2.1, 0));
  for (const gy of [1.2, 2.4, 3.6, 4.18]) {
    group.add(makeBox(w + 0.56, 0.08, d + 0.56, mats.alNoorSlateBand, 0, gy, 0, false));
  }
  // Ground dark garage portal & metal louvers along Street 31 (+X)
  group.add(makeBox(0.32, 3.0, 3.2, mats.trioDarkGranite, fx + 0.14, 1.5, 4.4, false));
  group.add(makeBox(0.24, 2.4, 2.8, mats.louverDoor, fx + 0.16, 1.4, -4.6, false));

  // Main 14-story cool slate-blue / periwinkle stucco tower shaft
  group.add(makeBox(w, h - 4.2, d, mats.westSlateBlueStucco, 0, 4.2 + (h - 4.2) / 2, 0));

  // Full-height vertical reflective blue-glass curtain-wall ribbon on East (+X) Street 31 face!
  const ribbonZ = -1.2;
  group.add(makeBox(0.52, h - 4.4, 3.6, mats.alNoorCobaltGlass, fx + 0.16, 4.4 + (h - 4.4) / 2, ribbonZ, false));
  // Vertical brushed-chrome framing mullions + signature cylindrical chrome pole running full height!
  for (const mz of [-3.05, 0.65]) {
    group.add(makeBox(0.32, h - 4.2, 0.16, mats.chromeTrim, fx + 0.32, 4.4 + (h - 4.2) / 2, ribbonZ + mz, false));
  }
  const chromePole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16, 0.16, h - 3.6, 12),
    mats.chromeTrim,
  );
  chromePole.position.set(fx + 0.78, 4.2 + (h - 3.6) / 2, ribbonZ - 1.85);
  group.add(chromePole);

  // 12 upper residential floors (floors 2..13)
  const bowSlabGeo = new THREE.CylinderGeometry(2.1, 2.1, 0.34, 14, 1, false, 0, Math.PI);
  const bowChromeGeo = new THREE.CylinderGeometry(2.14, 2.14, 0.14, 14, 1, false, 0, Math.PI);
  const bowGlassGeo = new THREE.CylinderGeometry(2.05, 2.05, 0.92, 14, 1, true, 0, Math.PI);

  for (let f = 0; f < 12; f++) {
    const y = 5.9 + f * 3.02;

    // Horizontal chrome mullion across the East blue-glass curtain ribbon
    group.add(makeBox(0.56, 0.14, 3.7, mats.chromeTrim, fx + 0.24, y - 1.25, ribbonZ, false));

    // Stacked bowed balconies trimmed in horizontal chrome bands flanking the glass ribbon (Photo 18-40-42!)
    for (const bz of [-4.8, 3.6]) {
      const slab = new THREE.Mesh(bowSlabGeo, mats.alNoorSlateBand);
      slab.position.set(fx - 0.7, y - 1.18, bz);
      slab.castShadow = true;
      group.add(slab);

      const band = new THREE.Mesh(bowChromeGeo, mats.chromeTrim);
      band.position.set(fx - 0.7, y - 1.18, bz);
      group.add(band);

      const rail = new THREE.Mesh(bowGlassGeo, mats.trioBlueGlass);
      rail.position.set(fx - 0.7, y - 0.56, bz);
      group.add(rail);

      const topBand = new THREE.Mesh(bowChromeGeo, mats.chromeTrim);
      topBand.position.set(fx - 0.7, y - 0.08, bz);
      group.add(topBand);

      group.add(makeBox(0.22, 1.75, 2.5, mats.alNoorCobaltGlass, fx + 0.05, y + 0.1, bz, false));
    }

    // North (-Z facing the open sandy parking lot, Photo 18-40-29!):
    // Bright blue square windows flanking a central recessed blue-glass balcony column
    for (const wx of [-6.0, -3.2, 3.2, 6.0]) {
      group.add(makeBox(1.55, 1.48, 0.22, mats.alNoorCobaltGlass, wx, y + 0.1, -hd - 0.05, false));
    }
    group.add(makeBox(3.4, 0.3, 1.15, mats.alNoorSlateBand, 0, y - 1.15, -hd - 0.45));
    group.add(makeBox(3.3, 0.88, 0.14, mats.trioBlueGlass, 0, y - 0.56, -hd - 0.96, false));
    group.add(makeBox(3.35, 0.1, 0.16, mats.chromeTrim, 0, y - 0.08, -hd - 0.96, false));

    // South (+Z) tidy paired blue windows
    for (const wx of [-5.2, -1.2, 2.8, 6.0]) {
      group.add(makeBox(1.65, 1.45, 0.22, mats.alNoorCobaltGlass, wx, y + 0.1, hd + 0.05, false));
    }
  }

  // Periwinkle-blue North compound wall bordering the wide open gravel parking lot + South sloping garage ramp wall
  group.add(makeBox(w + 1.8, 2.65, 0.45, mats.westSlateBlueStucco, 0, 1.32, -hd - 1.6));
  group.add(makeBox(w + 2.0, 0.18, 0.58, mats.alNoorWhiteCladding, 0, 2.72, -hd - 1.6, false));
  // South sloping underground parking garage driveway ramp wall separating Blue Building & Jabri Tower
  group.add(makeBox(w * 0.72, 2.1, 0.35, mats.westSlateBlueStucco, -1.8, 1.05, hd + 2.4));
  group.add(makeBox(w * 0.72, 0.16, 2.2, mats.asphalt, -1.8, 0.12, hd + 1.15, false, true));

  // Rooftop slate-blue crown with twin chrome accent ribbons
  group.add(makeBox(w + 0.6, 1.0, d + 0.6, mats.westSlateBlueStucco, 0, h + 0.5, 0));
  group.add(makeBox(w + 0.74, 0.18, d + 0.74, mats.chromeTrim, 0, h + 0.95, 0, false));
  group.add(makeBox(w * 0.48, 2.2, d * 0.45, mats.alNoorSlateBand, -1.2, h + 1.9, 0));

  // === 19A ST WEST (-X) FRONT ELEVATION OF RASHID AL BHAKIT BLUE BUILDING (White Front + Twin Royal-Blue Glass Strips + 2-Story Mirror-Chrome Podium!) ===
  const wfx = -hw;
  // Crisp WHITE architectural front cladding wrapping the 19A St West facade & returning 2.6m around NW/SW corners
  group.add(makeBox(2.6, h - 4.0, d + 0.28, mats.alNoorWhiteCladding, wfx + 1.2, 4.0 + (h - 4.0) / 2, 0));
  // Stepped crisp white classical-modern rooftop pediment cornice framing the 19A St skyline
  group.add(makeBox(1.8, 1.85, d + 0.8, mats.alNoorWhiteCladding, wfx + 0.6, h + 0.92, 0));

  // Ground stone entrance plinth with wide dark stairs, twin brushed-chrome handrails & left white double louvered utility doors
  group.add(makeBox(0.42, 4.1, d + 0.48, mats.fillerLimestone, wfx - 0.12, 2.05, 0));
  group.add(makeBox(1.6, 3.25, 4.4, mats.trioDarkGranite, wfx + 0.5, 1.65, 0, false));
  for (let st = 0; st < 4; st++) {
    group.add(makeBox(0.55 + st * 0.28, 0.16, 4.1, mats.alNoorSlateBand, wfx - 0.45 - st * 0.16, 0.08 + (3 - st) * 0.15, 0, false));
  }
  for (const hz of [-1.85, 1.85]) {
    group.add(makeBox(1.3, 0.06, 0.06, mats.chromeTrim, wfx - 0.75, 1.05, hz, false));
    group.add(makeBox(0.06, 0.95, 0.06, mats.chromeTrim, wfx - 1.35, 0.55, hz, false));
  }
  // White louvered utility doors on left (North) ground flank + small blue utility bins
  group.add(makeBox(0.22, 2.55, 2.5, mats.louverDoor, wfx - 0.28, 1.42, -4.6, false));
  for (const binZ of [-8.2, -7.5]) {
    group.add(makeBox(0.55, 0.85, 0.55, mats.alNoorCobaltGlass, wfx - 0.55, 0.44, binZ, false));
  }

  // SIGNATURE 2-STORY MIRROR-CHROME BANDED GLASS PODIUM (floors 2 & 3: y = 4.1..10.6m)
  group.add(makeBox(1.25, 6.2, d + 0.75, mats.alNoorCobaltGlass, wfx - 0.42, 7.25, 0));
  for (const cy of [4.25, 7.25, 10.35]) {
    group.add(makeBox(1.48, 0.74, d + 1.05, mats.chromeTrim, wfx - 0.48, cy, 0, false));
  }
  // Centered vertical brushed-chrome cylinder + 3 gleaming collars spanning ONLY the 2-story podium right above the front entrance!
  const wChromeCyl = new THREE.Mesh(
    new THREE.CylinderGeometry(0.32, 0.32, 6.6, 14),
    mats.chromeTrim,
  );
  wChromeCyl.position.set(wfx - 1.12, 7.45, 0);
  group.add(wChromeCyl);
  for (const ringY of [5.6, 7.25, 8.9]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.08, 8, 16), mats.chromeTrim);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(wfx - 1.12, ringY, 0);
    group.add(ring);
  }

  // TWIN FULL-HEIGHT VERTICAL REFLECTIVE ROYAL-BLUE GLASS CURTAIN-WALL STRIPS flanking the center (z = -4.25, +4.25)
  for (const gz of [-4.25, 4.25]) {
    group.add(makeBox(0.38, h - 10.2, 2.75, mats.alNoorCobaltGlass, wfx - 0.14, 10.5 + (h - 10.2) / 2, gz, false));
    for (let f = 0; f < 10; f++) {
      group.add(makeBox(0.44, 0.12, 2.82, mats.alNoorWhiteCladding, wfx - 0.18, 12.0 + f * 3.02, gz, false));
    }
  }

  // CENTRAL RECESSED CURVED ROYAL-BLUE BALCONY BAY rising floors 4..13 between the twin blue-glass strips
  const cBlueSlabGeo = new THREE.CylinderGeometry(2.2, 2.2, 0.34, 14, 1, false, Math.PI, Math.PI);
  const cBlueRailGeo = new THREE.CylinderGeometry(2.18, 2.18, 0.86, 14, 1, true, Math.PI, Math.PI);
  for (let f = 2; f < 12; f++) {
    const y = 5.9 + f * 3.02;
    const slab = new THREE.Mesh(cBlueSlabGeo, mats.alNoorWhiteCladding);
    slab.position.set(wfx + 1.35, y - 1.18, 0);
    slab.castShadow = true;
    group.add(slab);
    const blueRail = new THREE.Mesh(cBlueRailGeo, mats.alNoorCobaltGlass);
    blueRail.position.set(wfx + 1.35, y - 0.58, 0);
    group.add(blueRail);
    group.add(makeBox(0.24, 1.85, 3.6, mats.trioDarkGranite, wfx - 0.04, y + 0.12, 0, false));
  }

  return group;
}

/**
 * 8. West Street 31 4-Story Apricot-Peach & White Curved-Balcony Building (W5 — Photos 18-41-20, 18-41-28, 18-41-32, 18-41-35!)
 * Signature 4-story apricot-peach residential block between Al Wadi Residence and Novo Pharmacy featuring:
 * - Warm apricot-peach stucco body with crisp white horizontal roof cornice stripe
 * - Sweeping curved white-slab balconies on the South-East wing with emerald-tinted glass railings & potted balcony greenery
 * - Stepped North-East corner balconies supported by tall white cylindrical columns & emerald glass balustrades
 * - Ground plinth with 3 wide open rectangular parking cutouts (parked white SUV visible inside), white double louvered doors & south RTA post
 */
export function buildStreet31WestPeachCurved(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street31WestPeachCurved';

  const w = 19.6;
  const h = 14.6;
  const d = 15.6;
  const hw = w / 2;
  const hd = d / 2;
  const fx = hw; // East face overlooking Street 31!

  // Ground floor warm apricot-peach plinth + 3 upper residential stories
  group.add(makeBox(w, h, d, mats.apricotPeachStucco, 0, h / 2, 0));

  // Crisp white top roof parapet cornice band (Photo 18-41-28!)
  group.add(makeBox(w + 0.48, 0.62, d + 0.48, mats.apricotPeachStucco, 0, h + 0.31, 0));
  group.add(makeBox(w + 0.56, 0.16, d + 0.56, mats.alNoorWhiteCladding, 0, h + 0.58, 0, false));

  // Ground Floor East (+X Street 31) Features:
  // 3 wide open rectangular parking cutouts (Photo 18-41-28 bottom-left!) with parked white SUV nose visible inside!
  for (const [idx, cz] of [0.1, 2.75, 5.2].entries()) {
    group.add(makeBox(0.28, 2.1, 2.15, mats.fillerLimestone, fx + 0.02, 1.85, cz, false));
    group.add(makeBox(1.4, 1.86, 1.9, mats.trioDarkGranite, fx - 0.52, 1.85, cz, false));
    if (idx === 1) {
      // White SUV parked inside middle cutout (exact match to Photo 18-41-28!)
      group.add(makeBox(0.95, 0.84, 1.45, mats.carWhite, fx - 0.35, 1.38, cz + 0.1, false));
      group.add(makeBox(0.82, 0.42, 1.3, mats.carGlass, fx - 0.46, 1.9, cz + 0.1, false));
    }
  }
  // North-East wide dark ventilated ground slot (Photo 18-41-28 bottom-right!)
  group.add(makeBox(0.32, 1.35, 3.2, mats.trioDarkGranite, fx - 0.02, 2.55, -4.6, false));
  group.add(makeBox(0.42, 0.18, 4.4, mats.alNoorWhiteCladding, fx + 0.08, 3.88, -4.6, false));

  // White double louvered utility doors at South-East edge (Photo 18-41-28 far left!)
  group.add(makeBox(0.18, 2.45, 1.45, mats.louverDoor, fx + 0.05, 1.25, 6.65, false));

  // North-East Stepped Corner Balconies (floors 2, 3, 4) with tall white cylindrical columns & emerald glass railings!
  const colGeo = new THREE.CylinderGeometry(0.25, 0.25, 3.05, 12);
  for (let f = 0; f < 3; f++) {
    const y = 5.45 + f * 3.1;

    // Stepped corner slab wrapping East & North-East
    group.add(makeBox(2.4, 0.46, 4.6, mats.apricotPeachStucco, fx + 0.45, y - 1.22, -4.7));
    // Tall white cylindrical structural column at the NE corner of each balcony
    const col = new THREE.Mesh(colGeo, mats.alNoorWhiteCladding);
    col.position.set(fx + 1.25, y + 0.1, -6.55);
    col.castShadow = true;
    group.add(col);
    // Emerald/teal glass balustrades + slim chrome top rail on East and North edges
    group.add(makeBox(0.1, 0.92, 4.45, mats.emeraldBalconyGlass, fx + 1.58, y - 0.54, -4.7, false));
    group.add(makeBox(0.12, 0.08, 4.5, mats.chromeTrim, fx + 1.58, y - 0.06, -4.7, false));
    group.add(makeBox(2.25, 0.92, 0.1, mats.emeraldBalconyGlass, fx + 0.48, y - 0.54, -6.95, false));
    group.add(makeBox(2.3, 0.08, 0.12, mats.chromeTrim, fx + 0.48, y - 0.06, -6.95, false));

    // Recessed green-tinted corner windows & sliding doors
    group.add(makeBox(0.22, 1.82, 3.2, mats.damasWindowGreen, fx + 0.04, y + 0.18, -4.5, false));

    // Potted balcony greenery tucked behind emerald glass (Photo 18-41-28!)
    const plant = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.42, 0),
      f % 2 === 0 ? mats.treeFoliage : mats.treeFoliageLight,
    );
    plant.position.set(fx + 0.98, y - 0.35, -3.6);
    group.add(plant);
  }

  // South-East Sweeping Curved White-Slab Balconies (floors 2, 3, 4 — iconic hero feature of Photo 18-41-28!)
  const curveSlabGeo = new THREE.CylinderGeometry(3.2, 3.2, 0.56, 18, 1, false, 0, Math.PI);
  const curveGrooveGeo = new THREE.CylinderGeometry(3.23, 3.23, 0.08, 18, 1, false, 0, Math.PI);
  const curveGlassGeo = new THREE.CylinderGeometry(3.12, 3.12, 0.94, 18, 1, true, 0, Math.PI);
  const curveRailGeo = new THREE.TorusGeometry(3.14, 0.045, 8, 20, Math.PI);
  const curvedZ = 2.6;

  for (let f = 0; f < 3; f++) {
    const y = 5.45 + f * 3.1;

    // Sweeping white curved balcony slab with horizontal shadow groove
    const slab = new THREE.Mesh(curveSlabGeo, mats.alNoorWhiteCladding);
    slab.position.set(fx - 1.15, y - 1.22, curvedZ);
    slab.castShadow = true;
    group.add(slab);

    const groove = new THREE.Mesh(curveGrooveGeo, mats.apricotPeachStucco);
    groove.position.set(fx - 1.15, y - 1.22, curvedZ);
    group.add(groove);

    // Curved emerald-tinted glass balustrade + chrome top rail
    const glass = new THREE.Mesh(curveGlassGeo, mats.emeraldBalconyGlass);
    glass.position.set(fx - 1.15, y - 0.48, curvedZ);
    group.add(glass);

    const rail = new THREE.Mesh(curveRailGeo, mats.chromeTrim);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = -Math.PI / 2;
    rail.position.set(fx - 1.15, y + 0.0, curvedZ);
    group.add(rail);

    // Recessed glazing & potted plants inside curved balconies
    group.add(makeBox(0.22, 1.85, 4.4, mats.damasWindowGreen, fx + 0.04, y + 0.18, curvedZ, false));
    if (f < 2) {
      for (const pz of [1.2, 3.9]) {
        const bush = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.45, 0),
          pz < 2 ? mats.treeFoliage : mats.treeFoliageLight,
        );
        bush.position.set(fx + 1.05, y - 0.3, pz);
        group.add(bush);
      }
    }
  }

  // Sweeping curved white top canopy crowning the SE curved balcony wing (Photo 18-41-28 top-left!)
  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(3.25, 3.25, 0.85, 18, 1, false, 0, Math.PI),
    mats.alNoorWhiteCladding,
  );
  crown.position.set(fx - 1.15, h + 0.25, curvedZ);
  crown.castShadow = true;
  group.add(crown);
  const topCol = new THREE.Mesh(colGeo, mats.alNoorWhiteCladding);
  topCol.position.set(fx + 1.45, h - 1.5, curvedZ);
  group.add(topCol);

  // North (-Z) and South (+Z) tidy paired green-tinted windows with pale cream trim frames
  for (let f = 0; f < 3; f++) {
    const y = 5.6 + f * 3.1;
    for (const wx of [-5.2, -1.6, 2.0, 5.2]) {
      group.add(makeBox(1.75, 1.48, 0.22, mats.damasWindowGreen, wx, y, -hd - 0.05, false));
      group.add(makeBox(1.75, 1.48, 0.22, mats.damasWindowGreen, wx, y, hd + 0.05, false));
    }
  }

  // === 19A ST WEST (-X) SYMMETRICAL FACADE OF 4-STORY APRICOT-PEACH CURVED BUILDING ===
  const wfx = -hw;

  // Ground floor: open white square colonnade pillars, recessed central glazed lobby, right underground garage portal with boom gate, & crisp white cornice beam
  group.add(makeBox(2.2, 3.65, 6.2, mats.trioDarkGranite, wfx + 0.9, 1.82, 0, false));
  group.add(makeBox(0.18, 2.95, 4.4, mats.carGlass, wfx + 0.05, 1.65, 0, false));
  // Right (South) underground parking entry portal with striped red-white boom barrier
  group.add(makeBox(2.0, 3.3, 3.4, mats.trioDarkGranite, wfx + 0.85, 1.65, 4.6, false));
  group.add(makeBoomGateZ(mats, wfx - 0.1, 1.05, 4.6, 2.9));
  // Left (North) open undercroft parking bay
  group.add(makeBox(2.0, 3.3, 3.2, mats.trioDarkGranite, wfx + 0.85, 1.65, -4.6, false));
  // Crisp white square ground colonnade pillars across the 19A St frontage
  for (const cz of [-7.45, -5.85, -3.05, 3.05, 5.85, 7.45]) {
    group.add(makeBox(0.56, 3.9, 0.56, mats.alNoorWhiteCladding, wfx - 0.35, 1.95, cz));
  }
  group.add(makeBox(1.5, 0.38, d + 0.6, mats.alNoorWhiteCladding, wfx - 0.32, 3.92, 0, false));

  // CENTER HERO: Sweeping convex curved white-slab balconies with emerald-green glass railings (centered at z = 0!)
  const wCurveSlabGeo = new THREE.CylinderGeometry(3.35, 3.35, 0.52, 20, 1, false, Math.PI, Math.PI);
  const wCurveGlassGeo = new THREE.CylinderGeometry(3.26, 3.26, 0.92, 20, 1, true, Math.PI, Math.PI);
  const wCurveRailGeo = new THREE.TorusGeometry(3.28, 0.045, 8, 22, Math.PI);
  for (let f = 0; f < 3; f++) {
    const y = 5.45 + f * 3.1;
    const slab = new THREE.Mesh(wCurveSlabGeo, mats.alNoorWhiteCladding);
    slab.position.set(wfx + 1.45, y - 1.22, 0);
    slab.castShadow = true;
    group.add(slab);
    const glass = new THREE.Mesh(wCurveGlassGeo, mats.emeraldBalconyGlass);
    glass.position.set(wfx + 1.45, y - 0.5, 0);
    group.add(glass);
    const rail = new THREE.Mesh(wCurveRailGeo, mats.chromeTrim);
    rail.rotation.x = Math.PI / 2;
    rail.rotation.z = Math.PI / 2;
    rail.position.set(wfx + 1.45, y - 0.02, 0);
    group.add(rail);
    group.add(makeBox(0.22, 1.85, 5.0, mats.damasWindowGreen, wfx - 0.04, y + 0.18, 0, false));
  }
  // Twin tall white cylindrical classical columns framing the top curved balcony under the arched crown!
  for (const cz of [-2.9, 2.9]) {
    const topCol = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 3.15, 12), mats.alNoorWhiteCladding);
    topCol.position.set(wfx - 0.45, h - 1.55, cz);
    topCol.castShadow = true;
    group.add(topCol);
  }
  // ICONIC SEMICIRCULAR WHITE ARCHED ROOF PEDIMENT WITH CENTRAL PEACH-APRICOT KEYSTONE!
  const peachArchShape = new THREE.Shape();
  peachArchShape.moveTo(-3.45, 0);
  peachArchShape.lineTo(3.45, 0);
  peachArchShape.lineTo(3.45, 0.45);
  peachArchShape.absarc(0, 0.45, 3.45, 0, Math.PI, false);
  peachArchShape.closePath();
  const peachArchGeo = new THREE.ExtrudeGeometry(peachArchShape, { depth: 1.05, bevelEnabled: false });
  peachArchGeo.rotateY(-Math.PI / 2);
  const peachArch = new THREE.Mesh(peachArchGeo, mats.alNoorWhiteCladding);
  peachArch.position.set(wfx + 0.25, h - 0.1, 0);
  peachArch.castShadow = true;
  group.add(peachArch);
  // Central peach-apricot vertical keystone block crowning the white arch
  group.add(makeBox(1.18, 0.95, 0.56, mats.apricotPeachStucco, wfx - 0.28, h + 3.55, 0));

  // SYMMETRICAL INNER FLANKS (z = -4.65, +4.65): White-framed vertical window columns with embossed circular peach medallions & floor-4 arched lunette windows!
  for (const fzPos of [-4.65, 4.65]) {
    // Crisp white vertical framing surround spanning floors 2..3
    group.add(makeBox(0.24, 6.2, 1.85, mats.alNoorWhiteCladding, wfx - 0.06, 7.25, fzPos, false));
    // Square green-tinted windows on floors 2 & 3
    for (const wy of [5.65, 8.75]) {
      group.add(makeBox(0.26, 1.55, 1.38, mats.damasWindowGreen, wfx - 0.12, wy, fzPos, false));
    }
    // Embossed circular peach medallion plaque between floors 2 & 3
    group.add(makeBox(0.28, 1.1, 1.48, mats.damasIvoryStucco, wfx - 0.12, 7.2, fzPos, false));
    const med = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 14), mats.apricotPeachStucco);
    med.rotation.z = Math.PI / 2;
    med.position.set(wfx - 0.26, 7.2, fzPos);
    group.add(med);
    // Floor 4 white-framed semicircular arched window
    group.add(makeBox(0.26, 1.45, 1.68, mats.alNoorWhiteCladding, wfx - 0.06, 11.85, fzPos, false));
    group.add(makeBox(0.28, 1.15, 1.25, mats.damasWindowGreen, wfx - 0.12, 11.75, fzPos, false));
    const archTop = new THREE.Mesh(
      new THREE.CylinderGeometry(0.84, 0.84, 0.26, 14, 1, false, 0, Math.PI),
      mats.alNoorWhiteCladding,
    );
    archTop.rotation.z = Math.PI / 2;
    archTop.position.set(wfx - 0.06, 12.55, fzPos);
    group.add(archTop);
  }

  // SYMMETRICAL OUTER WINGS (z = -6.7, +6.7): Recessed corner balconies with tall white square corner piers & emerald-green glass balustrades
  for (const side of [-1, 1]) {
    const oz = side * 6.75;
    // Tall crisp white square outer corner pier spanning floors 2..4
    group.add(makeBox(0.62, h - 3.9, 0.62, mats.alNoorWhiteCladding, wfx - 0.42, 3.9 + (h - 3.9) / 2, side * 7.55));
    for (let f = 0; f < 3; f++) {
      const y = 5.45 + f * 3.1;
      group.add(makeBox(1.35, 0.34, 2.05, mats.alNoorWhiteCladding, wfx - 0.38, y - 1.22, oz));
      group.add(makeBox(0.1, 0.88, 1.95, mats.emeraldBalconyGlass, wfx - 0.96, y - 0.56, oz, false));
      group.add(makeBox(0.12, 0.06, 1.98, mats.chromeTrim, wfx - 0.96, y - 0.08, oz, false));
      group.add(makeBox(0.22, 1.75, 1.75, mats.damasWindowGreen, wfx - 0.04, y + 0.16, oz, false));
    }
  }

  return group;
}

/**
 * 9. Street 31 Contextual Streetlamps, RTA 241C Signs, Yield Sign, Parked Vehicles, Delivery Bikes & Corner Bollards
 * Positioned in world space (root at 0,0,0) following sampleStreet31Centerline(t) cleanly along curbs!
 */
export function buildStreet31PropsPack(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street31VehiclesAndPropsPack';

  // 1. Curved black Dubai streetlamps along West curb of Street 31 (Photos 16-10-38 & 16-10-43!)
  for (const [idx, t] of [0.18, 0.42, 0.66, 0.86].entries()) {
    const p = sampleStreet31Centerline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    // Notice tangent points South (+Z), so right = (-tangentZ, tangentX) points WEST (-X)!
    const lamp = buildDubaiStreetlamp(mats);
    lamp.name = `street31_lamp_${idx + 1}`;
    lamp.position.set(p.x + rightX * 5.6, 0.16, p.z + rightZ * 5.6);
    lamp.rotation.y = Math.atan2(-rightX, -rightZ) - Math.PI / 2;
    group.add(lamp);
  }

  // 2. Blue RTA Paid Parking "P 241C" posts along Street 31 East curb & West Peach Curved edge
  for (const [t, side] of [
    [0.33, -5.4],
    [0.72, -5.4],
    [0.76, 5.4],
  ] as [number, number][]) {
    const p = sampleStreet31Centerline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const rta = buildRtaParkingPost(mats);
    rta.position.set(p.x + rightX * side, 0.16, p.z + rightZ * side);
    rta.rotation.y = p.angleY + (side < 0 ? Math.PI : 0);
    group.add(rta);
  }

  // 3. Parked Street 31 Vehicles matching both East & West street corridor photo sets!
  // Note: tangent points South (+Z), so -rightX/-rightZ is EAST curb, +rightX/+rightZ is WEST curb.
  const curbCars: [
    number,
    number,
    'suv_white' | 'suv_maroon' | 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige',
    boolean,
  ][] = [
    // East curb beside Al Wasl P526 (grey/silver SUV + white SUV — Photo 16-09-52)
    [0.25, -3.5, 'sedan_silver', false],
    [0.30, -3.5, 'suv_white', false],
    // Dark Mitsubishi Pajero-style SUV at P526 -> P531 transition (Photo 16-10-00!)
    [0.36, -3.5, 'sedan_charcoal', false],
    // Silver SUV + Maroon sedan + Silver SUV row outside Al Nahda P531 (Photo 16-10-10!)
    [0.44, -3.5, 'suv_white', false],
    [0.49, -3.5, 'suv_maroon', false],
    [0.54, -3.5, 'sedan_silver', false],
    // White sedan parked outside Al Wasl P557 (Photo 16-10-38 & 16-10-43!)
    [0.77, -3.4, 'sedan_white', true],
    // West curb cars along West Street 31:
    // Dark coupe outside W1 Taupe Oval Tower (Photo 18-40-17)
    [0.28, 3.5, 'sedan_charcoal', false],
    // Silver Lexus sedan + White SUV beside open sandy parking lot (Photo 18-40-29!)
    [0.35, 3.5, 'sedan_silver', false],
    [0.38, 3.5, 'suv_white', false],
    // Dark silver/charcoal Jeep Wrangler outside Al Wadi Residence (Photo 18-41-10 & 18-41-15!)
    [0.63, 3.5, 'sedan_charcoal', false],
    // White hatchback/sedan parked along West curb outside Novo Pharmacy (Photo 16-10-38 & 18-41-44!)
    [0.80, 3.4, 'sedan_white', false],
  ];

  curbCars.forEach(([t, lateral, variant, facingNorth], idx) => {
    const p = sampleStreet31Centerline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const car = buildVehicle(mats, variant);
    car.name = `street31_car_${idx + 1}`;
    car.position.set(p.x + rightX * lateral, 0.02, p.z + rightZ * lateral);
    car.rotation.y = p.angleY + (facingNorth ? Math.PI : 0);
    group.add(car);
  });

  // 4. Delivery motorbikes along Street 31 East curb:
  //    Blue-box motorbike outside P531 (Photo 16-10-14!) & Orange-box scooter outside Hassani 16 (Photo 16-10-23!)
  const pBlue = sampleStreet31Centerline(0.41);
  const blueBike = makeStreet31DeliveryBike(mats, 'blue');
  blueBike.position.set(
    pBlue.x - -pBlue.tangentZ * 4.9,
    0.16,
    pBlue.z - pBlue.tangentX * 4.9,
  );
  blueBike.rotation.y = pBlue.angleY + 0.35;
  group.add(blueBike);

  const pOrange = sampleStreet31Centerline(0.57);
  const orangeBike = makeStreet31DeliveryBike(mats, 'orange');
  orangeBike.position.set(
    pOrange.x - -pOrange.tangentZ * 4.9,
    0.16,
    pOrange.z - pOrange.tangentX * 4.9,
  );
  orangeBike.rotation.y = pOrange.angleY - 0.3;
  group.add(orangeBike);

  // 5. White HiAce delivery van & black-white safety bollards at Ahmad Building N2 curved corner apron (Photo 16-10-59!)
  const ahmadVan = buildHiAceVan(mats);
  ahmadVan.name = 'street31_ahmad_corner_van';
  ahmadVan.position.set(-57.8, 0.16, 59.8);
  ahmadVan.rotation.y = Math.PI / 2 - 0.14;
  group.add(ahmadVan);

  // Corner green-white bollards along Ahmad Building N2 sidewalk curve
  for (let i = 0; i < 4; i++) {
    const bx = -62.2 + i * 1.15;
    const bz = 58.6 + (3 - i) * 0.45;
    const bollard = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.82, 8),
      i % 2 === 0 ? mats.darkSteel : mats.barrierWhite,
    );
    bollard.position.set(bx, 0.56, bz);
    group.add(bollard);
  }

  // 6. Red-and-white inverted triangular Yield sign at Street 31 / Street 26 SW corner (Photo 18-41-57!)
  const yieldPost = new THREE.Group();
  yieldPost.name = 'street31_yield_sign';
  yieldPost.position.set(-75.2, 0.16, 61.2);
  const yPole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 8), mats.chromeTrim);
  yPole.position.y = 1.25;
  yieldPost.add(yPole);
  const yBoard = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.78), mats.yieldSign);
  yBoard.position.set(0, 2.38, -0.05);
  yBoard.rotation.y = Math.PI; // Faces north toward southbound Street 31 drivers!
  yieldPost.add(yBoard);
  group.add(yieldPost);

  // Orange traffic cone outside Mashrabiya / P527 West corner (Photo 16-09-25!)
  const pNorth = sampleStreet31Centerline(0.14);
  const northCone = buildTrafficCone(mats);
  northCone.position.set(pNorth.x - -pNorth.tangentZ * 5.2, 0.16, pNorth.z - pNorth.tangentX * 5.2);
  group.add(northCone);

  // Charcoal SUV crossing Street 26 in front of Star Residence (Photo 16-10-59!)
  const crossSuv = buildVehicle(mats, 'sedan_charcoal');
  crossSuv.name = 'street26_star_res_suv';
  crossSuv.position.set(-64.5, 0.02, 70.6);
  crossSuv.rotation.y = -Math.PI / 2;
  group.add(crossSuv);

  return group;
}
