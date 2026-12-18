import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { buildBinHuraizStyleFacade } from './BinHuraizStyleBuilder';

/**
 * 19A St West — Bin Huraiz 3 (OSM way 377464208)
 * 6-story (G+5) cool slate-grey stucco & stacked grey ledger-stone residential building
 * immediately south of Nahda Oasis Residence 2.
 */
export class BinHuraiz3Building extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_bin_huraiz_3',
    name: 'Bin Huraiz 3 (19A St West)',
    godotSlug: 'street19a_west_bin_huraiz_3',
    street: 'street19a',
    category: 'building',
    summary:
      '6-story cool slate-grey residential building ("BIN HURAIZ 3") on the west side of 19A St with stacked grey ledger-stone ground cladding, golden-framed Lobby 30, white balcony slabs with champagne-gold horizontal bar railings, and tensile parking shades.',
    position: { x: -223.43, y: 0, z: 340.22 },
    rotationY: 0.0204,
    bounds: { x: 49.95, y: 21.3, z: 21.12 },
    focusCamera: { x: -174.0, y: 9.5, z: 340.22 },
    focusTarget: { x: -223.43, y: 10.0, z: 340.22 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    buildBinHuraizStyleFacade(group, ctx, {
      signKeyPrefix: 'bin_huraiz_3',
      width: 49.95,
      depth: 21.12,
      buildingTitle: 'BIN HURAIZ 3',
      lobbyNumber: '30',
      palette: 'slate_grey',
    });
  }
}
