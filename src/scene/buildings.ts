import * as THREE from 'three';
import type { StreetMaterialLibrary } from './materials';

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
 * 1. Trio 2 Tower ("ذا تريو ٢") — South-West Corner
 * Sleek metallic grey aluminum cladding, protruding angled cantilevered balconies
 * with blue-tinted glass balustrades, dark granite ground podium.
 */
export function buildTrio2Tower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Trio2Tower';

  // Dark polished granite ground podium
  group.add(makeBox(18.5, 4.8, 20.5, mats.trioDarkGranite, 0, 2.4, 0));
  // Ground lobby entrance & metallic louver vent on East (+X) street face
  group.add(makeBox(0.3, 3.2, 4.2, mats.trioBlueGlass, 9.25, 1.6, -2.5, false));
  group.add(makeBox(0.25, 2.2, 3.0, mats.chromeTrim, 9.28, 1.4, 4.2, false));

  // Main aluminum-clad structural core (11 residential stories = 33.5m)
  const coreH = 33.5;
  group.add(makeBox(17.6, coreH, 19.6, mats.trioAluminum, 0, 4.8 + coreH / 2, 0));

  // Vertical glass window curtain bays on East (+X) and South (+Z) faces
  const bayGlassGeoE = new THREE.BoxGeometry(0.22, coreH - 1.2, 3.6);
  for (const bz of [-6.8, 6.8]) {
    const win = new THREE.Mesh(bayGlassGeoE, mats.trioBlueGlass);
    win.position.set(8.82, 4.8 + coreH / 2, bz);
    group.add(win);
  }
  const bayGlassGeoS = new THREE.BoxGeometry(3.6, coreH - 1.2, 0.22);
  for (const bx of [-5.8, 5.8]) {
    const win = new THREE.Mesh(bayGlassGeoS, mats.trioBlueGlass);
    win.position.set(bx, 4.8 + coreH / 2, 9.82);
    group.add(win);
  }

  // Protruding angled cantilevered balconies (10 stories) facing East (+X) and South (+Z)
  const balcSlabGeoE = new THREE.BoxGeometry(2.1, 0.72, 8.2);
  const balcGlassGeoE = new THREE.BoxGeometry(0.1, 0.95, 8.0);
  const balcRailGeoE = new THREE.BoxGeometry(0.14, 0.08, 8.1);
  const balcSlabGeoS = new THREE.BoxGeometry(7.2, 0.72, 2.1);
  const balcGlassGeoS = new THREE.BoxGeometry(7.0, 0.95, 0.1);

  for (let floor = 0; floor < 10; floor++) {
    const y = 5.4 + floor * 3.15;
    // East street-facing cantilevered balcony
    const slabE = new THREE.Mesh(balcSlabGeoE, mats.trioAluminum);
    slabE.position.set(9.6, y, 0);
    slabE.castShadow = true;
    slabE.receiveShadow = true;
    group.add(slabE);

    const glassE = new THREE.Mesh(balcGlassGeoE, mats.trioBlueGlass);
    glassE.position.set(10.58, y + 0.82, 0);
    group.add(glassE);

    const railE = new THREE.Mesh(balcRailGeoE, mats.chromeTrim);
    railE.position.set(10.58, y + 1.32, 0);
    group.add(railE);

    // Side return glass
    group.add(makeBox(2.0, 0.95, 0.1, mats.trioBlueGlass, 9.6, y + 0.82, 4.05, false));
    group.add(makeBox(2.0, 0.95, 0.1, mats.trioBlueGlass, 9.6, y + 0.82, -4.05, false));

    // South cross-street cantilevered balcony
    const slabS = new THREE.Mesh(balcSlabGeoS, mats.trioAluminum);
    slabS.position.set(0, y, 10.6);
    slabS.castShadow = true;
    slabS.receiveShadow = true;
    group.add(slabS);

    const glassS = new THREE.Mesh(balcGlassGeoS, mats.trioBlueGlass);
    glassS.position.set(0, y + 0.82, 11.58);
    group.add(glassS);
  }

  // Arabic Metallic Facade Sign ("ذا تريو ٢") mounted on 1st balcony fascia facing East
  const signMesh = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.05, 4.6), mats.trioSign);
  signMesh.position.set(10.72, 5.5, 0.8);
  group.add(signMesh);

  // Rooftop mechanical penthouse & parapet
  group.add(makeBox(18.2, 1.4, 20.2, mats.trioAluminum, 0, 38.9, 0));
  group.add(makeBox(9.5, 2.6, 10.0, mats.trioDarkGranite, -1.5, 40.5, 0));

  return group;
}

/**
 * 2. Jawaher Mosaic Tower — West Side (north of Trio 2)
 * 14-story sand-beige stucco tower with signature vertical Islamic geometric mosaic strip,
 * reflective blue vertical window bands, and Moorish arched balconies.
 */
export function buildJawaherTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'JawaherMosaicTower';

  // Stone-clad base podium
  group.add(makeBox(18.4, 4.4, 19.6, mats.compoundWallConcrete, 0, 2.2, 0));
  // Lower mosaic frieze band above ground floor
  group.add(makeBox(18.6, 1.15, 19.8, mats.jawaherMosaic, 0, 4.85, 0, false));

  // Main 13-story sand-beige stucco tower body
  const bodyH = 38.5;
  group.add(makeBox(18.0, bodyH, 19.2, mats.jawaherSandStucco, 0, 5.4 + bodyH / 2, 0));

  // Signature vertical Islamic mosaic tile strip running up South (+Z) face (seen from Trio 2!)
  const mosaicStripS = new THREE.Mesh(
    new THREE.BoxGeometry(2.6, bodyH - 1.5, 0.25),
    mats.jawaherMosaic,
  );
  mosaicStripS.position.set(2.5, 5.4 + bodyH / 2, 9.65);
  group.add(mosaicStripS);

  // Deep cobalt-blue vertical window curtain strips flanking East (+X) street face
  const blueStripGeo = new THREE.BoxGeometry(0.22, bodyH - 2.0, 2.3);
  for (const bz of [-7.4, 7.4]) {
    const strip = new THREE.Mesh(blueStripGeo, mats.jawaherBlueGlass);
    strip.position.set(9.05, 5.4 + bodyH / 2, bz);
    group.add(strip);
  }

  // Stacked Moorish scalloped arched balconies on East (+X) street face
  const balcFloorGeo = new THREE.BoxGeometry(1.75, 1.15, 3.6);
  const archFrameGeo = new THREE.BoxGeometry(0.42, 1.85, 0.45);
  const railGeo = new THREE.BoxGeometry(0.12, 0.85, 3.4);

  for (let floor = 0; floor < 12; floor++) {
    const y = 6.2 + floor * 3.05;
    for (const bz of [-2.8, 2.8]) {
      const balc = new THREE.Mesh(balcFloorGeo, mats.jawaherSandStucco);
      balc.position.set(9.65, y, bz);
      balc.castShadow = true;
      balc.receiveShadow = true;
      group.add(balc);

      const rail = new THREE.Mesh(railGeo, mats.darkSteel);
      rail.position.set(10.52, y + 0.85, bz);
      group.add(rail);

      // Arched Moorish corner pilasters
      const p1 = new THREE.Mesh(archFrameGeo, mats.jawaherSandStucco);
      p1.position.set(10.32, y + 1.4, bz - 1.5);
      group.add(p1);
      const p2 = new THREE.Mesh(archFrameGeo, mats.jawaherSandStucco);
      p2.position.set(10.32, y + 1.4, bz + 1.5);
      group.add(p2);

      // Dark window recess behind balcony
      group.add(makeBox(0.18, 1.9, 2.5, mats.alGurgWindowBrown, 9.04, y + 1.15, bz, false));
    }

    // Small punched windows on South face
    if (floor % 1 === 0) {
      group.add(makeBox(1.5, 1.4, 0.18, mats.alGurgWindowBrown, -4.5, y + 1.0, 9.64, false));
      group.add(makeBox(1.5, 1.4, 0.18, mats.alGurgWindowBrown, 6.8, y + 1.0, 9.64, false));
    }
  }

  // Ornate stepped rooftop parapet with signature cobalt-blue Islamic arched roof crest (Photo 2!)
  group.add(makeBox(18.6, 1.6, 19.8, mats.jawaherSandStucco, 0, 44.5, 0));
  group.add(makeBox(10.0, 2.4, 11.0, mats.jawaherSandStucco, 0, 46.2, 0));
  const roofCrest = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 0.75, 16, 1, false, 0, Math.PI),
    mats.alNoorCobaltGlass,
  );
  roofCrest.rotation.z = Math.PI / 2;
  roofCrest.position.set(9.15, 45.8, 0);
  group.add(roofCrest);
  group.add(makeBox(0.7, 1.5, 5.2, mats.alNoorCobaltGlass, 9.15, 45.0, 0, false));

  return group;
}

/**
 * 3. Al Gurg Pink-and-Cream Balcony Tower — West Side Centerpiece
 * The unmistakable 14-story landmark landmark tower:
 * warm cream stucco body, dusty-rose terracotta wrap-around chamfered corner balconies,
 * central mauve-terracotta vertical spine transitioning to curved oval upper balconies,
 * and concrete perimeter compound wall.
 */
export function buildAlGurgPinkTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlGurgPinkCreamTower';

  // Ground-floor dark parking podium & open structural columns
  group.add(makeBox(20.6, 4.6, 20.6, mats.trioDarkGranite, 0, 2.3, 0));
  // Cream perimeter columns at ground level
  for (const cx of [-10.0, -3.5, 3.5, 10.0]) {
    group.add(makeBox(1.1, 4.6, 1.1, mats.alGurgCreamStucco, cx, 2.3, 10.1));
    group.add(makeBox(1.1, 4.6, 1.1, mats.alGurgCreamStucco, 10.1, 2.3, cx));
  }
  // Concrete perimeter compound wall along South & SE corner
  group.add(makeBox(17.0, 3.0, 0.55, mats.compoundWallConcrete, -2.0, 1.5, 11.6));
  group.add(makeBox(0.55, 3.0, 6.5, mats.compoundWallConcrete, 11.2, 1.5, 8.6));

  // Main 13-story cream stucco core
  const towerH = 39.5;
  group.add(makeBox(20.2, towerH, 20.2, mats.alGurgCreamStucco, 0, 4.6 + towerH / 2, 0));

  // Central dusty-rose terracotta spine on lower 6 stories (South +Z and East +X)
  group.add(makeBox(5.2, 20.0, 1.35, mats.alGurgRoseTerracotta, -1.2, 4.6 + 10.0, 10.5));
  group.add(makeBox(1.35, 20.0, 5.2, mats.alGurgRoseTerracotta, 10.5, 4.6 + 10.0, -1.2));

  // Wrap-around chamfered dusty-rose corner balconies + central curved oval balconies across 12 floors
  const cornerBalcGeo = new THREE.BoxGeometry(5.6, 1.05, 5.6);
  const cornerRailGeo = new THREE.BoxGeometry(5.7, 0.14, 5.7);
  const ovalBalcGeo = new THREE.CylinderGeometry(2.3, 2.1, 0.9, 14, 1, false, 0, Math.PI);
  const sideBalcGeo = new THREE.BoxGeometry(4.4, 1.0, 1.85);
  const winGeoS = new THREE.BoxGeometry(1.9, 1.55, 0.22);
  const winGeoE = new THREE.BoxGeometry(0.22, 1.55, 1.9);

  for (let floor = 0; floor < 12; floor++) {
    const y = 5.5 + floor * 3.18;
    const isLower = floor < 6;
    const balcMat = mats.alGurgRoseTerracotta;

    // 4 Corner wrap-around protruding terracotta balconies
    const corners: [number, number][] = [
      [8.6, 8.6],
      [-8.6, 8.6],
      [8.6, -8.6],
      [-8.6, -8.6],
    ];
    for (const [cx, cz] of corners) {
      const cb = new THREE.Mesh(cornerBalcGeo, balcMat);
      cb.position.set(cx, y, cz);
      cb.castShadow = true;
      cb.receiveShadow = true;
      group.add(cb);

      const rail = new THREE.Mesh(cornerRailGeo, mats.darkSteel);
      rail.position.set(cx, y + 0.78, cz);
      group.add(rail);
    }

    // Mid-bay curved oval balconies on South (+Z) face (signature detail!)
    const ovalS = new THREE.Mesh(ovalBalcGeo, isLower ? mats.alGurgRoseTerracotta : mats.alGurgCreamStucco);
    ovalS.position.set(-1.2, y, 10.1);
    ovalS.rotation.y = Math.PI / 2;
    ovalS.castShadow = true;
    group.add(ovalS);

    // Adjacent rectangular balcony on South (+Z) right bay
    const midS = new THREE.Mesh(sideBalcGeo, balcMat);
    midS.position.set(3.6, y, 10.65);
    midS.castShadow = true;
    group.add(midS);

    // Mid-bay balconies on East (+X) street face
    const midE = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 1.05, 4.4),
      balcMat,
    );
    midE.position.set(10.65, y, 2.8);
    midE.castShadow = true;
    group.add(midE);

    const midE2 = new THREE.Mesh(
      new THREE.BoxGeometry(1.85, 1.05, 4.4),
      balcMat,
    );
    midE2.position.set(10.65, y, -3.2);
    midE2.castShadow = true;
    group.add(midE2);

    // Brown-framed windows on South & East walls
    for (const wx of [-4.6, 3.6, 7.6]) {
      const w = new THREE.Mesh(winGeoS, mats.alGurgWindowBrown);
      w.position.set(wx, y + 1.25, 10.12);
      group.add(w);
    }
    for (const wz of [-3.2, 2.8, 7.6]) {
      const w = new THREE.Mesh(winGeoE, mats.alGurgWindowBrown);
      w.position.set(10.12, y + 1.25, wz);
      group.add(w);
    }
  }

  // Curved arched rooftop parapet crown flush with South face
  group.add(makeBox(20.8, 1.4, 20.8, mats.alGurgCreamStucco, 0, 44.8, 0));
  const archCrown = new THREE.Mesh(
    new THREE.CylinderGeometry(2.7, 2.7, 0.85, 16, 1, false, 0, Math.PI),
    mats.alGurgRoseTerracotta,
  );
  archCrown.rotation.x = Math.PI / 2;
  archCrown.rotation.z = Math.PI / 2;
  archCrown.position.set(-1.2, 45.2, 10.1);
  group.add(archCrown);

  return group;
}

/**
 * 4. Damas Building — North-West Corner
 * 4-story warm ivory stucco residence with protruding SE corner bay windows,
 * curved archway garage entrance with barrier arm & white water tank inside,
 * and recessed wrought-iron balconies along the street.
 */
export function buildDamasBuilding(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DamasBuilding';

  // Main 4-story ivory stucco volume (16m wide x 14.5m tall x 23m long)
  group.add(makeBox(16.0, 14.4, 23.0, mats.damasIvoryStucco, 0, 7.2, 0));

  // Low white compound perimeter wall extending south
  group.add(makeBox(14.5, 2.3, 0.45, mats.compoundWallConcrete, -0.5, 1.15, 12.6));

  // Ground-floor curved archway car-park entrance facing East (+X street)
  group.add(makeBox(2.2, 3.3, 4.4, mats.trioDarkGranite, 7.1, 1.65, 5.2, false));
  // White cylindrical water tank visible inside the garage archway
  const tank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.95, 0.95, 2.5, 16),
    mats.damasWaterTank,
  );
  tank.position.set(7.4, 1.25, 4.4);
  group.add(tank);

  // Red-and-white parking barrier gate arm at garage entrance
  group.add(makeBox(0.32, 1.05, 0.32, mats.barrierRed, 8.2, 0.52, 3.2));
  group.add(makeBox(0.1, 0.1, 3.2, mats.barrierWhite, 8.22, 0.92, 4.9));
  group.add(makeBox(0.11, 0.11, 0.7, mats.barrierRed, 8.22, 0.92, 4.2));
  group.add(makeBox(0.11, 0.11, 0.7, mats.barrierRed, 8.22, 0.92, 5.6));

  // Ground-floor arched ventilation lunettes along East (+X) facade
  for (const az of [0.2, -4.4, -8.8]) {
    const lunette = new THREE.Mesh(
      new THREE.CylinderGeometry(1.4, 1.4, 0.3, 14, 1, false, 0, Math.PI),
      mats.trioDarkGranite,
    );
    lunette.rotation.z = Math.PI / 2;
    lunette.position.set(8.02, 2.2, az);
    group.add(lunette);
  }

  // Protruding corner bay windows on SE corner (levels 2, 3, 4 — iconic detail in corridor details 2!)
  for (let floor = 0; floor < 3; floor++) {
    const y = 5.4 + floor * 3.15;
    // Bay window projection box
    group.add(makeBox(1.2, 2.25, 3.6, mats.damasIvoryStucco, 8.2, y, 9.2));
    group.add(makeBox(3.6, 2.25, 1.2, mats.damasIvoryStucco, 6.8, y, 11.6));
    // Multi-pane green-tinted glass + crisp ivory mullions
    group.add(makeBox(0.18, 1.85, 2.8, mats.damasWindowGreen, 8.82, y, 9.2, false));
    group.add(makeBox(0.22, 1.85, 0.1, mats.damasIvoryStucco, 8.84, y, 9.2, false));
    group.add(makeBox(0.22, 0.1, 2.8, mats.damasIvoryStucco, 8.84, y, 9.2, false));

    group.add(makeBox(2.8, 1.85, 0.18, mats.damasWindowGreen, 6.8, y, 12.22, false));
    group.add(makeBox(0.1, 1.85, 0.22, mats.damasIvoryStucco, 6.8, y, 12.24, false));
    group.add(makeBox(2.8, 0.1, 0.22, mats.damasIvoryStucco, 6.8, y, 12.24, false));

    // Recessed street-facing balconies along East (+X) side with wrought-iron railings
    for (const bz of [1.6, -4.4, -9.2]) {
      group.add(makeBox(1.4, 0.32, 4.2, mats.damasIvoryStucco, 8.5, y - 1.1, bz));
      group.add(makeBox(0.1, 0.95, 4.1, mats.darkSteel, 9.15, y - 0.5, bz, false));
      group.add(makeBox(0.2, 1.95, 3.0, mats.damasWindowGreen, 8.02, y + 0.1, bz, false));
    }

    // South facade punched windows
    for (const wx of [-4.5, -0.5, 3.0]) {
      group.add(makeBox(1.8, 1.65, 0.2, mats.damasWindowGreen, wx, y, 11.55, false));
    }
  }

  // --- NORTH (-Z) STREET 24 FACADE (Photos 1, 2, 3, 7, 10!) ---
  const nfZ = -11.5;

  // Ground-floor NE corner recessed glass lobby entrance with twin cream columns (Photo 10)
  group.add(makeBox(5.2, 3.4, 2.2, mats.trioDarkGranite, 4.6, 1.7, nfZ + 0.9, false));
  group.add(makeBox(4.4, 2.8, 0.16, mats.damasWindowGreen, 4.6, 1.6, nfZ + 1.4, false));
  for (const cx of [2.5, 6.7]) {
    group.add(makeBox(0.55, 3.5, 0.55, mats.damasIvoryStucco, cx, 1.75, nfZ - 0.15));
  }

  // Yellow "حفريات عميقة / Deep Excavation" sign + red-white barriers at NE corner (Photo 10)
  const deFrame = new THREE.Group();
  deFrame.position.set(5.4, 0.0, nfZ - 1.55);
  deFrame.add(makeBox(0.1, 1.55, 0.1, mats.woodPost, -0.55, 0.78, 0, false));
  deFrame.add(makeBox(0.1, 1.55, 0.1, mats.woodPost, 0.55, 0.78, 0, false));
  const deFace = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 0.85), mats.deepExcavationSign);
  deFace.rotation.y = Math.PI;
  deFace.position.set(0, 1.18, -0.06);
  deFrame.add(deFace);
  group.add(deFrame);

  // Wide low segmental-arch garage ventilation lunettes & red hydrant box along mid North wall (Photos 2 & 7)
  for (const ax of [0.2, -2.6]) {
    group.add(makeBox(2.3, 0.72, 0.25, mats.trioDarkGranite, ax, 2.45, nfZ - 0.06, false));
  }
  group.add(makeBox(0.45, 0.52, 0.14, mats.barrierRed, 0.2, 1.05, nfZ - 0.1, false));

  // Blue-and-white charity clothes donation bin on sidewalk (Photo 7!)
  const charityBin = new THREE.Group();
  charityBin.position.set(1.85, 0, nfZ - 0.85);
  charityBin.add(makeBox(1.15, 1.75, 0.92, mats.charityBinBlue, 0, 0.88, 0));
  charityBin.add(makeBox(0.88, 1.15, 0.12, mats.alNoorWhiteCladding, 0, 0.85, -0.46, false));
  charityBin.add(makeBox(0.55, 0.26, 0.16, mats.trioDarkGranite, 0, 1.38, -0.46, false));
  group.add(charityBin);

  // West-end wide arched underground car-park entrance with barrier gate (Photos 1 & 3!)
  group.add(makeBox(4.6, 3.1, 2.4, mats.trioDarkGranite, -5.2, 1.55, nfZ + 0.9, false));
  group.add(makeBox(0.28, 0.95, 0.28, mats.barrierRed, -7.2, 0.48, nfZ - 0.25));
  group.add(makeBox(3.6, 0.11, 0.11, mats.barrierWhite, -5.3, 0.86, nfZ - 0.25));
  group.add(makeBox(0.7, 0.12, 0.12, mats.barrierRed, -6.2, 0.86, nfZ - 0.25));
  group.add(makeBox(0.7, 0.12, 0.12, mats.barrierRed, -4.4, 0.86, nfZ - 0.25));

  // Levels 2–4 along North Street 24 facade: twin protruding balcony stacks with white X-lattice railings + 2x2 framed windows
  for (let floor = 0; floor < 3; floor++) {
    const y = 5.4 + floor * 3.15;
    // Two protruding twin-bay balcony projections (NE & NW)
    for (const bx of [4.6, -4.6]) {
      group.add(makeBox(5.4, 0.34, 1.35, mats.damasIvoryStucco, bx, y - 1.1, nfZ - 0.55));
      group.add(makeBox(5.2, 0.98, 0.14, mats.mashrabiyaLattice, bx, y - 0.5, nfZ - 1.18, false));
      group.add(makeBox(0.42, 2.9, 1.25, mats.damasIvoryStucco, bx, y + 0.1, nfZ - 0.52));
      group.add(makeBox(2.0, 2.0, 0.22, mats.damasWindowGreen, bx - 1.3, y + 0.15, nfZ - 0.04, false));
      group.add(makeBox(2.0, 2.0, 0.22, mats.damasWindowGreen, bx + 1.3, y + 0.15, nfZ - 0.04, false));
    }
    // Center 2 columns of 2x2 cream-framed multi-pane square windows (Photos 1, 2, 7!)
    for (const wx of [-0.9, 0.9]) {
      group.add(makeBox(1.45, 1.55, 0.22, mats.fillerSandstone, wx, y + 0.1, nfZ - 0.05, false));
      group.add(makeBox(1.18, 1.28, 0.26, mats.damasWindowGreen, wx, y + 0.1, nfZ - 0.07, false));
      group.add(makeBox(0.08, 1.28, 0.28, mats.alNoorWhiteCladding, wx, y + 0.1, nfZ - 0.08, false));
      group.add(makeBox(1.18, 0.08, 0.28, mats.alNoorWhiteCladding, wx, y + 0.1, nfZ - 0.08, false));
    }
  }

  // Green "Al Bateel Real Estate LLC" rooftop banner on upper NE corner (Photos 7 & 10!)
  const bannerFace = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 1.35), mats.alBateelBanner);
  bannerFace.rotation.y = Math.PI;
  bannerFace.position.set(4.6, 13.7, nfZ - 1.28);
  group.add(bannerFace);

  // Rooftop eaves trim, signature dark emerald-green tiled hipped balcony gables & mechanical units
  group.add(makeBox(16.8, 0.65, 23.8, mats.damasIvoryStucco, 0, 14.7, 0));
  group.add(makeBox(17.1, 0.35, 24.1, mats.damasRoofTileGreen, 0, 15.15, 0));
  for (const gz of [-9.2, -4.4, 1.6, 9.2]) {
    const gable = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.45, 4), mats.damasRoofTileGreen);
    gable.rotation.y = Math.PI / 4;
    gable.position.set(7.8, 15.85, gz);
    gable.castShadow = true;
    group.add(gable);
  }
  for (const gx of [4.6, -4.6]) {
    const nGable = new THREE.Mesh(new THREE.ConeGeometry(3.2, 1.55, 4), mats.damasRoofTileGreen);
    nGable.rotation.y = Math.PI / 4;
    nGable.position.set(gx, 15.85, nfZ - 0.3);
    nGable.castShadow = true;
    group.add(nGable);
  }
  group.add(makeBox(4.2, 1.4, 5.2, mats.compoundWallConcrete, -2.5, 15.6, -2.0));

  return group;
}

/**
 * 5. Peach Terracotta North Residence + NW Cream Mid-Rise Neighbor
 * Facing directly down the street at the North T-junction.
 */
export function buildPeachArchedBuilding(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'PeachTerracottaResidence';

  // Main 6-story salmon-peach tiled stucco building (Photo 15-34-19 — Shivajyothi Holistic)
  group.add(makeBox(30.0, 20.4, 16.0, mats.peachSalmonStucco, 2.0, 10.2, 0));

  // Vertical fluted pilasters with stepped capitals dividing facade into bays
  for (const px of [-12.2, -4.8, 2.4, 9.6, 16.4]) {
    group.add(makeBox(1.2, 20.8, 1.2, mats.peachSalmonStucco, px, 10.4, 8.1));
    group.add(makeBox(1.65, 0.55, 1.55, mats.peachSalmonStucco, px, 20.5, 8.2));
  }

  // Ground-floor openings: West service bay, Center white double utility doors, East purple-trimmed arched garage with boom barrier
  group.add(makeBox(4.6, 3.2, 0.3, mats.trioDarkGranite, -8.5, 1.6, 8.08, false));
  // Center white louvered double doors (Photo 15-34-19)
  group.add(makeBox(4.4, 3.2, 0.32, mats.alNoorWhiteCladding, 6.0, 1.6, 8.08, false));
  group.add(makeBox(0.12, 3.2, 0.38, mats.darkSteel, 6.0, 1.6, 8.1, false));
  // East arched garage entrance trimmed in deep royal-purple tiles + red-white striped boom barrier
  group.add(makeBox(5.2, 3.5, 0.42, mats.peachPurpleTrim, 13.0, 1.75, 8.06, false));
  group.add(makeBox(4.4, 3.15, 0.48, mats.trioDarkGranite, 13.0, 1.58, 8.12, false));
  for (let i = 0; i < 6; i++) {
    group.add(
      makeBox(
        0.58,
        0.13,
        0.12,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        11.2 + i * 0.58,
        1.15,
        8.45,
        false,
      ),
    );
  }
  group.add(makeBox(0.35, 1.15, 0.35, mats.barrierRed, 14.9, 0.58, 8.45, false));

  // Level 2: Signature purple-trimmed semicircular arched windows (center/left bays)
  for (const ax of [-8.5, -1.2, 6.0]) {
    group.add(makeBox(3.4, 1.4, 0.35, mats.peachPurpleTrim, ax, 5.1, 8.06, false));
    group.add(makeBox(2.7, 1.25, 0.42, mats.damasWindowGreen, ax, 5.05, 8.08, false));
    const archTrim = new THREE.Mesh(
      new THREE.CylinderGeometry(1.7, 1.7, 0.35, 14, 1, false, Math.PI / 2, Math.PI),
      mats.peachPurpleTrim,
    );
    archTrim.rotation.x = Math.PI / 2;
    archTrim.position.set(ax, 5.8, 8.06);
    group.add(archTrim);
    const archGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(1.35, 1.35, 0.42, 14, 1, false, Math.PI / 2, Math.PI),
      mats.damasWindowGreen,
    );
    archGlass.rotation.x = Math.PI / 2;
    archGlass.position.set(ax, 5.72, 8.08);
    group.add(archGlass);
  }

  // Both Outer Corner Bays (x = -8.5 West & x = +13.0 East, Floors 2-6): Signature royal-purple tiled mini-eyebrow hoods + curved 4-bar chrome tubular Juliet guardrails
  for (const cx of [-8.5, 13.0]) {
    for (let f = 0; f < 5; f++) {
      const y = 5.6 + f * 3.0;
      group.add(makeBox(3.6, 1.95, 0.28, mats.damasWindowGreen, cx, y, 8.06, false));
      group.add(makeBox(0.12, 1.95, 0.32, mats.alNoorWhiteCladding, cx, y, 8.08, false));
      // Deep royal-purple tiled angled mini-eyebrow awning hood above each window
      const hood = makeBox(4.1, 0.38, 0.82, mats.peachPurpleTrim, cx, y + 1.12, 8.38, false);
      hood.rotation.x = 0.28;
      group.add(hood);
      // Curved horizontal chrome tubular Juliet balcony bars
      for (let r = 0; r < 4; r++) {
        const rail = makeBox(3.8, 0.06, 0.06, mats.chromeTrim, cx, y - 0.72 + r * 0.25, 8.58, false);
        group.add(rail);
      }
      group.add(makeBox(4.0, 0.28, 0.65, mats.peachSalmonStucco, cx, y - 0.96, 8.35, false));
    }
  }

  // Twin Dusty-Mauve Protruding Center Balcony Frames (x = -1.2 & x = +6.0, matching IMG_162237 left!)
  for (const bx of [-1.2, 6.0]) {
    group.add(makeBox(6.2, 13.6, 0.65, mats.alGurgRoseTerracotta, bx, 13.4, 8.18));
    for (let floor = 0; floor < 4; floor++) {
      const y = 8.8 + floor * 3.0;
      group.add(makeBox(5.8, 0.36, 1.35, mats.damasIvoryStucco, bx, y - 1.15, 8.45));
      group.add(
        makeBox(
          5.3,
          1.05,
          0.14,
          floor === 1 && bx === 6.0 ? mats.peachGreenScreen : mats.damasWindowGreen,
          bx,
          y - 0.5,
          9.02,
          false,
        ),
      );
      group.add(makeBox(4.6, 1.9, 0.22, mats.damasWindowGreen, bx, y + 0.1, 8.55, false));
    }
  }

  // "BRITE MEDICAL CARE" clinic fascia on upper center-right bay
  const briteSign = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 0.92), mats.briteMedicalSign);
  briteSign.position.set(6.0, 18.8, 9.15);
  group.add(briteSign);

  // Stepped rooftop cornice & cream mechanical stair penthouse
  group.add(makeBox(30.8, 1.1, 16.8, mats.peachSalmonStucco, 2.0, 20.9, 0));
  group.add(makeBox(10.5, 3.2, 8.5, mats.damasIvoryStucco, 2.5, 22.8, -1.0));

  return group;
}

/**
 * 6. Palm Valley Restaurant Pavilion ("وادي النخيل") — South-East Corner
 * Iconic dark matte-black steel pavilion with teak wood slats, expanded wire mesh,
 * grid-mullioned windows, golden Arabic fascia signage, and flying UAE flag.
 */
export function buildPalmValleyPavilion(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'PalmValleyRestaurant';

  // Raised dark-grey paving plinth
  group.add(makeBox(18.4, 0.28, 11.4, mats.trioDarkGranite, 0, 0.14, 0));

  // Warm illuminated interior cafe core (recessed behind terrace)
  group.add(makeBox(16.6, 3.8, 6.2, mats.palmInteriorGlow, 0, 2.18, -2.0));
  // Dark roof slab
  group.add(makeBox(17.8, 0.55, 10.6, mats.palmBlackSteel, 0, 4.35, 0));

  // Front fascia signboard ("وادي النخيل" + golden palm emblem) facing +Z (rotated to street)
  const sign = new THREE.Mesh(new THREE.BoxGeometry(17.8, 1.15, 0.28), mats.palmSign);
  sign.position.set(0, 4.78, 5.25);
  group.add(sign);

  // Structural black steel terrace posts along front (+Z) and sides
  const postXs = [-8.6, -5.8, -2.9, 0.0, 2.9, 5.8, 8.6];
  for (const px of postXs) {
    group.add(makeBox(0.22, 4.1, 0.22, mats.palmBlackSteel, px, 2.2, 5.1));
  }
  // Horizontal steel rails
  group.add(makeBox(17.4, 0.16, 0.18, mats.palmBlackSteel, 0, 1.45, 5.1));
  group.add(makeBox(17.4, 0.16, 0.18, mats.palmBlackSteel, 0, 3.35, 5.1));

  // Alternating lower & upper teak wood slat panels and expanded metal wire mesh
  const bays: [number, number, boolean][] = [
    [-7.2, 2.55, false], // wire mesh
    [-4.35, 2.55, true], // teak wood
    [-1.45, 2.55, false], // wire mesh
    [1.45, 2.55, true], // teak wood
    [4.35, 2.55, false], // open entrance bay (upper transom only)
    [7.2, 2.55, true], // teak wood
  ];
  for (const [bx, bw, isTeak] of bays) {
    // Upper transom panel
    group.add(
      makeBox(bw, 0.82, 0.12, isTeak ? mats.palmTeakWood : mats.palmWireMesh, bx, 3.78, 5.1, false),
    );
    // Lower waist panel (leave bay at +4.35 open as entrance)
    if (Math.abs(bx - 4.35) > 0.5) {
      group.add(
        makeBox(
          bw,
          1.22,
          0.12,
          isTeak ? mats.palmTeakWood : mats.palmWireMesh,
          bx,
          0.82,
          5.1,
          false,
        ),
      );
    }
  }

  // Interior black grid-mullioned glazing behind terrace
  group.add(makeBox(16.2, 2.8, 0.15, mats.trioBlueGlass, 0, 2.3, 1.25, false));
  for (let gx = -7.5; gx <= 7.5; gx += 1.5) {
    group.add(makeBox(0.08, 2.8, 0.2, mats.palmBlackSteel, gx, 2.3, 1.28, false));
  }
  for (const gy of [1.4, 2.3, 3.2]) {
    group.add(makeBox(16.2, 0.08, 0.2, mats.palmBlackSteel, 0, gy, 1.28, false));
  }

  // Side walls (East & West)
  group.add(makeBox(0.24, 4.1, 10.2, mats.palmTeakWood, -8.65, 2.2, 0));
  group.add(makeBox(0.24, 4.1, 10.2, mats.palmTeakWood, 8.65, 2.2, 0));

  // Center angled flagpole flying the UAE flag
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 3.4, 10), mats.chromeTrim);
  pole.position.set(0.15, 5.3, 5.55);
  pole.rotation.x = 0.22;
  group.add(pole);

  const flagMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 0.92, 6, 1), mats.uaeFlag);
  // Subtle cloth wave
  const posAttr = flagMesh.geometry.attributes.position;
  for (let i = 0; i < posAttr.count; i++) {
    const fx = posAttr.getX(i);
    posAttr.setZ(i, Math.sin(fx * 3.5) * 0.11);
  }
  flagMesh.geometry.computeVertexNormals();
  flagMesh.position.set(-0.72, 6.25, 5.85);
  group.add(flagMesh);

  // Outdoor grey waste bin on forecourt
  group.add(makeBox(0.68, 1.05, 0.62, mats.trioAluminum, 2.5, 0.65, 5.85));

  return group;
}

/**
 * 7. Al Noor Building 2 Skyline Ensemble — East Backdrop (behind construction lot)
 * Includes Al Noor Building 2 (white/slate + cobalt-blue corner glass + curved balconies),
 * white stepped neighbor tower (left), and beige/blue Dubai skyline towers (right).
 */
export function buildAlNoorSkyline(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlNoorBuilding2Skyline';

  // --- Centerpiece: Al Noor Building 2 ---
  const noor = new THREE.Group();
  noor.name = 'AlNoorBuilding2';
  // Crisp white podium base
  noor.add(makeBox(28.0, 5.2, 18.0, mats.alNoorWhiteCladding, 0, 2.6, 0));
  noor.add(makeBox(8.0, 2.8, 0.3, mats.palmTeakWood, 0, 1.8, 9.05, false));

  // Main 11-story white/slate tower body
  const towerH = 35.0;
  noor.add(makeBox(26.0, towerH, 16.5, mats.alNoorWhiteCladding, 0, 5.2 + towerH / 2, 0));

  // Alternating horizontal slate cladding stripes
  for (let f = 0; f < 10; f++) {
    const y = 6.8 + f * 3.3;
    noor.add(makeBox(26.3, 0.9, 16.7, mats.alNoorSlateBand, 0, y, 0, false));
  }

  // 4 Signature cobalt-blue vertical corner/center glass columns
  const colPositions = [-12.6, -2.8, 2.8, 12.6];
  for (const cx of colPositions) {
    noor.add(makeBox(1.8, towerH + 1.2, 2.1, mats.alNoorCobaltGlass, cx, 5.2 + towerH / 2, 8.0));
  }

  // Two recessed stacks of curved blue-glass balconies
  const curvedSlabGeo = new THREE.CylinderGeometry(2.8, 2.8, 0.45, 14, 1, false, -Math.PI / 2, Math.PI);
  const curvedGlassGeo = new THREE.CylinderGeometry(2.84, 2.84, 0.95, 14, 1, true, -Math.PI / 2, Math.PI);

  for (let f = 0; f < 10; f++) {
    const y = 6.2 + f * 3.25;
    for (const bx of [-7.7, 7.7]) {
      const slab = new THREE.Mesh(curvedSlabGeo, mats.alNoorWhiteCladding);
      slab.position.set(bx, y, 7.8);
      noor.add(slab);

      const glass = new THREE.Mesh(curvedGlassGeo, mats.alNoorCobaltGlass);
      glass.position.set(bx, y + 0.65, 7.8);
      noor.add(glass);
    }
  }
  group.add(noor);

  // --- Left Neighbor: Crisp White Stepped Tower ---
  const whiteNeighbor = new THREE.Group();
  whiteNeighbor.name = 'WhiteSteppedTower';
  whiteNeighbor.position.set(-32.0, 0, -4.0);
  whiteNeighbor.add(makeBox(19.0, 16.0, 16.0, mats.alNoorWhiteCladding, 0, 8.0, 0));
  whiteNeighbor.add(makeBox(15.0, 26.0, 14.0, mats.alNoorWhiteCladding, 0, 29.0, -0.5));
  for (let f = 0; f < 11; f++) {
    const y = 5.0 + f * 3.1;
    const width = f < 4 ? 17.0 : 13.0;
    for (let wx = -width / 2 + 2; wx <= width / 2 - 2; wx += 3.6) {
      whiteNeighbor.add(
        makeBox(1.8, 1.5, 0.25, mats.trioBlueGlass, wx, y, f < 4 ? 8.08 : 6.6, false),
      );
    }
  }
  group.add(whiteNeighbor);

  // --- Right Neighbor: Sand-Beige High-Rise + Blue Glass Office Skyline ---
  const beigeNeighbor = new THREE.Group();
  beigeNeighbor.name = 'BeigeSkylineTower';
  beigeNeighbor.position.set(30.0, 0, -6.0);
  beigeNeighbor.add(makeBox(20.0, 34.0, 17.0, mats.jawaherSandStucco, 0, 17.0, 0));
  for (let f = 0; f < 10; f++) {
    beigeNeighbor.add(
      makeBox(18.0, 1.3, 0.22, mats.alGurgWindowBrown, 0, 4.5 + f * 3.0, 8.56, false),
    );
  }
  group.add(beigeNeighbor);

  // Distant blue-glass commercial twin towers peeking behind right skyline
  const blueOffice = new THREE.Group();
  blueOffice.name = 'BlueGlassSkyline';
  blueOffice.position.set(42.0, 0, -28.0);
  blueOffice.add(makeBox(18.0, 52.0, 16.0, mats.alNoorCobaltGlass, 0, 26.0, 0));
  blueOffice.add(makeBox(18.4, 1.4, 16.4, mats.alNoorSlateBand, 0, 52.2, 0));
  group.add(blueOffice);

  // Far North-East skyline context towers closing the horizon behind the north T-junction
  const neTower1 = new THREE.Group();
  neTower1.name = 'NorthEastSkylineTowerA';
  neTower1.position.set(-56.0, 0, -18.0);
  neTower1.add(makeBox(22.0, 36.0, 18.0, mats.alGurgCreamStucco, 0, 18.0, 0));
  for (let f = 0; f < 9; f++) {
    neTower1.add(makeBox(18.5, 1.2, 0.2, mats.trioBlueGlass, 0, 5.5 + f * 3.2, 9.08, false));
  }
  group.add(neTower1);

  const neTower2 = new THREE.Group();
  neTower2.name = 'NorthEastSkylineTowerB';
  neTower2.position.set(-82.0, 0, -26.0);
  neTower2.add(makeBox(24.0, 28.0, 18.0, mats.peachSalmonStucco, 0, 14.0, 0));
  for (let f = 0; f < 7; f++) {
    neTower2.add(makeBox(20.0, 1.1, 0.2, mats.alGurgWindowBrown, 0, 5.0 + f * 3.1, 9.08, false));
  }
  group.add(neTower2);

  return group;
}
