import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { buildBinHuraizStyleFacade } from './BinHuraizStyleBuilder';

/**
 * 19A St West — Al Nahda Residency (OSM way 377464279)
 * 6-story (G+5) warm golden-ochre & split-face sandstone sister building to Bin Huraiz 2 & 3,
 * immediately north of Park One Residence.
 */
export class AlNahdaResidencyBuilding extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_al_nahda_residency',
    name: 'Al Nahda Residency (19A St West)',
    godotSlug: 'street19a_west_al_nahda_residency',
    street: 'street19a',
    category: 'building',
    summary:
      '6-story warm sandstone and golden-ochre residential building ("النهضة ريزيدنسي / AL NAHDA RESIDENCY") on the west side of 19A St featuring split-face tan stone cladding, Lobby 34, FOR RENT banner, champagne-gold balcony railings, and arched white tensile parking shades.',
    position: { x: -221.41, y: 0, z: 401.69 },
    rotationY: 0.0386,
    bounds: { x: 49.58, y: 21.3, z: 22.2 },
    focusCamera: { x: -174.0, y: 9.5, z: 401.69 },
    focusTarget: { x: -221.41, y: 10.0, z: 401.69 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    buildBinHuraizStyleFacade(group, ctx, {
      signKeyPrefix: 'al_nahda_residency',
      width: 49.58,
      depth: 22.2,
      arabicSubtitle: 'النهضة ريزيدنسي',
      buildingTitle: 'AL NAHDA RESIDENCY',
      lobbyNumber: '34',
      forRentPhone: '056 537 9000',
      palette: 'warm_sandstone',
    });
  }
}
