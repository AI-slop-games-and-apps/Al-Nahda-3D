import type { StreetAssetMeta } from '../../../core/types';
import {
  BinHuraizBaseBuilding,
  type BinHuraizStyleSpec,
} from './BinHuraizStyleBuilder';

const AL_NAHDA_RESIDENCY_HEIGHT = BinHuraizBaseBuilding.computeTotalHeight();

/**
 * 19A St West — Al Nahda Residency (OSM way 377464279)
 * 6-story (G+5) warm golden-ochre & split-face tan travertine stone sister building to
 * Bin Huraiz 2 & 3, immediately north of Park One Residence.
 */
export class AlNahdaResidencyBuilding extends BinHuraizBaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_al_nahda_residency',
    name: 'Al Nahda Residency (19A St West)',
    godotSlug: 'street19a_west_al_nahda_residency',
    street: 'street19a',
    category: 'building',
    summary:
      '6-story warm golden-ochre and split-face tan travertine residential building ("النهضة ريزيدنسي / AL NAHDA RESIDENCY") on 19A St West featuring twin tall blue-grey stairwell curtain walls, curved upper balconies with champagne-gold horizontal railings, Lobby 34, ground-level FOR RENT 056 537 9000 banner, North open parking bay, and arched white tensile parking shades.',
    position: { x: -221.41, y: 0, z: 401.69 },
    rotationY: 0.0386,
    bounds: { x: 49.58, y: AL_NAHDA_RESIDENCY_HEIGHT, z: 22.2 },
    focusCamera: { x: -174.0, y: 10.0, z: 401.69 },
    focusTarget: { x: -221.41, y: 10.5, z: 401.69 },
  };

  protected readonly styleSpec: BinHuraizStyleSpec = {
    signKeyPrefix: 'al_nahda_residency',
    width: 49.58,
    depth: 22.2,
    arabicSubtitle: 'النهضة ريزيدنسي',
    buildingTitle: 'AL NAHDA RESIDENCY',
    lobbyNumber: '34',
    forRentBannerPhone: '056 537 9000',
    palette: 'warm_sandstone',
    lobbyPlanters: 'bollards_only',
    northCourtyardSpan: 4.02,
    southCourtyardSpan: 7.75,
  };
}
