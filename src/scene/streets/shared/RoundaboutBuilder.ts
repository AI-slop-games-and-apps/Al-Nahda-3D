import * as THREE from 'three';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import type { EditableRoundaboutSpec } from '../../editor/editorTypes';
import { SURFACE_ELEVATION } from './SurfaceLayering';

/**
 * Builds a single editable 3D roundabout (circulating asphalt ring, lane dashes,
 * curbed inner island, and either 'service' high-mast or 'landscaped' floral centerpiece).
 * All unique geometries are pushed into `ownedGeometries` so live rebuilds never leak GPU memory.
 */
export function buildEditableRoundabout(
  ctx: SceneBuildContext,
  ownedGeometries: THREE.BufferGeometry[],
  rb: EditableRoundaboutSpec,
): THREE.Group {
  const mats = ctx.materials;
  const geo = ctx.geometries;
  const group = new THREE.Group();
  group.name = `Roundabout_${rb.id}`;
  group.position.set(rb.x, rb.elevationY, rb.z);
  group.userData.roundaboutId = rb.id;

  const outerR = Math.max(6, rb.outerRadius);
  const islandR = Math.max(2.2, Math.min(outerR - 2.2, rb.islandRadius));

  // 1. Circulating dark asphalt deck
  const asphaltH = SURFACE_ELEVATION.ROAD_THROUGH_Y - SURFACE_ELEVATION.SLAB_BASE_Y;
  const asphaltGeo = new THREE.CylinderGeometry(outerR, outerR, asphaltH, 40);
  ownedGeometries.push(asphaltGeo);
  const asphalt = new THREE.Mesh(asphaltGeo, mats.asphalt);
  asphalt.position.y = (SURFACE_ELEVATION.ROAD_THROUGH_Y + SURFACE_ELEVATION.SLAB_BASE_Y) * 0.5;
  asphalt.receiveShadow = true;
  group.add(asphalt);

  // 2. White dashed circulating lane markings centered in the annular carriageway
  const dashRadius = (islandR + outerR) * 0.52;
  const dashCount = Math.max(10, Math.round((Math.PI * 2 * dashRadius) / 3.8));
  for (let i = 0; i < dashCount; i++) {
    const a = (i / dashCount) * Math.PI * 2;
    const dash = new THREE.Mesh(geo.box(1.65, 0.016, 0.22), mats.roadMarkingWhite);
    dash.position.set(Math.cos(a) * dashRadius, SURFACE_ELEVATION.MARKING_Y, Math.sin(a) * dashRadius);
    dash.rotation.y = -a + Math.PI / 2;
    group.add(dash);
  }

  // 3. Raised concrete curbstone bounding the central island
  const curbH = SURFACE_ELEVATION.CURB_Y + 0.04 - SURFACE_ELEVATION.SLAB_BASE_Y;
  const curbGeo = new THREE.CylinderGeometry(islandR - 0.12, islandR + 0.14, curbH, 32);
  ownedGeometries.push(curbGeo);
  const curb = new THREE.Mesh(curbGeo, mats.curbstone);
  curb.position.y = (SURFACE_ELEVATION.CURB_Y + 0.04 + SURFACE_ELEVATION.SLAB_BASE_Y) * 0.5;
  curb.receiveShadow = true;
  group.add(curb);

  if (rb.style === 'service') {
    // Amman Service Rd style: interlocking brick apron ring + raised green lawn + trees + 4-arm floodlight mast
    const brickR = Math.max(1.6, islandR - 0.35);
    const brickH = SURFACE_ELEVATION.CURB_Y + 0.05 - SURFACE_ELEVATION.SLAB_BASE_Y;
    const brickGeo = new THREE.CylinderGeometry(brickR, brickR, brickH, 32);
    ownedGeometries.push(brickGeo);
    const brickRing = new THREE.Mesh(brickGeo, mats.brickSidewalk);
    brickRing.position.y = (SURFACE_ELEVATION.CURB_Y + 0.05 + SURFACE_ELEVATION.SLAB_BASE_Y) * 0.5;
    brickRing.receiveShadow = true;
    group.add(brickRing);

    const lawnR = Math.max(1.2, islandR * 0.77);
    const lawnGeo = new THREE.CylinderGeometry(lawnR, lawnR + 0.18, 0.34, 28);
    ownedGeometries.push(lawnGeo);
    const lawn = new THREE.Mesh(lawnGeo, mats.parkEpdmGreen);
    lawn.position.y = 0.19;
    lawn.receiveShadow = true;
    group.add(lawn);

    const scaleRatio = islandR / 6.4;
    const tree1 = ctx.furniture.createParkTree(Math.max(0.8, 1.45 * scaleRatio));
    tree1.position.set(-1.1 * scaleRatio, 0.28, 0.6 * scaleRatio);
    group.add(tree1);

    const tree2 = ctx.furniture.createParkTree(Math.max(0.65, 0.92 * scaleRatio));
    tree2.position.set(1.85 * scaleRatio, 0.26, -1.35 * scaleRatio);
    group.add(tree2);

    const mast = new THREE.Mesh(geo.box(0.32, 11.4, 0.32), mats.darkSteel);
    mast.position.set(0.3, 5.8, -0.3);
    mast.castShadow = true;
    group.add(mast);

    for (let armIdx = 0; armIdx < 4; armIdx++) {
      const angle = (armIdx * Math.PI) / 2 + Math.PI / 4;
      const armGroup = new THREE.Group();
      armGroup.position.set(0.3, 11.2, -0.3);
      armGroup.rotation.y = angle;

      const arm = new THREE.Mesh(geo.box(2.0, 0.12, 0.12), mats.darkSteel);
      arm.position.set(1.0, 0, 0);
      armGroup.add(arm);

      const lamp = new THREE.Mesh(geo.box(0.56, 0.16, 0.32), mats.lampEmissive);
      lamp.position.set(1.95, 0.08, 0);
      armGroup.add(lamp);

      group.add(armGroup);
    }
  } else {
    // 19A St Landscaped style: desert gravel core + circular ornamental hedge + floral tufts + park trees + community sign
    const gravelR = Math.max(1.5, islandR - 0.32);
    const gravelH = SURFACE_ELEVATION.CURB_Y + 0.06 - SURFACE_ELEVATION.SLAB_BASE_Y;
    const gravelGeo = new THREE.CylinderGeometry(gravelR, gravelR, gravelH, 28);
    ownedGeometries.push(gravelGeo);
    const gravel = new THREE.Mesh(gravelGeo, mats.gravelYard);
    gravel.position.y = (SURFACE_ELEVATION.CURB_Y + 0.06 + SURFACE_ELEVATION.SLAB_BASE_Y) * 0.5;
    gravel.receiveShadow = true;
    group.add(gravel);

    const scaleRatio = islandR / 7.6;
    const hedgeR = Math.max(1.1, islandR * 0.74);
    const hedgeGeo = new THREE.TorusGeometry(hedgeR, Math.max(0.28, 0.52 * scaleRatio), 8, 24);
    ownedGeometries.push(hedgeGeo);
    const hedge = new THREE.Mesh(hedgeGeo, mats.treeFoliageLight);
    hedge.rotation.x = Math.PI / 2;
    hedge.scale.set(1, 1, 0.55);
    hedge.position.y = 0.42;
    group.add(hedge);

    const tuftGeo = new THREE.DodecahedronGeometry(Math.max(0.32, 0.62 * scaleRatio), 0);
    ownedGeometries.push(tuftGeo);
    const tuftRingR = islandR * 0.5;
    const tuftCount = 12;
    for (let i = 0; i < tuftCount; i++) {
      const a = (i / tuftCount) * Math.PI * 2;
      const tuft = new THREE.Mesh(
        tuftGeo,
        i % 2 === 0 ? mats.alGurgRoseTerracotta : mats.starResTerracotta,
      );
      tuft.scale.set(1.15, 0.72, 1.15);
      tuft.position.set(Math.cos(a) * tuftRingR, 0.5, Math.sin(a) * tuftRingR);
      group.add(tuft);
    }

    for (const [tx, tz, sc] of [
      [2.1 * scaleRatio, -2.3 * scaleRatio, 0.62],
      [-2.5 * scaleRatio, 1.7 * scaleRatio, 0.56],
    ]) {
      const rbTree = ctx.furniture.createParkTree(sc * Math.max(0.75, scaleRatio));
      rbTree.position.set(tx, 0.22, tz);
      group.add(rbTree);
    }

    const pole = new THREE.Mesh(geo.cylinder(0.045, 0.045, 2.7, 8), mats.chromeTrim);
    pole.position.set(islandR * 0.58, 1.45, -islandR * 0.16);
    group.add(pole);

    const sign = new THREE.Mesh(geo.plane(1.4, 0.52), mats.street26CommunitySign);
    sign.position.set(islandR * 0.58, 2.45, -islandR * 0.16);
    sign.rotation.y = Math.PI / 2;
    group.add(sign);
  }

  return group;
}
