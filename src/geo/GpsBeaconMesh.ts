import * as THREE from 'three';
import type { CompassLockMode, GpsMappingKind, GpsTransportMode } from './liveGpsMath';

export interface LiveGpsViewportState {
  enabled: boolean;
  transportMode: GpsTransportMode;
  compassLock: CompassLockMode;
  mappingKind: GpsMappingKind;
  hasFix: boolean;
  /** Increments on each new GPS fix to trigger on-demand render wakeups */
  fixSeq: number;
  targetX: number;
  targetZ: number;
  accuracyMeters: number;
  speedMps: number;
  compassBearingDeg: number | null;
  courseHeadingDeg: number | null;
  /** Non-null while building an on-the-fly 3D OpenStreetMap mini-world for an unmodeled GPS location */
  osmLoadingLabel?: string | null;
}

export const DEFAULT_LIVE_GPS_VIEWPORT_STATE: LiveGpsViewportState = {
  enabled: false,
  transportMode: 'walk',
  compassLock: 'heading',
  mappingKind: 'georeferenced',
  hasFix: false,
  fixSeq: 0,
  targetX: 0,
  targetZ: 0,
  accuracyMeters: 10,
  speedMps: 0,
  compassBearingDeg: null,
  courseHeadingDeg: null,
  osmLoadingLabel: null,
};

export interface GpsBeaconHandle {
  group: THREE.Group;
  update: (x: number, y: number, z: number, headingYaw: number, accuracyMeters: number, visible: boolean) => void;
  dispose: () => void;
}

/**
 * Builds a lightweight ground-projected GPS accuracy halo + forward heading cone
 * shared by both Al Nahda 2 (StreetViewport) and Ettumanoor (TerrainWorldViewport).
 */
export function createGpsBeaconMesh(): GpsBeaconHandle {
  const group = new THREE.Group();
  group.name = 'LiveGpsAccuracyBeacon';
  group.visible = false;

  // Translucent accuracy fill disc (scaled dynamically to GPS accuracy radius)
  const fillGeo = new THREE.CircleGeometry(1, 36);
  fillGeo.rotateX(-Math.PI / 2);
  const fillMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.13,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -4,
  });
  const fillMesh = new THREE.Mesh(fillGeo, fillMat);

  // Crisp outer accuracy perimeter ring
  const outerRingGeo = new THREE.RingGeometry(0.95, 1.0, 40);
  outerRingGeo.rotateX(-Math.PI / 2);
  const outerRingMat = new THREE.MeshBasicMaterial({
    color: 0x0ea5e9,
    transparent: true,
    opacity: 0.45,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -3,
    polygonOffsetUnits: -5,
  });
  const outerRingMesh = new THREE.Mesh(outerRingGeo, outerRingMat);

  // Forward heading wedge (+Z in local rig coordinates = facing yaw)
  const coneGeo = new THREE.CircleGeometry(2.4, 18, Math.PI * 0.5 - 0.38, 0.76);
  coneGeo.rotateX(Math.PI / 2);
  const coneMat = new THREE.MeshBasicMaterial({
    color: 0x38bdf8,
    transparent: true,
    opacity: 0.32,
    side: THREE.DoubleSide,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -6,
  });
  const coneMesh = new THREE.Mesh(coneGeo, coneMat);
  coneMesh.position.y = 0.02;

  group.add(fillMesh, outerRingMesh, coneMesh);

  return {
    group,
    update: (x, y, z, headingYaw, accuracyMeters, visible) => {
      group.visible = visible;
      if (!visible) return;
      group.position.set(x, y + 0.045, z);
      const r = Math.max(1.8, Math.min(26, accuracyMeters));
      fillMesh.scale.set(r, 1, r);
      outerRingMesh.scale.set(r, 1, r);
      coneMesh.rotation.y = headingYaw;
    },
    dispose: () => {
      fillGeo.dispose();
      fillMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      coneGeo.dispose();
      coneMat.dispose();
    },
  };
}
