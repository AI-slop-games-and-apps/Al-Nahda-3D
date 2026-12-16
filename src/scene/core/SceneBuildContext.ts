import type { BaseMaterialPalette } from '../materials/BaseMaterialPalette';
import { GeometryPool } from './GeometryPool';
import { SignageFactory } from './SignageFactory';
import { VehicleFactory } from '../kits/VehicleFactory';
import { StreetFurnitureFactory } from '../kits/StreetFurnitureFactory';
import type { CarGlbLibrary } from '../kits/CarGlbLibrary';

/**
 * Dependency-injected context passed into every BaseBuilding and BaseStreetModule
 * during Three.js scene construction.
 */
export class SceneBuildContext {
  readonly geometries: GeometryPool;
  readonly signage: SignageFactory;
  readonly vehicles: VehicleFactory;
  readonly furniture: StreetFurnitureFactory;

  constructor(
    readonly materials: BaseMaterialPalette,
    maxAnisotropy: number,
    readonly carGlbLibrary?: CarGlbLibrary,
  ) {
    this.geometries = new GeometryPool();
    this.signage = new SignageFactory(maxAnisotropy);
    this.materials.attachSignageFactory(this.signage);
    this.vehicles = new VehicleFactory(this.materials, this.geometries, carGlbLibrary);
    this.furniture = new StreetFurnitureFactory(this.materials, this.geometries, this.vehicles);
  }

  /** Convenience shorthand alias for `this.materials` */
  get mats(): BaseMaterialPalette {
    return this.materials;
  }

  dispose(): void {
    this.geometries.dispose();
    this.signage.dispose();
  }
}
