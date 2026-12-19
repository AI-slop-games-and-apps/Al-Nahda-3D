import type { StreetAssetMeta } from '../../../core/types';
import {
  BinHuraizBaseBuilding,
  type BinHuraizStyleSpec,
} from './BinHuraizStyleBuilder';

const BIN_HURAIZ_HEIGHT = BinHuraizBaseBuilding.computeTotalHeight();

/**
 * 19A St West — Bin Huraiz 2 (OSM way 377464296)
 * Twin 6-story (G+5) freshly renovated two-tone slate-grey & crisp off-white sister building
 * immediately south of Bin Huraiz 3 and north of Al Nahda Residency.
 */
export class BinHuraiz2Building extends BinHuraizBaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_bin_huraiz_2',
    name: 'Bin Huraiz 2 (19A St West)',
    godotSlug: 'street19a_west_bin_huraiz_2',
    street: 'street19a',
    category: 'building',
    summary:
      '6-story renovated two-tone slate-grey & crisp off-white architectural twin to Bin Huraiz 3 ("BIN HURAIZ 2") on 19A St West with dark grey stacked ledger-stone ground cladding, twin tall blue-grey curtain walls, curved upper balconies with champagne-gold railings, Lobby 32, North open parking bay with boom barriers, and arched tensile shades.',
    position: { x: -222.71, y: 0, z: 371.16 },
    rotationY: 0.0385,
    bounds: { x: 49.46, y: BIN_HURAIZ_HEIGHT, z: 22.62 },
    focusCamera: { x: -174.0, y: 10.0, z: 371.16 },
    focusTarget: { x: -222.71, y: 10.5, z: 371.16 },
  };

  protected readonly styleSpec: BinHuraizStyleSpec = {
    signKeyPrefix: 'bin_huraiz_2',
    width: 49.46,
    depth: 22.62,
    buildingTitle: 'BIN HURAIZ',
    titleSubline: '2',
    lobbyNumber: '32',
    smallPlaqueLines: ['BIN HURAIZ 2', '056 444 5710', 'FOR RENT'],
    palette: 'slate_grey',
    lobbyPlanters: 'single_north',
    northCourtyardSpan: 4.5,
    southCourtyardSpan: 4.02,
  };
}
