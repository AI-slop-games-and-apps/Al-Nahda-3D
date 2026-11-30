import * as THREE from 'three';
import type { RoadSample } from '../../core/types';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import { sampleStreetCenterline } from '../street1/centerline';
import { sampleEastStreetCenterline, sampleInnerStreetCenterline } from '../street2/centerline';
import { sampleStreet31Centerline } from '../street31/centerline';
import { sampleStreet19ACenterline } from '../street19a/centerline';

/**
 * Generates a ribbon BufferGeometry following a curved street centerline
 * at a given lateral offset range [offsetLeft, offsetRight] and height y.
 */
function createCurvedRibbonGeometry(
  ctx: SceneBuildContext,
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
  return ctx.geometries.trackUnique(geo);
}

/**
 * Generates a vertical curb wall face along any sampled curved street centerline.
 */
function createCurvedCurbGeometry(
  ctx: SceneBuildContext,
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
  return ctx.geometries.trackUnique(geo);
}

/**
 * Builds the continuous Al Nahda 2 road loop, cross streets, divided 19A St boulevard,
 * interlocking brick sidewalks, curbstones, and road markings backed by the shared GeometryPool.
 */
export function buildRoadNetwork(ctx: SceneBuildContext): THREE.Group {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const group = new THREE.Group();
  group.name = 'AlNahdaRoadNetwork';

  const makeBox = (
    w: number,
    h: number,
    d: number,
    mat: THREE.Material,
    x: number,
    y: number,
    z: number,
    castShadow = true,
    receiveShadow = true,
  ): THREE.Mesh => {
    const m = new THREE.Mesh(geo.box(w, h, d), mat);
    m.position.set(x, y, z);
    m.castShadow = castShadow;
    m.receiveShadow = receiveShadow;
    return m;
  };

  // Extended desert/urban ground horizon plane
  const ground = new THREE.Mesh(geo.plane(780, 780), mats.desertGround);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(-20, -0.04, -10);
  ground.receiveShadow = true;
  group.add(ground);

  // Main S-curved 2-lane asphalt street (11.6m wide: -5.8m to +5.8m)
  const mainRoad = new THREE.Mesh(createCurvedRibbonGeometry(ctx, -5.8, 5.8, 0.02, 48), mats.asphalt);
  mainRoad.receiveShadow = true;
  group.add(mainRoad);

  // West interlocking red-brick sidewalk (raised 0.16m)
  const westSidewalk = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -10.4, -5.8, 0.18, 48),
    mats.brickSidewalk,
  );
  westSidewalk.receiveShadow = true;
  group.add(westSidewalk);
  group.add(new THREE.Mesh(createCurvedCurbGeometry(ctx, -5.8, 0.0, 0.18, true, 48), mats.curbstone));

  // East interlocking brick sidewalk / gravel shoulder
  const eastSidewalk = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, 5.8, 10.6, 0.18, 48),
    mats.brickSidewalk,
  );
  eastSidewalk.receiveShadow = true;
  group.add(eastSidewalk);
  group.add(new THREE.Mesh(createCurvedCurbGeometry(ctx, 5.8, 0.0, 0.18, false, 48), mats.curbstone));

  // South East–West Cross Avenue (Street 26)
  const southCross = new THREE.Mesh(geo.plane(370, 12.6), mats.asphalt);
  southCross.rotation.x = -Math.PI / 2;
  southCross.position.set(16, 0.016, 68);
  southCross.receiveShadow = true;
  group.add(southCross);

  // South Avenue raised brick sidewalks (split cleanly at 19A St, Street 31, Street 33 & Street 35 junctions)
  group.add(makeBox(25.0, 0.16, 4.4, mats.brickSidewalk, -88.0, 0.08, 59.5, false, true));
  group.add(makeBox(49.0, 0.16, 4.4, mats.brickSidewalk, -36.5, 0.08, 59.5, false, true));
  group.add(makeBox(51.5, 0.16, 4.4, mats.brickSidewalk, 37.75, 0.08, 59.5, false, true));
  group.add(makeBox(52.0, 0.16, 4.4, mats.brickSidewalk, 108.5, 0.08, 59.5, false, true));
  group.add(makeBox(298, 0.16, 4.4, mats.brickSidewalk, 48.5, 0.08, 76.5, false, true));
  group.add(makeBox(40, 0.16, 4.4, mats.brickSidewalk, -150, 0.08, 76.5, false, true));

  // North Diagonal Avenue (Street 24)
  const street24Group = new THREE.Group();
  street24Group.position.set(52, 0, -58.5);
  street24Group.rotation.y = -0.26;

  street24Group.add(makeBox(274, 0.03, 13.0, mats.asphalt, -33, 0.004, 0, false, true));
  street24Group.add(makeBox(114, 0.015, 0.22, mats.roadMarkingYellow, -96, 0.024, 0, false, false));

  // Yellow hatched no-parking box outside Damas Building West underground garage
  street24Group.add(makeBox(6.8, 0.015, 3.2, mats.roadMarkingYellow, -60, 0.025, 4.6, false, false));
  street24Group.add(makeBox(6.2, 0.016, 2.6, mats.asphalt, -60, 0.026, 4.6, false, false));

  // North curb interlocking brick sidewalk
  street24Group.add(makeBox(238, 0.16, 4.2, mats.brickSidewalk, -31, 0.08, -8.6, false, true));

  // South curb interlocking brick sidewalks split cleanly at Street 33 & 31 St mouths
  street24Group.add(makeBox(118, 0.16, 4.2, mats.brickSidewalk, 28, 0.08, 8.6, false, true));
  street24Group.add(makeBox(50, 0.16, 4.2, mats.brickSidewalk, -70, 0.08, 8.6, false, true));
  street24Group.add(makeBox(44, 0.16, 4.4, mats.brickSidewalk, -128, 0.08, 8.7, false, true));

  // 19A St North Stub perpendicular to Street 24 at u = -160 connecting into the 19A St / Amman St Roundabout
  street24Group.add(makeBox(22.0, 0.032, 92, mats.asphalt, -160, 0.006, -46, false, true));
  street24Group.add(makeBox(2.8, 0.18, 28, mats.brickSidewalk, -160, 0.09, -16, false, true));
  street24Group.add(makeBox(4.0, 0.16, 30, mats.brickSidewalk, -173, 0.08, -17, false, true));
  for (let i = -2; i <= 2; i++) {
    street24Group.add(makeBox(2.4, 0.015, 0.55, mats.roadMarkingWhite, -148.2, 0.026, i * 1.9, false, false));
  }

  // 19A St / Amman St Roundabout (centered at u = -160, v = -48, Capture26 & Capture34)
  const rbU = -160;
  const rbV = -48;
  const rbOuterMesh = new THREE.Mesh(ctx.geometries.cylinder(19.5, 19.5, 0.04, 36), mats.asphalt);
  rbOuterMesh.position.set(rbU, 0.012, rbV);
  rbOuterMesh.receiveShadow = true;
  street24Group.add(rbOuterMesh);

  // White dashed circular lane markings inside roundabout
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    const dash = makeBox(2.2, 0.016, 0.24, mats.roadMarkingWhite, rbU + Math.cos(a) * 13.6, 0.034, rbV + Math.sin(a) * 13.6, false, false);
    dash.rotation.y = -a + Math.PI / 2;
    street24Group.add(dash);
  }

  // Raised circular central island with interlocking brick apron, lush grass/mulch mound, tree & multi-arm black lamp
  const rbCurb = new THREE.Mesh(ctx.geometries.cylinder(8.6, 8.9, 0.24, 32), mats.brickSidewalk);
  rbCurb.position.set(rbU, 0.12, rbV);
  rbCurb.receiveShadow = true;
  street24Group.add(rbCurb);

  const rbLawn = new THREE.Mesh(ctx.geometries.cylinder(7.4, 7.6, 0.34, 28), mats.parkEpdmGreen);
  rbLawn.position.set(rbU, 0.19, rbV);
  rbLawn.receiveShadow = true;
  street24Group.add(rbLawn);

  const rbTree = ctx.furniture.createParkTree(1.85);
  rbTree.position.set(rbU - 1.4, 0.28, rbV + 0.8);
  street24Group.add(rbTree);

  const rbBush = ctx.furniture.createParkTree(1.05);
  rbBush.position.set(rbU + 2.6, 0.26, rbV - 1.8);
  street24Group.add(rbBush);

  // Quad-arm black roundabout lighting mast in central island (Capture26 & Capture27)
  street24Group.add(makeBox(0.32, 11.4, 0.32, mats.darkSteel, rbU + 0.4, 5.8, rbV - 0.4, true, false));
  for (let armIdx = 0; armIdx < 4; armIdx++) {
    const angle = (armIdx * Math.PI) / 2 + Math.PI / 4;
    const armGroup = new THREE.Group();
    armGroup.position.set(rbU + 0.4, 11.2, rbV - 0.4);
    armGroup.rotation.y = angle;
    armGroup.add(makeBox(2.2, 0.12, 0.12, mats.darkSteel, 1.1, 0.0, 0, false, false));
    armGroup.add(makeBox(0.58, 0.16, 0.34, mats.lampEmissive, 2.15, 0.08, 0, false, false));
    street24Group.add(armGroup);
  }

  // Real Amman St (D97) multi-lane dual carriageway running parallel along the north edge (v = -56, u = -310..+180)
  street24Group.add(makeBox(490, 0.032, 20.0, mats.asphalt, -65, 0.008, -56, false, true));
  // Central median split cleanly around the 19A St Roundabout
  street24Group.add(makeBox(304, 0.18, 2.4, mats.brickSidewalk, 12, 0.09, -56, false, true));
  street24Group.add(makeBox(126, 0.18, 2.4, mats.brickSidewalk, -246, 0.09, -56, false, true));
  // South interlocking brick promenade sidewalk & dusty sandy frontage apron along Amman St buildings (Capture25, 28, 30, 31)
  street24Group.add(makeBox(314, 0.16, 3.6, mats.brickSidewalk, 16, 0.08, -44.2, false, true));
  street24Group.add(makeBox(132, 0.16, 3.6, mats.brickSidewalk, -244, 0.08, -44.2, false, true));
  street24Group.add(makeBox(460, 0.06, 14.0, mats.gravelYard, -62, 0.03, -36.0, false, true));
  // White lane dashes & zebra edge markings along Amman St (Capture25 foreground!)
  for (let u = -296; u <= 168; u += 10) {
    if (Math.abs(u - rbU) < 22) continue;
    street24Group.add(makeBox(4.2, 0.015, 0.22, mats.roadMarkingWhite, u, 0.028, -50.8, false, false));
    street24Group.add(makeBox(4.2, 0.015, 0.22, mats.roadMarkingWhite, u, 0.028, -61.2, false, false));
  }
  for (let u = -265; u <= -195; u += 2.2) {
    const stripe = makeBox(0.75, 0.016, 2.6, mats.roadMarkingWhite, u, 0.029, -47.2, false, false);
    stripe.rotation.y = 0.28;
    street24Group.add(stripe);
  }
  // Yellow continuous shoulder line along Amman St south curb
  street24Group.add(makeBox(480, 0.015, 0.24, mats.roadMarkingYellow, -65, 0.028, -46.1, false, false));

  group.add(street24Group);

  // Street 2 East Street Curved Avenue
  const eastRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -6.0, 6.0, 0.022, 40, sampleEastStreetCenterline),
    mats.asphalt,
  );
  eastRoad.receiveShadow = true;
  group.add(eastRoad);

  const eastOuterWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -10.4, -6.0, 0.18, 40, sampleEastStreetCenterline),
    mats.brickSidewalk,
  );
  eastOuterWalk.receiveShadow = true;
  group.add(eastOuterWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(ctx, -6.0, 0.0, 0.18, true, 40, sampleEastStreetCenterline),
      mats.curbstone,
    ),
  );

  const eastInnerWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, 6.0, 10.4, 0.18, 40, sampleEastStreetCenterline),
    mats.brickSidewalk,
  );
  eastInnerWalk.receiveShadow = true;
  group.add(eastInnerWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(ctx, 6.0, 0.0, 0.18, false, 40, sampleEastStreetCenterline),
      mats.curbstone,
    ),
  );

  // Street 35 Continuous Curved Connector
  const innerRoad = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -5.2, 5.2, 0.023, 38, sampleInnerStreetCenterline),
    mats.asphalt,
  );
  innerRoad.receiveShadow = true;
  group.add(innerRoad);

  const sampleInnerTrimmed = (u: number) => sampleInnerStreetCenterline(0.07 + u * 0.85);
  const innerWestWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, 5.2, 8.6, 0.18, 34, sampleInnerTrimmed),
    mats.brickSidewalk,
  );
  innerWestWalk.receiveShadow = true;
  group.add(innerWestWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(ctx, 5.2, 0.0, 0.18, false, 34, sampleInnerTrimmed),
      mats.curbstone,
    ),
  );

  // East parking apron + sidewalk along Carmel School west wall
  const innerEastParking = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -9.6, -5.2, 0.024, 34, sampleInnerTrimmed),
    mats.asphalt,
  );
  innerEastParking.receiveShadow = true;
  group.add(innerEastParking);
  const innerEastWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -12.4, -9.6, 0.18, 34, sampleInnerTrimmed),
    mats.brickSidewalk,
  );
  innerEastWalk.receiveShadow = true;
  group.add(innerEastWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(ctx, -9.6, 0.0, 0.18, true, 34, sampleInnerTrimmed),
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

  // Curved SW red-brick corner apron & semicircular dry-sand tree planter bed at Street 35 / South Avenue junction
  const cornerApron = new THREE.Mesh(geo.cylinder(8.2, 8.4, 0.18, 20), mats.brickSidewalk);
  cornerApron.position.set(61.5, 0.09, 55.5);
  cornerApron.receiveShadow = true;
  group.add(cornerApron);
  const cornerSandBed = new THREE.Mesh(geo.cylinder(5.6, 5.8, 0.21, 18), mats.gravelYard);
  cornerSandBed.position.set(61.5, 0.105, 55.5);
  cornerSandBed.receiveShadow = true;
  group.add(cornerSandBed);

  // Open space immediately East of Al Noor Building 2
  const openSpacePlaza = makeBox(28, 0.1, 14, mats.parkGreyPaver, 102.5, 0.04, -55.5, false, true);
  openSpacePlaza.rotation.y = -0.26;
  group.add(openSpacePlaza);

  const openSpaceSand = makeBox(28, 0.08, 30, mats.gravelYard, 97.5, 0.03, -76.5, false, true);
  openSpaceSand.rotation.y = -0.26;
  group.add(openSpaceSand);

  // Street 31 Continuous Curved Corridor Behind Hilly Tower
  const street31Road = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -4.8, 4.8, 0.024, 46, sampleStreet31Centerline),
    mats.asphalt,
  );
  street31Road.receiveShadow = true;
  group.add(street31Road);

  const sampleStreet31Trimmed = (u: number) => sampleStreet31Centerline(0.075 + u * 0.85);
  const s31EastWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -8.4, -4.8, 0.18, 42, sampleStreet31Trimmed),
    mats.brickSidewalk,
  );
  s31EastWalk.receiveShadow = true;
  group.add(s31EastWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(ctx, -4.8, 0.0, 0.18, true, 42, sampleStreet31Trimmed),
      mats.blackWhiteCurb,
    ),
  );

  const s31WestWalk = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, 4.8, 8.4, 0.18, 42, sampleStreet31Trimmed),
    mats.brickSidewalk,
  );
  s31WestWalk.receiveShadow = true;
  group.add(s31WestWalk);
  group.add(
    new THREE.Mesh(
      createCurvedCurbGeometry(ctx, 4.8, 0.0, 0.18, false, 42, sampleStreet31Trimmed),
      mats.blackWhiteCurb,
    ),
  );

  for (let i = 1; i < 13; i++) {
    const t = 0.08 + (i / 14) * 0.72;
    const p = sampleStreet31Centerline(t);
    const dash = makeBox(0.16, 0.015, 3.0, mats.roadMarkingWhite, p.x, 0.036, p.z, false, false);
    dash.rotation.y = p.angleY;
    group.add(dash);
  }
  group.add(makeBox(0.18, 0.016, 16.5, mats.roadMarkingYellow, -68.4, 0.038, 53.5, false, false));

  const ahmadCornerApron = new THREE.Mesh(geo.cylinder(4.2, 4.4, 0.18, 18), mats.brickSidewalk);
  ahmadCornerApron.position.set(-59.5, 0.09, 58.2);
  ahmadCornerApron.receiveShadow = true;
  group.add(ahmadCornerApron);

  // 19A St Divided Boulevard
  const s19aAsphalt = new THREE.Mesh(
    createCurvedRibbonGeometry(ctx, -10.0, 10.0, 0.025, 58, sampleStreet19ACenterline),
    mats.asphalt,
  );
  s19aAsphalt.receiveShadow = true;
  group.add(s19aAsphalt);

  const s19aRanges: [number, number][] = [
    [0.045, 0.688],
    [0.748, 1.0],
  ];
  for (const [t0, t1] of s19aRanges) {
    const segSampler = (u: number) => sampleStreet19ACenterline(t0 + u * (t1 - t0));
    const segs = Math.max(18, Math.round((t1 - t0) * 56));

    const medianSand = new THREE.Mesh(
      createCurvedRibbonGeometry(ctx, -2.1, 2.1, 0.2, segs, segSampler),
      mats.gravelYard,
    );
    medianSand.receiveShadow = true;
    group.add(medianSand);
    group.add(
      new THREE.Mesh(
        createCurvedRibbonGeometry(ctx, -2.1, -1.65, 0.208, segs, segSampler),
        mats.treeFoliageLight,
      ),
    );
    group.add(
      new THREE.Mesh(
        createCurvedRibbonGeometry(ctx, 1.65, 2.1, 0.208, segs, segSampler),
        mats.treeFoliageLight,
      ),
    );
    group.add(new THREE.Mesh(createCurvedCurbGeometry(ctx, -2.1, 0.0, 0.2, false, segs, segSampler), mats.curbstone));
    group.add(new THREE.Mesh(createCurvedCurbGeometry(ctx, 2.1, 0.0, 0.2, true, segs, segSampler), mats.curbstone));

    const westWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(ctx, 10.0, 14.6, 0.18, segs, segSampler),
      mats.brickSidewalk,
    );
    westWalk.receiveShadow = true;
    group.add(westWalk);
    group.add(
      new THREE.Mesh(createCurvedCurbGeometry(ctx, 10.0, 0.0, 0.18, false, segs, segSampler), mats.curbstone),
    );
  }

  const s19aEastWalkRanges: [number, number][] = [
    [0.045, 0.27],
    [0.355, 0.688],
    [0.748, 0.952],
  ];
  for (const [t0, t1] of s19aEastWalkRanges) {
    const segSampler = (u: number) => sampleStreet19ACenterline(t0 + u * (t1 - t0));
    const segs = Math.max(14, Math.round((t1 - t0) * 56));
    const eastWalk = new THREE.Mesh(
      createCurvedRibbonGeometry(ctx, -14.6, -10.0, 0.18, segs, segSampler),
      mats.brickSidewalk,
    );
    eastWalk.receiveShadow = true;
    group.add(eastWalk);
    group.add(
      new THREE.Mesh(createCurvedCurbGeometry(ctx, -10.0, 0.0, 0.18, true, segs, segSampler), mats.blackWhiteCurb),
    );
  }

  // Wide Open Unpaved Gravel / Dirt Parking Lot between 19A St and Street 31
  group.add(makeBox(35.0, 0.12, 18.8, mats.gravelYard, -80.8, 0.05, -27.5, false, true));
  group.add(makeBox(1.85, 0.24, 3.2, mats.curbstone, -96.5, 0.12, -28.0, false, true));
  group.add(makeBox(1.35, 0.26, 2.5, mats.brickSidewalk, -96.5, 0.13, -28.0, false, true));

  // Wide red-brick pedestrian forecourt plaza outside Apricot-Peach Curved Building & Nahda Gardens corner
  group.add(makeBox(11.5, 0.18, 35.0, mats.brickSidewalk, -98.5, 0.09, 42.0, false, true));

  // Dashed white lane dividers in both 19A St carriageways
  for (let i = 1; i < 24; i++) {
    const t = 0.05 + (i / 25) * 0.92;
    if (t > 0.68 && t < 0.755) continue;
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

  // 19A St South Extension (Street 25 -> Park View -> Cream Curved -> Red-Wing -> Yellow -> Nawaes Market / 32 St)
  const s19aSouthRoad = new THREE.Mesh(geo.plane(20.0, 158.5), mats.asphalt);
  s19aSouthRoad.rotation.x = -Math.PI / 2;
  s19aSouthRoad.position.set(-114.5, 0.024, 230.75);
  s19aSouthRoad.receiveShadow = true;
  group.add(s19aSouthRoad);

  group.add(makeBox(4.2, 0.2, 123.5, mats.gravelYard, -114.5, 0.1, 213.75, false, true));
  group.add(makeBox(0.45, 0.21, 123.5, mats.treeFoliageLight, -112.6, 0.105, 213.75, false, true));
  group.add(makeBox(0.45, 0.21, 123.5, mats.treeFoliageLight, -116.4, 0.105, 213.75, false, true));
  group.add(makeBox(0.18, 0.22, 123.5, mats.curbstone, -112.35, 0.11, 213.75, false, true));
  group.add(makeBox(0.18, 0.22, 123.5, mats.curbstone, -116.65, 0.11, 213.75, false, true));

  group.add(makeBox(5.2, 0.18, 125.5, mats.brickSidewalk, -101.9, 0.09, 213.75, false, true));
  group.add(makeBox(0.24, 0.2, 125.5, mats.blackWhiteCurb, -104.5, 0.1, 213.75, false, true));
  group.add(makeBox(5.2, 0.18, 124.5, mats.brickSidewalk, -127.1, 0.09, 214.25, false, true));
  group.add(makeBox(0.24, 0.2, 124.5, mats.curbstone, -124.5, 0.1, 214.25, false, true));

  // Street 25 Cross-Street branching East between Al Manara Residence & Park View Restaurant
  const street25Asphalt = new THREE.Mesh(geo.plane(60.0, 11.0), mats.asphalt);
  street25Asphalt.rotation.x = -Math.PI / 2;
  street25Asphalt.position.set(-76.0, 0.02, 145.5);
  street25Asphalt.receiveShadow = true;
  group.add(street25Asphalt);
  group.add(makeBox(52.0, 0.014, 0.18, mats.roadMarkingYellow, -74.0, 0.032, 145.5, false, false));
  group.add(makeBox(15.0, 0.18, 10.6, mats.brickSidewalk, -96.5, 0.09, 134.8, false, true));
  group.add(makeBox(36.0, 0.18, 2.4, mats.brickSidewalk, -72.0, 0.09, 139.0, false, true));
  group.add(makeBox(15.0, 0.18, 10.6, mats.brickSidewalk, -96.5, 0.09, 156.2, false, true));
  group.add(makeBox(36.0, 0.18, 2.4, mats.brickSidewalk, -72.0, 0.09, 152.0, false, true));

  // Zebra Pedestrian Crosswalk & Yellow Hatched Box Junction at z = 205.5
  for (let cz = 203.2; cz <= 207.8; cz += 1.05) {
    group.add(makeBox(3.2, 0.016, 0.45, mats.roadMarkingWhite, -108.4, 0.036, cz, false, false));
  }
  group.add(makeBox(7.2, 0.015, 4.2, mats.roadMarkingYellow, -108.4, 0.032, 200.5, false, false));
  group.add(makeBox(6.6, 0.016, 3.6, mats.asphalt, -108.4, 0.034, 200.5, false, false));

  // 32 Street Wide Sweeping Intersection south of Nawaes Market Tower
  const street32Asphalt = new THREE.Mesh(geo.plane(142.0, 17.5), mats.asphalt);
  street32Asphalt.rotation.x = -Math.PI / 2;
  street32Asphalt.position.set(-96.0, 0.022, 285.75);
  street32Asphalt.receiveShadow = true;
  group.add(street32Asphalt);
  for (let cx = -111.5; cx <= -105.2; cx += 1.25) {
    group.add(makeBox(0.55, 0.016, 3.4, mats.roadMarkingWhite, cx, 0.036, 276.2, false, false));
  }
  for (let lz = 158; lz <= 268; lz += 10.5) {
    if (lz > 197 && lz < 211) continue;
    group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, -108.4, 0.036, lz, false, false));
    group.add(makeBox(0.16, 0.015, 3.2, mats.roadMarkingWhite, -120.6, 0.036, lz, false, false));
  }
  for (let sx = -158; sx <= -34; sx += 10.0) {
    if (sx > -125 && sx < -104) continue;
    group.add(makeBox(3.6, 0.015, 0.18, mats.roadMarkingWhite, sx, 0.036, 285.75, false, false));
  }

  // Dashed lane center markings along South Avenue & East Street
  for (let sx = -148; sx <= 148; sx += 9.5) {
    if (sx > -126 && sx < -102) continue;
    group.add(makeBox(3.8, 0.015, 0.16, mats.roadMarkingWhite, sx, 0.03, 68, false, false));
  }
  for (let ez = -14; ez <= 56; ez += 9.0) {
    group.add(makeBox(0.16, 0.015, 3.6, mats.roadMarkingWhite, 138, 0.032, ez, false, false));
  }

  // Wide paved forecourt in front of Palm Valley Restaurant & Al Nahda Mosque
  group.add(makeBox(22.0, 0.16, 28.0, mats.brickSidewalk, 16.5, 0.08, 44, false, true));

  // Low cream stone park perimeter wall
  group.add(makeBox(0.45, 1.35, 16.0, mats.compoundWallConcrete, 13.5, 0.68, 22));
  group.add(makeBox(22.0, 1.35, 0.45, mats.compoundWallConcrete, 24.5, 0.68, 30));

  // South Junction dashed crosswalk bars & metal manhole cover
  for (let cx = -4.6; cx <= 4.6; cx += 1.4) {
    group.add(makeBox(0.75, 0.015, 1.8, mats.roadMarkingWhite, cx, 0.032, 60.5, false, false));
  }
  group.add(makeBox(1.1, 0.02, 1.1, mats.darkSteel, 0.2, 0.03, 59.0, false, false));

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
