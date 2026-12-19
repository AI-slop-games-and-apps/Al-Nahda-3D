import type { StreetAssetMeta } from '../../../core/types';
import {
  BinHuraizBaseBuilding,
  type BinHuraizStyleSpec,
} from './BinHuraizStyleBuilder';

const BIN_HURAIZ_HEIGHT = BinHuraizBaseBuilding.computeTotalHeight();

/**
 * 19A St West — Bin Huraiz 3 (OSM way 377464208)
 * 6-story (G+5) freshly renovated two-tone slate-grey & crisp off-white residential building
 * immediately south of Nahda Oasis Residence 2.
 */
export class BinHuraiz3Building extends BinHuraizBaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_bin_huraiz_3',
    name: 'Bin Huraiz 3 (19A St West)',
    godotSlug: 'street19a_west_bin_huraiz_3',
    street: 'street19a',
    category: 'building',
    summary:
      '6-story renovated two-tone slate-grey & crisp off-white residential building ("BIN HURAIZ 3") on 19A St West featuring dark grey stacked ledger-stone podium, twin tall blue-grey stairwell curtain walls, curved upper balconies with champagne-gold horizontal railings, Lobby 30 with twin white conical planters, RTA 241C sign post, North open parking bay, and arched white tensile parking shades.',
    position: { x: -223.43, y: 0, z: 340.22 },
    rotationY: 0.0204,
    bounds: { x: 49.95, y: BIN_HURAIZ_HEIGHT, z: 21.12 },
    focusCamera: { x: -174.0, y: 10.0, z: 340.22 },
    focusTarget: { x: -223.43, y: 10.5, z: 340.22 },
  };

  protected readonly styleSpec: BinHuraizStyleSpec = {
    signKeyPrefix: 'bin_huraiz_3',
    width: 49.95,
    depth: 21.12,
    buildingTitle: 'BIN HURAIZ',
    titleSubline: '3',
    lobbyNumber: '30',
    smallPlaqueLines: ['BIN HURAIZ 3', 'FOR RENT'],
    palette: 'slate_grey',
    lobbyPlanters: 'twin_conical',
    hasRtaParkingPost: true,
    northCourtyardSpan: 8.6,
    southCourtyardSpan: 4.5,
  };
}
