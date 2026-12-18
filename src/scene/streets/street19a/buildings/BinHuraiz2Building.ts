import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';
import { buildBinHuraizStyleFacade } from './BinHuraizStyleBuilder';

/**
 * 19A St West — Bin Huraiz 2 (OSM way 377464296)
 * Twin 6-story (G+5) cool slate-grey stucco & stacked grey ledger-stone architectural sister
 * immediately south of Bin Huraiz 3.
 */
export class BinHuraiz2Building extends BaseBuilding {
  readonly is1to1Native = true;

  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_bin_huraiz_2',
    name: 'Bin Huraiz 2 (19A St West)',
    godotSlug: 'street19a_west_bin_huraiz_2',
    street: 'street19a',
    category: 'building',
    summary:
      '6-story cool slate-grey architectural twin to Bin Huraiz 3 ("BIN HURAIZ 2") on the west side of 19A St featuring stacked grey ledger-stone ground cladding, golden-framed Lobby 32, champagne-gold horizontal balcony railings, and open south parking bays.',
    position: { x: -222.71, y: 0, z: 371.16 },
    rotationY: 0.0385,
    bounds: { x: 49.46, y: 21.3, z: 22.62 },
    focusCamera: { x: -174.0, y: 9.5, z: 371.16 },
    focusTarget: { x: -222.71, y: 10.0, z: 371.16 },
  };

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    buildBinHuraizStyleFacade(group, ctx, {
      signKeyPrefix: 'bin_huraiz_2',
      width: 49.46,
      depth: 22.62,
      buildingTitle: 'BIN HURAIZ 2',
      lobbyNumber: '32',
      palette: 'slate_grey',
    });
  }
}
