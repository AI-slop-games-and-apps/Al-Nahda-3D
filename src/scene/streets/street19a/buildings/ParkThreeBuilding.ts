import type { StreetAssetMeta } from '../../../core/types';
import {
  ParkResidenceBaseBuilding,
  type ParkResidenceSpec,
} from './ParkResidenceBaseBuilding';

const PARK_THREE_HEIGHT = ParkResidenceBaseBuilding.computeTotalHeight(4);

/**
 * 19A St West — Park Three Residence
 * Southernmost tower of the 3-building Park Buildings complex immediately south of Park Two,
 * featuring a one-floor-lower roofline (4 typical cream floors beneath the pergola & twin-arched penthouse)
 * and connected to Park Two via a shaded courtyard archway, dark utility pavilion, and long dark-wood pergola.
 */
export class ParkThreeBuilding extends ParkResidenceBaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'street19a_west_park_three',
    name: 'Park Three Residence (19A St West)',
    godotSlug: 'street19a_west_park_three',
    street: 'street19a',
    category: 'building',
    summary:
      'Southernmost brick-and-ivory loft tower ("PARK THREE") of the Park Buildings complex on the west side of 19A St, featuring exposed reddish-brown brick Levels 1–2, 4 recessed cream balcony floors beneath the dark-wood pergola terrace and split twin-arched top penthouse, rooftop HVAC headhouse, and a shaded courtyard archway + pergola bridge connecting to Park Two.',
    position: { x: -218.21, y: 0, z: 483.71 },
    rotationY: 0.0377,
    bounds: { x: 46.7, y: PARK_THREE_HEIGHT, z: 14.42 },
    focusCamera: { x: -158.0, y: 15.0, z: 483.71 },
    focusTarget: { x: -218.21, y: 15.5, z: 483.71 },
  };

  protected readonly parkSpec: ParkResidenceSpec = {
    keyPrefix: 'park_three',
    signText: 'PARK THREE',
    width: 46.7,
    depth: 14.42,
    typicalCreamFloors: 4,
    northConnector: 'archway_pavilion_bridge',
    northBridgeSpan: 11.78,
  };
}
