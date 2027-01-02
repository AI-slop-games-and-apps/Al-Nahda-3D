import { worldToGeo, type GeoOrigin } from './geoProjection';
import type {
  EditableObjectDescriptor,
  ObjectTransformOverride,
  SceneEditorState,
} from './editorTypes';

export interface CarTransformSnapshot {
  x: number;
  y: number;
  z: number;
  rotationY: number;
  headingDeg: number;
}

export interface RepositionedCarEntry {
  id: string;
  name: string;
  sourceAssetId: string | null;
  vehicleSlot: string | null;
  from: CarTransformSnapshot;
  to: CarTransformSnapshot;
  geo: { lat: number; lng: number; elevation: number };
}

export interface DeletedCarEntry {
  id: string;
  name: string;
  sourceAssetId: string | null;
  vehicleSlot: string | null;
  defaultTransform: CarTransformSnapshot;
  geo: { lat: number; lng: number; elevation: number };
}

export interface CarEditsExportPayload {
  version: 1;
  kind: 'al_nahda_car_edits';
  exportedAt: string;
  geoOrigin: GeoOrigin;
  summary: {
    totalCarsInScene: number;
    repositionedCount: number;
    deletedCount: number;
  };
  repositionedCars: RepositionedCarEntry[];
  deletedCars: DeletedCarEntry[];
  /**
   * Standard editor override map for all edited/deleted cars so this file can
   * also be loaded directly back into the Scene Editor via "Load".
   */
  objectTransforms: Record<string, ObjectTransformOverride>;
}

const EPSILON = 1e-4;

function roundNum(value: number, decimals: number): number {
  const factor = 10 ** decimals;
  return Math.round(value * factor) / factor;
}

function normalizeHeadingDeg(rad: number): number {
  let deg = (rad * 180) / Math.PI;
  deg = ((deg + 180) % 360 + 360) % 360 - 180;
  return roundNum(deg, 1);
}

function toSnapshot(tf: ObjectTransformOverride): CarTransformSnapshot {
  return {
    x: roundNum(tf.x, 3),
    y: roundNum(tf.y, 3),
    z: roundNum(tf.z, 3),
    rotationY: roundNum(tf.rotationY, 4),
    headingDeg: normalizeHeadingDeg(tf.rotationY),
  };
}

export function isTransformEffectivelyChanged(
  a: ObjectTransformOverride,
  b: ObjectTransformOverride,
): boolean {
  if (Boolean(a.deleted) !== Boolean(b.deleted)) return true;
  return (
    Math.abs(a.x - b.x) > EPSILON ||
    Math.abs(a.y - b.y) > EPSILON ||
    Math.abs(a.z - b.z) > EPSILON ||
    Math.abs(a.rotationY - b.rotationY) > EPSILON
  );
}

/**
 * Extracts a clean world-space Y yaw angle (radians) from a 3D world forward vector
 * `(fwdX, fwdZ)` produced by transforming local `(0, 0, 1)` through `matrixWorld`.
 * Avoids Three.js `Euler('XYZ')` gimbal flips (`x = π, z = π`) when reparenting
 * nested cars out of rotated building groups.
 */
export function extractWorldYawRad(fwdX: number, fwdZ: number): number {
  if (Math.abs(fwdX) < 1e-9 && Math.abs(fwdZ) < 1e-9) return 0;
  return Math.atan2(fwdX, fwdZ);
}

/**
 * Builds a clean, self-contained JSON payload containing only repositioned and
 * deleted vehicles (with both world meter coordinates and GPS coordinates), plus
 * an import-compatible `objectTransforms` block.
 */
export function buildCarEditsJsonPayload(
  editorState: Pick<SceneEditorState, 'geoOrigin' | 'objectTransforms'>,
  editableDescriptors: readonly EditableObjectDescriptor[],
  exportedAt = new Date().toISOString(),
): CarEditsExportPayload {
  const carDescriptors = editableDescriptors.filter((d) => d.kind === 'vehicle');
  const carById = new Map<string, EditableObjectDescriptor>();
  for (const desc of carDescriptors) {
    carById.set(desc.id, desc);
  }

  const repositionedCars: RepositionedCarEntry[] = [];
  const deletedCars: DeletedCarEntry[] = [];
  const carObjectTransforms: Record<string, ObjectTransformOverride> = {};

  for (const [id, ov] of Object.entries(editorState.objectTransforms)) {
    const desc = carById.get(id);
    if (!desc) continue;
    if (!isTransformEffectivelyChanged(ov, desc.defaultTransform)) continue;

    carObjectTransforms[id] = {
      x: roundNum(ov.x, 3),
      y: roundNum(ov.y, 3),
      z: roundNum(ov.z, 3),
      rotationY: roundNum(ov.rotationY, 4),
      ...(ov.deleted ? { deleted: true } : {}),
    };

    if (ov.deleted) {
      deletedCars.push({
        id,
        name: desc.name,
        sourceAssetId: desc.sourceAssetId ?? null,
        vehicleSlot: desc.vehicleSlot ?? null,
        defaultTransform: toSnapshot(desc.defaultTransform),
        geo: worldToGeo(desc.defaultTransform, editorState.geoOrigin),
      });
    } else {
      repositionedCars.push({
        id,
        name: desc.name,
        sourceAssetId: desc.sourceAssetId ?? null,
        vehicleSlot: desc.vehicleSlot ?? null,
        from: toSnapshot(desc.defaultTransform),
        to: toSnapshot(ov),
        geo: worldToGeo(ov, editorState.geoOrigin),
      });
    }
  }

  return {
    version: 1,
    kind: 'al_nahda_car_edits',
    exportedAt,
    geoOrigin: { ...editorState.geoOrigin },
    summary: {
      totalCarsInScene: carDescriptors.length,
      repositionedCount: repositionedCars.length,
      deletedCount: deletedCars.length,
    },
    repositionedCars,
    deletedCars,
    objectTransforms: carObjectTransforms,
  };
}
