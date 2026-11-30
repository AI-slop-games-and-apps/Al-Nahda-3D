import * as THREE from 'three';
import type { StreetMaterialLibrary } from './materials';
import { buildJerseyBarrier, buildParkTree } from './props';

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

function makeCylinder(
  rt: number,
  rb: number,
  h: number,
  seg: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  m.position.set(x, y, z);
  m.castShadow = castShadow;
  m.receiveShadow = true;
  return m;
}

/**
 * Helper: creates a flat extruded horizontal polygon in XZ space (yBottom -> yBottom + thickness)
 * from 2D [x, z] vertices ordered counter-clockwise or clockwise.
 */
function makeFlatPolygon(
  pts: [number, number][],
  thickness: number,
  yBottom: number,
  mat: THREE.Material,
  receiveShadow = true,
): THREE.Mesh {
  const shape = new THREE.Shape();
  pts.forEach(([px, pz], idx) => {
    // Shape sits in XY; after rotating -PI/2 around X, shape (x, y) maps to world (x, 0, -y)
    if (idx === 0) shape.moveTo(px, -pz);
    else shape.lineTo(px, -pz);
  });
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false });
  geo.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.y = yBottom;
  mesh.receiveShadow = receiveShadow;
  mesh.castShadow = false;
  return mesh;
}

/**
 * Helper: builds a closed ribbon loop along 2D [x, z] centerline points with continuous UV tiling
 * for the signature turquoise-cyan running/cycling track with white chevrons.
 */
function makeClosedTrackRibbon(
  loopPts: [number, number][],
  halfWidth: number,
  y: number,
  mat: THREE.Material,
): THREE.Mesh {
  const n = loopPts.length;
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  let accumLen = 0;
  for (let i = 0; i <= n; i++) {
    const prev = loopPts[(i - 1 + n) % n];
    const curr = loopPts[i % n];
    const next = loopPts[(i + 1) % n];

    if (i > 0) {
      accumLen += Math.hypot(curr[0] - prev[0], curr[1] - prev[1]);
    }

    const dx1 = curr[0] - prev[0];
    const dz1 = curr[1] - prev[1];
    const l1 = Math.hypot(dx1, dz1) || 1;
    const dx2 = next[0] - curr[0];
    const dz2 = next[1] - curr[1];
    const l2 = Math.hypot(dx2, dz2) || 1;

    // Average outward normal of the two adjacent edges
    let nx = -(dz1 / l1 + dz2 / l2);
    let nz = dx1 / l1 + dx2 / l2;
    const nLen = Math.hypot(nx, nz) || 1;
    nx /= nLen;
    nz /= nLen;

    const ix = curr[0] - nx * halfWidth;
    const iz = curr[1] - nz * halfWidth;
    const ox = curr[0] + nx * halfWidth;
    const oz = curr[1] + nz * halfWidth;

    positions.push(ix, y, iz, ox, y, oz);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, accumLen / 38, 1, accumLen / 38);

    if (i < n) {
      const b = i * 2;
      indices.push(b, b + 1, b + 2, b + 1, b + 3, b + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * Helper: builds a multi-petal starburst tensile shade sail canopy (mint-green & slate-grey alternating kite sails)
 * matching IMG_163221 & IMG_163227!
 */
function buildStarburstCanopy(
  mats: StreetMaterialLibrary,
  centerX: number,
  centerZ: number,
  radius: number,
  petals: number,
  hubHeight: number,
  rimHeight: number,
  rotOffset = 0,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(centerX, 0, centerZ);

  // Central tall teal-steel mast holding the tensioned hub ring
  g.add(makeCylinder(0.11, 0.14, hubHeight + 0.35, 10, mats.parkTealSteel, 0, (hubHeight + 0.35) / 2, 0));
  g.add(makeCylinder(0.45, 0.45, 0.16, 12, mats.alNoorWhiteCladding, 0, hubHeight, 0, false));

  for (let i = 0; i < petals; i++) {
    const a0 = rotOffset + (i / petals) * Math.PI * 2;
    const aMid = rotOffset + ((i + 0.5) / petals) * Math.PI * 2;
    const a1 = rotOffset + ((i + 1) / petals) * Math.PI * 2;

    const p0x = Math.cos(a0) * radius;
    const p0z = Math.sin(a0) * radius;
    const p1x = Math.cos(a1) * radius;
    const p1z = Math.sin(a1) * radius;
    // Slight inward catenary mid-edge dip + crisp kite peak
    const pMx = Math.cos(aMid) * (radius * 1.12);
    const pMz = Math.sin(aMid) * (radius * 1.12);
    const rimY = i % 2 === 0 ? rimHeight + 0.55 : rimHeight - 0.15;
    const midY = i % 2 === 0 ? rimHeight + 1.05 : rimHeight + 0.35;

    // Perimeter tilted teal support mast at each vertex
    const postH = rimY + 0.25;
    const post = makeCylinder(0.08, 0.11, postH, 8, mats.parkTealSteel, p0x * 0.96, postH / 2, p0z * 0.96);
    post.rotation.z = -Math.cos(a0) * 0.08;
    post.rotation.x = Math.sin(a0) * 0.08;
    g.add(post);

    // Kite-shaped 2-triangle hyperbolic tensile fabric sail
    const verts = new Float32Array([
      0, hubHeight, 0,
      p0x, rimY, p0z,
      pMx, midY, pMz,
      0, hubHeight, 0,
      pMx, midY, pMz,
      p1x, rimY, p1z,
    ]);
    const sailGeo = new THREE.BufferGeometry();
    sailGeo.setAttribute('position', new THREE.BufferAttribute(verts, 3));
    sailGeo.computeVertexNormals();
    const sailMat = i % 2 === 0 ? mats.parkSailMint : mats.parkSailSlate;
    const sail = new THREE.Mesh(sailGeo, sailMat);
    sail.castShadow = true;
    sail.receiveShadow = true;
    g.add(sail);
  }

  return g;
}

/**
 * Helper: builds a curved white gooseneck outdoor basketball hoop & clear backboard.
 */
function buildBasketballHoop(mats: StreetMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.add(makeCylinder(0.08, 0.1, 3.35, 10, mats.alNoorWhiteCladding, 0, 1.68, 0));
  g.add(makeBox(0.14, 0.14, 1.25, mats.alNoorWhiteCladding, 0, 3.25, 0.58));
  // White-framed clear glass backboard
  g.add(makeBox(1.85, 1.15, 0.07, mats.alNoorWhiteCladding, 0, 3.35, 1.22, false));
  g.add(makeBox(1.65, 0.95, 0.09, mats.trioBlueGlass, 0, 3.35, 1.22, false));
  // Orange hoop rim
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.035, 8, 16), mats.coneOrange);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(0, 3.05, 1.5);
  g.add(rim);
  return g;
}

/**
 * Helper: builds a slender modern park path bollard/pole lamp.
 */
function buildParkPathLight(mats: StreetMaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.add(makeCylinder(0.045, 0.065, 3.6, 8, mats.trioAluminum, 0, 1.8, 0));
  g.add(makeBox(0.55, 0.08, 0.16, mats.trioAluminum, 0.22, 3.58, 0, false));
  g.add(makeBox(0.32, 0.05, 0.12, mats.lampEmissive, 0.3, 3.53, 0, false));
  return g;
}

/**
 * Helper: builds a trimmed desert palm trunk with short crown fronds along the 24 St park edge (IMG_163227).
 */
function buildParkPalm(mats: StreetMaterialLibrary, h = 5.4): THREE.Group {
  const g = new THREE.Group();
  g.add(makeCylinder(0.16, 0.25, h, 8, mats.treeTrunk, 0, h / 2, 0));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const frond = makeBox(0.42, 0.12, 1.85, mats.treeFoliageLight, Math.cos(a) * 0.78, h + 0.05, Math.sin(a) * 0.78, false);
    frond.rotation.y = -a + Math.PI / 2;
    frond.rotation.x = 0.25;
    g.add(frond);
  }
  return g;
}

/**
 * Al Nahda 2 Community Park
 * Positioned at world centroid (46, 0, -12), occupying the exact trapezoidal block bounded by:
 *   - North: Street 24 (directly opposite Al Noor Building 2 & the Open Space East of Al Noor 2)
 *   - East:  Street 35 (lined with angled parking bays beside the fenced sports courts)
 *   - South: Al Nahda Mosque & Palm Valley Restaurant
 *   - West:  Street 33 (directly across from Hilly Tower, with PK 5364 substation & red-white curb barriers)
 */
export function buildAlNahdaCommunityPark(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlNahdaCommunityPark';

  // === 1. WIDE LIGHT-GREY CHECKERBOARD PAVED PERIMETER PROMENADE ===
  // Local coordinates relative to park centroid (46, 0, -12):
  // NW (-24, -39) -> NE (+31, -24) -> SE (+16, +34) -> SW (-31, +34)
  const outerPromenade: [number, number][] = [
    [-24, -39],
    [31, -24],
    [16, 34],
    [-31, 34],
  ];
  group.add(makeFlatPolygon(outerPromenade, 0.16, 0.0, mats.parkGreyPaver, true));

  // Low beveled concrete curb edge around the promenade
  const curbInner: [number, number][] = [
    [-21, -35],
    [28, -21.5],
    [14, 30.5],
    [-27.5, 30.5],
  ];
  group.add(makeFlatPolygon(curbInner, 0.04, 0.16, mats.parkMulchSoil, true));

  // === 2. CONTINUOUS TURQUOISE-CYAN RUBBER JOGGING & CYCLING TRACK LOOP ===
  // Smooth 12-point rounded trapezoid looping around all playgrounds & fenced courts (IMG_163221 & IMG_163227!)
  const trackLoop: [number, number][] = [
    [-19.5, -31.0],
    [-16.0, -33.2],
    [22.5, -22.8],
    [25.5, -19.5],
    [12.5, 25.5],
    [9.0, 28.0],
    [-21.5, 28.0],
    [-24.8, 24.5],
  ];
  group.add(makeClosedTrackRibbon(trackLoop, 1.35, 0.22, mats.parkTurquoiseTrack));

  // === 3. WEST / CENTER-WEST EPDM RUBBER PLAYGROUNDS + STARBURST TENSILE SHADE CANOPIES ===
  // Main Playground Pad (North-West, directly opposite Al Noor Building 2 — IMG_163221!)
  const mainPlayX = -6.0;
  const mainPlayZ = -10.5;
  const mainPad = makeCylinder(11.4, 11.6, 0.06, 28, mats.parkEpdmGreen, mainPlayX, 0.22, mainPlayZ, false);
  mainPad.scale.set(1.08, 1, 0.88);
  group.add(mainPad);
  // Crisp white curved rubber border ring + inner deep-navy EPDM oval island
  const mainWhiteRing = makeCylinder(8.2, 8.2, 0.065, 24, mats.alNoorWhiteCladding, mainPlayX + 0.6, 0.225, mainPlayZ + 0.5, false);
  mainWhiteRing.scale.set(1.12, 1, 0.72);
  group.add(mainWhiteRing);
  const mainNavyIsland = makeCylinder(7.7, 7.7, 0.07, 24, mats.parkEpdmNavy, mainPlayX + 0.6, 0.23, mainPlayZ + 0.5, false);
  mainNavyIsland.scale.set(1.12, 1, 0.72);
  group.add(mainNavyIsland);

  // Play Equipment under Main Starburst Canopy:
  // a) Multi-level dark-steel play tower with bright yellow spiral slide (IMG_163221!)
  const playTower = new THREE.Group();
  playTower.position.set(mainPlayX + 0.4, 0.26, mainPlayZ + 0.4);
  playTower.add(makeBox(2.4, 0.16, 2.4, mats.darkSteel, 0, 1.65, 0));
  for (const [px, pz] of [[-1.1, -1.1], [1.1, -1.1], [-1.1, 1.1], [1.1, 1.1]]) {
    playTower.add(makeCylinder(0.06, 0.06, 2.7, 8, mats.darkSteel, px, 1.35, pz));
  }
  playTower.add(makeBox(2.5, 0.75, 0.1, mats.parkTealSteel, 0, 2.1, -1.15, false));
  // Bright yellow spiral slide chute (signature focal splash from IMG_163221 & IMG_163227!)
  const slideSpiral = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.28, 10, 18, Math.PI * 1.45),
    mats.schoolBusYellow,
  );
  slideSpiral.rotation.x = Math.PI / 2 - 0.38;
  slideSpiral.position.set(1.85, 1.05, 0.8);
  slideSpiral.castShadow = true;
  playTower.add(slideSpiral);
  playTower.add(makeCylinder(0.08, 0.08, 1.85, 8, mats.schoolBusYellow, 1.85, 0.92, 0.8));
  group.add(playTower);

  // b) Red-orange triangular climbing mound/tunnel on the West edge (visible left of main canopy in IMG_163221!)
  const redMound = new THREE.Mesh(new THREE.ConeGeometry(1.75, 1.45, 4), mats.barrierRed);
  redMound.position.set(mainPlayX - 9.2, 0.92, mainPlayZ + 1.8);
  redMound.rotation.y = Math.PI / 4;
  redMound.castShadow = true;
  group.add(redMound);

  // c) Yellow-green pyramidal rope net climber on the NE edge
  const ropeCone = new THREE.Mesh(new THREE.ConeGeometry(1.45, 2.6, 6, 1, true), mats.schoolBusYellow);
  ropeCone.position.set(mainPlayX + 7.2, 1.52, mainPlayZ - 4.2);
  group.add(ropeCone);

  // Main Double-Cluster Multi-Petal Starburst Tensile Shade Sail Canopy (IMG_163221 & IMG_163227!)
  group.add(buildStarburstCanopy(mats, mainPlayX - 3.6, mainPlayZ + 1.8, 7.6, 6, 5.2, 3.6, 0.25));
  group.add(buildStarburstCanopy(mats, mainPlayX + 3.8, mainPlayZ - 3.4, 7.4, 6, 5.4, 3.7, 0.78));

  // Secondary Playground Pad (South-West / South-Center, closer to Hilly Tower — IMG_163227 lower-right!)
  const secPlayX = -6.8;
  const secPlayZ = 14.2;
  const secPad = makeCylinder(9.6, 9.8, 0.06, 26, mats.parkEpdmGreen, secPlayX, 0.22, secPlayZ, false);
  secPad.scale.set(1.18, 1, 0.86);
  group.add(secPad);
  // Twin iconic concentric target rings (white border -> deep navy -> orange -> yellow center!)
  for (const [ox, oz, sc] of [
    [-4.2, 0.4, 1.0],
    [4.4, 1.2, 1.12],
  ] as [number, number, number][]) {
    group.add(makeCylinder(3.4 * sc, 3.4 * sc, 0.064, 22, mats.alNoorWhiteCladding, secPlayX + ox, 0.225, secPlayZ + oz, false));
    group.add(makeCylinder(3.15 * sc, 3.15 * sc, 0.068, 22, mats.parkEpdmNavy, secPlayX + ox, 0.228, secPlayZ + oz, false));
    group.add(makeCylinder(1.85 * sc, 1.85 * sc, 0.072, 20, mats.coneOrange, secPlayX + ox, 0.231, secPlayZ + oz, false));
    group.add(makeCylinder(0.85 * sc, 0.85 * sc, 0.076, 16, mats.schoolBusYellow, secPlayX + ox, 0.234, secPlayZ + oz, false));
  }
  // Turquoise caterpillar crawler play tunnel
  const tunnel = makeCylinder(0.62, 0.62, 3.2, 12, mats.parkTealSteel, secPlayX - 3.2, 0.82, secPlayZ + 0.5);
  tunnel.rotation.z = Math.PI / 2;
  tunnel.rotation.y = 0.25;
  group.add(tunnel);

  // Secondary 6-Petal Starburst Tensile Shade Canopy
  group.add(buildStarburstCanopy(mats, secPlayX + 0.6, secPlayZ - 0.6, 8.2, 6, 5.1, 3.55, 0.12));

  // Light-grey connecting tiled crosswalk bridge between Main & Secondary playgrounds (visible in IMG_163227!)
  group.add(makeBox(4.2, 0.06, 6.2, mats.parkGreyPaver, -6.2, 0.225, 2.6, false, true));

  // === 4. FENCED TWIN MULTI-SPORT COURTS & OUTDOOR FITNESS ZONE (EAST / NE HALF ALONG 35 ST!) ===
  // Oriented cleanly parallel to Street 24 (-0.26 rad) so courts fit completely inside the turquoise jogging loop!
  const courtsGroup = new THREE.Group();
  courtsGroup.position.set(9.6, 0, -0.8);
  courtsGroup.rotation.y = -0.26;

  const courtW = 13.0;
  const courtD = 27.6; // Two courts stacked North-to-South: Volleyball (North) + Basketball (South)
  // Light-grey acrylic court playing surface
  courtsGroup.add(makeBox(courtW, 0.08, courtD, mats.parkCourtAcrylic, 0, 0.22, 0, false, true));

  // Crisp white court boundary lines — North Court (Volleyball / Badminton, z = -12.6..-1.2)
  const cw = courtW - 2.0;
  courtsGroup.add(makeBox(cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, -12.4, false, false));
  courtsGroup.add(makeBox(cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, -1.4, false, false));
  courtsGroup.add(makeBox(cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, -6.9, false, false));
  courtsGroup.add(makeBox(0.12, 0.02, 11.0, mats.roadMarkingWhite, -cw / 2, 0.265, -6.9, false, false));
  courtsGroup.add(makeBox(0.12, 0.02, 11.0, mats.roadMarkingWhite, cw / 2, 0.265, -6.9, false, false));
  // Volleyball net posts & mesh net across center
  courtsGroup.add(makeCylinder(0.06, 0.06, 2.45, 8, mats.alNoorWhiteCladding, -cw / 2 + 0.5, 1.45, -6.9));
  courtsGroup.add(makeCylinder(0.06, 0.06, 2.45, 8, mats.alNoorWhiteCladding, cw / 2 - 0.5, 1.45, -6.9));
  courtsGroup.add(makeBox(cw - 1.1, 0.85, 0.05, mats.alNoorWhiteCladding, 0, 2.15, -6.9, false, false));

  // Crisp white court boundary lines — South Court (Basketball, z = +1.4..+12.6)
  courtsGroup.add(makeBox(cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, 1.4, false, false));
  courtsGroup.add(makeBox(cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, 12.6, false, false));
  courtsGroup.add(makeBox(cw, 0.02, 0.12, mats.roadMarkingWhite, 0, 0.265, 7.0, false, false));
  courtsGroup.add(makeBox(0.12, 0.02, 11.2, mats.roadMarkingWhite, -cw / 2, 0.265, 7.0, false, false));
  courtsGroup.add(makeBox(0.12, 0.02, 11.2, mats.roadMarkingWhite, cw / 2, 0.265, 7.0, false, false));
  const centerCircle = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.68, 24), mats.roadMarkingWhite);
  centerCircle.rotation.x = -Math.PI / 2;
  centerCircle.position.set(0, 0.27, 7.0);
  courtsGroup.add(centerCircle);

  // Twin curved white gooseneck basketball hoops facing each other (IMG_163227 right!)
  const hoopNorth = buildBasketballHoop(mats);
  hoopNorth.position.set(0, 0.26, 1.8);
  courtsGroup.add(hoopNorth);
  const hoopSouth = buildBasketballHoop(mats);
  hoopSouth.position.set(0, 0.26, 12.2);
  hoopSouth.rotation.y = Math.PI;
  courtsGroup.add(hoopSouth);

  // Tall 4.0m Dark-Teal Chain-Link Perimeter Sports Fence + Divider + Vertical Teal Posts (IMG_163227!)
  const fenceH = 4.0;
  const fhw = courtW / 2 + 0.15;
  const fhd = courtD / 2 + 0.15;
  // 4 outer mesh walls + interior divider fence between Volleyball & Basketball courts
  courtsGroup.add(makeBox(courtW + 0.3, fenceH, 0.06, mats.parkSportsFence, 0, 0.22 + fenceH / 2, -fhd, false, false));
  courtsGroup.add(makeBox(courtW + 0.3, fenceH, 0.06, mats.parkSportsFence, 0, 0.22 + fenceH / 2, fhd, false, false));
  courtsGroup.add(makeBox(0.06, fenceH, courtD + 0.3, mats.parkSportsFence, -fhw, 0.22 + fenceH / 2, 0, false, false));
  courtsGroup.add(makeBox(0.06, fenceH, courtD + 0.3, mats.parkSportsFence, fhw, 0.22 + fenceH / 2, 0, false, false));
  courtsGroup.add(makeBox(courtW + 0.2, fenceH, 0.06, mats.parkSportsFence, 0, 0.22 + fenceH / 2, -0.1, false, false));

  // Vertical teal steel fence posts + horizontal top rail
  for (let fx = -fhw; fx <= fhw + 0.05; fx += fhw / 2) {
    courtsGroup.add(makeCylinder(0.055, 0.055, fenceH + 0.15, 6, mats.parkTealSteel, fx, 0.22 + fenceH / 2, -fhd, false));
    courtsGroup.add(makeCylinder(0.055, 0.055, fenceH + 0.15, 6, mats.parkTealSteel, fx, 0.22 + fenceH / 2, fhd, false));
  }
  for (let fz = -fhd; fz <= fhd + 0.05; fz += 4.0) {
    courtsGroup.add(makeCylinder(0.055, 0.055, fenceH + 0.15, 6, mats.parkTealSteel, -fhw, 0.22 + fenceH / 2, fz, false));
    courtsGroup.add(makeCylinder(0.055, 0.055, fenceH + 0.15, 6, mats.parkTealSteel, fhw, 0.22 + fenceH / 2, fz, false));
  }
  courtsGroup.add(makeBox(courtW + 0.4, 0.09, 0.09, mats.parkTealSteel, 0, 0.22 + fenceH, -fhd, false));
  courtsGroup.add(makeBox(courtW + 0.4, 0.09, 0.09, mats.parkTealSteel, 0, 0.22 + fenceH, fhd, false));
  courtsGroup.add(makeBox(0.09, 0.09, courtD + 0.4, mats.parkTealSteel, -fhw, 0.22 + fenceH, 0, false));
  courtsGroup.add(makeBox(0.09, 0.09, courtD + 0.4, mats.parkTealSteel, fhw, 0.22 + fenceH, 0, false));

  // Outdoor Fitness / Calisthenics Turquoise Pad immediately North of the fenced courts (IMG_163227 top-center!)
  courtsGroup.add(makeBox(courtW + 0.4, 0.07, 6.2, mats.parkTurquoiseTrack, 0, 0.22, -fhd - 3.3, false, true));
  for (const fx of [-4.2, -1.0, 2.2, 5.0]) {
    courtsGroup.add(makeCylinder(0.06, 0.06, 2.1, 8, mats.barrierRed, fx, 1.25, -fhd - 3.3, false));
    courtsGroup.add(makeBox(1.1, 0.08, 0.08, mats.darkSteel, fx + 0.5, 2.25, -fhd - 3.3, false));
    courtsGroup.add(makeCylinder(0.06, 0.06, 2.1, 8, mats.barrierRed, fx + 1.0, 1.25, -fhd - 3.3, false));
  }

  group.add(courtsGroup);

  // === 5. CREAM LOUVERED DEWA SUBSTATION BOX (PK 5364) + PARK NOTICE BOARD + 33 ST JERSEY BARRIERS ===
  // PK 5364 Cream Louvered Utility Box at the NW/West park promenade corner
  const pk5364 = new THREE.Group();
  pk5364.name = 'ParkDewaSubstation_PK5364';
  pk5364.position.set(-22.2, 0.16, -26.8);
  pk5364.rotation.y = -0.26;
  pk5364.add(makeBox(5.4, 3.1, 4.2, mats.compoundWallConcrete, 0, 1.55, 0));
  pk5364.add(makeBox(5.7, 0.28, 4.5, mats.alNoorWhiteCladding, 0, 3.22, 0));
  for (const lx of [-1.5, 0, 1.5]) {
    pk5364.add(makeBox(1.15, 1.65, 0.14, mats.louverDoor, lx, 1.35, 2.12, false));
    pk5364.add(makeBox(1.15, 1.65, 0.14, mats.louverDoor, lx, 1.35, -2.12, false));
  }
  group.add(pk5364);

  // Tall Park Rules / Notice Board Sign near the NE Street 24 entrance corner (visible in IMG_163227 top-center!)
  const noticeBoard = new THREE.Group();
  noticeBoard.position.set(17.5, 0.16, -27.2);
  noticeBoard.rotation.y = -0.26;
  noticeBoard.add(makeCylinder(0.06, 0.06, 3.1, 8, mats.alNoorWhiteCladding, -0.95, 1.55, 0));
  noticeBoard.add(makeCylinder(0.06, 0.06, 3.1, 8, mats.alNoorWhiteCladding, 0.95, 1.55, 0));
  noticeBoard.add(makeBox(2.05, 1.45, 0.12, mats.woodPost, 0, 2.35, 0));
  noticeBoard.add(makeBox(1.82, 1.22, 0.14, mats.alNoorWhiteCladding, 0, 2.35, 0.02, false));
  group.add(noticeBoard);

  // Row of alternating Red & White Jersey barriers along the 33 St West curb promenade (visible bottom of IMG_163221 & IMG_163227!)
  for (let i = 0; i < 16; i++) {
    const t = i / 15;
    const bx = -25.2 - t * 6.8;
    const bz = -34.0 + t * 62.0;
    const b = buildJerseyBarrier(mats, i % 2 === 0);
    b.position.set(bx, 0.14, bz);
    b.rotation.y = 0.11;
    group.add(b);
  }

  // === 6. LANDSCAPED YOUNG PARK TREES, TRIMMED PALMS, SHRUB CLUSTERS & MODERN PATH LIGHTS ===
  const youngTreePositions: [number, number, number][] = [
    [-19.5, -18.0, 0.58],
    [-20.8, -4.0, 0.62],
    [-21.5, 10.5, 0.56],
    [-19.2, 23.5, 0.6],
    [-8.5, 26.2, 0.58],
    [3.5, 26.0, 0.56],
    [-14.5, -26.5, 0.55],
    [-1.5, -25.5, 0.62],
    [10.2, -23.0, 0.58],
    [22.0, -18.5, 0.56],
    [-15.5, 2.8, 0.54],
    [1.8, 1.5, 0.56],
  ];
  youngTreePositions.forEach(([tx, tz, sc], idx) => {
    const t = buildParkTree(mats, sc);
    t.position.set(tx, 0.2, tz);
    t.rotation.y = idx * 1.1;
    group.add(t);
  });

  // Two signature trimmed palm trunks flanking the 24 St edge outside the main canopy (IMG_163227!)
  for (const [px, pz] of [
    [-4.2, -26.2],
    [2.4, -24.4],
  ] as [number, number][]) {
    const palm = buildParkPalm(mats, 5.2);
    palm.position.set(px, 0.2, pz);
    group.add(palm);
  }

  // Modern slender park path lights around the jogging track
  for (const [lx, lz, rot] of [
    [-19.0, -12.0, 0],
    [-20.5, 14.0, 0],
    [-4.0, 26.8, -Math.PI / 2],
    [15.0, -21.0, Math.PI / 2],
  ] as [number, number, number][]) {
    const l = buildParkPathLight(mats);
    l.position.set(lx, 0.2, lz);
    l.rotation.y = rot;
    group.add(l);
  }

  return group;
}
