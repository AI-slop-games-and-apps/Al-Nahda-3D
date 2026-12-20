import * as THREE from 'three';
import { GeometryPool } from '../core/GeometryPool';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { VehicleFactory, type VehicleVariant } from '../kits/VehicleFactory';
import { modeToGlbTier, type CarGlbLibrary, type VehicleModelMode } from '../kits/CarGlbLibrary';
import type { TrafficAgentState, TrafficSimulator, TrafficVehicleKind } from './TrafficSimulator';

interface RenderedTrafficVehicle {
  readonly id: number;
  readonly kind: TrafficVehicleKind;
  readonly isBus: boolean;
  readonly root: THREE.Group;
  wheels: THREE.Object3D[];
  readonly brakeGlow: THREE.Mesh;
  readonly headlightBeams: THREE.Group;
  readonly brakeOffset: THREE.Vector3;
  readonly brakeScale: THREE.Vector3;
  readonly beamOffset: THREE.Vector3;
  readonly beamScale: THREE.Vector3;
}

interface BodyInstanceEntry {
  readonly agentIndex: number;
}

interface WheelInstanceEntry {
  readonly agentIndex: number;
  readonly wx: number;
  readonly wy: number;
  readonly wz: number;
}

interface InstancedPartBucket {
  readonly mesh: THREE.InstancedMesh;
  readonly bodyEntries: BodyInstanceEntry[];
  readonly wheelEntries: WheelInstanceEntry[];
}

export interface TrafficCullContext {
  readonly camX: number;
  readonly camZ: number;
  readonly maxDistance: number;
  readonly frustum?: THREE.Frustum;
}

function createHeadlightBeamTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  const grad = ctx.createRadialGradient(64, 108, 6, 64, 52, 62);
  grad.addColorStop(0.0, 'rgba(255, 248, 224, 0.52)');
  grad.addColorStop(0.45, 'rgba(255, 240, 200, 0.18)');
  grad.addColorStop(1.0, 'rgba(255, 232, 180, 0.0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

const _yAxis = new THREE.Vector3(0, 1, 0);
const _tmpPos = new THREE.Vector3();
const _tmpQuat = new THREE.Quaternion();
const _unitScale = new THREE.Vector3(1, 1, 1);
const _tmpScale = new THREE.Vector3();
const _wheelMat = new THREE.Matrix4();
const _partMat = new THREE.Matrix4();
const _beamRotX = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(1, 0, 0), -Math.PI / 2);
const _cullSphere = new THREE.Sphere();

/**
 * Manages the live Three.js 3D meshes for the autonomous Al Nahda 2 traffic fleet.
 *
 * - In Procedural mode (when GLB is not active), batches the ENTIRE 44-car fleet across shared
 *   `(BufferGeometry, Material)` `THREE.InstancedMesh` buckets (~40 draw calls total instead of ~5,500)
 *   with dynamic compact frustum/distance instance packing and zero per-frame allocations.
 * - Seamlessly switches to individual normalized GLB clones when `GLB` / `GLB HD` models are active.
 */
export class TrafficFleetRenderer {
  readonly group = new THREE.Group();
  private readonly individualGroup = new THREE.Group();
  private readonly instancedGroup = new THREE.Group();
  private readonly pool = new GeometryPool();
  private readonly factory: VehicleFactory;
  private readonly carGlbLibrary?: CarGlbLibrary;
  private readonly brakeGlowMat: THREE.MeshBasicMaterial;
  private readonly headlightBeamTex: THREE.CanvasTexture | null;
  private readonly headlightBeamMat: THREE.MeshBasicMaterial;

  private vehicles: RenderedTrafficVehicle[] = [];
  private instancedBuckets: InstancedPartBucket[] = [];
  private brakeInstancedMesh: THREE.InstancedMesh | null = null;
  private beamInstancedMesh: THREE.InstancedMesh | null = null;
  private agentMatrices: THREE.Matrix4[] = [];
  private agentVisible: boolean[] = [];

  private modelMode: VehicleModelMode = 'procedural';
  private isNight = false;

  constructor(mats: BaseMaterialPalette, carGlbLibrary?: CarGlbLibrary) {
    this.group.name = 'AutonomousTrafficFleet';
    this.group.visible = false;
    this.individualGroup.name = 'TrafficFleetIndividual';
    this.instancedGroup.name = 'TrafficFleetInstancedProcedural';
    this.group.add(this.instancedGroup, this.individualGroup);

    this.carGlbLibrary = carGlbLibrary;
    if (carGlbLibrary) {
      this.modelMode = carGlbLibrary.getMode();
    }
    this.factory = new VehicleFactory(mats, this.pool, carGlbLibrary, { dynamicWheels: true });

    this.brakeGlowMat = new THREE.MeshBasicMaterial({
      color: 0xff2424,
      transparent: true,
      opacity: 0.92,
      toneMapped: false,
    });

    this.headlightBeamTex = createHeadlightBeamTexture();
    this.headlightBeamMat = new THREE.MeshBasicMaterial({
      ...(this.headlightBeamTex ? { map: this.headlightBeamTex } : { color: 0xfff4d6 }),
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
    });
  }

  private useProceduralInstancing(): boolean {
    const tier = modeToGlbTier(this.modelMode);
    if (!tier || !this.carGlbLibrary) return true;
    const status = this.carGlbLibrary.getStatus(tier);
    if (status.loadedSlots.length > 0) return false;
    if (tier === 'hd' && this.carGlbLibrary.getStatus('standard').loadedSlots.length > 0) {
      return false;
    }
    return true;
  }

  private syncGroupModeVisibility(): void {
    const instanced = this.useProceduralInstancing();
    this.instancedGroup.visible = instanced;
    this.individualGroup.visible = !instanced;
  }

  private buildVehicleMesh(kind: TrafficVehicleKind): THREE.Group {
    if (kind === 'rta_bus') return this.factory.createRtaBus();
    if (kind === 'dubai_taxi') return this.factory.createDubaiTaxi();
    if (kind === 'hiace_van') return this.factory.createHiAceVan();
    return this.factory.createVehicle(kind as VehicleVariant);
  }

  private collectWheels(root: THREE.Group): THREE.Object3D[] {
    const wheels: THREE.Object3D[] = [];
    root.traverse((obj) => {
      if (obj.userData.isTrafficWheel && obj.visible) {
        wheels.push(obj);
      }
    });
    if (wheels.length === 0) {
      root.traverse((obj) => {
        if (obj.userData.isTrafficWheel) wheels.push(obj);
      });
    }
    return wheels;
  }

  private disableVehicleShadows(root: THREE.Object3D): void {
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = false;
      }
    });
  }

  /** Switches all traffic vehicles between Procedural (Instanced) and GLB representations live. */
  setVehicleModelMode(mode: VehicleModelMode): void {
    this.modelMode = mode;
    this.factory.setModelMode(mode);
    for (let i = 0; i < this.vehicles.length; i++) {
      this.disableVehicleShadows(this.vehicles[i].root);
      this.vehicles[i].wheels = this.collectWheels(this.vehicles[i].root);
    }
    this.syncGroupModeVisibility();
  }

  /** Refreshes GLB traffic meshes once preloading completes. */
  refreshVehicleGlbModels(): void {
    this.factory.refreshGlbInstances();
    for (let i = 0; i < this.vehicles.length; i++) {
      this.disableVehicleShadows(this.vehicles[i].root);
      this.vehicles[i].wheels = this.collectWheels(this.vehicles[i].root);
    }
    this.syncGroupModeVisibility();
  }

  private createRenderedVehicle(agent: TrafficAgentState): RenderedTrafficVehicle {
    const root = this.buildVehicleMesh(agent.kind);
    this.disableVehicleShadows(root);
    const wheels = this.collectWheels(root);

    const isBus = agent.kind === 'rta_bus';
    const brakeY = agent.kind === 'hiace_van' ? 1.05 : 0.86;
    const brakeZ = agent.kind === 'hiace_van' ? -2.59 : -(agent.length * 0.5 + 0.04);
    const brakeW = agent.width * 0.84;
    const brakeH = 0.14;
    const brakeGlow = new THREE.Mesh(
      this.pool.box(brakeW, brakeH, 0.04),
      this.brakeGlowMat,
    );
    brakeGlow.position.set(0, brakeY, brakeZ);
    brakeGlow.visible = false;
    if (!isBus) {
      root.add(brakeGlow);
    }

    const headlightBeams = new THREE.Group();
    const beamLen = isBus ? 10.5 : 8.2;
    const beamW = isBus ? 3.2 : 2.6;
    const beamZ = agent.length * 0.5 + beamLen * 0.44;
    const beamGeo = this.pool.plane(beamW, beamLen);
    const beamMesh = new THREE.Mesh(beamGeo, this.headlightBeamMat);
    beamMesh.rotation.x = -Math.PI / 2;
    beamMesh.position.set(0, 0.06, beamZ);
    beamMesh.renderOrder = 6;
    headlightBeams.add(beamMesh);
    headlightBeams.visible = this.isNight;
    root.add(headlightBeams);

    root.position.set(agent.x, agent.y, agent.z);
    root.rotation.y = agent.yaw;

    return {
      id: agent.id,
      kind: agent.kind,
      isBus,
      root,
      wheels,
      brakeGlow,
      headlightBeams,
      brakeOffset: new THREE.Vector3(0, brakeY, brakeZ),
      brakeScale: new THREE.Vector3(brakeW, brakeH, 0.04),
      beamOffset: new THREE.Vector3(0, 0.06, beamZ),
      beamScale: new THREE.Vector3(beamW, beamLen, 1),
    };
  }

  private clearInstancedFleet(): void {
    while (this.instancedGroup.children.length > 0) {
      const child = this.instancedGroup.children[0];
      this.instancedGroup.remove(child);
      if ((child as THREE.InstancedMesh).isInstancedMesh) {
        (child as THREE.InstancedMesh).dispose();
      }
    }
    this.instancedBuckets = [];
    this.brakeInstancedMesh = null;
    this.beamInstancedMesh = null;
  }

  private buildInstancedProceduralFleet(): void {
    this.clearInstancedFleet();
    const count = this.vehicles.length;
    if (count === 0) return;

    interface Accum {
      geometry: THREE.BufferGeometry;
      material: THREE.Material;
      receiveShadow: boolean;
      renderOrder: number;
      bodyEntries: BodyInstanceEntry[];
      wheelEntries: WheelInstanceEntry[];
    }
    const bucketMap = new Map<string, Accum>();

    const getBucket = (mesh: THREE.Mesh): Accum => {
      const mat = mesh.material as THREE.Material;
      const key = `${mesh.geometry.uuid}|${mat.uuid}|${mesh.receiveShadow ? 1 : 0}|${mesh.renderOrder}`;
      let acc = bucketMap.get(key);
      if (!acc) {
        acc = {
          geometry: mesh.geometry,
          material: mat,
          receiveShadow: mesh.receiveShadow,
          renderOrder: mesh.renderOrder,
          bodyEntries: [],
          wheelEntries: [],
        };
        bucketMap.set(key, acc);
      }
      return acc;
    };

    const bindings = this.factory.getBindings();
    for (let agentIdx = 0; agentIdx < count; agentIdx++) {
      const binding = bindings[agentIdx];
      if (!binding) continue;
      const procRoot = binding.proceduralChild;
      for (let c = 0; c < procRoot.children.length; c++) {
        const ch = procRoot.children[c];
        if (ch.userData?.isTrafficWheel) {
          const wx = ch.position.x;
          const wy = ch.position.y;
          const wz = ch.position.z;
          for (let k = 0; k < ch.children.length; k++) {
            const wm = ch.children[k] as THREE.Mesh;
            if (wm.isMesh && !Array.isArray(wm.material)) {
              getBucket(wm).wheelEntries.push({ agentIndex: agentIdx, wx, wy, wz });
            }
          }
        } else {
          const bm = ch as THREE.Mesh;
          if (bm.isMesh && !Array.isArray(bm.material)) {
            getBucket(bm).bodyEntries.push({ agentIndex: agentIdx });
          }
        }
      }
    }

    for (const acc of bucketMap.values()) {
      const maxInstances = acc.bodyEntries.length + acc.wheelEntries.length;
      if (maxInstances === 0) continue;
      const inst = new THREE.InstancedMesh(acc.geometry, acc.material, maxInstances);
      inst.castShadow = false;
      inst.receiveShadow = acc.receiveShadow;
      inst.renderOrder = acc.renderOrder;
      inst.frustumCulled = false;
      inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      this.instancedGroup.add(inst);
      this.instancedBuckets.push({
        mesh: inst,
        bodyEntries: acc.bodyEntries,
        wheelEntries: acc.wheelEntries,
      });
    }

    // Shared 1-draw-call instanced brake glow bar & 1-draw-call instanced night headlight beam
    this.brakeInstancedMesh = new THREE.InstancedMesh(
      this.pool.box(1, 1, 1),
      this.brakeGlowMat,
      count,
    );
    this.brakeInstancedMesh.castShadow = false;
    this.brakeInstancedMesh.receiveShadow = false;
    this.brakeInstancedMesh.frustumCulled = false;
    this.brakeInstancedMesh.visible = false;
    this.brakeInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedGroup.add(this.brakeInstancedMesh);

    this.beamInstancedMesh = new THREE.InstancedMesh(
      this.pool.plane(1, 1),
      this.headlightBeamMat,
      count,
    );
    this.beamInstancedMesh.castShadow = false;
    this.beamInstancedMesh.receiveShadow = false;
    this.beamInstancedMesh.renderOrder = 6;
    this.beamInstancedMesh.frustumCulled = false;
    this.beamInstancedMesh.visible = false;
    this.beamInstancedMesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.instancedGroup.add(this.beamInstancedMesh);
  }

  /** Rebuilds 3D vehicle instances to match the current simulator fleet. */
  rebuildFromSimulator(sim: TrafficSimulator): void {
    while (this.individualGroup.children.length > 0) {
      this.individualGroup.remove(this.individualGroup.children[0]);
    }
    this.factory.clearBindings();
    this.vehicles = [];

    for (const agent of sim.agents) {
      const rv = this.createRenderedVehicle(agent);
      this.individualGroup.add(rv.root);
      this.vehicles.push(rv);
    }

    this.agentMatrices = sim.agents.map(() => new THREE.Matrix4());
    this.agentVisible = sim.agents.map(() => true);
    this.buildInstancedProceduralFleet();
    this.syncGroupModeVisibility();
    this.syncFromSimulator(sim);
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }

  setNightMode(isNight: boolean): void {
    this.isNight = isNight;
    for (let i = 0; i < this.vehicles.length; i++) {
      this.vehicles[i].headlightBeams.visible = isNight;
    }
    if (this.beamInstancedMesh && !isNight) {
      this.beamInstancedMesh.visible = false;
    }
  }

  /** Zero-allocation per-frame sync from pure simulator state to Three.js transforms (with optional frustum/distance culling). */
  syncFromSimulator(sim: TrafficSimulator, cull?: TrafficCullContext): void {
    const agents = sim.agents;
    if (agents.length !== this.vehicles.length) {
      this.rebuildFromSimulator(sim);
      return;
    }
    if (agents.length === 0) return;

    const maxR2 = cull ? cull.maxDistance * cull.maxDistance : Infinity;
    const frustum = cull?.frustum;
    const camX = cull?.camX ?? 0;
    const camZ = cull?.camZ ?? 0;

    if (this.useProceduralInstancing()) {
      for (let i = 0; i < agents.length; i++) {
        const a = agents[i];
        let vis = true;
        if (cull) {
          const dx = a.x - camX;
          const dz = a.z - camZ;
          if (dx * dx + dz * dz > maxR2) {
            vis = false;
          } else if (frustum) {
            _cullSphere.center.set(a.x, a.y + 1.5, a.z);
            _cullSphere.radius = 7.5;
            vis = frustum.intersectsSphere(_cullSphere);
          }
        }
        this.agentVisible[i] = vis;
        if (vis) {
          _tmpPos.set(a.x, a.y, a.z);
          _tmpQuat.setFromAxisAngle(_yAxis, a.yaw);
          this.agentMatrices[i].compose(_tmpPos, _tmpQuat, _unitScale);
        }
      }

      for (let b = 0; b < this.instancedBuckets.length; b++) {
        const bucket = this.instancedBuckets[b];
        let writeIdx = 0;

        const bodies = bucket.bodyEntries;
        for (let i = 0; i < bodies.length; i++) {
          const aIdx = bodies[i].agentIndex;
          if (!this.agentVisible[aIdx]) continue;
          bucket.mesh.setMatrixAt(writeIdx++, this.agentMatrices[aIdx]);
        }

        const wheels = bucket.wheelEntries;
        for (let i = 0; i < wheels.length; i++) {
          const w = wheels[i];
          const aIdx = w.agentIndex;
          if (!this.agentVisible[aIdx]) continue;
          const angle = agents[aIdx].wheelAngle;
          _wheelMat.makeRotationX(angle);
          _wheelMat.setPosition(w.wx, w.wy, w.wz);
          _partMat.multiplyMatrices(this.agentMatrices[aIdx], _wheelMat);
          bucket.mesh.setMatrixAt(writeIdx++, _partMat);
        }

        bucket.mesh.count = writeIdx;
        bucket.mesh.visible = writeIdx > 0;
        if (writeIdx > 0) {
          bucket.mesh.instanceMatrix.needsUpdate = true;
        }
      }

      // Sync instanced brake bars
      if (this.brakeInstancedMesh) {
        let brakeCount = 0;
        for (let i = 0; i < agents.length; i++) {
          if (!this.agentVisible[i] || !agents[i].braking || this.vehicles[i].isBus) continue;
          const rv = this.vehicles[i];
          _wheelMat.compose(rv.brakeOffset, _tmpQuat.identity(), rv.brakeScale);
          _partMat.multiplyMatrices(this.agentMatrices[i], _wheelMat);
          this.brakeInstancedMesh.setMatrixAt(brakeCount++, _partMat);
        }
        this.brakeInstancedMesh.count = brakeCount;
        this.brakeInstancedMesh.visible = brakeCount > 0;
        if (brakeCount > 0) {
          this.brakeInstancedMesh.instanceMatrix.needsUpdate = true;
        }
      }

      // Sync instanced night headlight beams
      if (this.beamInstancedMesh) {
        if (!this.isNight) {
          this.beamInstancedMesh.visible = false;
        } else {
          let beamCount = 0;
          for (let i = 0; i < agents.length; i++) {
            if (!this.agentVisible[i]) continue;
            const rv = this.vehicles[i];
            _wheelMat.compose(rv.beamOffset, _beamRotX, rv.beamScale);
            _partMat.multiplyMatrices(this.agentMatrices[i], _wheelMat);
            this.beamInstancedMesh.setMatrixAt(beamCount++, _partMat);
          }
          this.beamInstancedMesh.count = beamCount;
          this.beamInstancedMesh.visible = beamCount > 0;
          if (beamCount > 0) {
            this.beamInstancedMesh.instanceMatrix.needsUpdate = true;
          }
        }
      }
      return;
    }

    // GLB / Individual mode
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      const rv = this.vehicles[i];
      if (cull) {
        const dx = a.x - camX;
        const dz = a.z - camZ;
        if (dx * dx + dz * dz > maxR2) {
          rv.root.visible = false;
          continue;
        }
        if (frustum) {
          _cullSphere.center.set(a.x, a.y + 1.5, a.z);
          _cullSphere.radius = 7.5;
          if (!frustum.intersectsSphere(_cullSphere)) {
            rv.root.visible = false;
            continue;
          }
        }
      }
      rv.root.visible = true;
      rv.root.position.set(a.x, a.y, a.z);
      rv.root.rotation.y = a.yaw;
      rv.brakeGlow.visible = a.braking && !rv.isBus;
      const wheels = rv.wheels;
      for (let w = 0; w < wheels.length; w++) {
        wheels[w].rotation.x = a.wheelAngle;
      }
    }
  }

  /** Updates frustum/distance visibility for stationary or active fleet without stepping simulation. */
  applyCameraCulling(cull: TrafficCullContext | null): void {
    if (!this.group.visible || this.vehicles.length === 0) return;
    if (!cull) {
      if (!this.useProceduralInstancing()) {
        for (let i = 0; i < this.vehicles.length; i++) {
          this.vehicles[i].root.visible = true;
        }
      }
      return;
    }
    if (!this.useProceduralInstancing()) {
      const maxR2 = cull.maxDistance * cull.maxDistance;
      for (let i = 0; i < this.vehicles.length; i++) {
        const veh = this.vehicles[i].root;
        const dx = veh.position.x - cull.camX;
        const dz = veh.position.z - cull.camZ;
        if (dx * dx + dz * dz > maxR2) {
          veh.visible = false;
          continue;
        }
        if (cull.frustum) {
          _cullSphere.center.set(veh.position.x, veh.position.y + 1.5, veh.position.z);
          _cullSphere.radius = 7.5;
          veh.visible = cull.frustum.intersectsSphere(_cullSphere);
        } else {
          veh.visible = true;
        }
      }
    }
  }

  dispose(): void {
    this.clearInstancedFleet();
    while (this.individualGroup.children.length > 0) {
      this.individualGroup.remove(this.individualGroup.children[0]);
    }
    this.factory.clearBindings();
    this.vehicles = [];
    this.agentMatrices = [];
    this.agentVisible = [];
    this.brakeGlowMat.dispose();
    this.headlightBeamMat.dispose();
    this.headlightBeamTex?.dispose();
    this.pool.dispose();
    void _tmpScale;
  }
}
