import * as THREE from 'three';
import type { SceneBuildContext } from '../../core/SceneBuildContext';
import type { SceneLayerGroups } from '../../core/types';
import { StreetRegistry } from '../../core/StreetRegistry';
import { mergeStaticMeshesByMaterial } from '../../core/MeshOptimizer';
import { SURFACE_ELEVATION, SURFACE_Y_INDEX } from './SurfaceLayering';
import { computeOrientedBoxOsmRoadClearance } from './OsmAlNahdaRoadSpec';

/**
 * Generates realistic Dubai plot forecourts, curbed interlocking-brick aprons, and roadside
 * setback parking bays around every true-meter Al Nahda 2 landmark building.
 *
 * All ground slabs sit cleanly at `y = -0.025..-0.012` — proudly above desert horizon sand
 * (`SAND_Y = -0.22`) while staying safely beneath asphalt roads (`ROAD_BASE_Y = 0.024`) and
 * raised brick sidewalks (`SIDEWALK_Y = 0.22`), guaranteeing zero road clipping or Z-fighting.
 * Static forecourt meshes are merged by material into minimal draw calls.
 */
export function buildDubaiSetbackForecourts(
  ctx: SceneBuildContext,
  layers: SceneLayerGroups,
): void {
  const mats = ctx.materials;
  const forecourtGroup = new THREE.Group();
  forecourtGroup.name = 'DubaiSetbackForecourts';

  const slabTopY = -0.022;
  const slabThickness = 0.18;
  const slabCenterY = slabTopY - slabThickness * 0.5;
  const bayTopY = -0.014;
  const lineTopY = -0.01;

  const skipIds = new Set<string>([
    'neighborhood_filler_blocks',
    'street24_19a_junction_block',
    'al_nahda_community_park',
    'rta_paid_parking_plaza',
    'street_road_network',
  ]);

  const buildings = StreetRegistry.getAllBuildings();
  for (const building of buildings) {
    const meta = building.getWorldMeta();
    if (meta.category !== 'building' || skipIds.has(meta.id)) continue;

    // Clamp interlocking-brick apron margin so setback curbs stay cleanly clear of nearby OSM roads
    const roadClear = computeOrientedBoxOsmRoadClearance(
      meta.position.x,
      meta.position.z,
      meta.bounds.x,
      meta.bounds.z,
      meta.rotationY,
    ).minClearance;
    const padEachSide = Math.max(0.8, Math.min(4.2, roadClear - 1.2));
    const apronW = Math.min(130, meta.bounds.x + padEachSide * 2);
    const apronD = Math.min(130, meta.bounds.z + padEachSide * 2);

    const plotGroup = new THREE.Group();
    plotGroup.position.set(meta.position.x, 0, meta.position.z);
    plotGroup.rotation.y = meta.rotationY;

    const brickGeo = ctx.geometries.trackUnique(new THREE.BoxGeometry(apronW, slabThickness, apronD));
    const bPos = brickGeo.getAttribute('position');
    const bNorm = brickGeo.getAttribute('normal');
    const bUv = brickGeo.getAttribute('uv');
    if (bPos && bNorm && bUv) {
      for (let i = 0; i < bPos.count; i++) {
        if (Math.abs(bNorm.getY(i)) > 0.5) {
          bUv.setXY(i, (bPos.getX(i) + apronW * 0.5) / 3.0, (bPos.getZ(i) + apronD * 0.5) / 33.0);
        } else {
          bUv.setXY(i, (bPos.getX(i) + bPos.getZ(i)) / 3.0, (bPos.getY(i) + slabThickness * 0.5) / 2.2);
        }
      }
      bUv.needsUpdate = true;
    }

    const brickPad = new THREE.Mesh(brickGeo, mats.brickSidewalk);
    brickPad.position.set(0, slabCenterY, 0);
    brickPad.receiveShadow = true;
    brickPad.castShadow = false;
    plotGroup.add(brickPad);

    // Subtle concrete plot curb border framing the outer setback perimeter
    const borderH = 0.04;
    const borderT = 0.36;
    const borderY = slabTopY + borderH * 0.25;
    for (const sz of [-apronD * 0.5, apronD * 0.5]) {
      const curb = new THREE.Mesh(
        ctx.geometries.box(apronW + borderT, borderH, borderT),
        mats.curbstone,
      );
      curb.position.set(0, borderY, sz);
      curb.receiveShadow = true;
      plotGroup.add(curb);
    }
    for (const sx of [-apronW * 0.5, apronW * 0.5]) {
      const curb = new THREE.Mesh(
        ctx.geometries.box(borderT, borderH, apronD),
        mats.curbstone,
      );
      curb.position.set(sx, borderY, 0);
      curb.receiveShadow = true;
      plotGroup.add(curb);
    }

    // Add paved asphalt setback parking bay + white stall markings along the wider side setback
    // of mid/large towers ONLY when there is generous setback clearance from adjacent roads
    if (
      meta.bounds.x >= 16 &&
      meta.bounds.z >= 14 &&
      roadClear >= 7.5 &&
      meta.id !== 'street24_twin_podium_towers'
    ) {
      const bayW = Math.min(20, meta.bounds.x * 0.72);
      const bayD = 5.4;
      const bayOffsetZ = meta.bounds.z * 0.5 + 3.4;

      const bayPad = new THREE.Mesh(
        ctx.geometries.box(bayW, 0.016, bayD),
        mats.asphalt,
      );
      bayPad.position.set(0, bayTopY, bayOffsetZ);
      bayPad.receiveShadow = true;
      plotGroup.add(bayPad);

      const stallCount = Math.max(3, Math.floor(bayW / 2.8));
      const stallStep = bayW / stallCount;
      for (let i = 1; i < stallCount; i++) {
        const lx = -bayW * 0.5 + i * stallStep;
        const stripe = new THREE.Mesh(
          ctx.geometries.box(0.14, 0.008, bayD - 0.6),
          mats.roadMarkingWhite,
        );
        stripe.position.set(lx, lineTopY, bayOffsetZ);
        plotGroup.add(stripe);
      }
    }

    forecourtGroup.add(plotGroup);
  }

  // Merge all static setback pads, curbs, and stall lines by material into 3–4 batched draw calls
  mergeStaticMeshesByMaterial(
    forecourtGroup,
    (geo) => ctx.geometries.trackUnique(geo),
    { smallShadowVolumeThreshold: 0.12 },
  );

  forecourtGroup.traverse((obj) => {
    if ((obj as THREE.Mesh).isMesh) {
      obj.renderOrder = SURFACE_Y_INDEX.SAND;
      obj.castShadow = false;
      obj.receiveShadow = true;
    }
  });

  // Ground forecourt group explicitly under infrastructure (never raycasted as individual props)
  forecourtGroup.position.y = Math.max(0, SURFACE_ELEVATION.SAND_Y * 0);
  forecourtGroup.userData.assetId = 'street_road_network';
  layers.infrastructure.add(forecourtGroup);
}
