import type { StreetAssetMeta } from '../../../core/types';
import {
  ParkResidenceBaseBuilding,
  type ParkResidenceSpec,
} from './ParkResidenceBaseBuilding';

const PARK_ONE_HEIGHT = ParkResidenceBaseBuilding.computeTotalHeight(5);

/**
 * 19A St West × 32 Street Junction — Park One Residence (OSM way 1116737113)
 * Northernmost tower of the 3-building Park Buildings complex (Park One, Park Two, Park Three).
 */
export class ParkOneBuilding extends ParkResidenceBaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_park_one',
    name: 'Park One Residence (19A St × 32 St)',
    godotSlug: 'street19a_west_park_one',
    street: 'street19a',
    category: 'building',
    summary:
      'Boutique brick-and-ivory loft residence ("PARK ONE") on the west side of 19A St featuring a white ground lobby with planters, exposed reddish-brown brick Levels 1–2 with double-height loft windows, 5 recessed cream balcony floors, a dark-wood pergola terrace, twin segmentally-arched penthouse windows, classical cornice with attic dentils, and rooftop HVAC headhouse.',
    position: { x: -220.19, y: 0, z: 431.35 },
    rotationY: 0.0377,
    bounds: { x: 46.7, y: PARK_ONE_HEIGHT, z: 14.42 },
    focusCamera: { x: -162.0, y: 15.5, z: 431.35 },
    focusTarget: { x: -220.19, y: 17.0, z: 431.35 },
  };

  protected readonly parkSpec: ParkResidenceSpec = {
    keyPrefix: 'park_one',
    signText: 'PARK ONE',
    width: 46.7,
    depth: 14.42,
    typicalCreamFloors: 5,
    northConnector: 'short_north_portal',
  };
}
