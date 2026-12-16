import * as THREE from 'three';
import { GeometryPool } from '../core/GeometryPool';
import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { VehicleFactory, type VehicleVariant } from '../kits/VehicleFactory';
import type { CarGlbLibrary, VehicleModelMode } from '../kits/CarGlbLibrary';
import type { TrafficAgentState, TrafficSimulator, TrafficVehicleKind } from './TrafficSimulator';

interface RenderedTrafficVehicle {
  readonly id: number;
  readonly kind: TrafficVehicleKind;
  readonly root: THREE.Group;
  wheels: THREE.Object3D[];
  readonly brakeGlow: THREE.Mesh;
  readonly headlightBeams: THREE.Group;
}

function createHeadlightBeamTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;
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

/**
 * Manages the live Three.js 3D meshes for the autonomous Al Nahda 2 traffic fleet.
 * Zero allocations during per-frame `syncFromSimulator` updates; owns its own
 * GeometryPool & glow materials for leak-free disposal.
 */
export class TrafficFleetRenderer {
  readonly group = new THREE.Group();
  private readonly pool = new GeometryPool();
  private readonly factory: VehicleFactory;
  private readonly brakeGlowMat: THREE.MeshBasicMaterial;
  private readonly headlightBeamTex: THREE.CanvasTexture;
  private readonly headlightBeamMat: THREE.MeshBasicMaterial;
  private vehicles: RenderedTrafficVehicle[] = [];
  private isNight = false;

  constructor(mats: BaseMaterialPalette, carGlbLibrary?: CarGlbLibrary) {
    this.group.name = 'AutonomousTrafficFleet';
    this.group.visible = false;
    this.factory = new VehicleFactory(mats, this.pool, carGlbLibrary);

    this.brakeGlowMat = new THREE.MeshBasicMaterial({
      color: 0xff2424,
      transparent: true,
      opacity: 0.92,
      toneMapped: false,
    });

    this.headlightBeamTex = createHeadlightBeamTexture();
    this.headlightBeamMat = new THREE.MeshBasicMaterial({
      map: this.headlightBeamTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      polygonOffset: true,
      polygonOffsetFactor: -3,
      polygonOffsetUnits: -6,
    });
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
      if (obj.userData.isTrafficWheel) {
        wheels.push(obj);
      }
    });
    return wheels;
  }

  private disableVehicleShadows(root: THREE.Object3D): void {
    // Renderer uses static shadow maps (autoUpdate = false); moving traffic vehicles
    // rely on their grounded contactShadow planes instead of casting frozen spawn shadows.
    root.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (mesh.isMesh) {
        mesh.castShadow = false;
      }
    });
  }

  /** Switches all traffic vehicles between Procedural and GLB representations live. */
  setVehicleModelMode(mode: VehicleModelMode): void {
    this.factory.setModelMode(mode);
    for (let i = 0; i < this.vehicles.length; i++) {
      this.disableVehicleShadows(this.vehicles[i].root);
      this.vehicles[i].wheels = this.collectWheels(this.vehicles[i].root);
    }
  }

  /** Refreshes GLB traffic meshes once preloading completes. */
  refreshVehicleGlbModels(): void {
    this.factory.refreshGlbInstances();
    for (let i = 0; i < this.vehicles.length; i++) {
      this.disableVehicleShadows(this.vehicles[i].root);
      this.vehicles[i].wheels = this.collectWheels(this.vehicles[i].root);
    }
  }

  private createRenderedVehicle(agent: TrafficAgentState): RenderedTrafficVehicle {
    const root = this.buildVehicleMesh(agent.kind);
    this.disableVehicleShadows(root);
    const wheels = this.collectWheels(root);

    // Dynamic bright-red brake light bar (skipped on buses where a flat bar floats behind the rear fascia)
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

    // Night-only projected headlight beams on the asphalt ahead of each moving vehicle
    const headlightBeams = new THREE.Group();
    const beamLen = isBus ? 10.5 : 8.2;
    const beamW = isBus ? 3.2 : 2.6;
    const beamGeo = this.pool.plane(beamW, beamLen);
    const beamMesh = new THREE.Mesh(beamGeo, this.headlightBeamMat);
    beamMesh.rotation.x = -Math.PI / 2;
    beamMesh.position.set(0, 0.06, agent.length * 0.5 + beamLen * 0.44);
    beamMesh.renderOrder = 6;
    headlightBeams.add(beamMesh);
    headlightBeams.visible = this.isNight;
    root.add(headlightBeams);

    root.position.set(agent.x, agent.y, agent.z);
    root.rotation.y = agent.yaw;

    return {
      id: agent.id,
      kind: agent.kind,
      root,
      wheels,
      brakeGlow,
      headlightBeams,
    };
  }

  /** Rebuilds 3D vehicle instances to match the current simulator fleet. */
  rebuildFromSimulator(sim: TrafficSimulator): void {
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
    this.factory.clearBindings();
    this.vehicles = [];

    for (const agent of sim.agents) {
      const rv = this.createRenderedVehicle(agent);
      this.group.add(rv.root);
      this.vehicles.push(rv);
    }
  }

  setVisible(visible: boolean): void {
    this.group.visible = visible;
  }

  setNightMode(isNight: boolean): void {
    this.isNight = isNight;
    for (let i = 0; i < this.vehicles.length; i++) {
      this.vehicles[i].headlightBeams.visible = isNight;
    }
  }

  /** Zero-allocation per-frame sync from pure simulator state to Three.js transforms. */
  syncFromSimulator(sim: TrafficSimulator): void {
    const agents = sim.agents;
    if (agents.length !== this.vehicles.length) {
      this.rebuildFromSimulator(sim);
      return;
    }
    for (let i = 0; i < agents.length; i++) {
      const a = agents[i];
      const rv = this.vehicles[i];
      rv.root.position.set(a.x, a.y, a.z);
      rv.root.rotation.y = a.yaw;
      rv.brakeGlow.visible = a.braking && rv.kind !== 'rta_bus';
      const wheels = rv.wheels;
      for (let w = 0; w < wheels.length; w++) {
        wheels[w].rotation.x = a.wheelAngle;
      }
    }
  }

  dispose(): void {
    while (this.group.children.length > 0) {
      this.group.remove(this.group.children[0]);
    }
    this.factory.clearBindings();
    this.vehicles = [];
    this.brakeGlowMat.dispose();
    this.headlightBeamMat.dispose();
    this.headlightBeamTex.dispose();
    this.pool.dispose();
  }
}
