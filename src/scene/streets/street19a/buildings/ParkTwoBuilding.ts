import type { StreetAssetMeta } from '../../../core/types';
import {
  ParkResidenceBaseBuilding,
  type ParkResidenceSpec,
} from './ParkResidenceBaseBuilding';

const PARK_TWO_HEIGHT = ParkResidenceBaseBuilding.computeTotalHeight(5);

/**
 * 19A St West — Park Two Residence
 * Center tower of the 3-building Park Buildings complex immediately south of Park One,
 * connected to Park One via a white ground-floor mechanical/louvered courtyard wall & dark-wood pergola.
 */
export class ParkTwoBuilding extends ParkResidenceBaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_park_two',
    name: 'Park Two Residence (19A St West)',
    godotSlug: 'street19a_west_park_two',
    street: 'street19a',
    category: 'building',
    summary:
      'Center brick-and-ivory loft tower ("PARK TWO") of the Park Buildings complex on the west side of 19A St, matching Park One with exposed reddish-brown brick Levels 1–2, 5 recessed cream balcony floors, dark-wood pergola terrace, split twin-arched top penthouse windows, rooftop HVAC headhouse, and a connecting white courtyard bridge to Park One.',
    position: { x: -219.2, y: 0, z: 457.53 },
    rotationY: 0.0377,
    bounds: { x: 46.7, y: PARK_TWO_HEIGHT, z: 14.42 },
    focusCamera: { x: -158.0, y: 16.0, z: 457.53 },
    focusTarget: { x: -219.2, y: 17.0, z: 457.53 },
  };

  protected readonly parkSpec: ParkResidenceSpec = {
    keyPrefix: 'park_two',
    signText: 'PARK TWO',
    width: 46.7,
    depth: 14.42,
    typicalCreamFloors: 5,
    northConnector: 'mechanical_bridge',
    northBridgeSpan: 11.78,
  };
}
