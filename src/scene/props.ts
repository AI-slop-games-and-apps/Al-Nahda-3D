import * as THREE from 'three';
import {
  sampleEastStreetCenterline,
  sampleInnerStreetCenterline,
  sampleStreet19ACenterline,
  sampleStreet31Centerline,
  sampleStreetCenterline,
  type RoadSample,
} from './streetData';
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
 * Generates a ribbon BufferGeometry following the curved street centerline
 * at a given lateral offset range [offsetLeft, offsetRight] and height y.
 */
function createCurvedRibbonGeometry(
  offsetLeft: number,
  offsetRight: number,
  y: number,
  segments = 44,
  sampler: (t: number) => RoadSample = sampleStreetCenterline,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = sampler(t);
    // Right perpendicular vector to tangent
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;

    const lx = p.x + rightX * offsetLeft;
    const lz = p.z + rightZ * offsetLeft;
    const rx = p.x + rightX * offsetRight;
    const rz = p.z + rightZ * offsetRight;

    positions.push(lx, y, lz, rx, y, rz);
    normals.push(0, 1, 0, 0, 1, 0);
    uvs.push(0, t, 1, t);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * Generates a vertical curb wall face along any sampled curved street centerline.
 */
function createCurvedCurbGeometry(
  offset: number,
  yBottom: number,
  yTop: number,
  facingRight: boolean,
  segments = 44,
  sampler: (t: number) => RoadSample = sampleStreetCenterline,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const p = sampler(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const nx = facingRight ? rightX : -rightX;
    const nz = facingRight ? rightZ : -rightZ;

    const x = p.x + rightX * offset;
    const z = p.z + rightZ * offset;

    positions.push(x, yBottom, z, x, yTop, z);
    normals.push(nx, 0, nz, nx, 0, nz);
    uvs.push(t * 20, 0, t * 20, 1);

    if (i < segments) {
      const base = i * 2;
      if (facingRight) {
        indices.push(base, base + 2, base + 1, base + 1, base + 2, base + 3);
      } else {
        indices.push(base, base + 1, base + 2, base + 1, base + 3, base + 2);
      }
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  return geo;
}

/**
 * 1. Curved Al Nahda 2 Road Network, Cross Streets, Interlocking Brick Sidewalks & Markings
 */
export function buildRoadNetwork(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlNahdaRoadNetwork';

  // Extended desert/urban ground horizon plane (covers East loop & Street 24 West past 19A St)
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(780, 780), mats.desertGround);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-20, -0.04, -10);
  ground.receiveShadow = true;
  group.add(ground);

  // Main S-curved 2-lane asphalt street (11.6m wide: -5.8m to +5.8m)
  const mainRoad = new THREE.Mesh(createCurvedRibbonGeometry(-5.8, 5.8, 0.02, 48), mats.asphalt);
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  // West interlocking red-brick sidewalk (raised 0.16m)
  const westSidewalk = new THREE.Mesh(
    createCurvedRibbonGeometry(-10.4, -5.8, 0.18, 48),
    mats.brickSidewalk,
  );
  westSidewalk.receiveShadow = true;
  group.add(westSidewalk);
  group.add(new THREE.Mesh(createCurvedCurbGeometry(-5.8, 0.0, 0.18, true, 48), mats.curbstone));

  // East interlocking brick sidewalk / gravel shoulder
  const eastSidewalk = new THREE.Mesh(
    createCurvedRibbonGeometry(5.8, 10.6, 0.18, 48),
    mats.brickSidewalk,
  );
  eastSidewalk.receiveShadow = true;
  group.add(eastSidewalk);
  group.add(new THREE.Mesh(createCurvedCurbGeometry(5.8, 0.0, 0.18, false, 48), mats.curbstone));

  // South East–West Cross Avenue (Street 26: extends West across 19A St Divided Boulevard all the way East to Kallos Studio!)
  const southCross = new THREE.Mesh(new THREE.PlaneGeometry(370, 12.6), mats.asphalt);
  southCross.rotation.x = -Math.PI / 2;
  southCross.position.set(16, 0.016, 68);
  southCross.receiveShadow = true;
  group.add(southCross);

  // South Avenue raised brick sidewalks (split cleanly at 19A St, Street 31, Street 33 & Street 35 junctions!)
  const southNorthWalkStreet31West = new THREE.Mesh(new THREE.BoxGeometry(25.0, 0.16, 4.4), mats.brickSidewalk);
  southNorthWalkStreet31West.position.set(-88.0, 0.08, 59.5);
  southNorthWalkStreet31West.receiveShadow = true;
  group.add(southNorthWalkStreet31West);

  const southNorthWalkStreet31East = new THREE.Mesh(new THREE.BoxGeometry(49.0, 0.16, 4.4), mats.brickSidewalk);
  southNorthWalkStreet31East.position.set(-36.5, 0.08, 59.5);
  southNorthWalkStreet31East.receiveShadow = true;
  group.add(southNorthWalkStreet31East);

  const southNorthWalkWest = new THREE.Mesh(new THREE.BoxGeometry(51.5, 0.16, 4.4), mats.brickSidewalk);
  southNorthWalkWest.position.set(37.75, 0.08, 59.5);
  southNorthWalkWest.receiveShadow = true;
  group.add(southNorthWalkWest);

  const southNorthWalkEast = new THREE.Mesh(new THREE.BoxGeometry(52.0, 0.16, 4.4), mats.brickSidewalk);
  southNorthWalkEast.position.set(108.5, 0.08, 59.5);
  southNorthWalkEast.receiveShadow = true;
  group.add(southNorthWalkEast);

  const southSouthWalk = new THREE.Mesh(new THREE.BoxGeometry(298, 0.16, 4.4), mats.brickSidewalk);
  southSouthWalk.position.set(48.5, 0.08, 76.5);
  southSouthWalk.receiveShadow = true;
  group.add(southSouthWalk);

  const southSouthWalkWest19A = new THREE.Mesh(new THREE.BoxGeometry(40, 0.16, 4.4), mats.brickSidewalk);
  southSouthWalkWest19A.position.set(-150, 0.08, 76.5);
  southSouthWalkWest19A.receiveShadow = true;
  group.add(southSouthWalkWest19A);

  // North Diagonal Avenue (Street 24 — extends West from NE Dar Al Sahil bend past Al Noor 2, Damas, Mashrabiya & C-Corner all the way to 19A St!)
  const street24Group = new THREE.Group();
  street24Group.position.set(52, 0, -58.5);
  street24Group.rotation.y = -0.26;

  // Main Street 24 asphalt spanning u = -170 (19A St) to u = +104 (NE bend) -> 274m centered at u = -33
  street24Group.add(makeBox(274, 0.03, 13.0, mats.asphalt, -33, 0.004, 0, false, true));

  // Continuous yellow center divider line along Street 24 West (Photos 4, 12, 14)
  street24Group.add(makeBox(114, 0.015, 0.22, mats.roadMarkingYellow, -96, 0.024, 0, false, false));

  // Yellow hatched no-parking box outside Damas Building West underground garage (Photos 1 & 3!)
  street24Group.add(makeBox(6.8, 0.015, 3.2, mats.roadMarkingYellow, -60, 0.025, 4.6, false, false));
  street24Group.add(makeBox(6.2, 0.016, 2.6, mats.asphalt, -60, 0.026, 4.6, false, false));

  // North curb interlocking brick sidewalk (u = -150 to u = +88)
  street24Group.add(makeBox(238, 0.16, 4.2, mats.brickSidewalk, -31, 0.08, -8.6, false, true));

  // South curb interlocking brick sidewalks split cleanly at Street 33 mouth (-45..-31) and 31 St side lane (-106..-95)
  street24Group.add(makeBox(118, 0.16, 4.2, mats.brickSidewalk, 28, 0.08, 8.6, false, true)); // East of Street 33
  street24Group.add(makeBox(50, 0.16, 4.2, mats.brickSidewalk, -70, 0.08, 8.6, false, true)); // Damas + Mashrabiya
  street24Group.add(makeBox(44, 0.16, 4.4, mats.brickSidewalk, -128, 0.08, 8.7, false, true)); // C-Corner retail promenade

  // 31 St continuous curved avenue is built below via sampleStreet31Centerline (Street 24 -> Street 26)!

  // 19A St North Stub perpendicular to Street 24 at u = -160 (North of Street 24 only — south of Street 24 is built by curved sampleStreet19ACenterline!)
  street24Group.add(makeBox(22.0, 0.032, 84, mats.asphalt, -160, 0.006, -42, false, true));
  street24Group.add(makeBox(2.8, 0.18, 76, mats.brickSidewalk, -160, 0.09, -46, false, true));
  street24Group.add(makeBox(4.0, 0.16, 76, mats.brickSidewalk, -173, 0.08, -46, false, true));
  // Crosswalk stop bars at Street 24 / 19A St junction
  for (let i = -2; i <= 2; i++) {
    street24Group.add(makeBox(2.4, 0.015, 0.55, mats.roadMarkingWhite, -148.2, 0.026, i * 1.9, false, false));
  }
  group.add(street24Group);

  // Real Amman St (D97) multi-lane arterial running along the north edge behind Al Noor 2, Dar Al Sahil & Al Gurg 212 (open land beyond!)
  const ammanGroup = new THREE.Group();
  ammanGroup.position.set(66, 0, -108);
  ammanGroup.rotation.y = -0.26;
  ammanGroup.add(makeBox(360, 0.03, 18.0, mats.asphalt, 0, 0.005, 0, false, true));
  ammanGroup.add(makeBox(356, 0.16, 2.2, mats.brickSidewalk, 0, 0.08, 0, false, true));
  group.add(ammanGroup);

  // Street 2 East Street Curved Avenue (NE Dar Al Sahil bend -> White Blue-Spine -> Kallos Studio -> South Avenue)
  const eastRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(-6.0, 6.0, 0.022, 40, sampleEastStreetCenterline),
    mats.asphalt,
  );
  eastRoad.receiveShadow = true;
  group.add(eastRoad);

  const eastOuterWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(-10.4, -6.0, 0.18, 40, sampleEastStreetCenterline),
    mats.brickSidewalk,
  );
  eastOuterWalk.receiveShadow = true;
  group.add(eastOuterWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(-6.0, 0.0, 0.18, true, 40, sampleEastStreetCenterline),
      mats.curbstone,
    ),
  );

  const eastInnerWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(6.0, 10.4, 0.18, 40, sampleEastStreetCenterline),
    mats.brickSidewalk,
  );
  eastInnerWalk.receiveShadow = true;
  group.add(eastInnerWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(6.0, 0.0, 0.18, false, 40, sampleEastStreetCenterline),
      mats.curbstone,
    ),
  );

  // Street 35 Continuous Curved Connector (North Avenue 89,-47 -> SW past Carmel School -> South Avenue 72,68)
  const innerRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(-5.2, 5.2, 0.023, 38, sampleInnerStreetCenterline),
    mats.asphalt,
  );
  innerRoad.receiveShadow = true;
  group.add(innerRoad);

  // Street 35 raised interlocking brick sidewalks & curbstones trimmed cleanly before North & South Avenues
  const sampleInnerTrimmed = (u: number) => sampleInnerStreetCenterline(0.07 + u * 0.85);
  const innerWestWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(5.2, 8.6, 0.18, 34, sampleInnerTrimmed),
    mats.brickSidewalk,
  );
  innerWestWalk.receiveShadow = true;
  group.add(innerWestWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(5.2, 0.0, 0.18, false, 34, sampleInnerTrimmed),
      mats.curbstone,
    ),
  );

  // East parking apron + sidewalk along Carmel School west wall (flush asphalt apron + 90° parking bays)
  const innerEastParking = new THREE.Mesh(
    createCurvedRibbonGeometry(-9.6, -5.2, 0.024, 34, sampleInnerTrimmed),
    mats.asphalt,
  );
  innerEastParking.receiveShadow = true;
  group.add(innerEastParking);
  const innerEastWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(-12.4, -9.6, 0.18, 34, sampleInnerTrimmed),
    mats.brickSidewalk,
  );
  innerEastWalk.receiveShadow = true;
  group.add(innerEastWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(-9.6, 0.0, 0.18, true, 34, sampleInnerTrimmed),
      mats.curbstone,
    ),
  );

  // Perpendicular painted parking stall stripes along Street 35 east bays
  for (let i = 0; i < 12; i++) {
    const t = 0.2 + i * 0.048;
    const p = sampleInnerStreetCenterline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    const stripe = makeBox(3.8, 0.015, 0.12, mats.roadMarkingWhite, p.x - rightX * 7.4, 0.04, p.z - rightZ * 7.4, false, false);
    stripe.rotation.y = p.angleY;
    group.add(stripe);
  }

  // Dashed lane divider along Street 35
  for (let i = 1; i < 11; i++) {
    const t = i / 11;
    const p = sampleInnerStreetCenterline(t);
    const dash = makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, p.x, 0.034, p.z, false, false);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }

  // Curved SW red-brick corner apron & semicircular dry-sand tree planter bed at Street 35 / South Avenue junction (photos 13-28-21 to 13-28-31!)
  const cornerApron = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.4, 0.18, 20), mats.brickSidewalk);
  cornerApron.position.set(61.5, 0.09, 55.5);
  cornerApron.receiveShadow = true;
  group.add(cornerApron);
  const cornerSandBed = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.8, 0.21, 18), mats.gravelYard);
  cornerSandBed.position.set(61.5, 0.105, 55.5);
  cornerSandBed.receiveShadow = true;
  group.add(cornerSandBed);

  // Open space immediately East of Al Noor Building 2 (between Al Noor 2 & Dar Al Sahil)
  // Front grey concrete access plaza facing 24 St + open sandy lot extending North toward Amman St
  const openSpacePlaza = new THREE.Mesh(new THREE.BoxGeometry(28, 0.1, 14), mats.parkGreyPaver);
  openSpacePlaza.position.set(102.5, 0.04, -55.5);
  openSpacePlaza.rotation.y = -0.26;
  openSpacePlaza.receiveShadow = true;
  group.add(openSpacePlaza);

  const openSpaceSand = new THREE.Mesh(new THREE.BoxGeometry(28, 0.08, 30), mats.gravelYard);
  openSpaceSand.position.set(97.5, 0.03, -76.5);
  openSpaceSand.rotation.y = -0.26;
  openSpaceSand.receiveShadow = true;
  group.add(openSpaceSand);

  // Street 31 Continuous Curved Corridor Behind Hilly Tower (Street 24 -> P527/P526 -> P531 -> Hassani 16 -> P557 -> Ahmad N2 -> Street 26!)
  const street31Road = new THREE.Mesh(
    createCurvedRibbonGeometry(-4.8, 4.8, 0.024, 46, sampleStreet31Centerline),
    mats.asphalt,
  );
  street31Road.receiveShadow = true;
  group.add(street31Road);

  // Raised East & West interlocking brick sidewalks trimmed cleanly before Street 24 and Street 26 junctions
  const sampleStreet31Trimmed = (u: number) => sampleStreet31Centerline(0.075 + u * 0.85);
  // Note: tangent points South (+Z), so right = (-tangentZ, tangentX) points WEST (-X) and -right points EAST (+X).
  const s31EastWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(-8.4, -4.8, 0.18, 42, sampleStreet31Trimmed),
    mats.brickSidewalk,
  );
  s31EastWalk.receiveShadow = true;
  group.add(s31EastWalk);
  // Iconic Dubai alternating black-and-white painted curbstone along Street 31 East & West curbs!
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(-4.8, 0.0, 0.18, true, 42, sampleStreet31Trimmed),
      mats.blackWhiteCurb,
    ),
  );

  const s31WestWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(4.8, 8.4, 0.18, 42, sampleStreet31Trimmed),
    mats.brickSidewalk,
  );
  s31WestWalk.receiveShadow = true;
  group.add(s31WestWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(4.8, 0.0, 0.18, false, 42, sampleStreet31Trimmed),
      mats.blackWhiteCurb,
    ),
  );

  // Dashed white center lane divider along Street 31 + solid yellow centerline approaching Street 26 T-junction (Photo 16-10-59!)
  for (let i = 1; i < 13; i++) {
    const t = 0.08 + (i / 14) * 0.72;
    const p = sampleStreet31Centerline(t);
    const dash = makeBox(0.16, 0.015, 3.0, mats.roadMarkingWhite, p.x, 0.036, p.z, false, false);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }
  const s31YellowEnd = makeBox(0.18, 0.016, 16.5, mats.roadMarkingYellow, -68.4, 0.038, 53.5, false, false);
  group.add(s31YellowEnd);

  // Curved brick corner apron at Ahmad Building N2 (NE corner of Street 31 / Street 26 — Photo 16-10-59!)
  const ahmadCornerApron = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.18, 18), mats.brickSidewalk);
  ahmadCornerApron.position.set(-59.5, 0.09, 58.2);
  ahmadCornerApron.receiveShadow = true;
  group.add(ahmadCornerApron);

  // ================= 19A ST DIVIDED BOULEVARD (SMART CUT -> AL MADAR 4 -> BLUE BLDG -> NAHDA GARDENS -> AL MADINA -> SOUTH!) =================
  // Dual asphalt carriageways spanning the full 19A St corridor (t = 0..1)
  const s19aAsphalt = new THREE.Mesh(
    createCurvedRibbonGeometry(-10.0, 10.0, 0.025, 58, sampleStreet19ACenterline),
    mats.asphalt,
  );
  s19aAsphalt.receiveShadow = true;
  group.add(s19aAsphalt);

  // Split 19A St raised median & sidewalks cleanly around Street 24 mouth (t < 0.045) and Street 26 intersection (z = 60.5..75.5 -> t = 0.688..0.748)
  const s19aRanges: [number, number][] = [
    [0.045, 0.688], // North stretch: Smart Cut -> Nahda Gardens Restaurant (stops cleanly at z = 60.0)
    [0.748, 1.0],   // South stretch: 15 19A St Al Madina Supermarket -> Terracotta Tower (resumes cleanly at z = 76.4)
  ];
  for (const [t0, t1] of s19aRanges) {
    const segSampler = (u: number) => sampleStreet19ACenterline(t0 + u * (t1 - t0));
    const segs = Math.max(18, Math.round((t1 - t0) * 56));

    // Landscaped sandy/gravel central median island with lush green edge strips & curbstones
    const medianSand = new THREE.Mesh(
      createCurvedRibbonGeometry(-2.1, 2.1, 0.2, segs, segSampler),
      mats.gravelYard,
    );
    medianSand.receiveShadow = true;
    group.add(medianSand);
    const medianGrassE = new THREE.Mesh(
      createCurvedRibbonGeometry(-2.1, -1.65, 0.208, segs, segSampler),
      mats.treeFoliageLight,
    );
    group.add(medianGrassE);
    const medianGrassW = new THREE.Mesh(
      createCurvedRibbonGeometry(1.65, 2.1, 0.208, segs, segSampler),
      mats.treeFoliageLight,
    );
    group.add(medianGrassW);
    group.add(new THREE.Mesh(createCurvedCurbGeometry(-2.1, 0.0, 0.2, false, segs, segSampler), mats.curbstone));
    group.add(new THREE.Mesh(createCurvedCurbGeometry(2.1, 0.0, 0.2, true, segs, segSampler), mats.curbstone));

    // West interlocking brick sidewalk along 19A St opposite side (+10.0..+14.6) + curbstone
    const westWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(10.0, 14.6, 0.18, segs, segSampler),
      mats.brickSidewalk,
    );
    westWalk.receiveShadow = true;
    group.add(westWalk);
    group.add(
      new THREE.Mesh(createCurvedCurbGeometry(10.0, 0.0, 0.18, false, segs, segSampler), mats.curbstone),
    );
  }

  // East interlocking brick sidewalk along 19A St buildings (-14.6..-10.0) + Dubai B/W curbstone
  // Cleanly split around the wide open gravel parking lot (t = 0.27..0.355), Street 26 (t = 0.688..0.748), and Street 25 (t > 0.952)!
  const s19aEastWalkRanges: [number, number][] = [
    [0.045, 0.27],  // Smart Cut -> Al Madar 4 (#7)
    [0.355, 0.688], // Rashid Al Bha Blue Building -> Nahda Gardens Restaurant
    [0.748, 0.952], // 15 19A St Al Madina Supermarket -> Al Manara Residence (stops cleanly at Street 25!)
  ];
  for (const [t0, t1] of s19aEastWalkRanges) {
    const segSampler = (u: number) => sampleStreet19ACenterline(t0 + u * (t1 - t0));
    const segs = Math.max(14, Math.round((t1 - t0) * 56));
    const eastWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(-14.6, -10.0, 0.18, segs, segSampler),
      mats.brickSidewalk,
    );
    eastWalk.receiveShadow = true;
    group.add(eastWalk);
    group.add(
      new THREE.Mesh(createCurvedCurbGeometry(-10.0, 0.0, 0.18, true, segs, segSampler), mats.blackWhiteCurb),
    );
  }

  // Wide Open Unpaved Gravel / Dirt Parking Lot stretching ALL THE WAY from 19A St to Street 31 between Al Madar 4 & Rashid Al Bha Blue Building
  const openLot19ATo31 = makeBox(35.0, 0.12, 18.8, mats.gravelYard, -80.8, 0.05, -27.5, false, true);
  group.add(openLot19ATo31);
  // Low concrete curb border & raised brick-inlaid utility manhole pad along the 19A St gravel lot mouth
  group.add(makeBox(1.85, 0.24, 3.2, mats.curbstone, -96.5, 0.12, -28.0, false, true));
  group.add(makeBox(1.35, 0.26, 2.5, mats.brickSidewalk, -96.5, 0.13, -28.0, false, true));

  // Wide red-brick pedestrian forecourt plaza outside Apricot-Peach Curved Building & Nahda Gardens corner
  const nahdaBrickPlaza = makeBox(11.5, 0.18, 35.0, mats.brickSidewalk, -98.5, 0.09, 42.0, false, true);
  group.add(nahdaBrickPlaza);

  // Dashed white lane dividers in both East (southbound) and West (northbound) 19A St carriageways
  for (let i = 1; i < 24; i++) {
    const t = 0.05 + (i / 25) * 0.92;
    if (t > 0.68 && t < 0.755) continue; // Keep Street 26 intersection box clean
    const p = sampleStreet19ACenterline(t);
    const rightX = -p.tangentZ;
    const rightZ = p.tangentX;
    for (const laneOff of [-6.1, 6.1]) {
      const dash = makeBox(
        0.16,
        0.015,
        3.2,
        mats.roadMarkingWhite,
        p.x + rightX * laneOff,
        0.036,
        p.z + rightZ * laneOff,
        false,
        false,
      );
      dash.rotation.y = p.angleY;
      group.add(dash);
    }
  }

  // === 19A ST SOUTH EXTENSION (STREET 25 -> PARK VIEW -> CREAM CURVED -> RED-WING -> YELLOW -> NAWAES MARKET / 32 STREET!) ===
  // Continuous divided boulevard asphalt continuing straight South from z = 151.5 to z = 310.0 along x = -114.5
  const s19aSouthRoad = new THREE.Mesh(new THREE.PlaneGeometry(20.0, 158.5), mats.asphalt);
  s19aSouthRoad.rotation.x = -Math.PI / 2;
  s19aSouthRoad.position.set(-114.5, 0.024, 230.75);
  s19aSouthRoad.receiveShadow = true;
  group.add(s19aSouthRoad);

  // Landscaped sandy/grass central median along 19A St South (z = 152.0..275.5, stopping cleanly before 32 Street!)
  group.add(makeBox(4.2, 0.2, 123.5, mats.gravelYard, -114.5, 0.1, 213.75, false, true));
  group.add(makeBox(0.45, 0.21, 123.5, mats.treeFoliageLight, -112.6, 0.105, 213.75, false, true));
  group.add(makeBox(0.45, 0.21, 123.5, mats.treeFoliageLight, -116.4, 0.105, 213.75, false, true));
  group.add(makeBox(0.18, 0.22, 123.5, mats.curbstone, -112.35, 0.11, 213.75, false, true));
  group.add(makeBox(0.18, 0.22, 123.5, mats.curbstone, -116.65, 0.11, 213.75, false, true));

  // East brick sidewalk (Park View -> Nawaes Market, z = 151.0..276.5) & West brick sidewalk (z = 152.0..276.5)
  group.add(makeBox(5.2, 0.18, 125.5, mats.brickSidewalk, -101.9, 0.09, 213.75, false, true));
  group.add(makeBox(0.24, 0.2, 125.5, mats.blackWhiteCurb, -104.5, 0.1, 213.75, false, true));
  group.add(makeBox(5.2, 0.18, 124.5, mats.brickSidewalk, -127.1, 0.09, 214.25, false, true));
  group.add(makeBox(0.24, 0.2, 124.5, mats.curbstone, -124.5, 0.1, 214.25, false, true));

  // Street 25 Cross-Street branching East between Al Manara Residence & Park View Restaurant (z = 140.0..151.0)
  const street25Asphalt = new THREE.Mesh(new THREE.PlaneGeometry(60.0, 11.0), mats.asphalt);
  street25Asphalt.rotation.x = -Math.PI / 2;
  street25Asphalt.position.set(-76.0, 0.02, 145.5);
  street25Asphalt.receiveShadow = true;
  group.add(street25Asphalt);
  // Solid yellow centerline along Street 25 + generous brick corner plazas under both 45-deg chamfered corners!
  group.add(makeBox(52.0, 0.014, 0.18, mats.roadMarkingYellow, -74.0, 0.032, 145.5, false, false));
  // Al Manara SW 45-deg chamfered corner brick plaza & North Street 25 sidewalk
  group.add(makeBox(15.0, 0.18, 10.6, mats.brickSidewalk, -96.5, 0.09, 134.8, false, true));
  group.add(makeBox(36.0, 0.18, 2.4, mats.brickSidewalk, -72.0, 0.09, 139.0, false, true));
  // Park View NW 45-deg chamfered corner brick plaza (supports the 45-deg dining pergola!) & South Street 25 sidewalk
  group.add(makeBox(15.0, 0.18, 10.6, mats.brickSidewalk, -96.5, 0.09, 156.2, false, true));
  group.add(makeBox(36.0, 0.18, 2.4, mats.brickSidewalk, -72.0, 0.09, 152.0, false, true));

  // Zebra Pedestrian Crosswalk & Yellow Hatched Box Junction at z = 205.5 (between Cream Curved & Red-Wing Building!)
  for (let cz = 203.2; cz <= 207.8; cz += 1.05) {
    group.add(makeBox(3.2, 0.016, 0.45, mats.roadMarkingWhite, -108.4, 0.036, cz, false, false));
  }
  group.add(makeBox(7.2, 0.015, 4.2, mats.roadMarkingYellow, -108.4, 0.032, 200.5, false, false));
  group.add(makeBox(6.6, 0.016, 3.6, mats.asphalt, -108.4, 0.034, 200.5, false, false));

  // 32 Street Wide Sweeping Intersection south of Nawaes Market Tower (z = 277.0..294.5)
  const street32Asphalt = new THREE.Mesh(new THREE.PlaneGeometry(142.0, 17.5), mats.asphalt);
  street32Asphalt.rotation.x = -Math.PI / 2;
  street32Asphalt.position.set(-96.0, 0.022, 285.75);
  street32Asphalt.receiveShadow = true;
  group.add(street32Asphalt);
  // White zebra pedestrian crosswalk stripes across 19A St approaching 32 Street
  for (let cx = -111.5; cx <= -105.2; cx += 1.25) {
    group.add(makeBox(0.55, 0.016, 3.4, mats.roadMarkingWhite, cx, 0.036, 276.2, false, false));
  }
  // Dashed white lane dividers along 19A St South extension & 32 Street
  for (let lz = 158; lz <= 268; lz += 10.5) {
    if (lz > 197 && lz < 211) continue;
    group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, -108.4, 0.036, lz, false, false));
    group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, -120.6, 0.036, lz, false, false));
  }
  for (let sx = -158; sx <= -34; sx += 10.0) {
    if (sx > -125 && sx < -104) continue;
    group.add(makeBox(3.6, 0.015, 0.18, mats.roadMarkingWhite, sx, 0.036, 285.75, false, false));
  }

  // Dashed lane center markings along South Avenue (extended West across 19A St!) & East Street
  for (let sx = -148; sx <= 148; sx += 9.5) {
    if (sx > -126 && sx < -102) continue;
    group.add(makeBox(3.8, 0.015, 0.16, mats.roadMarkingWhite, sx, 0.03, 68, false, false));
  }
  for (let ez = -14; ez <= 56; ez += 9.0) {
    group.add(makeBox(0.16, 0.015, 3.6, mats.roadMarkingWhite, 138, 0.032, ez, false, false));
  }

  // Wide paved forecourt in front of Palm Valley Restaurant & Al Nahda Mosque (SE corner)
  const palmPlaza = new THREE.Mesh(new THREE.BoxGeometry(22.0, 0.16, 28.0), mats.brickSidewalk);
  palmPlaza.position.set(16.5, 0.08, 44);
  palmPlaza.receiveShadow = true;
  group.add(palmPlaza);

  // Low cream stone park perimeter wall (Al Nahda 2 Park edge north of Palm Valley)
  group.add(makeBox(0.45, 1.35, 16.0, mats.compoundWallConcrete, 13.5, 0.68, 22));
  group.add(makeBox(22.0, 1.35, 0.45, mats.compoundWallConcrete, 24.5, 0.68, 30));

  // South Junction dashed crosswalk bars & metal manhole cover
  for (let cx = -4.6; cx <= 4.6; cx += 1.4) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.015, 1.8), mats.roadMarkingWhite);
    bar.position.set(cx, 0.032, 60.5);
    group.add(bar);
  }
  const manhole = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.02, 1.1), mats.darkSteel);
  manhole.position.set(0.2, 0.03, 59.0);
  group.add(manhole);

  // Yellow hatched no-parking box outside Damas Building garage entrance
  const damasBox = new THREE.Group();
  damasBox.position.set(2.8, 0.035, -42.5);
  damasBox.rotation.y = -0.25;
  damasBox.add(makeBox(2.8, 0.01, 0.14, mats.roadMarkingYellow, 0, 0, -2.5, false, false));
  damasBox.add(makeBox(2.8, 0.01, 0.14, mats.roadMarkingYellow, 0, 0, 2.5, false, false));
  damasBox.add(makeBox(0.14, 0.01, 5.0, mats.roadMarkingYellow, -1.4, 0, 0, false, false));
  damasBox.add(makeBox(0.14, 0.01, 5.0, mats.roadMarkingYellow, 1.4, 0, 0, false, false));
  const diag1 = makeBox(0.12, 0.01, 5.4, mats.roadMarkingYellow, 0, 0, 0, false, false);
  diag1.rotation.y = 0.5;
  damasBox.add(diag1);
  const diag2 = makeBox(0.12, 0.01, 5.4, mats.roadMarkingYellow, 0, 0, 0, false, false);
  diag2.rotation.y = -0.5;
  damasBox.add(diag2);
  group.add(damasBox);

  return group;
}

/**
 * 2. Dubai Curved Matte-Black Urban Streetlamp
 */
export function buildDubaiStreetlamp(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DubaiStreetlamp';

  // Cast-iron stepped pedestal base
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.45, 12), mats.darkSteel);
  base.position.y = 0.225;
  base.castShadow = true;
  group.add(base);

  // Tall tapered matte-black mast (8.4m)
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.14, 8.2, 12), mats.darkSteel);
  pole.position.y = 4.35;
  pole.castShadow = true;
  group.add(pole);

  // Ornate curved upper arm (TubeGeometry) + lower truss brace
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 7.6, 0),
    new THREE.Vector3(0.75, 8.05, 0),
    new THREE.Vector3(1.65, 8.22, 0),
    new THREE.Vector3(2.15, 8.15, 0),
  ]);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 14, 0.042, 8, false), mats.darkSteel);
  arm.castShadow = true;
  group.add(arm);

  const strutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 6.95, 0),
    new THREE.Vector3(0.85, 7.62, 0),
    new THREE.Vector3(1.75, 8.18, 0),
  ]);
  const strut = new THREE.Mesh(
    new THREE.TubeGeometry(strutCurve, 10, 0.028, 6, false),
    mats.darkSteel,
  );
  group.add(strut);

  // Decorative finial cap at pole top
  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.08, 0.22, 10), mats.darkSteel);
  finial.position.y = 8.55;
  group.add(finial);

  // Oval cobra luminaire housing & warm glowing lens
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.18, 14), mats.darkSteel);
  head.position.set(2.18, 8.02, 0);
  head.scale.set(1.25, 1, 0.85);
  group.add(head);

  const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.2, 0.06, 12), mats.lampEmissive);
  lens.position.set(2.18, 7.91, 0);
  lens.scale.set(1.2, 1, 0.82);
  group.add(lens);

  return group;
}

/**
 * 3. Single Red or White Water-Filled Plastic Jersey Barrier
 */
export function buildJerseyBarrier(mats: StreetMaterialLibrary, isRed: boolean): THREE.Group {
  const group = new THREE.Group();
  const mat = isRed ? mats.barrierRed : mats.barrierWhite;

  // Sculpted tapered trapezoidal profile extruded along length (1.85m long)
  const shape = new THREE.Shape();
  shape.moveTo(-0.28, 0);
  shape.lineTo(0.28, 0);
  shape.lineTo(0.22, 0.26);
  shape.lineTo(0.13, 0.92);
  shape.lineTo(-0.13, 0.92);
  shape.lineTo(-0.22, 0.26);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 1.85,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.025,
    bevelSegments: 2,
  });
  geo.center();

  const body = new THREE.Mesh(geo, mat);
  body.position.y = 0.48;
  body.castShadow = true;
  body.receiveShadow = true;
  group.add(body);

  // Recessed forklift / tie-down pockets
  const pocketMat = mats.darkSteel;
  for (const pz of [-0.55, 0, 0.55]) {
    group.add(makeBox(0.34, 0.22, 0.16, pocketMat, 0, 0.52, pz, false));
  }

  return group;
}

/**
 * Traffic Cone (orange cone with white reflective collar)
 */
export function buildTrafficCone(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.add(makeBox(0.42, 0.05, 0.42, mats.darkSteel, 0, 0.025, 0));
  const cone = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.72, 12), mats.coneOrange);
  cone.position.y = 0.41;
  cone.castShadow = true;
  group.add(cone);

  const collar = new THREE.Mesh(
    new THREE.CylinderGeometry(0.088, 0.115, 0.16, 12, 1, true),
    mats.barrierWhite,
  );
  collar.position.y = 0.48;
  group.add(collar);
  return group;
}

/**
 * 4. North-Corner Roadwork Excavation Pit ringed with Red/White Jersey Barriers & Sand Mound
 * Matches corridor details 18 right beside Damas Building!
 */
export function buildRoadworkPitSet(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'RoadworkBarriersAndPit';

  // Raised brick median curb island
  const island = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 2.75, 0.22, 18),
    mats.curbstone,
  );
  island.position.set(0, 0.11, 0);
  island.scale.set(1.0, 1, 1.5);
  island.receiveShadow = true;
  group.add(island);

  // Central excavation sand pile
  const mound = new THREE.Mesh(new THREE.SphereGeometry(2.15, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), mats.gravelYard);
  mound.position.set(0, 0.14, 0);
  mound.scale.set(0.95, 0.48, 1.45);
  mound.receiveShadow = true;
  group.add(mound);

  // Ring of alternating red & white Jersey barriers around the pit
  const ringCount = 10;
  for (let i = 0; i < ringCount; i++) {
    const angle = (i / ringCount) * Math.PI * 2;
    const rx = Math.cos(angle) * 2.35;
    const rz = Math.sin(angle) * 3.45;
    const barrier = buildJerseyBarrier(mats, i % 2 === 0);
    barrier.position.set(rx, 0.16, rz);
    barrier.rotation.y = -angle;
    group.add(barrier);
  }

  // Two orange traffic cones on top/edge of sand mound
  const cone1 = buildTrafficCone(mats);
  cone1.position.set(0.3, 0.95, -0.5);
  group.add(cone1);
  const cone2 = buildTrafficCone(mats);
  cone2.position.set(-0.6, 0.85, 0.9);
  group.add(cone2);

  return group;
}

/**
 * 5. Dubai "20 / خفف السرعة / Reduce Speed" Timber A-Frame Sign + Blue RTA Parking Sign
 * Matches corridor details 12!
 */
export function buildSpeedAndParkingSigns(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DubaiSpeedAndParkingSigns';

  // Timber A-frame stand
  const legGeo = new THREE.BoxGeometry(0.08, 1.85, 0.08);
  const legPositions: [number, number, number][] = [
    [-0.48, 0.9, 0.25],
    [0.48, 0.9, 0.25],
    [-0.48, 0.9, -0.25],
    [0.48, 0.9, -0.25],
  ];
  for (const [lx, ly, lz] of legPositions) {
    const leg = new THREE.Mesh(legGeo, mats.woodPost);
    leg.position.set(lx, ly, lz);
    leg.rotation.x = lz > 0 ? -0.18 : 0.18;
    leg.castShadow = true;
    group.add(leg);
  }
  // Crossbar base struts
  group.add(makeBox(1.08, 0.07, 0.07, mats.woodPost, 0, 0.22, 0.36));
  group.add(makeBox(1.08, 0.07, 0.07, mats.woodPost, 0, 0.22, -0.36));

  // Fluorescent yellow-green "20 / خفف السرعة / Reduce Speed" sign board
  const board = new THREE.Mesh(new THREE.BoxGeometry(1.06, 1.32, 0.06), mats.speedSign);
  board.position.set(0, 1.65, 0.08);
  board.castShadow = true;
  group.add(board);

  // Orange traffic cone right next to the timber stand
  const cone = buildTrafficCone(mats);
  cone.position.set(0.82, 0, 0.22);
  group.add(cone);

  // Adjacent galvanized post with Dubai RTA Paid Parking "P" sign
  const rtaPost = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.75, 10), mats.chromeTrim);
  rtaPost.position.set(-1.6, 1.375, -0.8);
  rtaPost.castShadow = true;
  group.add(rtaPost);

  const rtaBoard = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.82, 0.04), mats.rtaSign);
  rtaBoard.position.set(-1.6, 2.38, -0.76);
  rtaBoard.castShadow = true;
  group.add(rtaBoard);

  return group;
}

/**
 * 6. East Construction Lot: Corrugated Metal Hoarding Fence, Gravel Yard,
 * Red/White Roadside Barriers, and Hydraulic Excavator Boom.
 */
export function buildConstructionHoarding(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'EastConstructionHoarding';

  // Wide open unpaved sandy gravel yard extending across the lot to the Street 35 edge (Photo 2!)
  const yard = new THREE.Mesh(new THREE.BoxGeometry(44, 0.16, 58), mats.gravelYard);
  yard.position.set(17, 0.06, 0);
  yard.receiveShadow = true;
  group.add(yard);

  // Corrugated galvanized metal hoarding panels enclosing the open lot (West, North, South & East sides)
  group.add(makeBox(0.18, 2.55, 52.0, mats.corrugatedFence, -2.0, 1.28, 0));
  group.add(makeBox(34.0, 2.55, 0.18, mats.corrugatedFence, 15.0, 1.28, -26.0));
  group.add(makeBox(34.0, 2.55, 0.18, mats.corrugatedFence, 15.0, 1.28, 26.0));
  group.add(makeBox(0.18, 2.55, 52.0, mats.corrugatedFence, 32.0, 1.28, 0));

  // Steel H-posts + precast concrete anchor blocks along West & East hoarding faces (Photo 2!)
  for (let z = -25; z <= 25; z += 5.0) {
    group.add(makeBox(0.24, 2.65, 0.14, mats.darkSteel, -2.02, 1.32, z, false));
    group.add(makeBox(0.24, 2.65, 0.14, mats.darkSteel, 32.02, 1.32, z, false));
    group.add(makeBox(0.65, 0.45, 0.72, mats.curbstone, 32.25, 0.24, z, false));
  }

  // Low single-story beige utility/mosque annex with white cylindrical rooftop water tank & AC units (Photo 2 left!)
  const annex = new THREE.Group();
  annex.name = 'OpenLotUtilityAnnex';
  annex.position.set(27.5, 0, 31.5);
  annex.add(makeBox(11.0, 3.6, 7.6, mats.mosqueSandWall, 0, 1.8, 0));
  annex.add(makeBox(11.3, 0.35, 7.9, mats.compoundWallConcrete, 0, 3.7, 0));
  // Recessed dark brown window & side AC condenser units
  annex.add(makeBox(0.18, 1.5, 2.2, mats.alGurgWindowBrown, 5.54, 2.0, 1.2, false));
  annex.add(makeBox(0.55, 0.65, 0.95, mats.alNoorWhiteCladding, 0.8, 2.5, -3.95, false));
  annex.add(makeBox(0.55, 0.65, 0.95, mats.alNoorWhiteCladding, -1.2, 2.5, -3.95, false));
  // Horizontal white cylindrical rooftop water tank (unmistakable landmark in Photo 2!)
  const roofTank = new THREE.Mesh(
    new THREE.CylinderGeometry(0.78, 0.78, 2.1, 16),
    mats.damasWaterTank,
  );
  roofTank.rotation.z = Math.PI / 2;
  roofTank.position.set(1.6, 4.55, 0.2);
  roofTank.castShadow = true;
  annex.add(roofTank);
  // Blue RTA Paid Parking "P" signs along the annex brick walkway (Photo 2 left!)
  for (const pz of [-2.4, 2.8]) {
    const pPost = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 2.5, 8), mats.chromeTrim);
    pPost.position.set(6.4, 1.25, pz);
    annex.add(pPost);
    annex.add(makeBox(0.05, 0.75, 0.52, mats.rtaSign, 6.42, 2.25, pz, false));
  }
  group.add(annex);

  // Row of roadside red & white Jersey barriers + corner cluster along West gravel shoulder (Photo 1!)
  const barrierZs = [-18, -15.8, -8.5, -6.2, 2.5, 4.8, 13.5, 15.8, 22.8, 25.0];
  barrierZs.forEach((bz, idx) => {
    const b = buildJerseyBarrier(mats, idx % 3 !== 2);
    b.position.set(-4.4, 0.06, bz);
    group.add(b);
  });
  // Angled red & white corner barrier cluster on sandy shoulder (Photo 1 bottom-left!)
  for (let i = 0; i < 3; i++) {
    const cb = buildJerseyBarrier(mats, i !== 1);
    cb.position.set(-3.1 + i * 1.45, 0.06, 26.8 + i * 0.35);
    cb.rotation.y = Math.PI / 2 - 0.15;
    group.add(cb);
  }

  for (const cz of [-13.5, -4.0, 7.2, 18.0]) {
    const c = buildTrafficCone(mats);
    c.position.set(-4.2, 0.06, cz);
    group.add(c);
  }

  // Multi-part Hydraulic Excavator peeking over the corrugated hoarding (matches Photo 2 & earlier shots!)
  const excavator = new THREE.Group();
  excavator.name = 'ConstructionExcavator';
  excavator.position.set(12.5, 0.14, -4.0);
  excavator.rotation.y = -0.45;

  // Crawlers / tracks
  excavator.add(makeBox(1.0, 0.9, 4.4, mats.darkSteel, -1.25, 0.45, 0));
  excavator.add(makeBox(1.0, 0.9, 4.4, mats.darkSteel, 1.25, 0.45, 0));
  // Rotating yellow house & glass operator cab
  excavator.add(makeBox(2.9, 1.65, 3.6, mats.excavatorYellow, 0, 1.75, -0.3));
  excavator.add(makeBox(1.2, 1.5, 1.8, mats.carGlass, -0.75, 2.45, 0.45));
  // Articulated main boom rising above the fence (height ~5.8m)
  const boom1 = makeBox(0.55, 0.65, 4.6, mats.excavatorYellow, 0.4, 3.7, 2.2);
  boom1.rotation.x = -0.68;
  excavator.add(boom1);
  // Secondary stick arm & bucket
  const boom2 = makeBox(0.42, 0.5, 3.4, mats.barrierWhite, 0.4, 4.5, 4.6);
  boom2.rotation.x = 0.72;
  excavator.add(boom2);
  const bucket = makeBox(0.95, 0.85, 0.95, mats.darkSteel, 0.4, 3.0, 5.7);
  bucket.rotation.x = 0.4;
  excavator.add(bucket);

  group.add(excavator);

  return group;
}

/**
 * 7. Composite Multi-Part Procedural Vehicle (SUV with rear spare tire, or Sedan)
 */
export function buildVehicle(
  mats: StreetMaterialLibrary,
  variant: 'suv_white' | 'suv_maroon' | 'sedan_white' | 'sedan_silver' | 'sedan_charcoal' | 'sedan_beige',
): THREE.Group {
  const group = new THREE.Group();
  const isSuv = variant === 'suv_white' || variant === 'suv_maroon';
  const bodyMat =
    variant === 'suv_white' || variant === 'sedan_white'
      ? mats.carWhite
      : variant === 'suv_maroon'
        ? mats.carMaroon
        : variant === 'sedan_silver'
          ? mats.carSilver
          : variant === 'sedan_charcoal'
            ? mats.carCharcoal
            : mats.carBeige;

  const length = isSuv ? 4.7 : 4.35;
  const width = isSuv ? 1.92 : 1.78;
  const lowerH = isSuv ? 0.78 : 0.62;
  const cabinH = isSuv ? 0.76 : 0.58;

  // Soft contact shadow disc
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(width + 0.75, length + 0.8),
    mats.contactShadow,
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  // Lower chassis body
  group.add(makeBox(width, lowerH, length, bodyMat, 0, 0.34 + lowerH / 2, 0));

  // Upper cabin greenhouse
  const cabinLen = isSuv ? 2.75 : 2.15;
  const cabinZ = isSuv ? -0.32 : -0.15;
  group.add(
    makeBox(width - 0.16, cabinH, cabinLen, bodyMat, 0, 0.34 + lowerH + cabinH / 2 - 0.04, cabinZ),
  );

  // Tinted windshield, rear glass, and side windows
  group.add(
    makeBox(
      width - 0.24,
      cabinH - 0.14,
      cabinLen + 0.06,
      mats.carGlass,
      0,
      0.34 + lowerH + cabinH / 2 - 0.02,
      cabinZ,
      false,
    ),
  );
  group.add(
    makeBox(
      width - 0.1,
      cabinH - 0.16,
      cabinLen - 0.24,
      mats.carGlass,
      0,
      0.34 + lowerH + cabinH / 2 - 0.02,
      cabinZ,
      false,
    ),
  );

  // Front grille, headlights, rear taillights
  group.add(makeBox(width * 0.48, 0.22, 0.08, mats.darkSteel, 0, 0.64, length / 2 + 0.01, false));
  for (const sx of [-width * 0.36, width * 0.36]) {
    group.add(makeBox(0.32, 0.18, 0.08, mats.lampEmissive, sx, 0.72, length / 2 + 0.01, false));
    group.add(makeBox(0.34, 0.18, 0.08, mats.barrierRed, sx, 0.76, -length / 2 - 0.01, false));
  }

  // Rear door-mounted spare tire on white SUV
  if (isSuv) {
    const spare = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.24, 16), mats.tireRubber);
    spare.rotation.x = Math.PI / 2;
    spare.position.set(0.18, 0.92, -length / 2 - 0.12);
    group.add(spare);
    const cover = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.26, 16), mats.carWhite);
    cover.rotation.x = Math.PI / 2;
    cover.position.set(0.18, 0.92, -length / 2 - 0.13);
    group.add(cover);
  }

  // 4 Wheels + chrome alloy rims
  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14);
  const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 10);
  const wheelCoords: [number, number][] = [
    [-width / 2 + 0.06, length * 0.31],
    [width / 2 - 0.06, length * 0.31],
    [-width / 2 + 0.06, -length * 0.31],
    [width / 2 - 0.06, -length * 0.31],
  ];
  for (const [wx, wz] of wheelCoords) {
    const tire = new THREE.Mesh(wheelGeo, mats.tireRubber);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.34, wz);
    group.add(tire);

    const rim = new THREE.Mesh(rimGeo, mats.chromeTrim);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx, 0.34, wz);
    group.add(rim);
  }

  return group;
}

/**
 * 8. Row of Delivery Motorbikes with Yellow/Green Cargo Boxes
 */
export function buildDeliveryBikeCluster(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DeliveryMotorbikesAndVehicles';

  const wheelGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.12, 12);

  for (let i = 0; i < 6; i++) {
    const bike = new THREE.Group();
    bike.position.set(0.2 * (i % 2 === 0 ? 1 : -1), 0, -5.2 + i * 1.45);
    bike.rotation.y = -0.35;

    // Front & rear tires
    const w1 = new THREE.Mesh(wheelGeo, mats.tireRubber);
    w1.rotation.z = Math.PI / 2;
    w1.position.set(0, 0.28, 0.62);
    bike.add(w1);

    const w2 = new THREE.Mesh(wheelGeo, mats.tireRubber);
    w2.rotation.z = Math.PI / 2;
    w2.position.set(0, 0.28, -0.58);
    bike.add(w2);

    // Frame, seat & handlebars
    bike.add(makeBox(0.32, 0.45, 1.3, mats.darkSteel, 0, 0.62, 0));
    bike.add(makeBox(0.68, 0.06, 0.08, mats.chromeTrim, 0, 1.02, 0.48));
    // Signature yellow/green Dubai delivery box on rear rack
    const boxMat = i % 3 === 1 ? mats.deliveryBoxGreen : mats.deliveryBoxYellow;
    bike.add(makeBox(0.48, 0.48, 0.48, boxMat, 0, 1.05, -0.52));

    group.add(bike);
  }

  // Parked dark charcoal sedan immediately north of the delivery bikes
  const sedan = buildVehicle(mats, 'sedan_charcoal');
  sedan.position.set(-1.3, 0, -9.2);
  sedan.rotation.y = -0.08;
  group.add(sedan);

  return group;
}

/**
 * 9. Multi-part Lush Park Tree
 */
export function buildParkTree(mats: StreetMaterialLibrary, scale = 1.0): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlNahdaParkTree';

  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18 * scale, 0.28 * scale, 2.4 * scale, 8),
    mats.treeTrunk,
  );
  trunk.position.y = 1.2 * scale;
  trunk.castShadow = true;
  group.add(trunk);

  const canopyClusters: [number, number, number, number, boolean][] = [
    [0, 3.2, 0, 1.85, false],
    [-1.1, 2.9, 0.6, 1.35, true],
    [1.15, 3.0, -0.5, 1.4, false],
    [0.3, 3.85, 0.75, 1.2, true],
    [-0.6, 3.7, -0.8, 1.25, false],
  ];

  for (const [cx, cy, cz, r, isLight] of canopyClusters) {
    const crown = new THREE.Mesh(
      new THREE.IcosahedronGeometry(r * scale, 1),
      isLight ? mats.treeFoliageLight : mats.treeFoliage,
    );
    crown.position.set(cx * scale, cy * scale, cz * scale);
    crown.scale.set(1.15, 0.78, 1.1);
    crown.castShadow = true;
    crown.receiveShadow = true;
    group.add(crown);
  }

  return group;
}

/**
 * 10. White Toyota HiAce Commercial Minivan (seen parked right beside Palm Valley & Mosque in 12-50-40 & 12-50-45)
 */
export function buildHiAceVan(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WhiteHiAceMinivan';

  const w = 1.92;
  const len = 5.1;

  // Soft contact shadow
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.75, len + 0.8), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  // Tall boxy white van body + high roof
  group.add(makeBox(w, 0.92, len, mats.carWhite, 0, 0.8, 0));
  group.add(makeBox(w - 0.1, 0.96, len - 0.35, mats.carWhite, 0, 1.7, -0.14));

  // Wrap-around dark tinted windows (windshield, side strip, rear glass)
  group.add(makeBox(w - 0.18, 0.68, 0.12, mats.carGlass, 0, 1.66, len / 2 - 0.28, false));
  group.add(makeBox(w - 0.02, 0.62, len - 0.9, mats.carGlass, 0, 1.66, -0.2, false));
  group.add(makeBox(w - 0.22, 0.65, 0.12, mats.carGlass, 0, 1.68, -len / 2 + 0.16, false));

  // Front grille, bumper, headlights & rear taillights
  group.add(makeBox(w * 0.62, 0.28, 0.1, mats.darkSteel, 0, 0.86, len / 2 + 0.02, false));
  group.add(makeBox(w + 0.04, 0.26, 0.24, mats.alNoorSlateBand, 0, 0.44, len / 2 - 0.04, false));
  for (const sx of [-0.68, 0.68]) {
    group.add(makeBox(0.32, 0.22, 0.1, mats.lampEmissive, sx, 0.94, len / 2 + 0.02, false));
    group.add(makeBox(0.24, 0.48, 0.1, mats.barrierRed, sx, 1.05, -len / 2 - 0.02, false));
  }

  // 4 wheels + rims
  const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.24, 14);
  const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.26, 10);
  for (const [wx, wz] of [
    [-w / 2 + 0.06, 1.62],
    [w / 2 - 0.06, 1.62],
    [-w / 2 + 0.06, -1.52],
    [w / 2 - 0.06, -1.52],
  ] as [number, number][]) {
    const tire = new THREE.Mesh(wheelGeo, mats.tireRubber);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.35, wz);
    group.add(tire);
    const rim = new THREE.Mesh(rimGeo, mats.chromeTrim);
    rim.rotation.z = Math.PI / 2;
    rim.position.set(wx, 0.35, wz);
    group.add(rim);
  }

  return group;
}

/**
 * 11. Red & White Road Bend Chevron Sign
 */
export function buildChevronSign(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street24ChevronSign';
  for (const px of [-0.9, 0.9]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 1.75, 8), mats.chromeTrim);
    post.position.set(px, 0.875, 0);
    post.castShadow = true;
    group.add(post);
  }
  group.add(makeBox(2.45, 0.62, 0.06, mats.chevronSign, 0, 1.48, 0.04));
  return group;
}

/**
 * 12. Dubai Red-Triangle Speed Bump Sign
 */
export function buildSpeedBumpSign(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DubaiSpeedBumpSign';
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.5, 10), mats.chromeTrim);
  post.position.y = 1.25;
  post.castShadow = true;
  group.add(post);
  group.add(makeBox(0.75, 0.75, 0.05, mats.speedBumpSign, 0, 2.2, 0.04));
  return group;
}

/**
 * 13. Standalone Blue RTA Paid Parking "P 241C" Post (Dar Al Sahil & Street 24)
 */
export function buildRtaParkingPost(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'RtaParkingSign241C';
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.7, 10), mats.chromeTrim);
  post.position.y = 1.35;
  post.castShadow = true;
  group.add(post);
  group.add(makeBox(0.56, 0.84, 0.04, mats.rtaSign, 0, 2.34, 0.04));
  return group;
}

/**
 * 14. Street 2 Modular Export Props Pack (White HiAce Van + RTA 241C Sign + Speed Bump Sign)
 */
export function buildStreet2PropsPack(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street2LoopPropsAndVan';

  const van = buildHiAceVan(mats);
  group.add(van);

  const rta = buildRtaParkingPost(mats);
  rta.position.set(2.4, 0, -1.6);
  rta.rotation.y = -Math.PI / 2;
  group.add(rta);

  return group;
}

/**
 * 15. Stand-alone DEWA Beige Electrical Substation Kiosk (north entry of Street 35, photos 13-27-49 & 13-27-53)
 */
export function buildDewaSubstationBox(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DewaSubstationKiosk';

  // Concrete plinth base
  group.add(makeBox(4.8, 0.25, 3.4, mats.curbstone, 0, 0.125, 0));
  // Beige/cream main enclosure
  group.add(makeBox(4.5, 2.55, 3.1, mats.damasIvoryStucco, 0, 1.52, 0));
  // Flat overhanging cornice roof slab
  group.add(makeBox(4.9, 0.24, 3.5, mats.compoundWallConcrete, 0, 2.9, 0));
  // Double metal louvered substation doors facing front (+Z)
  group.add(makeBox(2.9, 2.1, 0.12, mats.louverDoor, 0, 1.35, 1.58, false));
  // Red/yellow high-voltage warning decal
  group.add(makeBox(0.32, 0.36, 0.04, mats.barrierRed, 0.55, 1.75, 1.66, false));

  return group;
}

/**
 * 16. Iconic Green Dubai RTA Solar-Powered Parking Meter + Dark Brown Street Trash Bin (photo 13-28-08)
 */
export function buildRtaSolarMeter(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DubaiRtaSolarParkingMeter';

  // Concrete base pad + silver pedestal leg
  group.add(makeBox(0.46, 0.08, 0.46, mats.curbstone, 0, 0.04, 0));
  group.add(makeBox(0.24, 0.55, 0.24, mats.alNoorSlateBand, 0, 0.36, 0));
  // Vivid emerald-green Dubai RTA ticket housing
  group.add(makeBox(0.38, 1.15, 0.34, mats.rtaMeterGreen, 0, 1.18, 0));
  // Dark screen & keypad face
  group.add(makeBox(0.24, 0.42, 0.05, mats.darkSteel, 0, 1.35, 0.17, false));
  // Angled rooftop solar panel cap
  const solarMast = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.38, 8), mats.chromeTrim);
  solarMast.position.set(0, 1.92, 0);
  group.add(solarMast);
  const solarCap = makeBox(0.48, 0.05, 0.36, mats.alNoorWhiteCladding, 0, 2.12, 0.02);
  solarCap.rotation.x = 0.22;
  group.add(solarCap);

  // Dark brown cylindrical municipal trash bin beside the meter (photo 13-28-08!)
  const bin = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.96, 12), mats.saeedBrownPier);
  bin.position.set(-0.92, 0.48, 0.18);
  bin.castShadow = true;
  group.add(bin);
  const binRim = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.1, 12), mats.darkSteel);
  binRim.position.set(-0.92, 0.94, 0.18);
  group.add(binRim);

  return group;
}

/**
 * 17. Bilingual Dubai Street Name Signpost ("شارع 35 / Street 35 · شارع 26 / Street 26", photo 13-28-31)
 */
export function buildStreet35Signpost(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street35Signpost';

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.85, 10), mats.darkSteel);
  post.position.y = 1.425;
  post.castShadow = true;
  group.add(post);

  const board = makeBox(1.45, 0.56, 0.06, mats.street35Sign, 0, 2.52, 0.04);
  group.add(board);

  return group;
}

/**
 * 18. Small White Flatbed Utility Pickup Truck (seen passing South Avenue in photo 13-28-31)
 */
export function buildFlatbedPickup(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WhiteUtilityFlatbed';

  const w = 1.85;
  const len = 4.9;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.6, len + 0.6), mats.contactShadow);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.025;
  group.add(shadow);

  // Forward cab
  group.add(makeBox(w, 1.55, 1.75, mats.carWhite, 0, 1.15, 1.45));
  group.add(makeBox(w - 0.16, 0.68, 0.14, mats.carGlass, 0, 1.52, 2.3, false));
  // Rear flatbed deck + low side rails
  group.add(makeBox(w + 0.04, 0.28, 3.0, mats.alNoorSlateBand, 0, 0.85, -0.95));
  group.add(makeBox(0.08, 0.45, 3.0, mats.carWhite, -w / 2, 1.2, -0.95));
  group.add(makeBox(0.08, 0.45, 3.0, mats.carWhite, w / 2, 1.2, -0.95));
  group.add(makeBox(w, 0.45, 0.08, mats.carWhite, 0, 1.2, -2.42));

  const wheelGeo = new THREE.CylinderGeometry(0.34, 0.34, 0.24, 14);
  for (const [wx, wz] of [
    [-w / 2 + 0.08, 1.55],
    [w / 2 - 0.08, 1.55],
    [-w / 2 + 0.08, -1.35],
    [w / 2 - 0.08, -1.35],
  ] as [number, number][]) {
    const tire = new THREE.Mesh(wheelGeo, mats.tireRubber);
    tire.rotation.z = Math.PI / 2;
    tire.position.set(wx, 0.34, wz);
    group.add(tire);
  }

  return group;
}

/**
 * 19. Street 35 Modular Godot Props Pack (DEWA Substation + Green RTA Solar Meter + Trash Bin + Street 35/26 Signpost)
 */
export function buildStreet35PropsPack(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street35SubstationAndRtaPack';

  const dewa = buildDewaSubstationBox(mats);
  group.add(dewa);

  const meter = buildRtaSolarMeter(mats);
  meter.position.set(-2.2, 0, 2.5);
  group.add(meter);

  const sign = buildStreet35Signpost(mats);
  sign.position.set(2.4, 0, 2.2);
  group.add(sign);

  return group;
}


