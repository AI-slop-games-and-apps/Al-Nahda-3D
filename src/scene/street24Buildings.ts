import * as THREE from 'three';
import type { StreetMaterialLibrary } from './materials';
import {
  buildChevronSign,
  buildParkTree,
  buildRtaParkingPost,
  buildRtaSolarMeter,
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
 * Helper: crisp non-mirrored sign plane facing North (-Z local, toward Street 24)
 */
function makeNorthSign(
  w: number,
  h: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.add(makeBox(w + 0.12, h + 0.12, 0.18, mat, 0, 0, 0.08, false, false));
  const face = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  face.rotation.y = Math.PI;
  face.position.z = -0.02;
  g.add(face);
  return g;
}

/**
 * Helper: delivery bicycle with blue front cargo crate (seen outside Grocery & Smart Cut in Photos 11, 13, 15)
 */
function buildDeliveryBicycle(mats: StreetMaterialLibrary, withCrate = true): THREE.Group {
  const bike = new THREE.Group();
  const wheelGeo = new THREE.TorusGeometry(0.32, 0.04, 8, 16);
  for (const wx of [-0.52, 0.52]) {
    const w = new THREE.Mesh(wheelGeo, mats.tireRubber);
    w.position.set(wx, 0.34, 0);
    bike.add(w);
  }
  bike.add(makeBox(0.95, 0.06, 0.06, mats.charityBinBlue, 0, 0.62, 0, false));
  bike.add(makeBox(0.06, 0.58, 0.06, mats.charityBinBlue, 0.42, 0.68, 0, false));
  bike.add(makeBox(0.06, 0.48, 0.06, mats.chromeTrim, -0.22, 0.68, 0, false));
  bike.add(makeBox(0.24, 0.07, 0.14, mats.darkSteel, -0.22, 0.92, 0, false));
  bike.add(makeBox(0.06, 0.05, 0.48, mats.chromeTrim, 0.42, 0.96, 0, false));
  if (withCrate) {
    bike.add(makeBox(0.38, 0.28, 0.42, mats.charityBinBlue, -0.58, 0.78, 0, false));
  }
  return bike;
}

/**
 * Helper: Dual-arm Dubai Boulevard Streetlamp for 19A St median (Photos 6 & 11)
 */
function buildDualArmBoulevardLamp(mats: StreetMaterialLibrary): THREE.Group {
  const lamp = new THREE.Group();
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, 10.2, 10), mats.darkSteel);
  pole.position.y = 5.1;
  pole.castShadow = true;
  lamp.add(pole);
  for (const s of [-1, 1]) {
    const arm = makeBox(2.2, 0.11, 0.11, mats.darkSteel, s * 1.05, 9.9, 0, false);
    arm.rotation.z = s * 0.16;
    lamp.add(arm);
    lamp.add(makeBox(0.55, 0.16, 0.32, mats.lampEmissive, s * 2.05, 10.02, 0, false, false));
  }
  return lamp;
}

/**
 * 1. Street 24 Mashrabiya Low-Rise Residence (Photos 5, 8, 9 — immediately West of Damas Building!)
 * 3-story warm cream contemporary Arabesque residence featuring:
 * - Ground-floor arched white carved Mashrabiya stone filigree wall panels
 * - Recessed central lobby entrance with twin polished chrome columns & steps
 * - Tall vertical stainless-steel decorative corner columns spanning floors 2-3
 * - Crisp white geometric X-lattice balcony railings & vertical privacy lattice dividers
 * - Protruding cream-framed multi-pane green-tinted feature window bays & rooftop lattice parapet
 */
export function buildMashrabiyaResidence(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street24MashrabiyaResidence';

  const w = 23.6;
  const h = 13.4;
  const d = 17.6;
  const hd = d / 2;

  // Ground podium & main 3-story warm cream body
  group.add(makeBox(w, 3.8, d, mats.damasIvoryStucco, 0, 1.9, 0));
  group.add(makeBox(w, h - 3.8, d, mats.alGurgCreamStucco, 0, 3.8 + (h - 3.8) / 2, 0));

  const fz = -hd; // North face overlooking Street 24!

  // Recessed central lobby entrance (Photo 8) with steps & twin polished chrome columns
  group.add(makeBox(5.6, 3.1, 1.8, mats.trioDarkGranite, 0, 1.55, fz + 0.55, false));
  group.add(makeBox(4.8, 2.5, 0.16, mats.trioBlueGlass, 0, 1.45, fz + 0.9, false));
  group.add(makeBox(5.8, 0.36, 1.6, mats.compoundWallConcrete, 0, 0.18, fz - 0.55, false));
  group.add(makeBox(5.4, 0.24, 1.1, mats.compoundWallConcrete, 0, 0.44, fz - 0.35, false));
  for (const cx of [-2.2, 2.2]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 3.3, 12), mats.chromeTrim);
    col.position.set(cx, 1.85, fz - 0.25);
    group.add(col);
  }

  // Ground-floor arched Mashrabiya geometric filigree panels on both flanks (Photos 5, 8, 9!)
  for (const mx of [-9.4, -6.6, -4.1, 4.1, 6.6, 9.4]) {
    group.add(makeBox(2.15, 1.65, 0.24, mats.mashrabiyaLattice, mx, 1.45, fz - 0.08, false));
    const archTop = new THREE.Mesh(
      new THREE.CylinderGeometry(1.07, 1.07, 0.24, 14, 1, false, Math.PI / 2, Math.PI),
      mats.mashrabiyaLattice,
    );
    archTop.rotation.x = Math.PI / 2;
    archTop.position.set(mx, 2.25, fz - 0.08);
    group.add(archTop);
  }

  // Levels 2 & 3: Protruding vertical feature window bays (Photos 5, 8, 9)
  for (const vx of [-4.6, 4.6]) {
    group.add(makeBox(2.9, 8.6, 0.95, mats.damasIvoryStucco, vx, 8.2, fz - 0.35));
    group.add(makeBox(1.85, 5.2, 0.22, mats.damasWindowGreen, vx, 8.3, fz - 0.84, false));
    // Crisp ivory window mullions
    group.add(makeBox(0.1, 5.2, 0.26, mats.alNoorWhiteCladding, vx, 8.3, fz - 0.86, false));
    group.add(makeBox(1.85, 0.1, 0.26, mats.alNoorWhiteCladding, vx, 7.2, fz - 0.86, false));
    group.add(makeBox(1.85, 0.1, 0.26, mats.alNoorWhiteCladding, vx, 9.4, fz - 0.86, false));
  }

  // Signature tall vertical polished chrome columns flanking the central & outer balconies (Photos 8 & 9!)
  for (const colX of [-2.85, 2.85]) {
    const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 8.8, 14), mats.chromeTrim);
    pillar.position.set(colX, 8.35, fz - 0.72);
    pillar.castShadow = true;
    group.add(pillar);
  }

  // Levels 2 & 3: Wide balconies with white X-lattice railings + vertical lattice privacy dividers
  const balcZones: [number, number][] = [
    [-8.9, 5.4], // West wing
    [0.0, 5.4],  // Center over lobby
    [8.9, 5.4],  // East wing
  ];
  for (let floor = 0; floor < 2; floor++) {
    const y = 5.4 + floor * 3.55;
    for (const [bx, bw] of balcZones) {
      // Balcony slab
      group.add(makeBox(bw, 0.36, 1.45, mats.damasIvoryStucco, bx, y - 1.35, fz - 0.55));
      // White geometric X-lattice railing panel
      group.add(makeBox(bw - 0.12, 1.02, 0.14, mats.mashrabiyaLattice, bx, y - 0.72, fz - 1.22, false));
      // Vertical white geometric lattice privacy screen dividing balcony bays (iconic in Photos 8 & 9!)
      group.add(makeBox(1.15, 3.1, 0.18, mats.mashrabiyaLattice, bx, y + 0.15, fz - 1.18, false));
      // Recessed green-tinted balcony glass doors
      group.add(makeBox(bw - 0.6, 2.2, 0.22, mats.damasWindowGreen, bx, y - 0.15, fz - 0.04, false));
    }
  }

  // Rooftop cornice + decorative continuous glass/lattice parapet balustrade (Photos 5, 8, 9!)
  group.add(makeBox(w + 0.6, 0.55, d + 0.6, mats.damasIvoryStucco, 0, h + 0.25, 0));
  group.add(makeBox(w + 0.4, 0.95, 0.18, mats.mashrabiyaLattice, 0, h + 0.95, fz - 0.25, false));
  group.add(makeBox(w + 0.4, 0.16, 0.24, mats.damasWindowGreen, 0, h + 1.42, fz - 0.25, false));

  // Low white service wall extending East toward Damas Building gap (Photo 3!)
  group.add(makeBox(3.4, 2.2, 0.42, mats.alNoorWhiteCladding, w / 2 + 1.7, 1.1, fz + 0.8));

  // === WEST (-X) STREET 31 ELEVATION (Al Nahda Building P527 — Photos 16-09-25, 16-09-31 & 16-09-44!) ===
  const westX = -w / 2;
  // 5 ground-floor arched carved Mashrabiya filigree screens along the north half of 31 St
  for (let i = 0; i < 5; i++) {
    const mz = -6.2 + i * 2.05;
    group.add(makeBox(0.24, 1.65, 1.65, mats.mashrabiyaLattice, westX - 0.08, 1.45, mz, false));
    const wArch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.82, 0.82, 0.24, 12, 1, false, Math.PI / 2, Math.PI),
      mats.mashrabiyaLattice,
    );
    wArch.rotation.z = Math.PI / 2;
    wArch.rotation.y = Math.PI / 2;
    wArch.position.set(westX - 0.08, 2.25, mz);
    group.add(wArch);
  }

  // Recessed dark underground garage portal on south half of West face + striped red-white boom gate (Photo 16-09-31!)
  group.add(makeBox(2.4, 2.95, 4.4, mats.trioDarkGranite, westX + 1.0, 1.48, 5.2, false));
  for (let i = 0; i < 6; i++) {
    group.add(
      makeBox(
        0.1,
        0.12,
        0.58,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        westX - 0.22,
        1.15,
        3.5 + i * 0.6,
        false,
      ),
    );
  }

  // Signature circular porthole windows on NW corner pier (exact match to Photo 16-09-25 left!)
  for (const py of [6.4, 9.8]) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.56, 0.12, 10, 18), mats.damasIvoryStucco);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(westX - 0.14, py, -7.6);
    group.add(ring);
    const glass = new THREE.Mesh(new THREE.CircleGeometry(0.46, 16), mats.damasWindowGreen);
    glass.rotation.y = -Math.PI / 2;
    glass.position.set(westX - 0.1, py, -7.6);
    group.add(glass);
  }

  // Protruding double-height white-framed vertical window bays (Photo 16-09-25 & 16-09-31)
  for (const wz of [-4.6, 2.2]) {
    group.add(makeBox(0.75, 8.2, 2.4, mats.damasIvoryStucco, westX - 0.25, 8.1, wz));
    group.add(makeBox(0.2, 5.2, 1.55, mats.damasWindowGreen, westX - 0.64, 8.2, wz, false));
    group.add(makeBox(0.24, 5.2, 0.09, mats.alNoorWhiteCladding, westX - 0.66, 8.2, wz, false));
  }

  // Levels 2 & 3 recessed balconies with white X-lattice railings + window box AC condenser units
  for (let floor = 0; floor < 2; floor++) {
    const y = 5.4 + floor * 3.55;
    group.add(makeBox(1.3, 0.34, 4.2, mats.damasIvoryStucco, westX - 0.5, y - 1.35, -1.2));
    group.add(makeBox(0.14, 0.98, 4.0, mats.mashrabiyaLattice, westX - 1.1, y - 0.72, -1.2, false));
    group.add(makeBox(0.2, 2.1, 3.6, mats.damasWindowGreen, westX - 0.02, y - 0.15, -1.2, false));
    // Box AC condenser unit tucked inside balcony corner (Photo 16-09-25!)
    group.add(makeBox(0.55, 0.52, 0.75, mats.alNoorSlateBand, westX - 0.45, y + 0.15, -2.5, false));
  }

  // Curved panoramic glass stairwell bay at south-west end (Photo 16-09-44!)
  const southGlassBay = new THREE.Mesh(
    new THREE.CylinderGeometry(1.6, 1.6, 8.4, 14, 1, false, Math.PI, Math.PI),
    mats.trioBlueGlass,
  );
  southGlassBay.position.set(westX + 0.35, 8.2, 6.2);
  group.add(southGlassBay);

  return group;
}

/**
 * 2. Street 24 5-Story C-Shaped Corner Commercial Building (Photos 4, 6, 11, 12, 13, 14, 15!)
 * True C-shaped corner block spanning from 31 St side lane to 19A St divided boulevard:
 * - Twin signature rounded cylindrical corner drum towers (East & West corners) with 4 curved blue-glass ribbon windows
 * - Warm sand-beige grooved plaster upper floors (4 residential stories over ground retail)
 * - Recessed cream cantilevered balconies flanking a central arched-pediment blue-glass bay
 * - Complete photo-accurate Street 24 retail ground strip:
 *     GENTS SALON | MOBILE & COMPUTERS | بقالة GROCERY | Central Arched Lobby | ياسمين | AIGEN TRAVELS | SMART CUT GENTS SALOON
 */
export function buildStreet24CCornerBuilding(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street24CCornerBuilding';

  const w = 31.4;
  const h = 19.6;
  const d = 21.6;
  const hw = w / 2;
  const hd = d / 2;
  const fz = -hd; // North face overlooking Street 24!

  // True C-shaped massing (North main bar along Street 24 + East & West courtyard wings framing an open South courtyard!)
  // Main North commercial-residential bar (34m x 19.6m x 12m)
  group.add(makeBox(w - 4.4, h, 12.2, mats.fillerSandstone, 0, h / 2, fz + 6.1));
  // East wing (+X, along 31 St side lane)
  group.add(makeBox(9.2, h, d - 4.0, mats.fillerSandstone, hw - 4.6, h / 2, 1.8));
  // West wing (-X, along 19A St boulevard)
  group.add(makeBox(9.2, h, d - 4.0, mats.fillerSandstone, -hw + 4.6, h / 2, 1.8));

  // Ground-floor dark shopfront retail band recessed under upper floors
  group.add(makeBox(w - 4.6, 3.85, 0.6, mats.trioDarkGranite, 0, 1.92, fz + 0.4, false));

  // === TWIN SIGNATURE ROUNDED CYLINDRICAL CORNER DRUM TOWERS (East & West corners — Photos 4, 11, 12, 15!) ===
  const drumR = 4.2;
  const cornerDrums: { cx: number; cz: number; thetaStart: number }[] = [
    { cx: hw - 2.6, cz: fz + 3.0, thetaStart: Math.PI * 0.42 },  // NE corner (Street 24 / 31 St)
    { cx: -hw + 2.6, cz: fz + 3.0, thetaStart: Math.PI * 0.92 }, // NW corner (Street 24 / 19A St — Smart Cut!)
  ];

  for (const drum of cornerDrums) {
    const shaft = new THREE.Mesh(
      new THREE.CylinderGeometry(drumR, drumR, h + 0.8, 24),
      mats.fillerSandstone,
    );
    shaft.position.set(drum.cx, (h + 0.8) / 2, drum.cz);
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    group.add(shaft);

    // Ground-floor recessed dark shopfront glass around corner drum
    const baseGlass = new THREE.Mesh(
      new THREE.CylinderGeometry(drumR + 0.05, drumR + 0.05, 3.4, 24, 1, true, drum.thetaStart, Math.PI * 0.68),
      mats.trioDarkGranite,
    );
    baseGlass.position.set(drum.cx, 1.8, drum.cz);
    group.add(baseGlass);

    // 4 upper stories of iconic curved reflective blue-glass ribbon windows + horizontal plaster groove bands
    for (let f = 0; f < 4; f++) {
      const y = 5.6 + f * 3.35;
      const winBand = new THREE.Mesh(
        new THREE.CylinderGeometry(drumR + 0.07, drumR + 0.07, 1.75, 22, 1, true, drum.thetaStart, Math.PI * 0.64),
        mats.jawaherBlueGlass,
      );
      winBand.position.set(drum.cx, y + 0.25, drum.cz);
      group.add(winBand);

      const grooveRing = new THREE.Mesh(
        new THREE.CylinderGeometry(drumR + 0.14, drumR + 0.14, 0.22, 22, 1, false, drum.thetaStart - 0.1, Math.PI * 0.84),
        mats.fillerLimestone,
      );
      grooveRing.position.set(drum.cx, y - 1.0, drum.cz);
      group.add(grooveRing);
    }

    // Rounded parapet cap
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(drumR + 0.22, drumR + 0.22, 0.75, 24),
      mats.fillerLimestone,
    );
    cap.position.set(drum.cx, h + 1.0, drum.cz);
    group.add(cap);
  }

  // === CENTRAL ARCHED-PEDIMENT BLUE-GLASS BAY (Photo 13!) ===
  group.add(makeBox(6.2, h - 3.6, 1.15, mats.fillerSandstone, 0, 3.6 + (h - 3.6) / 2, fz - 0.15));
  const topPediment = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.1, 1.2, 16, 1, false, Math.PI / 2, Math.PI),
    mats.fillerSandstone,
  );
  topPediment.rotation.x = Math.PI / 2;
  topPediment.position.set(0, h, fz - 0.15);
  group.add(topPediment);

  for (let f = 0; f < 4; f++) {
    const y = 5.6 + f * 3.35;
    group.add(makeBox(4.8, 1.9, 0.24, mats.jawaherBlueGlass, 0, y + 0.25, fz - 0.74, false));
    group.add(makeBox(0.14, 1.9, 0.28, mats.fillerLimestone, 0, y + 0.25, fz - 0.76, false));
    group.add(makeBox(5.4, 0.35, 0.36, mats.fillerLimestone, 0, y - 0.95, fz - 0.78, false));
  }

  // Central ground-floor recessed arched residential entrance lobby with steps (Photo 13!)
  group.add(makeBox(5.2, 3.0, 2.2, mats.trioDarkGranite, 0, 1.5, fz + 0.6, false));
  const lobbyArch = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.6, 0.6, 16, 1, false, Math.PI / 2, Math.PI),
    mats.fillerSandstone,
  );
  lobbyArch.rotation.x = Math.PI / 2;
  lobbyArch.position.set(0, 3.45, fz - 0.1);
  group.add(lobbyArch);
  group.add(makeBox(5.0, 0.42, 1.3, mats.compoundWallConcrete, 0, 0.21, fz - 0.45, false));

  // === FLANKING RECESSED CREAM BALCONY BAYS & PUNCHED WINDOWS (Photos 12, 13, 14, 15!) ===
  for (let f = 0; f < 4; f++) {
    const y = 5.6 + f * 3.35;
    // Recessed balconies right next to central arched bay
    for (const bx of [-6.8, 6.8]) {
      group.add(makeBox(6.2, 0.36, 1.5, mats.fillerSandstone, bx, y - 1.15, fz - 0.45));
      group.add(makeBox(6.2, 1.02, 0.28, mats.fillerLimestone, bx, y - 0.55, fz - 1.08));
      group.add(makeBox(5.2, 1.95, 0.22, mats.damasWindowGreen, bx, y + 0.3, fz + 0.02, false));
    }
    // Punched window columns between balconies and corner drums
    for (const wx of [-11.8, 11.8]) {
      group.add(makeBox(2.2, 1.45, 0.22, mats.trioBlueGlass, wx, y + 0.2, fz - 0.06, false));
    }
    // East side elevation facing Street 31 (+X)
    const efx = hw + 0.06;
    for (const sz of [-2.4, 2.4, 7.2]) {
      group.add(makeBox(0.22, 1.6, 3.2, mats.trioBlueGlass, efx, y + 0.2, sz, false));
      group.add(makeBox(0.95, 0.38, 3.6, mats.fillerLimestone, efx + 0.35, y - 0.95, sz, false));
    }

    // West side elevation facing 19A St (-X — Photos 20-04-55 & 20-04-52!):
    // Recessed balconies with embossed square stone relief blocks underneath + white horizontal railings + paired blue windows
    const wfx = -hw - 0.06;
    for (const sz of [-3.0, 2.2, 7.4]) {
      group.add(makeBox(0.22, 1.65, 3.0, mats.trioBlueGlass, wfx, y + 0.2, sz, false));
      group.add(makeBox(0.72, 0.92, 3.4, mats.fillerLimestone, wfx - 0.28, y - 0.72, sz));
      for (let r = 0; r < 3; r++) {
        group.add(makeBox(0.12, 0.36, 0.42, mats.damasIvoryStucco, wfx - 0.66, y - 0.74, sz - 0.9 + r * 0.9, false));
      }
      group.add(makeBox(0.08, 0.08, 3.4, mats.alNoorWhiteCladding, wfx - 0.65, y - 0.18, sz, false));
    }
  }

  // Ground-floor 19A St (-X) elevation of Smart Cut / Highway Computer Service (Photos 20-04-55 & 20-04-52!):
  // Dark Smart Cut poster bay (north) + SS 5395 white louvered utility doors (mid) + covered garage portal with red-white boom barrier (south)
  const wGroundX = -hw - 0.04;
  group.add(makeBox(0.22, 2.85, 3.2, mats.trioDarkGranite, wGroundX, 1.45, -4.6, false));
  group.add(makeBox(0.2, 2.55, 2.8, mats.louverDoor, wGroundX - 0.06, 1.35, -0.4, false));
  group.add(makeBox(2.2, 3.05, 5.0, mats.trioDarkGranite, -hw + 1.0, 1.52, 6.2, false));
  group.add(makeBox(0.14, 0.12, 4.4, mats.barrierRed, wGroundX - 0.18, 1.05, 6.2, false));
  group.add(makeBox(0.16, 0.14, 1.8, mats.barrierWhite, wGroundX - 0.18, 1.05, 5.5, false));

  // === PHOTO-ACCURATE GROUND-FLOOR SHOPFRONT FASCIA SIGNBOARDS ALONG STREET 24 (-Z face!) ===
  // Remember: looking South from Street 24 (-Z toward +Z), East (+X) is on the LEFT, West (-X) is on the RIGHT!
  // Photo order going West from 31 St corner (+X) -> 19A St corner (-X):
  // 1. GENTS SALON + MOBILE & COMPUTERS (East bay, cleanly clearing NE corner drum)
  group.add(makeNorthSign(4.8, 1.15, mats.gentsSalonSign, 9.0, 3.55, fz - 0.14));
  // 2. بقالة GROCERY green sign with circular G logo (East-center)
  group.add(makeNorthSign(3.2, 1.22, mats.groceryGreenSign, 4.8, 3.55, fz - 0.14));
  // 3. ياسمين + AIGEN TRAVELS L.L.C · STUDIO · TYPING (West-center)
  group.add(makeNorthSign(6.6, 1.18, mats.aigenTravelsSign, -6.2, 3.55, fz - 0.14));
  // 4. SMART CUT GENTS SALOON (West rounded corner facing Street 24 / 19A St)
  group.add(makeNorthSign(4.6, 1.05, mats.smartCutSign, -12.6, 3.55, fz - 1.26));

  // Crisp illuminated shopfront glass displays beneath each fascia
  for (const sx of [-10.2, -6.2, 5.0, 10.2]) {
    group.add(makeBox(3.4, 2.55, 0.18, mats.trioBlueGlass, sx, 1.4, fz - 0.02, false));
    group.add(makeBox(0.16, 2.7, 0.24, mats.darkSteel, sx - 1.75, 1.45, fz - 0.04, false));
  }

  // Stepped rooftop cornice & mechanical parapet
  group.add(makeBox(w - 4.0, 0.8, 12.8, mats.fillerLimestone, 0, h + 0.4, fz + 6.1));
  group.add(makeBox(9.6, 0.8, d - 3.6, mats.fillerLimestone, hw - 4.6, h + 0.4, 1.8));
  group.add(makeBox(9.6, 0.8, d - 3.6, mats.fillerLimestone, -hw + 4.6, h + 0.4, 1.8));

  return group;
}

/**
 * 3. Street 24 / 19A St Boulevard Ensemble, ADIB & Vasanta North Blocks, Opposite Cream-Terracotta Building & Street Props
 * Positioned in local Street 24 coordinates centered at (u = -152, v = 0), rotationY = -0.26.
 */
export function buildStreet24BoulevardEnsemble(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street24Boulevard19AEnsemble';

  // === A. ACROSS 19A ST (WEST SIDE, local x = -36): 3-STORY CREAM-TERRACOTTA BUILDING (Photos 6 & 11!) ===
  const oppBlock = new THREE.Group();
  oppBlock.position.set(-36, 0, 22);
  oppBlock.add(makeBox(26, 12.6, 18, mats.fillerSandstone, 0, 6.3, 0));
  // Dark terracotta cornice & roof band (distinctive in Photo 6!)
  oppBlock.add(makeBox(26.8, 0.9, 18.8, mats.alGurgRoseTerracotta, 0, 12.95, 0));
  oppBlock.add(makeBox(27.2, 2.0, 19.2, mats.compoundWallConcrete, 0, 1.0, 0));
  // Neat rows of small green-tinted windows facing 19A St (+X) and North (-Z)
  for (let f = 0; f < 3; f++) {
    const y = 4.2 + f * 2.9;
    for (const wz of [-6.4, -3.2, 0, 3.2, 6.4]) {
      oppBlock.add(makeBox(0.22, 1.15, 1.55, mats.damasWindowGreen, 13.06, y, wz, false));
    }
    for (const wx of [-9.5, -5.5, -1.5, 2.5, 6.5, 10.0]) {
      oppBlock.add(makeBox(1.55, 1.15, 0.22, mats.damasWindowGreen, wx, y, -9.06, false));
    }
  }
  group.add(oppBlock);

  // Twin distant light-beige residential towers behind the opposite 3-story building (Photo 6 skyline!)
  for (const [tx, tz, th] of [
    [-58, 22, 34],
    [-62, 1, 30],
  ] as const) {
    const bgTower = new THREE.Group();
    bgTower.position.set(tx, 0, tz);
    bgTower.add(makeBox(18, th, 16, mats.fillerLimestone, 0, th / 2, 0));
    for (let f = 0; f < Math.floor(th / 3.4); f++) {
      bgTower.add(makeBox(18.3, 0.95, 16.3, mats.fillerGlassStrip, 0, 4.5 + f * 3.2, 0, false));
    }
    group.add(bgTower);
  }

  // === B. ACROSS 19A ST NORTH-WEST (local x = -36, z = -22): 6-STORY AL MADINA / ADIB CREAM PERFORATED COMMERCIAL-PARKING BLOCK + BARRIER EDGE (Photos 1, 2, 3, 5!) ===
  const alMadina = new THREE.Group();
  alMadina.position.set(-36, 0, -22);
  alMadina.add(makeBox(24, 21.5, 18, mats.fillerAlabaster, 0, 10.75, 0));
  alMadina.add(makeBox(24.6, 0.9, 18.6, mats.fillerSandstone, 0, 21.85, 0));
  alMadina.add(makeBox(24.4, 3.4, 18.4, mats.compoundWallConcrete, 0, 1.7, 0));
  // Neat rows of small recessed dark square ventilation openings on East (19A St) and South (Street 24) walls
  for (let row = 0; row < 4; row++) {
    const wy = 6.2 + row * 3.6;
    for (const wz of [-6.0, -2.8, 0.4, 3.6, 6.4]) {
      alMadina.add(makeBox(0.24, 1.25, 1.25, mats.trioDarkGranite, 12.06, wy, wz, false));
    }
    for (const wx of [-8.8, -5.2, -1.6, 2.0, 5.6, 9.0]) {
      alMadina.add(makeBox(1.25, 1.25, 0.24, mats.trioDarkGranite, wx, wy, 9.06, false));
    }
  }
  // Subtle green & red hypermarket wall emblem on East 19A St elevation (seen in Photo 1 & 2!)
  alMadina.add(makeBox(0.18, 1.6, 4.2, mats.deliveryBoxGreen, 12.12, 13.5, -1.0, false));
  alMadina.add(makeBox(0.18, 1.6, 2.2, mats.barrierRed, 12.12, 13.5, 2.4, false));
  group.add(alMadina);

  // Lush corner street tree on West edge of Al Madina block (Photo 5 left edge!)
  const nwTree = buildParkTree(mats, 1.45);
  nwTree.position.set(-48.5, 0.16, -9.5);
  group.add(nwTree);

  // Sandy setback apron + red-white Jersey barriers along 19A St NW edge (Photo 6 right!)
  const sandyLot = new THREE.Group();
  sandyLot.position.set(-34, 0, -10);
  sandyLot.add(makeBox(26, 0.08, 10, mats.gravelYard, 0, 0.04, 0, false, true));
  for (let i = 0; i < 8; i++) {
    sandyLot.add(
      makeBox(
        1.1,
        0.92,
        1.8,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        12.4,
        0.46,
        -12 + i * 2.2,
      ),
    );
  }
  const lotCar = buildVehicle(mats, 'sedan_charcoal');
  lotCar.position.set(7.5, 0.04, 2.5);
  lotCar.rotation.y = Math.PI / 2;
  sandyLot.add(lotCar);
  group.add(sandyLot);

  // === D. 19A ST DUAL-ARM BOULEVARD LAMPS ALONG MEDIAN (local x = -8) ===
  for (const lz of [-28, -6, 18, 42]) {
    const lamp = buildDualArmBoulevardLamp(mats);
    lamp.position.set(-8, 0.16, lz);
    group.add(lamp);
  }

  // === E. PHOTO-ACCURATE STREET 24 PROPS, TREES, BICYCLES, SIGNS & PARKED CARS ===
  // 1. Bilingual "شارع 24 / Street 24 · النهدة 2" signpost at 31 St / C-Corner East corner (Photo 12!)
  const st24Post = new THREE.Group();
  st24Post.position.set(45.5, 0.16, 9.2);
  st24Post.add(makeBox(0.11, 3.0, 0.11, mats.chromeTrim, 0, 1.5, 0));
  st24Post.add(makeNorthSign(1.85, 0.72, mats.street24Sign, 0, 2.75, -0.06));
  group.add(st24Post);

  // 2. Lush shade tree + green RTA solar meter + blue bicycle + orange cone at SMART CUT corner (Photos 11 & 15!)
  const smartTree = buildParkTree(mats, 1.05);
  smartTree.position.set(8.6, 0.16, 11.4);
  group.add(smartTree);

  const rtaMeter = buildRtaSolarMeter(mats);
  rtaMeter.position.set(5.2, 0.16, 10.6);
  group.add(rtaMeter);

  const smartBike = buildDeliveryBicycle(mats, false);
  smartBike.position.set(12.2, 0.16, 11.4);
  smartBike.rotation.y = 0.35;
  group.add(smartBike);

  // Orange traffic cones along curved corner plazas (Photos 4, 11, 12, 15!)
  for (const [cx, cz] of [
    [7.2, 9.6],
    [44.2, 9.8],
    [46.8, 11.5],
  ]) {
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.65, 10), mats.coneOrange);
    cone.position.set(cx, 0.48, cz);
    group.add(cone);
  }

  // 3. Delivery bicycles with blue crates parked outside بقالة GROCERY (Photo 13!)
  for (const [bx, bz, rot] of [
    [30.8, 10.4, 0.18],
    [32.2, 10.7, -0.25],
  ]) {
    const gBike = buildDeliveryBicycle(mats, true);
    gBike.position.set(bx, 0.16, bz);
    gBike.rotation.y = rot;
    group.add(gBike);
  }

  // 4. RTA "P 241C" sign + Maroon Charger & Silver SUV outside Mashrabiya Residence (Photos 8 & 9!)
  const mashRta = buildRtaParkingPost(mats);
  mashRta.position.set(69.5, 0.16, 9.4);
  mashRta.rotation.y = Math.PI;
  group.add(mashRta);

  const maroonCharger = buildVehicle(mats, 'suv_maroon');
  maroonCharger.position.set(70.5, 0.02, 6.2);
  maroonCharger.rotation.y = Math.PI / 2;
  group.add(maroonCharger);

  const silverSuv = buildVehicle(mats, 'sedan_silver');
  silverSuv.position.set(77.5, 0.02, 6.2);
  silverSuv.rotation.y = Math.PI / 2;
  group.add(silverSuv);

  return group;
}

/**
 * 4. Street 24 North Twin 12-Story Cream Curved-Crown Podium Towers + Open Sandy Parking Lot
 * Directly across Street 24 from Mashrabiya Residence, 31 St, and the East C-Corner shops (Photos 16-04-50, 16-05-27, 16-05-39, 16-05-48!):
 * - Shared 2-story smooth cream parking podium with open ventilation bays, white perforated metal mesh grilles,
 *   central garage ramp with red-white chevron barrier & boom gate, blue RTA sign, and west-corner charity kiosk
 * - Two paired 12-story warm ivory/cream residential towers with bold white corner pilasters, continuous horizontal
 *   balcony slabs, dark iron geometric X-lattice railings, lush balcony greenery, gently bowed front center balconies,
 *   and sweeping parabolic curved rooftop crown arches
 * - East open sandy parking lot with red-and-white tubular roadside railing fence & parked white SUVs / van
 */
export function buildStreet24TwinPodiumTowers(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street24NorthTwinPodiumTowers';

  // === A. SHARED 2-STORY SMOOTH CREAM PARKING PODIUM (46m wide x 5.4m tall x 20m deep) ===
  const podW = 46.0;
  const podH = 5.4;
  const podD = 20.0;
  const podFrontZ = podD / 2; // +10 (faces South toward Street 24!)

  // Recessed dark interior parking garage volume
  group.add(makeBox(podW - 1.2, podH - 0.6, podD - 1.2, mats.trioDarkGranite, 0, (podH - 0.6) / 2, 0));
  // Smooth cream podium upper fascia beam wrapping all 4 sides
  group.add(makeBox(podW + 0.4, 1.55, podD + 0.4, mats.damasIvoryStucco, 0, podH - 0.72, 0));
  // Rear North podium wall
  group.add(makeBox(podW, podH, 0.8, mats.damasIvoryStucco, 0, podH / 2, -podFrontZ + 0.4));

  // Front (+Z Street 24) structural podium piers + perforated metal ventilation grilles
  const pierXs = [-22.6, -16.8, -11.0, -5.2, 0.8, 6.8, 12.6, 17.4, 22.6];
  for (const px of pierXs) {
    group.add(makeBox(1.15, podH, 1.1, mats.damasIvoryStucco, px, podH / 2, podFrontZ - 0.45));
  }
  // Perforated white-cream metal mesh grilles in the lower half of each parking bay (skip open garage ramps!)
  const grilleBays: [number, number][] = [
    [-19.7, 4.7],
    [-13.9, 4.7],
    [-8.1, 4.7],
    [3.8, 4.9],
    [9.7, 4.7],
    [15.0, 3.7],
  ];
  for (const [gx, gw] of grilleBays) {
    group.add(makeBox(gw, 1.95, 0.22, mats.podiumMeshGrille, gx, 1.08, podFrontZ - 0.35, false));
    group.add(makeBox(gw + 0.1, 0.24, 0.32, mats.damasIvoryStucco, gx, 2.12, podFrontZ - 0.32, false));
  }

  // East podium wall (+X, facing the sandy parking lot, Photo 16-04-50 & 16-05-27)
  for (const pz of [-9.4, -4.6, 0.2, 5.0, 9.4]) {
    group.add(makeBox(1.1, podH, 1.1, mats.damasIvoryStucco, podW / 2 - 0.45, podH / 2, pz));
  }
  for (const [gz, gd] of [
    [-7.0, 3.8],
    [-2.2, 3.8],
    [2.6, 3.8],
    [7.2, 3.6],
  ]) {
    group.add(makeBox(0.22, 1.95, gd, mats.podiumMeshGrille, podW / 2 - 0.35, 1.08, gz, false));
  }
  // West podium wall (-X, facing 14-Story Corner Tower)
  group.add(makeBox(0.9, podH, podD, mats.damasIvoryStucco, -podW / 2 + 0.45, podH / 2, 0));

  // Central Garage Entry between Twin Tower 1 & Twin Tower 2 (x = -2.2): red-white chevron barrier & striped boom gate (Photo 16-05-39!)
  const centerChevron = buildChevronSign(mats);
  centerChevron.position.set(-2.2, 0.06, podFrontZ + 0.85);
  centerChevron.scale.setScalar(0.75);
  group.add(centerChevron);
  for (let i = 0; i < 6; i++) {
    group.add(
      makeBox(
        0.58,
        0.13,
        0.12,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        -3.7 + i * 0.58,
        1.15,
        podFrontZ - 0.2,
        false,
      ),
    );
  }
  // East Garage Entry (x = +20.0): striped boom gate (Photo 16-05-27!)
  for (let i = 0; i < 5; i++) {
    group.add(
      makeBox(
        0.56,
        0.13,
        0.12,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        18.8 + i * 0.56,
        1.15,
        podFrontZ - 0.2,
        false,
      ),
    );
  }

  // Curbside props along North Street 24 sidewalk (Photos 16-05-48 & 16-06-03)
  const northRta = buildRtaParkingPost(mats);
  northRta.position.set(-9.6, 0.14, podFrontZ + 1.15);
  group.add(northRta);

  // Grey steel charity/recycling kiosk at West podium corner (Photo 16-06-03 right foreground!)
  const kiosk = new THREE.Group();
  kiosk.position.set(-20.4, 0.14, podFrontZ + 1.05);
  kiosk.add(makeBox(1.35, 1.95, 1.05, mats.alNoorSlateBand, 0, 0.98, 0));
  kiosk.add(makeBox(0.95, 0.52, 0.14, mats.trioDarkGranite, 0, 1.48, 0.52, false));
  kiosk.add(makeBox(1.15, 0.65, 0.08, mats.charityBinBlue, 0, 0.72, 0.54, false));
  group.add(kiosk);

  // === B. TWIN 12-STORY CREAM CURVED-CROWN RESIDENTIAL TOWERS (Tower 1 East at +12.4, Tower 2 West at -12.4) ===
  const buildSingleCreamTower = (towerIndex: number): THREE.Group => {
    const t = new THREE.Group();
    const tw = 20.4;
    const td = 17.8;
    const htw = tw / 2;
    const htd = td / 2;
    const towerH = 32.8; // rises from y = 5.4 -> 38.2m total height

    // Warm recessed sand-taupe core body
    t.add(makeBox(tw - 1.4, towerH, td - 1.4, mats.jawaherSandStucco, 0, podH + towerH / 2, 0));

    // Bold crisp ivory-cream tile-grid vertical corner & central pilasters (IMG_162250 & Photos 1-4!)
    for (const cx of [-htw + 0.6, htw - 0.6]) {
      for (const cz of [-htd + 0.6, htd - 0.6]) {
        t.add(makeBox(1.5, towerH + 0.9, 1.5, mats.alNoorTileGrid, cx, podH + towerH / 2 + 0.4, cz));
      }
    }
    // Vertical spine pilasters flanking the curved front center bay
    for (const px of [-3.6, 3.6]) {
      t.add(makeBox(0.9, towerH + 0.6, 1.0, mats.alNoorTileGrid, px, podH + towerH / 2 + 0.3, htd - 0.25));
    }

    // 10 stacked residential floors with continuous cream cantilevered balconies & dark iron X-lattice railings
    for (let f = 0; f < 10; f++) {
      const y = podH + 1.85 + f * 3.05;

      // South facade (+Z, facing Street 24): Flanking left & right balcony wings
      for (const bx of [-6.6, 6.6]) {
        t.add(makeBox(5.8, 0.42, 1.55, mats.damasIvoryStucco, bx, y - 1.15, htd + 0.35));
        t.add(makeBox(5.6, 1.02, 0.14, mats.darkIronLattice, bx, y - 0.48, htd + 1.02, false));
        t.add(makeBox(4.8, 1.75, 0.2, mats.alGurgWindowBrown, bx, y + 0.18, htd - 0.58, false));
      }

      // South facade (+Z) gently BOWED/CURVED center balcony bay (signature curved rhythm in Photos 1-4!)
      const bowSlab = new THREE.Mesh(
        new THREE.CylinderGeometry(3.8, 3.8, 0.42, 16, 1, false, -Math.PI * 0.36, Math.PI * 0.72),
        mats.damasIvoryStucco,
      );
      bowSlab.position.set(0, y - 1.15, htd - 1.45);
      t.add(bowSlab);

      const bowRail = new THREE.Mesh(
        new THREE.CylinderGeometry(3.76, 3.76, 1.02, 16, 1, true, -Math.PI * 0.35, Math.PI * 0.7),
        mats.darkIronLattice,
      );
      bowRail.position.set(0, y - 0.48, htd - 1.45);
      t.add(bowRail);

      t.add(makeBox(5.8, 1.75, 0.2, mats.damasWindowGreen, 0, y + 0.18, htd - 0.52, false));

      // East & West side elevations: continuous stacked cream balconies & dark iron railings (prominent on Tower 1 East in Photos 1 & 4!)
      for (const sx of [-1, 1]) {
        const fx = sx * htw;
        t.add(makeBox(1.5, 0.42, td - 2.6, mats.damasIvoryStucco, fx + sx * 0.32, y - 1.15, 0));
        t.add(makeBox(0.14, 1.02, td - 2.8, mats.darkIronLattice, fx + sx * 0.96, y - 0.48, 0, false));
        t.add(makeBox(0.2, 1.72, td - 3.6, mats.alGurgWindowBrown, fx - sx * 0.58, y + 0.18, 0, false));
      }

      // Subtle trailing green balcony greenery on select Tower 1 East/South balconies (exact match to Photos 1 & 4!)
      if (towerIndex === 0 && (f === 4 || f === 6 || f === 7)) {
        t.add(makeBox(2.4, 0.55, 0.42, mats.treeFoliageLight, 6.8, y - 0.15, htd + 1.08, false));
        t.add(makeBox(0.42, 0.55, 2.8, mats.treeFoliage, htw + 1.02, y - 0.15, 3.2, false));
      }
    }

    // Stepped cream rooftop cornice + sweeping PARABOLIC CURVED CROWN ARCHES (defining silhouette of Photos 1, 2, 3, 4!)
    const roofY = podH + towerH;
    t.add(makeBox(tw + 0.7, 1.15, td + 0.7, mats.damasIvoryStucco, 0, roofY + 0.55, 0));

    // Parabolic arched crown frame on South (+Z) and East/West side faces
    const southCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(4.4, 4.4, 1.2, 18, 1, false, Math.PI / 2, Math.PI),
      mats.damasIvoryStucco,
    );
    southCrown.rotation.x = Math.PI / 2;
    southCrown.scale.set(1.0, 1.0, 0.62);
    southCrown.position.set(0, roofY + 0.4, htd - 0.1);
    t.add(southCrown);

    const sideCrown = new THREE.Mesh(
      new THREE.CylinderGeometry(5.6, 5.6, 1.2, 18, 1, false, Math.PI / 2, Math.PI),
      mats.damasIvoryStucco,
    );
    sideCrown.rotation.z = Math.PI / 2;
    sideCrown.rotation.x = Math.PI / 2;
    sideCrown.scale.set(1.0, 1.0, 0.55);
    sideCrown.position.set(towerIndex === 0 ? htw - 0.1 : -htw + 0.1, roofY + 0.4, 0);
    t.add(sideCrown);

    return t;
  };

  const towerEast = buildSingleCreamTower(0);
  towerEast.position.set(12.2, 0, -0.4);
  group.add(towerEast);

  const towerWest = buildSingleCreamTower(1);
  towerWest.position.set(-12.2, 0, -0.4);
  group.add(towerWest);

  // === C. EAST OPEN SANDY PARKING LOT + RED-WHITE ROADSIDE METAL RAILINGS & PARKED SUVs/VAN (Photo 16-04-50!) ===
  // Spans immediately East of Tower 1 (local x = +23.5..+41.5 -> between Peach Building & Twin Tower 1!)
  const lot = new THREE.Group();
  lot.position.set(32.5, 0, 3.6);
  lot.add(makeBox(18.5, 0.08, 16.5, mats.gravelYard, 0, 0.04, 0, false, true));

  // Continuous red-and-white tubular metal barrier railing along Street 24 curb (Photo 16-04-50 foreground!)
  for (let i = 0; i < 9; i++) {
    const rx = -8.0 + i * 2.0;
    const isRed = i % 2 === 0;
    lot.add(makeBox(1.96, 0.09, 0.09, isRed ? mats.barrierRed : mats.barrierWhite, rx, 0.88, 8.0, false));
    lot.add(makeBox(1.96, 0.08, 0.08, isRed ? mats.barrierWhite : mats.barrierRed, rx, 0.48, 8.0, false));
    lot.add(makeBox(0.09, 0.94, 0.09, mats.barrierWhite, rx - 0.98, 0.47, 8.0, false));
  }
  lot.add(makeBox(0.09, 0.94, 0.09, mats.barrierWhite, 9.0, 0.47, 8.0, false));

  // Parked vehicles in the sandy lot (White SUVs, Silver Sedan, White Delivery Van — Photo 16-04-50!)
  const lotVehicles: [number, number, 'suv_white' | 'sedan_silver' | 'sedan_white'][] = [
    [-6.2, 4.4, 'suv_white'],
    [-2.4, 4.6, 'suv_white'],
    [1.4, 4.4, 'sedan_silver'],
    [5.4, 4.6, 'sedan_white'],
  ];
  lotVehicles.forEach(([vx, vz, variant], idx) => {
    const car = buildVehicle(mats, variant);
    car.position.set(vx, 0.05, vz);
    car.rotation.y = 0.08 * (idx % 2 === 0 ? 1 : -1);
    // Give the rightmost vehicle a tall white panel-van cargo body (matching right foreground of Photo 16-04-50!)
    if (idx === 3) {
      car.add(makeBox(1.88, 1.38, 3.2, mats.carWhite, 0, 1.38, -0.35));
    }
    lot.add(car);
  });
  group.add(lot);

  return group;
}

/**
 * 5. Street 24 / 19A St NE Corner 14-Story Crisp White Blue-Spine Tower (Photo 16-06-03!)
 * Directly across Street 24 from Yasmin Tailoring & Smart Cut Gents Saloon:
 * - 14 stories (~42.6m) crisp cool-white vertical cladding with stepped mechanical rooftop crown
 * - Signature full-height vertical dark-navy/cobalt glass stairwell spine
 * - Flanking stacks of cream-recessed balconies with dark railings on Street 24 & 19A St facades
 * - Dark stone ground retail arcade + red-white roadwork Jersey barriers & yellow Dubai taxi at corner curb
 */
export function buildStreet24NorthCornerTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street24NorthCornerTower';

  const w = 17.2;
  const h = 42.6;
  const d = 17.6;
  const hw = w / 2;
  const hd = d / 2;
  const fz = hd; // +Z faces South toward Street 24!

  // Ground-floor dark granite retail arcade recessed under white structural piers
  group.add(makeBox(w - 0.4, 4.4, d - 0.4, mats.trioDarkGranite, 0, 2.2, 0));
  for (const px of [-hw + 0.55, -2.8, 2.4, hw - 0.55]) {
    group.add(makeBox(1.1, 4.6, 1.1, mats.alNoorWhiteCladding, px, 2.3, fz - 0.45));
  }
  // Illuminated warm ground shopfront glass windows
  for (const [gx, gw] of [
    [-5.6, 3.6],
    [-0.2, 3.6],
    [5.4, 3.8],
  ]) {
    group.add(makeBox(gw, 2.9, 0.2, mats.palmInteriorGlow, gx, 1.85, fz - 0.22, false));
  }

  // Main 13 upper stories crisp cool-white tower shaft
  group.add(makeBox(w, h - 4.4, d, mats.alNoorWhiteCladding, 0, 4.4 + (h - 4.4) / 2, 0));

  // === SIGNATURE FULL-HEIGHT VERTICAL DARK-NAVY / COBALT GLASS STAIRWELL SPINE (Photo 16-06-03!) ===
  const spineX = -1.7;
  group.add(makeBox(2.55, h - 5.2, 0.36, mats.alNoorCobaltGlass, spineX, 4.6 + (h - 5.2) / 2, fz + 0.08, false));
  // Crisp white flanking vertical framing ribs
  for (const sx of [spineX - 1.4, spineX + 1.4]) {
    group.add(makeBox(0.32, h - 4.2, 0.52, mats.alNoorWhiteCladding, sx, 4.4 + (h - 4.2) / 2, fz + 0.14));
  }

  // 12 upper residential floors of stacked recessed cream balconies & crisp white slabs
  for (let f = 0; f < 12; f++) {
    const y = 6.2 + f * 2.95;

    // Horizontal white floor spandrel bar across the dark-blue stairwell spine
    group.add(makeBox(2.6, 0.22, 0.44, mats.alNoorWhiteCladding, spineX, y - 1.15, fz + 0.16, false));

    // Left (West) & Right (East) recessed balcony stacks along Street 24 (+Z)
    for (const [bx, bw] of [
      [-5.8, 4.4],
      [4.2, 7.6],
    ]) {
      // Warm cream recessed inner balcony wall
      group.add(makeBox(bw, 2.3, 0.28, mats.fillerSandstone, bx, y - 0.05, fz - 0.04, false));
      // Recessed balcony door glass
      group.add(makeBox(bw - 0.7, 1.85, 0.22, mats.trioBlueGlass, bx, y + 0.05, fz + 0.04, false));
      // Crisp white cantilevered balcony slab
      group.add(makeBox(bw + 0.2, 0.34, 1.2, mats.alNoorWhiteCladding, bx, y - 1.18, fz + 0.5));
      // Dark metallic balcony railing
      group.add(makeBox(bw + 0.05, 0.92, 0.12, mats.darkIronLattice, bx, y - 0.62, fz + 1.04, false));
    }

    // West side (-X, facing 19A St boulevard) & East side (+X) balcony stacks
    for (const side of [-1, 1]) {
      const fx = side * hw;
      for (const bz of [-4.2, 3.8]) {
        group.add(makeBox(0.28, 2.25, 5.4, mats.fillerSandstone, fx - side * 0.04, y - 0.05, bz, false));
        group.add(makeBox(0.22, 1.8, 4.5, mats.trioBlueGlass, fx + side * 0.04, y + 0.05, bz, false));
        group.add(makeBox(1.15, 0.34, 5.6, mats.alNoorWhiteCladding, fx + side * 0.48, y - 1.18, bz));
        group.add(makeBox(0.12, 0.92, 5.4, mats.darkIronLattice, fx + side * 0.98, y - 0.62, bz, false));
      }
    }
  }

  // Stepped crisp white rooftop mechanical parapet & crown
  group.add(makeBox(w + 0.6, 1.2, d + 0.6, mats.alNoorWhiteCladding, 0, h + 0.6, 0));
  group.add(makeBox(w - 3.0, 2.2, d - 3.6, mats.alNoorSlateBand, 0, h + 2.0, -1.0));

  // Corner roadwork red-and-white Jersey barriers + cream-yellow Dubai taxi at curb (Photo 16-06-03!)
  for (let i = 0; i < 5; i++) {
    group.add(
      makeBox(
        1.55,
        0.88,
        0.72,
        i % 2 === 0 ? mats.barrierRed : mats.barrierWhite,
        -6.5 + i * 1.65,
        0.44,
        fz + 1.55,
      ),
    );
  }
  const dubaiTaxi = buildVehicle(mats, 'sedan_beige');
  dubaiTaxi.position.set(1.8, 0.04, fz + 2.8);
  dubaiTaxi.rotation.y = Math.PI / 2;
  // Yellow Dubai taxi roof sign & hood trim
  dubaiTaxi.add(makeBox(1.42, 0.14, 1.65, mats.schoolBusYellow, 0, 1.46, 0.0));
  dubaiTaxi.add(makeBox(0.55, 0.22, 0.24, mats.schoolBusYellow, 0, 1.62, 0.1));
  group.add(dubaiTaxi);

  return group;
}
