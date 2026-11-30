import * as THREE from 'three';
import type { StreetMaterialLibrary } from './materials';
import { buildParkTree, buildRtaParkingPost, buildVehicle } from './props';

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
 * Helper: builds a 5-sided footprint prism with a 45-degree chamfered NW corner (-hw, -hd)
 * extruded vertically from y = yBottom to y = yBottom + height.
 */
function makeChamferedNWPrism(
  hw: number,
  hd: number,
  chamfer: number,
  height: number,
  yBottom: number,
  mat: THREE.Material,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  // 2D shape in (sx = localX, sy = -localZ), CCW so rotateX(-PI/2) yields outward normals
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd);
  shape.lineTo(hw, -hd);
  shape.lineTo(hw, hd);
  shape.lineTo(-hw + chamfer, hd);
  shape.lineTo(-hw, hd - chamfer);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, { depth: height, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = yBottom;
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/**
 * 1. Park View Restaurant Corner Building & Adjacent Shaded Parking Courtyard (19A St & Street 25 SE Corner)
 * Crisp 5-story warm-white & sandy-tan corner block featuring a WIDE 45-DEGREE CHAMFERED NW CORNER
 * facing directly into the 19A St / Street 25 junction:
 * - 45-degree NW chamfered hero face: twin symmetrical stacks of cantilevered ornate-ironwork
 *   mini-balconies, brick-red "park view RESTAURANT | مطعم بارك فيو" fascia, 45-degree angled
 *   dark-steel shaded dining pergola with hipped roof & bright coral-red half-walls, and Street 25 sign!
 * - North (Street 25) face: warm sandy-tan stucco, long perforated balconies, brick-red RESTAURANT
 *   wrap + green-trimmed mini-mart, and pitched red-terracotta turret cap
 * - West (19A St) face: bright-white stucco, square windows & recessed perforated balconies, plus
 *   white-walled shaded parking courtyard with twin arched tensile canopies immediately south.
 */
export function buildStreet19AParkViewBuilding(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19AParkViewBuilding';

  const w = 17.4;
  const h = 18.2;
  const d = 15.2;
  const hw = w / 2;
  const hd = d / 2;
  const ch = 7.4; // 45-deg NW chamfer leg -> chamfer face width = 7.4 * sqrt(2) = 10.46m!
  const fx = -hw; // West face overlooking 19A St (runs z = -0.2 .. +7.6)
  const fz = -hd; // North face overlooking Street 25 (runs x = -1.3 .. +8.7)

  // 1. True 5-sided 45-degree NW-chamfered 5-story building mass
  group.add(makeChamferedNWPrism(hw, hd, ch, 3.85, 0, mats.compoundWallConcrete));
  group.add(makeChamferedNWPrism(hw, hd, ch, h - 3.85, 3.85, mats.alNoorWhiteCladding));
  // Warm sandy-tan Street 25 (North) wing overlay cladding
  group.add(makeBox(10.0, h - 3.85, 2.2, mats.p557SandBeige, 3.7, 3.85 + (h - 3.85) / 2, fz + 1.05));
  // Chamfered rooftop parapet crown + elevator core
  group.add(makeChamferedNWPrism(hw + 0.32, hd + 0.32, ch + 0.14, 0.72, h, mats.alNoorWhiteCladding));
  group.add(makeBox(4.8, 1.9, 4.4, mats.damasIvoryStucco, 2.4, h + 1.5, 1.2));

  // NE corner pitched red-terracotta turret cap visible along Street 25
  const turretRoof = new THREE.Mesh(new THREE.ConeGeometry(2.65, 1.85, 4), mats.terracottaRoofTile);
  turretRoof.position.set(hw - 1.9, h + 1.3, fz + 1.9);
  turretRoof.rotation.y = Math.PI / 4;
  turretRoof.castShadow = true;
  group.add(turretRoof);

  // Chamfered Brick-Red Wrap-Around Park View Restaurant Fascia Band (y = 2.88..4.05m)
  group.add(makeChamferedNWPrism(hw + 0.42, hd + 0.42, ch + 0.22, 1.18, 2.88, mats.coralRedWingCladding, true, false));

  // === 45-DEGREE NW CHAMFERED HERO CORNER FACADE (PARK VIEW RESTAURANT & ANGLED DINING PERGOLA!) ===
  // Midpoint: (-hw + ch/2, 0, -hd + ch/2); rotation.y = -3*PI/4 makes local +Z point NW (-0.707, 0, -0.707)!
  const chamferGroup = new THREE.Group();
  chamferGroup.position.set(-hw + ch / 2, 0, -hd + ch / 2);
  chamferGroup.rotation.y = (-3 * Math.PI) / 4;

  // Ground-floor dark glazed Park View Restaurant storefront + warm interior glow across 45-deg chamfer
  chamferGroup.add(makeBox(9.8, 2.88, 0.24, mats.trioDarkGranite, 0, 1.44, 0.05, false));
  for (const gx of [-3.1, 0, 3.1]) {
    chamferGroup.add(makeBox(2.35, 2.2, 0.08, mats.palmInteriorGlow, gx, 1.42, 0.16, false));
  }
  // Hero brick-red "park view RESTAURANT [badge] مطعم بارك فيو" fascia banner across the 45-deg chamfer
  const chamferSign = new THREE.Mesh(new THREE.PlaneGeometry(10.65, 1.12), mats.parkViewNorthSign);
  chamferSign.position.set(0, 3.47, 0.48);
  chamferGroup.add(chamferSign);

  // Subtle central vertical architectural pilaster crease on the 45-deg chamfer upper facade
  chamferGroup.add(makeBox(0.55, h - 4.1, 0.22, mats.damasIvoryStucco, 0, 4.1 + (h - 4.1) / 2, 0.08, false));

  // 4 Upper Residential Floors on the 45-degree NW chamfer:
  // TWO symmetrical vertical stacks of projecting cream mini-balconies with ornate dark-ironwork insets!
  for (let f = 0; f < 4; f++) {
    const y = 5.45 + f * 3.15;
    for (const bx of [-2.55, 2.55]) {
      // Recessed balcony door behind mini-balcony
      chamferGroup.add(makeBox(1.85, 1.65, 0.18, mats.alGurgWindowBrown, bx, y + 0.18, 0.04, false));
      // Projecting cream-stucco cantilevered balcony slab & side cheeks
      chamferGroup.add(makeBox(2.55, 0.28, 1.05, mats.damasIvoryStucco, bx, y - 0.98, 0.52));
      chamferGroup.add(makeBox(0.32, 0.86, 1.02, mats.damasIvoryStucco, bx - 1.12, y - 0.44, 0.51));
      chamferGroup.add(makeBox(0.32, 0.86, 1.02, mats.damasIvoryStucco, bx + 1.12, y - 0.44, 0.51));
      // Ornate dark-ironwork framed parapet front panel
      chamferGroup.add(makeBox(2.02, 0.2, 0.14, mats.damasIvoryStucco, bx, y - 0.8, 0.96, false));
      chamferGroup.add(makeBox(2.02, 0.16, 0.14, mats.damasIvoryStucco, bx, y - 0.06, 0.96, false));
      chamferGroup.add(makeBox(1.86, 0.62, 0.1, mats.darkIronLattice, bx, y - 0.43, 0.95, false));
    }
  }

  // 45-DEGREE ANGLED OUTDOOR SHADED DINING PERGOLA directly in front of the Park View chamfered storefront!
  const pergW = 8.4;
  const pergD = 3.0;
  const pergCenterZ = 2.05;
  // Dark steel perimeter eaves beam & pitched charcoal-grey hipped canopy roof
  chamferGroup.add(makeBox(pergW + 0.2, 0.16, pergD + 0.2, mats.palmBlackSteel, 0, 2.58, pergCenterZ));
  const hipRoof = new THREE.Mesh(new THREE.ConeGeometry(1.0, 0.72, 4), mats.darkSteel);
  hipRoof.rotation.y = Math.PI / 4;
  hipRoof.scale.set((pergW + 0.1) * 0.71, 1, (pergD + 0.1) * 0.71);
  hipRoof.position.set(0, 3.0, pergCenterZ);
  hipRoof.castShadow = true;
  chamferGroup.add(hipRoof);
  // Dark steel corner & intermediate pergola posts
  for (const px of [-pergW / 2 + 0.1, -1.5, 1.5, pergW / 2 - 0.1]) {
    chamferGroup.add(makeBox(0.11, 2.58, 0.11, mats.palmBlackSteel, px, 1.29, pergCenterZ + pergD / 2));
  }
  for (const px of [-pergW / 2 + 0.1, pergW / 2 - 0.1]) {
    chamferGroup.add(makeBox(0.11, 2.58, 0.11, mats.palmBlackSteel, px, 1.29, pergCenterZ - pergD / 2));
  }
  // Twin vivid coral-red low dining privacy panels flanking a welcoming central entry opening!
  for (const rx of [-2.45, 2.45]) {
    chamferGroup.add(makeBox(3.45, 0.98, 0.14, mats.coralRedWingCladding, rx, 0.49, pergCenterZ + pergD / 2));
    chamferGroup.add(makeBox(3.48, 0.08, 0.16, mats.alNoorWhiteCladding, rx, 1.0, pergCenterZ + pergD / 2, false));
  }
  // Side pergola low coral-red returns + warm yellow bistro chairs inside
  chamferGroup.add(makeBox(0.14, 0.98, pergD, mats.coralRedWingCladding, -pergW / 2 + 0.08, 0.49, pergCenterZ));
  chamferGroup.add(makeBox(0.14, 0.98, pergD, mats.coralRedWingCladding, pergW / 2 - 0.08, 0.49, pergCenterZ));
  for (const cx of [-2.8, -1.9, 1.9, 2.8]) {
    chamferGroup.add(makeBox(0.42, 0.76, 0.42, mats.deliveryBoxYellow, cx, 0.38, pergCenterZ + 0.25, false));
  }

  // Dubai Bilingual Street Sign ("شارع 25 Street | المنطقة 241") right at the NW corner of the Park View pergola
  const s25Sign = new THREE.Group();
  s25Sign.position.set(pergW / 2 + 0.45, 0.18, pergCenterZ + pergD / 2 + 0.35);
  s25Sign.rotation.y = Math.PI / 4; // Aligns cleanly facing 19A St (-X)
  const s25Pole = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 1.92, 8), mats.chromeTrim);
  s25Pole.position.y = 0.96;
  s25Sign.add(s25Pole);
  s25Sign.add(makeBox(1.52, 0.56, 0.06, mats.darkSteel, 0, 2.2, 0, false));
  const s25Board = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.56), mats.street25CommunitySign);
  s25Board.position.set(0, 2.2, 0.036);
  s25Sign.add(s25Board);
  chamferGroup.add(s25Sign);

  group.add(chamferGroup);

  // === STRAIGHT WEST (19A ST) FACE (z = -0.2 .. +7.6, length 7.8m) ===
  const westMidZ = 3.7;
  const westLen = 7.8;
  group.add(makeBox(0.26, 2.85, westLen - 0.4, mats.trioDarkGranite, fx - 0.06, 1.44, westMidZ, false));
  group.add(makeBox(0.14, 2.2, 4.2, mats.palmInteriorGlow, fx - 0.14, 1.42, westMidZ - 0.5, false));
  // Glass display cabinet on SW storefront edge
  group.add(makeBox(1.05, 1.85, 0.98, mats.chromeTrim, fx - 0.7, 0.94, hd - 1.1));
  group.add(makeBox(0.88, 1.08, 0.85, mats.trioBlueGlass, fx - 0.82, 1.22, hd - 1.1, false));
  // Brick-red "RESTAURANT مطعم" fascia wrap along straight 19A St face
  const westSign = new THREE.Mesh(new THREE.PlaneGeometry(westLen + 0.25, 1.12), mats.parkViewWestSign);
  westSign.rotation.y = -Math.PI / 2;
  westSign.position.set(fx - 0.45, 3.47, westMidZ);
  group.add(westSign);

  // === STRAIGHT NORTH (STREET 25) FACE (x = -1.3 .. +8.7, length 10.0m) ===
  const northMidX = 3.7;
  const northLen = 10.0;
  group.add(makeBox(northLen - 0.5, 2.85, 0.26, mats.trioDarkGranite, northMidX, 1.44, fz - 0.06, false));
  // Brick-red RESTAURANT wrap on western half + green-trimmed mini-mart shop bay on eastern half along Street 25
  const northRestSign = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.12), mats.parkViewWestSign);
  northRestSign.rotation.y = Math.PI;
  northRestSign.position.set(1.3, 3.47, fz - 0.45);
  group.add(northRestSign);
  group.add(makeBox(4.5, 1.18, 0.48, mats.deliveryBoxGreen, 6.25, 3.47, fz - 0.24, false));

  // === 4 UPPER RESIDENTIAL FLOORS ON STRAIGHT WEST (19A ST), NORTH (ST 25), SOUTH & EAST FACES ===
  for (let f = 0; f < 4; f++) {
    const y = 5.45 + f * 3.15;

    // Straight West (19A St) face: left recessed square window + right deeply recessed white perforated balcony
    group.add(makeBox(0.24, 1.5, 1.85, mats.alGurgWindowBrown, fx - 0.04, y + 0.12, 1.0, false));
    group.add(makeBox(0.32, 0.14, 2.05, mats.damasIvoryStucco, fx - 0.08, y - 0.68, 1.0, false));
    group.add(makeBox(0.62, 2.3, 4.3, mats.trioDarkGranite, fx + 0.14, y + 0.05, 4.9, false));
    group.add(makeBox(0.72, 0.32, 4.5, mats.alNoorWhiteCladding, fx - 0.2, y - 1.12, 4.9));
    group.add(makeBox(0.18, 0.9, 4.35, mats.podiumMeshGrille, fx - 0.44, y - 0.54, 4.9, false));
    group.add(makeBox(0.22, 0.12, 4.42, mats.alNoorWhiteCladding, fx - 0.44, y - 0.06, 4.9, false));

    // Straight North (Street 25) face: warm sandy-tan long cantilevered balconies with perforated cream balustrades
    group.add(makeBox(6.8, 0.3, 0.92, mats.p557SandBeige, 3.8, y - 1.05, fz - 0.44));
    group.add(makeBox(6.6, 0.86, 0.16, mats.podiumMeshGrille, 3.8, y - 0.48, fz - 0.84, false));
    group.add(makeBox(6.7, 0.12, 0.18, mats.p557SandBeige, 3.8, y - 0.03, fz - 0.84, false));
    for (const wx of [1.8, 5.6]) {
      group.add(makeBox(2.1, 1.52, 0.2, mats.alGurgWindowBrown, wx, y + 0.14, fz - 0.04, false));
    }

    // South (+Z overlooking shaded parking lot) & East (+X) tidy windows
    for (const wx of [-4.2, 0.5, 4.8]) {
      group.add(makeBox(1.85, 1.48, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, hd + 0.04, false));
    }
    for (const wz of [-3.4, 2.4]) {
      group.add(makeBox(0.2, 1.48, 2.2, mats.alGurgWindowBrown, hw + 0.04, y + 0.1, wz, false));
    }
  }

  // === ADJACENT SOUTH OPEN WHITE-WALLED SHADED PARKING COURTYARD (local z = +7.6 .. +19.3 -> world z = 167.7 .. 179.4) ===
  const lotDepth = 11.7;
  const lotCenterZ = hd + lotDepth / 2;
  // Smooth paved courtyard slab
  group.add(makeBox(w + 1.0, 0.14, lotDepth, mats.curbstone, 0, 0.07, lotCenterZ, false, true));
  // Low white perimeter walls along West (19A St) flanking a central driveway opening
  group.add(makeBox(0.36, 2.15, 3.8, mats.alNoorWhiteCladding, fx - 0.1, 1.08, hd + 1.95));
  group.add(makeBox(0.42, 0.18, 3.95, mats.damasIvoryStucco, fx - 0.1, 2.22, hd + 1.95, false));
  group.add(makeBox(0.36, 2.15, 3.8, mats.alNoorWhiteCladding, fx - 0.1, 1.08, hd + lotDepth - 1.95));
  group.add(makeBox(0.42, 0.18, 3.95, mats.damasIvoryStucco, fx - 0.1, 2.22, hd + lotDepth - 1.95, false));
  // Back East white retaining wall of parking courtyard
  group.add(makeBox(0.4, 2.4, lotDepth, mats.alNoorWhiteCladding, hw - 0.2, 1.2, lotCenterZ));

  // Twin Arched White Tensile-Fabric Car-Parking Shade Canopies inside the courtyard!
  for (const cz of [hd + 3.0, hd + 8.7]) {
    // Support steel posts
    for (const px of [-5.8, 0.2, 5.8]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 2.95, 8), mats.alNoorWhiteCladding);
      post.position.set(px, 1.48, cz);
      group.add(post);
    }
    // Curved tensile fabric arch canopy (horizontal half-cylinder rotated along X)
    const canopyGeo = new THREE.CylinderGeometry(2.35, 2.35, 12.6, 16, 1, true, -Math.PI / 2, Math.PI);
    canopyGeo.rotateZ(Math.PI / 2);
    canopyGeo.scale(1, 0.45, 1);
    const canopy = new THREE.Mesh(canopyGeo, mats.mosqueTensileSail);
    canopy.position.set(0.2, 2.75, cz);
    canopy.castShadow = true;
    group.add(canopy);
  }

  // Two cars parked cleanly underneath the white tensile canopies
  const car1 = buildVehicle(mats, 'sedan_silver');
  car1.position.set(-2.4, 0.15, hd + 3.0);
  car1.rotation.y = Math.PI / 2;
  group.add(car1);

  const car2 = buildVehicle(mats, 'sedan_charcoal');
  car2.position.set(3.0, 0.15, hd + 8.7);
  car2.rotation.y = Math.PI / 2;
  group.add(car2);

  return group;
}

/**
 * 2. 5-Story Warm Cream Curved-Balcony Building (South of Park View Shaded Parking Lot)
 * Wide warm cream-ivory apartment block featuring sweeping bowed central balconies with
 * dark horizontal bar railings flanked symmetrically by square recessed window stacks,
 * a central ground driveway opening, white louvered doors, and a south single-story annex.
 */
export function buildStreet19ACreamCurvedBuilding(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19ACreamCurvedBuilding';

  const w = 17.4;
  const h = 18.4;
  const d = 21.4;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking 19A St

  // Ground stone plinth + 4-story warm cream-ivory body
  group.add(makeBox(w, 3.85, d, mats.fillerLimestone, 0, 1.925, 0));
  group.add(makeBox(w, h - 3.85, d, mats.damasIvoryStucco, 0, 3.85 + (h - 3.85) / 2, 0));
  // Crisp white rooftop cornice band
  group.add(makeBox(w + 0.45, 0.68, d + 0.45, mats.alNoorWhiteCladding, 0, h + 0.34, 0));
  group.add(makeBox(5.6, 2.0, 6.2, mats.damasIvoryStucco, 1.6, h + 1.6, 0));

  // Ground Floor: Wide Central Recessed Driveway Opening + White Louvered Utility Doors + Red Safety Cabinet
  group.add(makeBox(2.2, 3.25, 7.6, mats.trioDarkGranite, fx + 0.9, 1.625, 0, false));
  group.add(makeBox(0.32, 2.55, 2.1, mats.louverDoor, fx - 0.06, 1.35, 6.4, false));
  group.add(makeBox(0.28, 1.1, 1.5, mats.barrierRed, fx - 0.08, 1.45, -7.2, false));
  group.add(makeBox(0.24, 2.4, 2.2, mats.louverDoor, fx - 0.06, 1.28, -9.2, false));

  // 4 Upper Residential Floors along West (19A St) face
  for (let f = 0; f < 4; f++) {
    const y = 5.45 + f * 3.18;

    // Crisp horizontal white floor ledge wrapping the West facade
    group.add(makeBox(w + 0.28, 0.24, d + 0.28, mats.alNoorWhiteCladding, 0, y - 1.22, 0, false, false));

    // Signature Sweeping Bowed / Curved Central Balcony projecting West (-X)
    const bowRadius = 4.2;
    const slabGeo = new THREE.CylinderGeometry(bowRadius, bowRadius, 0.3, 18, 1, false, Math.PI, Math.PI);
    slabGeo.scale(0.38, 1, 1);
    const slab = new THREE.Mesh(slabGeo, mats.alNoorWhiteCladding);
    slab.position.set(fx - 0.04, y - 1.15, 0);
    slab.castShadow = true;
    group.add(slab);

    // Dark-grey horizontal curved steel railing bars around the bowed balcony
    for (const ryOff of [-0.85, -0.58, -0.32, -0.06]) {
      const railGeo = new THREE.CylinderGeometry(bowRadius + 0.03, bowRadius + 0.03, 0.06, 18, 1, true, Math.PI, Math.PI);
      railGeo.scale(0.38, 1, 1);
      const rail = new THREE.Mesh(railGeo, mats.darkSteel);
      rail.position.set(fx - 0.04, y + ryOff, 0);
      group.add(rail);
    }
    // Recessed sliding glass doors behind the bowed balcony
    group.add(makeBox(0.24, 2.05, 5.4, mats.damasWindowGreen, fx - 0.04, y + 0.02, 0, false));

    // Symmetrical Flanking Square Recessed Windows in deep cream surrounds (North & South of bowed bay)
    for (const wz of [-7.4, 7.4]) {
      group.add(makeBox(0.34, 1.95, 2.55, mats.fillerLimestone, fx - 0.08, y + 0.08, wz, false));
      group.add(makeBox(0.22, 1.55, 1.95, mats.damasWindowGreen, fx - 0.16, y + 0.08, wz, false));
      group.add(makeBox(0.26, 0.08, 2.0, mats.alNoorWhiteCladding, fx - 0.18, y + 0.1, wz, false));
      group.add(makeBox(0.26, 1.55, 0.08, mats.alNoorWhiteCladding, fx - 0.18, y + 0.08, wz, false));
    }

    // North (-Z) & South (+Z) long apartment side walls with regular window rhythm
    for (const wx of [-5.2, -1.6, 2.0, 5.6]) {
      group.add(makeBox(1.85, 1.48, 0.2, mats.damasWindowGreen, wx, y + 0.1, -hd - 0.04, false));
      group.add(makeBox(1.85, 1.48, 0.2, mats.damasWindowGreen, wx, y + 0.1, hd + 0.04, false));
    }
  }

  // Single-story crisp white South service annex (with white shuttered door & small wall sign)
  const annexZ = hd + 1.95;
  group.add(makeBox(w - 1.2, 3.85, 3.9, mats.alNoorWhiteCladding, 0.5, 1.925, annexZ));
  group.add(makeBox(0.22, 2.6, 2.45, mats.louverDoor, fx - 0.04, 1.35, annexZ, false));
  // Blue RTA Paid Parking sign near the south sidewalk edge
  const rta = buildRtaParkingPost(mats);
  rta.position.set(fx - 2.6, 0.18, hd - 0.4);
  rta.rotation.y = Math.PI / 2;
  group.add(rta);

  return group;
}

/**
 * 3. 5-Story Coral-Red Flared-Wing & Cobalt-Blue-Glass Modern Building (19A St Mid-South)
 * Iconic architectural landmark with outward-flaring coral-red vertical side wings framing
 * a crisp silver-white aluminum facade, TWO full-height continuous cobalt-blue reflective
 * glass vertical curtain strips, wide recessed glass-railed center balconies, gentle arched
 * roof hood, "TO LET 050 186 2100" over the left driveway, marble-stepped glass lobby,
 * right garage boom gate, and low white privacy wall extending south.
 */
export function buildStreet19ARedWingBuilding(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19ARedWingBuilding';

  const w = 17.2;
  const h = 19.0;
  const d = 18.0;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking 19A St

  // Ground dark-grey recessed podium + silver-white upper main shaft
  group.add(makeBox(w - 0.4, 3.9, d - 0.4, mats.alNoorSlateBand, 0.2, 1.95, 0));
  group.add(makeBox(w, h - 3.9, d, mats.alNoorWhiteCladding, 0, 3.9 + (h - 3.9) / 2, 0));

  // === SIGNATURE OUTWARD-FLARING CORAL-RED SIDE WINGS (North & South edges!) ===
  // Tapered vertical slab flaring outward as it rises from ground (0m) to roofline (20.2m)
  const makeFlaredWing = (signZ: number): THREE.Mesh => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(signZ * 1.15, 0);
    shape.lineTo(signZ * 2.15, h + 1.25);
    shape.lineTo(0, h + 0.55);
    shape.closePath();
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 3.8, bevelEnabled: false });
    // Extrude is along +Z; rotateY(-PI/2) puts shape X -> +Z and depth -> -X!
    geo.rotateY(-Math.PI / 2);
    const mesh = new THREE.Mesh(geo, mats.coralRedWingCladding);
    mesh.position.set(fx + 2.8, 0, signZ * (hd - 0.65));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    return mesh;
  };
  group.add(makeFlaredWing(-1));
  group.add(makeFlaredWing(1));
  // Backing side-return coral-red wall strips wrapping slightly east
  group.add(makeBox(2.8, h + 0.4, 0.45, mats.coralRedWingCladding, fx + 1.2, (h + 0.4) / 2, -hd - 0.05));
  group.add(makeBox(2.8, h + 0.4, 0.45, mats.coralRedWingCladding, fx + 1.2, (h + 0.4) / 2, hd + 0.05));

  // Gentle Curved Silver-Cream Rooftop Arch Hood crowning the center facade
  const hoodGeo = new THREE.CylinderGeometry(8.6, 8.6, 1.8, 22, 1, false, Math.PI / 2 - 0.55, 1.1);
  hoodGeo.rotateZ(Math.PI / 2);
  hoodGeo.scale(1, 0.25, 1);
  const hood = new THREE.Mesh(hoodGeo, mats.damasIvoryStucco);
  hood.position.set(fx + 0.2, h - 1.15, 0);
  hood.castShadow = true;
  group.add(hood);
  group.add(makeBox(w + 0.3, 0.55, d + 0.2, mats.alNoorWhiteCladding, 0, h + 0.28, 0));

  // === GROUND FLOOR: Left Driveway + "TO LET 050 186 2100", Central Glass Lobby, Right Boom Garage ===
  // Left (North) open garage driveway + beige/black "TO LET 050 186 2100" sign mounted directly over portal
  group.add(makeBox(2.4, 2.75, 4.4, mats.trioDarkGranite, fx + 0.92, 1.375, -5.2, false));
  const toLetSign = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 1.05), mats.redWingToLetSign);
  toLetSign.rotation.y = -Math.PI / 2;
  toLetSign.position.set(fx - 0.36, 3.34, -5.2);
  group.add(toLetSign);
  // Central recessed dark-glass entrance lobby with stepped marble stairs
  group.add(makeBox(1.8, 3.0, 4.2, mats.trioDarkGranite, fx + 0.7, 1.5, 0, false));
  group.add(makeBox(0.18, 2.35, 3.4, mats.alNoorCobaltGlass, fx + 0.02, 1.45, 0, false));
  group.add(makeBox(1.1, 0.34, 4.0, mats.fillerLimestone, fx - 0.28, 0.17, 0));
  // Right (South) underground garage entrance + red-and-white boom gate bar
  group.add(makeBox(2.4, 3.1, 3.8, mats.trioDarkGranite, fx + 0.9, 1.55, 5.2, false));
  group.add(makeBox(0.24, 0.98, 0.24, mats.barrierRed, fx - 0.15, 0.49, 3.65));
  group.add(makeBox(0.08, 0.09, 3.1, mats.barrierWhite, fx - 0.15, 0.92, 5.2, false));
  group.add(makeBox(0.09, 0.095, 0.55, mats.barrierRed, fx - 0.15, 0.92, 4.6, false));
  group.add(makeBox(0.09, 0.095, 0.55, mats.barrierRed, fx - 0.15, 0.92, 5.8, false));

  // === TWIN FULL-HEIGHT CONTINUOUS VERTICAL COBALT-BLUE GLASS CURTAIN STRIPS (Floors 2-5!) ===
  for (const gz of [-4.6, 4.6]) {
    // Silver aluminum vertical mullion frame backing
    group.add(makeBox(0.45, h - 4.1, 2.65, mats.alNoorSlateBand, fx - 0.22, 4.1 + (h - 4.1) / 2, gz));
    // Gleaming continuous cobalt-blue reflective glass column
    group.add(makeBox(0.22, h - 4.6, 1.42, mats.alNoorCobaltGlass, fx - 0.4, 4.35 + (h - 4.6) / 2, gz, false));
  }

  // 4 Upper Residential Floors (Silver-White Horizontal Slabs, Center Recessed Balconies & Outer Balconies)
  for (let f = 0; f < 4; f++) {
    const y = 5.6 + f * 3.25;

    // Crisp projecting silver-white horizontal floor slab band spanning between the red wings
    group.add(makeBox(0.95, 0.34, d - 0.4, mats.alNoorWhiteCladding, fx - 0.32, y - 1.24, 0));

    // Central 2-bay recessed cream-backed balconies between the twin blue glass strips
    group.add(makeBox(0.65, 2.35, 6.4, mats.damasIvoryStucco, fx + 0.22, y + 0.05, 0, false));
    group.add(makeBox(0.22, 1.85, 2.25, mats.trioBlueGlass, fx - 0.02, y + 0.08, -1.65, false));
    group.add(makeBox(0.22, 1.85, 2.25, mats.trioBlueGlass, fx - 0.02, y + 0.08, 1.65, false));
    // Central vertical silver divider pier between center balcony bays
    group.add(makeBox(0.68, 2.95, 0.42, mats.alNoorWhiteCladding, fx - 0.18, y + 0.05, 0));
    // Translucent glass balcony railing + chrome top handrail
    group.add(makeBox(0.12, 0.88, 6.45, mats.emeraldBalconyGlass, fx - 0.72, y - 0.62, 0, false));
    group.add(makeBox(0.16, 0.08, 6.5, mats.chromeTrim, fx - 0.72, y - 0.16, 0, false));

    // Narrow outer balconies between blue glass strips and coral-red side wings
    for (const oz of [-7.25, 7.25]) {
      group.add(makeBox(0.22, 1.75, 1.95, mats.trioBlueGlass, fx - 0.02, y + 0.08, oz, false));
      group.add(makeBox(0.12, 0.86, 2.55, mats.emeraldBalconyGlass, fx - 0.72, y - 0.62, oz, false));
      group.add(makeBox(0.16, 0.08, 2.6, mats.chromeTrim, fx - 0.72, y - 0.16, oz, false));
    }

    // Side & rear elevation windows
    for (const wx of [-2.2, 2.4, 6.2]) {
      group.add(makeBox(1.8, 1.45, 0.2, mats.trioBlueGlass, wx, y + 0.1, -hd - 0.04, false));
      group.add(makeBox(1.8, 1.45, 0.2, mats.trioBlueGlass, wx, y + 0.1, hd + 0.04, false));
    }
  }

  // Low crisp white privacy courtyard wall extending south toward Butter-Yellow Building + lush shrubs & RTA sign
  group.add(makeBox(0.38, 2.2, 4.0, mats.alNoorWhiteCladding, fx - 0.12, 1.1, hd + 2.0));
  group.add(makeBox(0.45, 0.18, 4.1, mats.damasIvoryStucco, fx - 0.12, 2.25, hd + 2.0, false));
  const rtaSouth = buildRtaParkingPost(mats);
  rtaSouth.position.set(fx - 1.4, 0.18, hd + 2.7);
  rtaSouth.rotation.y = Math.PI / 2;
  group.add(rtaSouth);

  return group;
}

/**
 * 4. 5-Story Warm Butter-Yellow Arabesque Star-Pediment Building (Between Red-Wing & Nawaes Market)
 * Sunny butter-yellow stucco residence featuring symmetrical projecting square balcony stacks
 * with white X-lattice railings & rooftop timber pergola slats, wide central double-balcony
 * recess, stepped classical rooftop pediment with embossed 8-pointed Islamic star medallion,
 * and open ground parking bays with boom gates & sidewalk planter shrubs.
 */
export function buildStreet19AYellowArabesqueBuilding(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19AYellowArabesqueBuilding';

  const w = 17.4;
  const h = 18.8;
  const d = 19.0;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking 19A St

  // Warm sunny butter-yellow main body + recessed central upper wing
  group.add(makeBox(w, 3.85, d, mats.p557SandBeige, 0, 1.925, 0));
  group.add(makeBox(w, h - 3.85, d, mats.butterYellowStucco, 0, 3.85 + (h - 3.85) / 2, 0));

  // Subtle corner grey stone quoin blocks along NW & SW vertical edges
  for (let qy = 4.5; qy < h - 0.5; qy += 1.4) {
    group.add(makeBox(0.32, 0.72, 0.42, mats.alNoorSlateBand, fx - 0.08, qy, -hd + 0.22, false));
    group.add(makeBox(0.32, 0.72, 0.42, mats.alNoorSlateBand, fx - 0.08, qy, hd - 0.22, false));
  }

  // Twin Full-Height Projecting Central Framing Pilasters flanking the recessed center bay
  for (const pz of [-3.65, 3.65]) {
    group.add(makeBox(0.68, h - 3.6, 1.05, mats.butterYellowStucco, fx - 0.28, 3.8 + (h - 3.6) / 2, pz));
  }

  // Stepped Classical Rooftop Pediment + Embossed 8-Pointed Islamic Star Medallion at center!
  group.add(makeBox(0.75, 1.35, 8.6, mats.butterYellowStucco, fx - 0.25, h + 0.68, 0));
  group.add(makeBox(0.85, 1.15, 4.6, mats.butterYellowStucco, fx - 0.25, h + 1.58, 0));
  group.add(makeBox(0.95, 0.28, 4.85, mats.damasIvoryStucco, fx - 0.28, h + 2.22, 0, false));
  // 8-pointed star medallion (two rotated overlapping squares extruded on West face)
  for (const rotX of [0, Math.PI / 4]) {
    const star = makeBox(0.22, 1.05, 1.05, mats.damasIvoryStucco, fx - 0.68, h + 1.1, 0, false);
    star.rotation.x = rotX;
    group.add(star);
  }
  // Flanking lower parapet cornice
  group.add(makeBox(w + 0.35, 0.65, d + 0.35, mats.butterYellowStucco, 0, h + 0.32, 0));

  // Ground Floor: 3 Dark Recessed Open Parking / Garage Bays with Boom Barriers + Planter Shrubs
  for (const gz of [-6.4, 0, 6.4]) {
    const bw = gz === 0 ? 5.6 : 4.2;
    group.add(makeBox(2.2, 3.2, bw, mats.trioDarkGranite, fx + 0.85, 1.6, gz, false));
    // Red-white parking boom gate bar
    group.add(makeBox(0.22, 0.92, 0.22, mats.barrierRed, fx - 0.14, 0.46, gz - bw / 2 + 0.35));
    group.add(makeBox(0.08, 0.08, bw - 0.9, mats.barrierWhite, fx - 0.14, 0.88, gz + 0.1, false));
  }
  // Lush green sidewalk bushes flanking the parking bays
  for (const bz of [-8.6, -3.5, 3.5, 8.4]) {
    const bush = buildParkTree(mats, 0.38);
    bush.position.set(fx - 1.55, 0.18, bz);
    group.add(bush);
  }

  // 4 Upper Residential Floors:
  for (let f = 0; f < 4; f++) {
    const y = 5.45 + f * 3.22;

    // 1. Projecting Outer Left (North) & Right (South) Square Balconies with White X-Lattice Railings!
    for (const bz of [-6.8, 6.8]) {
      group.add(makeBox(1.35, 0.36, 3.45, mats.butterYellowStucco, fx - 0.65, y - 1.15, bz));
      group.add(makeBox(0.18, 0.9, 3.3, mats.alNoorWhiteCladding, fx - 1.24, y - 0.56, bz, false));
      group.add(makeBox(0.22, 0.72, 3.1, mats.darkIronLattice, fx - 1.28, y - 0.56, bz, false));
      group.add(makeBox(1.25, 0.86, 0.16, mats.butterYellowStucco, fx - 0.65, y - 0.58, bz - 1.65, false));
      group.add(makeBox(1.25, 0.86, 0.16, mats.butterYellowStucco, fx - 0.65, y - 0.58, bz + 1.65, false));
      group.add(makeBox(0.22, 1.75, 2.2, mats.alGurgWindowBrown, fx - 0.04, y + 0.08, bz, false));
      // Adjacent square side window between outer balcony & center pier
      const innerZ = bz < 0 ? -4.55 : 4.55;
      group.add(makeBox(0.22, 1.38, 1.32, mats.alGurgWindowBrown, fx - 0.04, y + 0.14, innerZ, false));
    }

    // 2. Wide Central Recessed Double-Balcony Bay (between twin yellow pilasters)
    group.add(makeBox(0.55, 2.35, 6.2, mats.trioDarkGranite, fx + 0.18, y + 0.06, 0, false));
    group.add(makeBox(0.72, 0.32, 6.4, mats.butterYellowStucco, fx - 0.22, y - 1.15, 0));
    group.add(makeBox(0.18, 0.88, 6.25, mats.podiumMeshGrille, fx - 0.48, y - 0.58, 0, false));
    group.add(makeBox(0.55, 2.85, 0.42, mats.butterYellowStucco, fx - 0.14, y + 0.05, 0));

    // North & South side elevation windows
    for (const wx of [-4.6, 0, 4.6]) {
      group.add(makeBox(1.85, 1.45, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, -hd - 0.04, false));
      group.add(makeBox(1.85, 1.45, 0.2, mats.alGurgWindowBrown, wx, y + 0.1, hd + 0.04, false));
    }
  }

  // Signature Wooden Pergola Rafter Slats crowning the top-floor outer balconies!
  for (const bz of [-6.8, 6.8]) {
    group.add(makeBox(1.55, 0.14, 3.6, mats.palmTeakWood, fx - 0.72, h - 0.28, bz));
  }

  return group;
}

/**
 * 5. 304 19A St — 13-Story White Curved-Balcony Corner Tower & Nawaes Market (19A St & 32 Street)
 * Gleaming crisp white high-rise landmark at the 19A St / 32 Street corner featuring a wrap-around
 * charcoal-grey "nawaes market | nms | نواعس ماركت" supermarket podium with dark glass doors,
 * green fresh-produce window graphics, sweeping rounded white-slab balconies with emerald-green
 * glass railings wrapping BOTH North and South corners, twin tall central vertical green-glass
 * window strips, white arched rooftop rail crowns, PLUS the across-32-St curved blue-glass modern
 * tower and sandy-cream blue-windowed apartment block framing the sweeping 32 Street intersection!
 */
export function buildStreet19ANawaesMarketTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street19ANawaesMarketTower';

  const w = 18.2;
  const h = 40.5;
  const d = 20.6;
  const hw = w / 2;
  const hd = d / 2;
  const fx = -hw; // West face overlooking 19A St
  const sz = hd;  // South face overlooking 32 Street

  // === GROUND-FLOOR NAWAES MARKET SUPERMARKET COMMERCIAL PODIUM (Protruding cleanly to corner!) ===
  const podW = w + 1.8;
  const podD = d + 2.4;
  group.add(makeBox(podW, 4.35, podD, mats.trioDarkGranite, -0.7, 2.175, 0.7));
  // Dark-charcoal projecting supermarket canopy fascia wrap (y = 3.25..4.65m)
  group.add(makeBox(podW + 0.55, 1.42, podD + 0.55, mats.darkSteel, -0.7, 3.95, 0.7, true, false));
  group.add(makeBox(podW + 0.65, 0.12, podD + 0.65, mats.chromeTrim, -0.7, 4.68, 0.7, false, false));

  // Hero "nawaes market | nms | نواعس ماركت" fascia banners on West (19A St) and South (32 St)
  const westMarketSign = new THREE.Mesh(new THREE.PlaneGeometry(podD + 0.35, 1.32), mats.nawaesMarketSign);
  westMarketSign.rotation.y = -Math.PI / 2;
  westMarketSign.position.set(-0.7 - podW / 2 - 0.3, 3.95, 0.7);
  group.add(westMarketSign);

  const southMarketSign = new THREE.Mesh(new THREE.PlaneGeometry(podW + 0.35, 1.32), mats.nawaesMarketSign);
  southMarketSign.position.set(-0.7, 3.95, 0.7 + podD / 2 + 0.3);
  group.add(southMarketSign);

  // Storefront green fresh-produce window graphics, central automatic sliding glass entrance & silver columns
  const podWestX = -0.7 - podW / 2;
  for (const gz of [-7.6, -3.6, 5.2, 8.8]) {
    group.add(makeBox(0.16, 2.75, 3.15, mats.deliveryBoxGreen, podWestX - 0.04, 1.55, gz, false));
    group.add(makeBox(0.22, 2.85, 0.32, mats.alNoorSlateBand, podWestX - 0.06, 1.58, gz - 1.75, false));
  }
  // Central dark glass supermarket entrance doors + glowing interior
  group.add(makeBox(0.22, 2.85, 3.4, mats.palmInteriorGlow, podWestX - 0.03, 1.55, 0.9, false));
  group.add(makeBox(0.26, 2.85, 0.12, mats.chromeTrim, podWestX - 0.08, 1.55, 0.9, false));
  // Grocery carts / delivery bicycles parked right outside Nawaes Market entrance
  for (const bz of [-0.9, 2.8]) {
    const bike = new THREE.Group();
    bike.position.set(podWestX - 1.1, 0, bz);
    for (const bx of [-0.45, 0.45]) {
      const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.032, 8, 12), mats.tireRubber);
      wheel.position.set(bx, 0.3, 0);
      bike.add(wheel);
    }
    bike.add(makeBox(0.88, 0.05, 0.05, mats.chromeTrim, 0, 0.56, 0, false));
    bike.add(makeBox(0.36, 0.28, 0.32, mats.deliveryBoxGreen, 0.35, 0.78, 0));
    group.add(bike);
  }

  // === MAIN 12-STORY GLEAMING CRISP WHITE TOWER SHAFT (Floors 2..13, y = 4.35..40.5m) ===
  group.add(makeBox(w, h - 4.35, d, mats.alNoorWhiteCladding, 0, 4.35 + (h - 4.35) / 2, 0));

  // === TWIN CENTRAL VERTICAL GREEN-TINTED CURTAIN GLASS STRIPS (Signature middle spine!) ===
  for (const vz of [-0.6, 2.3]) {
    // Full-height recessed vertical slot with alternating tall green-glass curtain panels & square windows
    group.add(makeBox(0.35, h - 4.8, 1.78, mats.alNoorSlateBand, fx - 0.08, 4.6 + (h - 4.8) / 2, vz, false));
    // Tall lower 2-story & upper 3-story vertical emerald-teal curtain glass strips + intermediate square windows
    group.add(makeBox(0.24, 6.2, 1.48, mats.damasWindowGreen, fx - 0.22, 8.2, vz, false));
    group.add(makeBox(0.24, 9.2, 1.48, mats.damasWindowGreen, fx - 0.22, 34.0, vz, false));
    for (let fy = 13.4; fy <= 27.6; fy += 2.85) {
      group.add(makeBox(0.24, 1.55, 1.48, mats.damasWindowGreen, fx - 0.22, fy, vz, false));
      group.add(makeBox(0.28, 0.08, 1.52, mats.alNoorWhiteCladding, fx - 0.24, fy, vz, false));
    }
  }

  // === 11 STACKED SWEEPING ROUNDED CORNER BALCONIES (North & South curved stacks with emerald glass!) ===
  for (let f = 0; f < 11; f++) {
    const y = 6.2 + f * 3.08;

    // 1. Wide Curved North-West Balcony Stack (left half of 19A St facade — prominent in photo!)
    const nwRadius = 3.85;
    const nwSlabGeo = new THREE.CylinderGeometry(nwRadius, nwRadius, 0.36, 16, 1, false, Math.PI, Math.PI);
    nwSlabGeo.scale(0.42, 1, 1);
    const nwSlab = new THREE.Mesh(nwSlabGeo, mats.alNoorWhiteCladding);
    nwSlab.position.set(fx - 0.08, y - 1.08, -5.85);
    nwSlab.castShadow = true;
    group.add(nwSlab);

    const nwGlassGeo = new THREE.CylinderGeometry(nwRadius + 0.04, nwRadius + 0.04, 0.86, 16, 1, true, Math.PI, Math.PI);
    nwGlassGeo.scale(0.42, 1, 1);
    const nwGlass = new THREE.Mesh(nwGlassGeo, mats.emeraldBalconyGlass);
    nwGlass.position.set(fx - 0.08, y - 0.48, -5.85);
    group.add(nwGlass);

    const nwRailGeo = new THREE.CylinderGeometry(nwRadius + 0.06, nwRadius + 0.06, 0.09, 16, 1, true, Math.PI, Math.PI);
    nwRailGeo.scale(0.42, 1, 1);
    const nwRail = new THREE.Mesh(nwRailGeo, mats.alNoorWhiteCladding);
    nwRail.position.set(fx - 0.08, y - 0.02, -5.85);
    group.add(nwRail);

    // 2. Curved South-West Corner Balcony Stack wrapping onto 32 Street!
    const swRadius = 3.45;
    const swSlabGeo = new THREE.CylinderGeometry(swRadius, swRadius, 0.36, 16, 1, false, -Math.PI * 0.72, Math.PI * 0.95);
    const swSlab = new THREE.Mesh(swSlabGeo, mats.alNoorWhiteCladding);
    swSlab.position.set(fx + 1.6, y - 1.08, sz - 1.6);
    swSlab.castShadow = true;
    group.add(swSlab);

    const swGlassGeo = new THREE.CylinderGeometry(swRadius + 0.04, swRadius + 0.04, 0.86, 16, 1, true, -Math.PI * 0.72, Math.PI * 0.95);
    const swGlass = new THREE.Mesh(swGlassGeo, mats.emeraldBalconyGlass);
    swGlass.position.set(fx + 1.6, y - 0.48, sz - 1.6);
    group.add(swGlass);

    // 3. South (32 Street) & East (+X) tidy windows
    for (const wx of [-2.2, 2.2, 6.2]) {
      group.add(makeBox(2.1, 1.52, 0.22, mats.damasWindowGreen, wx, y + 0.12, sz + 0.04, false));
    }
    for (const wz of [-6.0, 0, 6.0]) {
      group.add(makeBox(0.22, 1.52, 2.2, mats.damasWindowGreen, hw + 0.04, y + 0.12, wz, false));
    }
  }

  // Rooftop White Parapet & Signature Curved Tubular Metal Roof Crowns!
  group.add(makeBox(w + 0.45, 0.85, d + 0.45, mats.alNoorWhiteCladding, 0, h + 0.42, 0));
  for (const tz of [-5.8, 0.8]) {
    const crown = new THREE.Mesh(new THREE.TorusGeometry(2.8, 0.11, 8, 16, Math.PI), mats.alNoorWhiteCladding);
    crown.rotation.y = Math.PI / 2;
    crown.position.set(fx + 0.8, h + 0.75, tz);
    group.add(crown);
  }

  // === ACROSS 32 STREET LANDMARK BACKDROP (Framing the sweeping 32 Street junction!) ===
  // 1. Modern 10-Story Curved Blue-Glass & White Horizontal-Band Tower (center-right across 32 St)
  const modern32 = new THREE.Group();
  modern32.position.set(2.0, 0, 46.5); // World (-88, 0, 310) — cleanly south of 32 Street!
  const mRad = 11.5;
  const mH = 31.0;
  // Curved reflective blue-glass main cylinder tower
  const mCore = new THREE.Mesh(new THREE.CylinderGeometry(mRad, mRad, mH, 22), mats.alNoorCobaltGlass);
  mCore.position.y = mH / 2;
  mCore.castShadow = true;
  modern32.add(mCore);
  // Crisp white wrap-around horizontal balcony bands & rooftop shade ribs
  for (let f = 0; f < 9; f++) {
    const fy = 4.2 + f * 2.95;
    const band = new THREE.Mesh(new THREE.CylinderGeometry(mRad + 0.55, mRad + 0.55, 0.42, 22), mats.alNoorWhiteCladding);
    band.position.y = fy;
    modern32.add(band);
  }
  const mCrown = new THREE.Mesh(new THREE.CylinderGeometry(mRad + 0.7, mRad + 0.7, 1.1, 22), mats.alNoorWhiteCladding);
  mCrown.position.y = mH + 0.55;
  modern32.add(mCrown);
  group.add(modern32);

  // 2. 7-Story Sandy-Cream Blue-Windowed Apartment Block across the West-South corner of 32 St
  const sand32 = new THREE.Group();
  sand32.position.set(-40.0, 0, 50.0); // World (-130, 0, 313.5) — clear of 19A St & 32 St!
  sand32.rotation.y = 0.22;
  const sw2 = 22.0;
  const sh2 = 25.5;
  const sd2 = 16.5;
  sand32.add(makeBox(sw2, sh2, sd2, mats.p557SandBeige, 0, sh2 / 2, 0));
  sand32.add(makeBox(sw2 + 0.5, 0.85, sd2 + 0.5, mats.damasIvoryStucco, 0, sh2 + 0.42, 0));
  for (let f = 0; f < 7; f++) {
    const fy = 4.4 + f * 3.02;
    for (const wx of [-7.8, -4.6, -1.5, 1.5, 4.6, 7.8]) {
      sand32.add(makeBox(1.85, 1.5, 0.22, mats.alNoorCobaltGlass, wx, fy, -sd2 / 2 - 0.04, false));
    }
    for (const wz of [-4.8, 0, 4.8]) {
      sand32.add(makeBox(0.22, 1.5, 2.1, mats.alNoorCobaltGlass, sw2 / 2 + 0.04, fy, wz, false));
    }
  }
  group.add(sand32);

  return group;
}
