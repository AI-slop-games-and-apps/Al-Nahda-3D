export type AssetCategory = 'building' | 'prop' | 'vehicle' | 'infrastructure';

export type StreetGroupId = 'street1' | 'street2' | 'street24' | 'street31' | 'street19a';

export type LightingPreset = 'noon' | 'sunset' | 'night';

export type CameraPresetId =
  | 'aerial'
  | 'south_trio'
  | 'mid_pink_tower'
  | 'north_damas'
  | 'palm_valley'
  | 'east_construction'
  | 'loop_overview'
  | 'street_35'
  | 'al_noor_entrance'
  | 'dar_al_sahil'
  | 'kallos_carmel'
  | 'mosque_palm'
  | 'street24_damas'
  | 'street24_mashrabiya'
  | 'street24_shops'
  | 'street24_19a_junction'
  | 'street24_north_towers'
  | 'street31_north'
  | 'street31_west'
  | 'street31_mid'
  | 'street31_south'
  | 'street19a_north'
  | 'street19a_mid'
  | 'street19a_nahda_gardens'
  | 'street19a_al_madina'
  | 'street19a_chickys_parkview'
  | 'street19a_redwing_yellow'
  | 'street19a_nawaes_32st';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface RoadSample {
  x: number;
  z: number;
  tangentX: number;
  tangentZ: number;
  angleY: number;
}

export interface StreetAssetMeta {
  id: string;
  name: string;
  godotSlug: string;
  street: StreetGroupId;
  category: AssetCategory;
  summary: string;
  position: Vec3;
  rotationY: number;
  bounds: Vec3; // Approximate width, height, depth in meters for Godot CollisionShape3D
  focusCamera: Vec3;
  focusTarget: Vec3;
}

export interface CameraPreset {
  id: CameraPresetId;
  street: StreetGroupId;
  label: string;
  shortLabel: string;
  description: string;
  position: Vec3;
  target: Vec3;
}

/**
 * Samples Street 1 (West leg): gently S-curving Al Nahda 2 street centerline.
 * t = 0 is South junction (Trio 2 / Palm Valley, z = +64)
 * t = 1 is North T-junction (Damas / Peach Arched Building, z = -66)
 */
export function sampleStreetCenterline(t: number): RoadSample {
  const clamped = Math.max(0, Math.min(1, t));
  const z = 64 - clamped * 130; // +64m (South) -> -66m (North)

  const x =
    -2.2 * Math.sin(clamped * Math.PI * 1.15) +
    15.5 * Math.pow(Math.max(0, clamped - 0.34) / 0.66, 1.55);

  const eps = 0.002;
  const t0 = Math.max(0, clamped - eps);
  const t1 = Math.min(1, clamped + eps);
  const z0 = 64 - t0 * 130;
  const z1 = 64 - t1 * 130;
  const x0 =
    -2.2 * Math.sin(t0 * Math.PI * 1.15) +
    15.5 * Math.pow(Math.max(0, t0 - 0.34) / 0.66, 1.55);
  const x1 =
    -2.2 * Math.sin(t1 * Math.PI * 1.15) +
    15.5 * Math.pow(Math.max(0, t1 - 0.34) / 0.66, 1.55);

  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz) || 1;
  const tangentX = dx / len;
  const tangentZ = dz / len;
  const angleY = Math.atan2(tangentX, tangentZ);

  return { x, z, tangentX, tangentZ, angleY };
}

/**
 * Samples Street 2 East Leg curving smoothly from North Avenue bend (Dar Al Sahil)
 * south past Dubai Carmel School & Kallos Studio to South Avenue (z = +68).
 */
export function sampleEastStreetCenterline(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  // Cubic Bezier from NE avenue (114, -40) curving around (136, -32) -> (138, 18) -> (138, 68)
  const p0 = { x: 112, z: -41 };
  const p1 = { x: 136, z: -34 };
  const p2 = { x: 138, z: 8 };
  const p3 = { x: 138, z: 68 };

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

  const cur = evalPt(u);
  const prev = evalPt(Math.max(0, u - 0.002));
  const next = evalPt(Math.min(1, u + 0.002));
  const dx = next.x - prev.x;
  const dz = next.z - prev.z;
  const len = Math.hypot(dx, dz) || 1;
  return {
    x: cur.x,
    z: cur.z,
    tangentX: dx / len,
    tangentZ: dz / len,
    angleY: Math.atan2(dx / len, dz / len),
  };
}

/**
 * Samples Street 35 (Inner Diagonal Connector Street):
 * Branches SW from North Avenue (89, -47) past DEWA substation & Dubai Carmel School's
 * tree-lined west wall, curving south between Al Nahda Mosque/Park and Carmel School to South Avenue (72, 68).
 */
export function sampleInnerStreetCenterline(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: 89, z: -47 };
  const p1 = { x: 75, z: -18 };
  const p2 = { x: 71, z: 18 };
  const p3 = { x: 72, z: 68 };

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

  const cur = evalPt(u);
  const prev = evalPt(Math.max(0, u - 0.002));
  const next = evalPt(Math.min(1, u + 0.002));
  const dx = next.x - prev.x;
  const dz = next.z - prev.z;
  const len = Math.hypot(dx, dz) || 1;
  return {
    x: cur.x,
    z: cur.z,
    tangentX: dx / len,
    tangentZ: dz / len,
    angleY: Math.atan2(dx / len, dz / len),
  };
}

/**
 * Converts local Street 24 coordinates (u = East along Street 24, v = South perpendicular)
 * relative to origin (52, -58.5) rotated by -0.26 rad into world XZ coordinates.
 */
export function street24LocalToWorld(u: number, v: number): { x: number; z: number } {
  const cos = Math.cos(-0.26);
  const sin = Math.sin(-0.26);
  return {
    x: Number((52 + u * cos + v * sin).toFixed(2)),
    z: Number((-58.5 - u * sin + v * cos).toFixed(2)),
  };
}

/**
 * Samples Street 31 (Behind Hilly Tower, Jawaher & Trio 2):
 * Runs continuously South from Street 24 mouth (-45.5, -84.2) between Mashrabiya (P527) & C-Corner,
 * curving smoothly past Al Wasl P526, Al Nahda P531, Hassani 16, Al Wasl P557 & Ahmad Building N2
 * down to the Street 26 T-junction (-68.5, 68.0) dead-ahead of Star Residence.
 */
export function sampleStreet31Centerline(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: -45.5, z: -84.2 };
  const p1 = { x: -56.0, z: -45.0 };
  const p2 = { x: -68.5, z: 10.0 };
  const p3 = { x: -68.5, z: 68.0 };

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

  const cur = evalPt(u);
  const prev = evalPt(Math.max(0, u - 0.002));
  const next = evalPt(Math.min(1, u + 0.002));
  const dx = next.x - prev.x;
  const dz = next.z - prev.z;
  const len = Math.hypot(dx, dz) || 1;
  return {
    x: cur.x,
    z: cur.z,
    tangentX: dx / len,
    tangentZ: dz / len,
    angleY: Math.atan2(dx / len, dz / len),
  };
}

/**
 * Samples 19A St Divided Boulevard running continuously South from Street 24 / Smart Cut
 * (-102.6, -99.6) past Al Madar 4, Blue Building, Jabri, Al Wadi Residence, Apricot-Peach Curved,
 * Nahda Gardens Restaurant, Street 26, 15 19A St (Al Madina Supermarket) and the 12-story terracotta tower.
 * Tangent points South (+Z), so right = (-tangentZ, tangentX) points WEST (-X).
 */
export function sampleStreet19ACenterline(t: number): RoadSample {
  const u = Math.max(0, Math.min(1, t));
  const p0 = { x: -102.6, z: -99.6 };
  const p1 = { x: -108.5, z: -32.0 };
  const p2 = { x: -115.5, z: 45.0 };
  const p3 = { x: -114.5, z: 152.0 };

  const evalPt = (s: number) => {
    const inv = 1 - s;
    const x =
      inv * inv * inv * p0.x +
      3 * inv * inv * s * p1.x +
      3 * inv * s * s * p2.x +
      s * s * s * p3.x;
    const z =
      inv * inv * inv * p0.z +
      3 * inv * inv * s * p1.z +
      3 * inv * s * s * p2.z +
      s * s * s * p3.z;
    return { x, z };
  };

  const cur = evalPt(u);
  const prev = evalPt(Math.max(0, u - 0.002));
  const next = evalPt(Math.min(1, u + 0.002));
  const dx = next.x - prev.x;
  const dz = next.z - prev.z;
  const len = Math.hypot(dx, dz) || 1;
  return {
    x: cur.x,
    z: cur.z,
    tangentX: dx / len,
    tangentZ: dz / len,
    angleY: Math.atan2(dx / len, dz / len),
  };
}

export const STREET_ASSETS: StreetAssetMeta[] = [
  // ===================== STREET 1 (WEST CORRIDOR) =====================
  {
    id: 'trio_2_tower',
    name: 'Trio 2 Tower',
    godotSlug: 'trio_2_tower',
    street: 'street1',
    category: 'building',
    summary:
      '12-story metallic grey-clad residential tower with cantilevered blue-glass balconies and Arabic facade signage.',
    position: { x: -20.5, y: 0, z: 47.5 },
    rotationY: 0.06,
    bounds: { x: 20, y: 39, z: 22 },
    focusCamera: { x: 10, y: 12, z: 68 },
    focusTarget: { x: -16, y: 14, z: 46 },
  },
  {
    id: 'jawaher_tower',
    name: 'Jawaher Mosaic Tower',
    godotSlug: 'jawaher_mosaic_tower',
    street: 'street1',
    category: 'building',
    summary:
      '14-story sand-beige apartment tower featuring a vertical Islamic tile mosaic band, blue curtain strips, arched balconies, and cobalt-blue rooftop crest.',
    position: { x: -21.5, y: 0, z: 22.5 },
    rotationY: 0.06,
    bounds: { x: 20, y: 45, z: 21 },
    focusCamera: { x: 8, y: 15, z: 46 },
    focusTarget: { x: -18, y: 18, z: 22 },
  },
  {
    id: 'al_gurg_pink_tower',
    name: 'Hilly Tower (Pink-Cream Balcony)',
    godotSlug: 'al_gurg_pink_tower',
    street: 'street1',
    category: 'building',
    summary:
      '14-story landmark cream stucco tower (Hilly Tower) with dusty-rose chamfered corner balcony stacks, central arched bay, and a wide 22m open area separating it from Jawaher Tower.',
    position: { x: -17.5, y: 0, z: -22 },
    rotationY: -0.22,
    bounds: { x: 24, y: 46, z: 24 },
    focusCamera: { x: 18, y: 14, z: 6 },
    focusTarget: { x: -14, y: 18, z: -22 },
  },
  {
    id: 'damas_building',
    name: 'Damas Building',
    godotSlug: 'damas_building',
    street: 'street1',
    category: 'building',
    summary:
      '4-story warm ivory residential block with corner bay windows, wrought-iron balconies, and arched garage entrance with barrier.',
    position: { x: -7.5, y: 0, z: -47 },
    rotationY: -0.26,
    bounds: { x: 18, y: 15.5, z: 24 },
    focusCamera: { x: 18, y: 7, z: -26 },
    focusTarget: { x: -4, y: 6, z: -46 },
  },
  {
    id: 'peach_arched_building',
    name: 'Peach Terracotta Residence',
    godotSlug: 'peach_arched_building',
    street: 'street1',
    category: 'building',
    summary:
      '6-story salmon-peach apartment block across the north T-junction with purple-trimmed arched windows and recessed balconies.',
    position: { x: 12, y: 0, z: -86 },
    rotationY: -0.26,
    bounds: { x: 34, y: 22, z: 18 },
    focusCamera: { x: 8, y: 8, z: -50 },
    focusTarget: { x: 12, y: 9, z: -84 },
  },
  {
    id: 'palm_valley_pavilion',
    name: 'Palm Valley Restaurant',
    godotSlug: 'palm_valley_pavilion',
    street: 'street1',
    category: 'building',
    summary:
      'Dark steel-framed cafe pavilion with teak wood slats, wire mesh screens, golden Arabic signage, and flying UAE flag.',
    position: { x: 16.5, y: 0, z: 43 },
    rotationY: -Math.PI / 2,
    bounds: { x: 18, y: 6.2, z: 11 },
    focusCamera: { x: -2, y: 4.2, z: 46 },
    focusTarget: { x: 15, y: 3.0, z: 43 },
  },
  {
    id: 'al_nahda_community_park',
    name: 'Al Nahda Community Park & Courts',
    godotSlug: 'al_nahda_community_park',
    street: 'street2',
    category: 'infrastructure',
    summary:
      'Trapezoidal neighborhood park bounded by 24 St, 35 St, and 33 St with checkerboard grey promenades, continuous turquoise chevron jogging track, dual mint-and-slate starburst tensile canopies over colorful EPDM playgrounds, fenced volleyball & basketball courts, outdoor fitness zone, and PK 5364 substation.',
    position: { x: 46, y: 0, z: -12 },
    rotationY: 0,
    bounds: { x: 62, y: 6.0, z: 74 },
    focusCamera: { x: 16, y: 18.0, z: 4 },
    focusTarget: { x: 64, y: 5.5, z: -34 },
  },
  {
    id: 'street_road_network',
    name: 'Al Nahda Complete Loop Roads',
    godotSlug: 'street_road_network',
    street: 'street1',
    category: 'infrastructure',
    summary:
      'Full 4-sided Al Nahda 2 neighborhood road loop, curved streets, beveled curbstones, interlocking brick sidewalks, and markings.',
    position: { x: 0, y: 0, z: 0 },
    rotationY: 0,
    bounds: { x: 190, y: 0.4, z: 180 },
    focusCamera: { x: 84, y: 78, z: 126 },
    focusTarget: { x: 64, y: 6, z: 4 },
  },
  {
    id: 'dubai_streetlamp',
    name: 'Dubai Curved Streetlamp',
    godotSlug: 'dubai_streetlamp',
    street: 'street1',
    category: 'prop',
    summary:
      'Matte-black urban streetlamp pole with ornate dual-strut curved bracket and oval luminaire head.',
    position: { x: -7.5, y: 0, z: 36 },
    rotationY: Math.PI / 2,
    bounds: { x: 2.4, y: 8.8, z: 0.6 },
    focusCamera: { x: 1.5, y: 5.2, z: 44 },
    focusTarget: { x: -6.8, y: 5.0, z: 36 },
  },
  {
    id: 'jersey_barrier_set',
    name: 'Roadwork Barriers & Pit',
    godotSlug: 'jersey_barrier_set',
    street: 'street1',
    category: 'prop',
    summary:
      'Red and white water-filled plastic Jersey road barriers, striped traffic cones, and north-corner sand excavation island.',
    position: { x: 5.5, y: 0, z: -56 },
    rotationY: -0.24,
    bounds: { x: 5.6, y: 1.4, z: 8.4 },
    focusCamera: { x: 14, y: 3.4, z: -44 },
    focusTarget: { x: 5.5, y: 1.0, z: -56 },
  },
  {
    id: 'speed_limit_sign',
    name: '20 km/h Reduce Speed Sign',
    godotSlug: 'speed_limit_sign',
    street: 'street1',
    category: 'prop',
    summary:
      'Bilingual Arabic/English fluorescent yellow-green Dubai roadworks speed sign on timber A-frame plus blue RTA parking post.',
    position: { x: 11.2, y: 0, z: -20 },
    rotationY: -0.35,
    bounds: { x: 1.4, y: 2.8, z: 1.2 },
    focusCamera: { x: 4.5, y: 2.3, z: -13 },
    focusTarget: { x: 11.2, y: 1.4, z: -20 },
  },
  {
    id: 'street_vehicles_pack',
    name: 'Vehicles & Delivery Bikes',
    godotSlug: 'street_vehicles_pack',
    street: 'street1',
    category: 'vehicle',
    summary:
      'Curbside white SUV with rear spare tire, compact sedans, and Palm Valley delivery motorbike row with yellow cargo boxes.',
    position: { x: 8.6, y: 0, z: 33 },
    rotationY: 0,
    bounds: { x: 4.8, y: 2.0, z: 14 },
    focusCamera: { x: -1.5, y: 3.2, z: 43 },
    focusTarget: { x: 8.5, y: 1.1, z: 33 },
  },

  // ===================== STREET 2 (NEXT STREET LOOP) =====================
  {
    id: 'white_stepped_tower',
    name: 'White Stepped Substation Tower',
    godotSlug: 'white_stepped_tower',
    street: 'street2',
    category: 'building',
    summary:
      '13-story crisp white gridded residential tower with curved silver balconies, white louvered electrical substation, and barrier ramp.',
    position: { x: 42, y: 0, z: -76 },
    rotationY: -0.26,
    bounds: { x: 22, y: 42, z: 18 },
    focusCamera: { x: 36, y: 10, z: -48 },
    focusTarget: { x: 42, y: 14, z: -74 },
  },
  {
    id: 'al_noor_tower',
    name: 'Al Noor Building 2',
    godotSlug: 'al_noor_tower',
    street: 'street2',
    category: 'building',
    summary:
      '12-story flagship ivory tile-grid tower with vertical petrol-teal bands, curved teal balconies, top-floor gridded blue-glass drum conservatories, silver podium, AL NOOR BUILDING 2 canopy, TO LET sign, and ochre-black zigzag lobby.',
    position: { x: 74, y: 0, z: -67 },
    rotationY: -0.26,
    bounds: { x: 30, y: 42, z: 20 },
    focusCamera: { x: 64, y: 12.5, z: -26 },
    focusTarget: { x: 74, y: 16, z: -67 },
  },
  {
    id: 'dar_al_sahil_tower',
    name: 'Dar Al Sahil Building (Golden-Ochre)',
    godotSlug: 'dar_al_sahil_tower',
    street: 'street2',
    category: 'building',
    summary:
      '10-story warm golden-ochre gridded building East of the open space beside Al Noor Building 2 with low sandstone retaining wall, white louvered service doors, 6x6 square punched windows, twin upper green ribbon glass bands, and champagne-gold DAR AL SAHIL entrance.',
    position: { x: 129, y: 0, z: -52 },
    rotationY: -0.34,
    bounds: { x: 30, y: 36, z: 22 },
    focusCamera: { x: 96, y: 12, z: -16 },
    focusTarget: { x: 124, y: 14, z: -54 },
  },
  {
    id: 'white_blue_spine_tower',
    name: 'White Blue-Spine Tower',
    godotSlug: 'white_blue_spine_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story crisp white residential block along East Street with a bold vertical cobalt-blue glass stairwell spine and louvered utility wall.',
    position: { x: 158, y: 0, z: -10 },
    rotationY: -Math.PI / 2,
    bounds: { x: 26, y: 44, z: 20 },
    focusCamera: { x: 126, y: 11, z: -2 },
    focusTarget: { x: 155, y: 15, z: -10 },
  },
  {
    id: 'kallos_studio_tower',
    name: 'Kallos Studio / Kodak Tower',
    godotSlug: 'kallos_studio_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story warm cream apartment tower with ornate white lattice balconies, grooved brown stone podium, mashrabiya vents, and Kodak/Kallos Studio signs.',
    position: { x: 158, y: 0, z: 32 },
    rotationY: -Math.PI / 2,
    bounds: { x: 26, y: 45, z: 22 },
    focusCamera: { x: 126, y: 9, z: 54 },
    focusTarget: { x: 154, y: 12, z: 32 },
  },
  {
    id: 'dubai_carmel_school',
    name: 'Dubai Carmel School Campus',
    godotSlug: 'dubai_carmel_school',
    street: 'street2',
    category: 'building',
    summary:
      '2-story warm ivory school campus with classroom window bands, red-green striped courtyard shade canopy, yellow bus shelter, iron gates, and shade trees.',
    position: { x: 106, y: 0, z: 30 },
    rotationY: 0,
    bounds: { x: 44, y: 11, z: 42 },
    focusCamera: { x: 112, y: 12, z: 78 },
    focusTarget: { x: 106, y: 5, z: 34 },
  },
  {
    id: 'al_nahda_mosque_canopy',
    name: 'Al Nahda Mosque & Shade Canopy',
    godotSlug: 'al_nahda_mosque_canopy',
    street: 'street2',
    category: 'building',
    summary:
      'Sand-tan stucco mosque courtyard beside Palm Valley featuring a white tensile fabric shade sail, Emirati minaret spire, arched fountain, and trees.',
    position: { x: 44, y: 0, z: 42 },
    rotationY: 0,
    bounds: { x: 34, y: 24, z: 22 },
    focusCamera: { x: 38, y: 6, z: 76 },
    focusTarget: { x: 44, y: 8, z: 44 },
  },
  {
    id: 'street2_props_pack',
    name: 'Loop Signage & HiAce Van',
    godotSlug: 'street2_props_pack',
    street: 'street2',
    category: 'vehicle',
    summary:
      'White Toyota HiAce minivan beside Palm Valley/Mosque, Street 24 chevron barrier, RTA Zone 241C sign, and East Street speed-bump sign.',
    position: { x: 34, y: 0, z: 60 },
    rotationY: Math.PI / 2,
    bounds: { x: 6, y: 2.4, z: 3.2 },
    focusCamera: { x: 24, y: 3.5, z: 73 },
    focusTarget: { x: 35, y: 1.5, z: 58 },
  },
  {
    id: 'street35_corner_tower',
    name: 'Street 35 / Saeed Corner Tower',
    godotSlug: 'street35_corner_tower',
    street: 'street2',
    category: 'building',
    summary:
      '14-story warm cream & chocolate-brown vertical-pier apartment tower at the Street 35 / Street 26 junction with louvered canopy, parking ramp, and adjacent chevron substation.',
    position: { x: 78, y: 0, z: 93 },
    rotationY: Math.PI,
    bounds: { x: 26, y: 44, z: 22 },
    focusCamera: { x: 68, y: 8, z: 54 },
    focusTarget: { x: 78, y: 14, z: 91 },
  },
  {
    id: 'street35_props_pack',
    name: 'Street 35 Substation & RTA Meter',
    godotSlug: 'street35_props_pack',
    street: 'street2',
    category: 'prop',
    summary:
      'DEWA louvered electrical substation kiosk, green solar-powered Dubai RTA parking meter, street bin, and bilingual Street 35 / Street 26 signpost.',
    position: { x: 92.5, y: 0, z: -22 },
    rotationY: -0.45,
    bounds: { x: 5.5, y: 3.2, z: 4.2 },
    focusCamera: { x: 76, y: 3.8, z: -13 },
    focusTarget: { x: 91, y: 2.0, z: -22 },
  },
  {
    id: 'neighborhood_filler_blocks',
    name: 'Adjacent Neighborhood Blocks (15 Blocks)',
    godotSlug: 'neighborhood_filler_blocks',
    street: 'street2',
    category: 'building',
    summary:
      '15 surrounding neighborhood blocks (Al Gurg 212, Old Lootah, Al Dona, Saeed Tower, Dar Al Barakah, Gold 2, Star Residence, Al Wasl P545) with open land preserved north of Amman St.',
    position: { x: 0, y: 0, z: 0 },
    rotationY: 0,
    bounds: { x: 250, y: 48, z: 240 },
    focusCamera: { x: 138, y: 98, z: 142 },
    focusTarget: { x: 64, y: 10, z: 18 },
  },
  {
    id: 'street_walker_character',
    name: 'Realistic Street Walker Character',
    godotSlug: 'street_walker_character',
    street: 'street2',
    category: 'prop',
    summary:
      'Articulated 1.78m pedestrian character with sculpted head/face/hair, layered casual overshirt, trousers, commuter daypack, wristwatch, athletic sneakers, and full hip/knee/ankle/shoulder/elbow walk rig.',
    position: { x: 72.4, y: 0.04, z: 24 },
    rotationY: 0,
    bounds: { x: 0.72, y: 1.78, z: 0.56 },
    focusCamera: { x: 73.7, y: 1.66, z: 26.6 },
    focusTarget: { x: 72.4, y: 1.24, z: 24 },
  },

  // ===================== STREET 24 WEST (DAMAS -> MASHRABIYA -> C-CORNER -> 19A ST) =====================
  {
    id: 'street24_mashrabiya_residence',
    name: 'Street 24 Mashrabiya Residence',
    godotSlug: 'street24_mashrabiya_residence',
    street: 'street24',
    category: 'building',
    summary:
      '3-story cream Arabesque residence immediately West of Damas Building featuring arched Mashrabiya stone wall filigree, twin chrome entrance pillars, tall vertical steel facade columns, and white X-lattice balconies.',
    position: { x: -29.6, y: 0, z: -59.0 },
    rotationY: -0.26,
    bounds: { x: 24, y: 14.5, z: 18 },
    focusCamera: { x: -15.8, y: 3.6, z: -83.8 },
    focusTarget: { x: -31.9, y: 6.2, z: -62.2 },
  },
  {
    id: 'street24_c_corner_building',
    name: 'Street 24 C-Corner Retail Building',
    godotSlug: 'street24_c_corner_building',
    street: 'street24',
    category: 'building',
    summary:
      '5-story C-shaped sand-beige commercial-residential block between 31 St and 19A St with twin rounded blue-glass corner drums, central arched lobby, Gents Salon, Mobile & Computers, Grocery, Aigen Travels, and Smart Cut.',
    position: { x: -73.6, y: 0, z: -68.6 },
    rotationY: -0.22,
    bounds: { x: 32, y: 20.5, z: 22 },
    focusCamera: { x: -45.5, y: 3.8, z: -88.6 },
    focusTarget: { x: -73.9, y: 7.4, z: -75.4 },
  },
  {
    id: 'street24_19a_junction_block',
    name: '19A St Boulevard, Al Madina NW & Street 24 Props',
    godotSlug: 'street24_19a_junction_block',
    street: 'street24',
    category: 'building',
    summary:
      'Street 24 / 19A St junction ensemble including the 6-story Al Madina perforated cream commercial block, opposite 3-story cream-terracotta building, sandy barrier strip, dual-arm boulevard lamps, Street 24 signpost, delivery bikes, and parked cars.',
    position: { x: -94.9, y: 0, z: -97.6 },
    rotationY: -0.26,
    bounds: { x: 110, y: 34, z: 80 },
    focusCamera: { x: -76.1, y: 3.6, z: -90.5 },
    focusTarget: { x: -126.5, y: 6.5, z: -95.6 },
  },
  {
    id: 'street24_twin_podium_towers',
    name: 'Street 24 North Twin 12-Story Podium Towers',
    godotSlug: 'street24_twin_podium_towers',
    street: 'street24',
    category: 'building',
    summary:
      'Paired 12-story cream residential towers on the North side of Street 24 with shared perforated 2-story parking podium, sweeping curved balcony bays & arched rooftop crowns, dark iron X-lattice railings, and East sandy parking lot with red-white curb railings.',
    position: { x: -43.3, y: 0, z: -108.7 },
    rotationY: -0.26,
    bounds: { x: 48, y: 39, z: 22 },
    focusCamera: { x: -9.5, y: 3.8, z: -68.6 },
    focusTarget: { x: -45.0, y: 15.0, z: -106.0 },
  },
  {
    id: 'street24_north_corner_tower',
    name: 'Street 24 / 19A St 14-Story Blue-Spine Tower',
    godotSlug: 'street24_north_corner_tower',
    street: 'street24',
    category: 'building',
    summary:
      '14-story crisp cool-white residential tower at the NE corner of Street 24 & 19A St with a full-height vertical dark-navy glass stairwell spine, stacked cream balconies, ground retail arcade, roadwork barriers, and yellow Dubai taxi.',
    position: { x: -77.3, y: 0, z: -117.2 },
    rotationY: -0.26,
    bounds: { x: 18, y: 43, z: 18 },
    focusCamera: { x: -50.0, y: 4.0, z: -85.0 },
    focusTarget: { x: -77.3, y: 18.0, z: -117.2 },
  },

  // ===================== STREET 31 (BEHIND HILLY TOWER: P527 -> P526 -> P531 -> HASSANI 16 -> P557 -> AHMAD N2 -> STAR RES.) =====================
  {
    id: 'street31_al_wasl_p526',
    name: 'Al Wasl P526 Al Nahda 2',
    godotSlug: 'street31_al_wasl_p526',
    street: 'street31',
    category: 'building',
    summary:
      '4-story warm cream Mediterranean/Andalusian residence on the East side of Street 31 featuring pitched red-clay terracotta roof eaves, white classical balcony columns, terracotta-brown geometric railings, white diamond grilles, arched garage gate, and front shade tree.',
    position: { x: -38.0, y: 0, z: -43.5 },
    rotationY: -0.22,
    bounds: { x: 15.6, y: 15.8, z: 18.0 },
    focusCamera: { x: -56.5, y: 3.8, z: -56.0 },
    focusTarget: { x: -41.0, y: 6.5, z: -42.5 },
  },
  {
    id: 'street31_al_nahda_p531',
    name: 'Al Nahda Building (P531)',
    godotSlug: 'street31_al_nahda_p531',
    street: 'street31',
    category: 'building',
    summary:
      '14-story sleek taupe-grey residential tower directly behind Hilly Tower with a full-height vertical reflective blue-glass stairwell spine, grooved terracotta-brown stone podium, dark glazed lobby, TO LET plaque, and stacked silver-railed balconies.',
    position: { x: -44.2, y: 0, z: -21.5 },
    rotationY: -0.16,
    bounds: { x: 16.0, y: 44.5, z: 18.2 },
    focusCamera: { x: -60.5, y: 4.2, z: -34.0 },
    focusTarget: { x: -46.0, y: 15.5, z: -20.0 },
  },
  {
    id: 'street31_hassani_16',
    name: 'Rashid Bakhit Silver Building Hassani 16',
    godotSlug: 'street31_hassani_16',
    street: 'street31',
    category: 'building',
    summary:
      '6-story dusty salmon-pink residential block along mid-Street 31 with cream grooved ground plinth, projecting stair volume, dual dark garage ramps, crisp white floor slabs, and reflective blue-tinted glass balcony railings.',
    position: { x: -48.5, y: 0, z: 2.0 },
    rotationY: -0.1,
    bounds: { x: 16.0, y: 23.0, z: 20.0 },
    focusCamera: { x: -64.5, y: 3.8, z: -12.0 },
    focusTarget: { x: -50.0, y: 9.0, z: 3.0 },
  },
  {
    id: 'street31_al_wasl_p557',
    name: 'Al Wasl P557 - Building 9',
    godotSlug: 'street31_al_wasl_p557',
    street: 'street31',
    category: 'building',
    summary:
      '14-story warm sand-beige residential tower directly behind Jawaher Tower featuring a wide shear wall flanked by twin columns of dark-blue square windows, projecting cream parking podium with white louvers & garage barrier, and long south balcony stack.',
    position: { x: -51.0, y: 0, z: 25.0 },
    rotationY: -0.05,
    bounds: { x: 17.4, y: 46.5, z: 20.0 },
    focusCamera: { x: -66.0, y: 4.0, z: 8.0 },
    focusTarget: { x: -53.0, y: 16.0, z: 26.0 },
  },
  {
    id: 'street31_ahmad_n2',
    name: 'Ahmad Building N2',
    godotSlug: 'street31_ahmad_n2',
    street: 'street31',
    category: 'building',
    summary:
      '10-story stepped cream-and-peach corner tower at Street 31 & Street 26 (behind Trio 2 Tower) with dark-brown square window grids, wrap-around dark-railed corner balconies, and wedding-cake rooftop setbacks.',
    position: { x: -50.5, y: 0, z: 48.0 },
    rotationY: 0,
    bounds: { x: 18.2, y: 35.0, z: 20.0 },
    focusCamera: { x: -68.0, y: 4.0, z: 34.0 },
    focusTarget: { x: -53.0, y: 12.0, z: 50.0 },
  },
  {
    id: 'street31_west_grey_chrome_tower',
    name: '31 St West Cool-Slate Chrome Tower',
    godotSlug: 'street31_west_grey_chrome_tower',
    street: 'street31',
    category: 'building',
    summary:
      '14-story cool slate-blue/periwinkle residential tower on the West side of Street 31 south of the open sandy parking lot featuring a solid cool-grey compound wall, full-height reflective blue-glass ribbon, vertical cylindrical chrome pole, and chrome-banded bowed balconies.',
    position: { x: -82.5, y: 0, z: -13.2 },
    rotationY: -0.09,
    bounds: { x: 22.0, y: 43, z: 14.2 },
    focusCamera: { x: -57.5, y: 4.5, z: -26.0 },
    focusTarget: { x: -82.5, y: 15.0, z: -13.2 },
  },
  {
    id: 'street31_west_peach_curved_building',
    name: '31 St West Apricot-Peach Curved Building',
    godotSlug: 'street31_west_peach_curved_building',
    street: 'street31',
    category: 'building',
    summary:
      '4-story warm apricot-peach residential block between Al Wadi Residence and Wasl Building featuring a symmetrical 19A St facade with central sweeping curved white-slab emerald-glass balconies, semicircular white arched pediment with peach keystone, circular medallion window flanks, and open white colonnade.',
    position: { x: -86.7, y: 0, z: 34.2 },
    rotationY: -0.04,
    bounds: { x: 19.8, y: 16.5, z: 15.6 },
    focusCamera: { x: -112.0, y: 4.2, z: 36.0 },
    focusTarget: { x: -87.0, y: 7.5, z: 34.2 },
  },
  {
    id: 'street31_novo_pharmacy_corner',
    name: 'Wasl Building (Nahda Gardens & Novo Pharmacy)',
    godotSlug: 'street31_novo_pharmacy_corner',
    street: 'street31',
    category: 'building',
    summary:
      '5-story cream-beige corner block spanning Street 31 to 19A St north of Street 26, featuring a symmetrical central arched-pediment balcony portal on 19A St, curved quarter-cylinder SW upper corner with gridded blue-glass bands above the protruding 90-degree Nahda Gardens Restaurant podium & pergola, and Novo Pharmacy on Street 31.',
    position: { x: -87.2, y: 0, z: 51.6 },
    rotationY: -0.02,
    bounds: { x: 19.6, y: 19.8, z: 17.4 },
    focusCamera: { x: -108.5, y: 3.8, z: 62.0 },
    focusTarget: { x: -91.0, y: 7.0, z: 52.5 },
  },
  {
    id: 'street31_props_and_vehicles',
    name: 'Street 31 Vehicles, Bikes & Lamps Pack',
    godotSlug: 'street31_props_and_vehicles',
    street: 'street31',
    category: 'vehicle',
    summary:
      'Street 31 contextual curved streetlamps, RTA 241C posts, parked Pajero SUV, silver/maroon sedan row, white corner van, blue-box & orange-box delivery scooters, and corner bollards.',
    position: { x: 0, y: 0, z: 0 },
    rotationY: 0,
    bounds: { x: 32, y: 9.0, z: 150 },
    focusCamera: { x: -61.5, y: 3.8, z: -26.0 },
    focusTarget: { x: -55.0, y: 2.2, z: -10.0 },
  },

  // ===================== 19A ST DIVIDED BOULEVARD (SMART CUT -> AL MADAR 4 -> BLUE BLDG -> NAHDA GARDENS -> AL MADINA -> TERRACOTTA) =====================
  {
    id: 'street19a_al_madina_block',
    name: '15 19A St (Nawaes Al Madina Supermarket)',
    godotSlug: 'street19a_al_madina_block',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story warm cream-sand residential-retail corner block at 15 19A St & Street 26 with an iconic 45-degree chamfered NW corner, wrap-around charcoal-slate NAWAES AL MADINA supermarket fascia, central projecting blue-window bay flanked by twin vertical slit shafts & 3 curved horizontal ribs, recessed frosted-glass balconies, and Street 26 / Community 241 sign.',
    position: { x: -90.4, y: 0, z: 92.2 },
    rotationY: 0,
    bounds: { x: 16.4, y: 19.5, z: 24.6 },
    focusCamera: { x: -104.5, y: 3.4, z: 73.5 },
    focusTarget: { x: -94.0, y: 5.5, z: 85.0 },
  },
  {
    id: 'street19a_terracotta_tower',
    name: 'Al Manara Residence & Chicky’s Grill Hut',
    godotSlug: 'street19a_terracotta_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '12-story salmon-rose & cream residential tower at 19A St & Street 25 with a wide 45-degree chamfered SW corner facing the intersection (cantilevered emerald-glass balconies, AL MANARA RESIDENCE podium, STOP sign & RTA solar meter) plus Chicky’s Grill Hut red storefront along 19A St.',
    position: { x: -90.0, y: 0, z: 124.5 },
    rotationY: 0,
    bounds: { x: 18.0, y: 38.5, z: 27.6 },
    focusCamera: { x: -116.5, y: 4.5, z: 122.0 },
    focusTarget: { x: -92.0, y: 11.0, z: 124.5 },
  },
  {
    id: 'street19a_park_view_building',
    name: 'Park View Restaurant & Shaded Parking Lot',
    godotSlug: 'street19a_park_view_building',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story crisp white & sandy-tan corner building at 19A St & Street 25 with a wide 45-degree chamfered NW corner facing the intersection (ornate mini-balcony stacks, brick-red Park View Restaurant fascia, 45-degree angled shaded dining pergola & Street 25 sign), terracotta corner turret, and adjacent white-walled shaded parking courtyard.',
    position: { x: -90.0, y: 0, z: 160.1 },
    rotationY: 0,
    bounds: { x: 17.4, y: 18.5, z: 15.2 },
    focusCamera: { x: -115.5, y: 4.0, z: 154.0 },
    focusTarget: { x: -91.0, y: 7.0, z: 162.0 },
  },
  {
    id: 'street19a_cream_curved_building',
    name: '19A St Cream Curved-Balcony Building',
    godotSlug: 'street19a_cream_curved_building',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story warm cream-ivory apartment block south of the shaded parking courtyard featuring central sweeping bowed balconies with dark horizontal steel bar railings, symmetrical square recessed windows, central ground garage portal, and south white service annex.',
    position: { x: -90.0, y: 0, z: 191.5 },
    rotationY: 0,
    bounds: { x: 17.5, y: 18.5, z: 21.6 },
    focusCamera: { x: -116.0, y: 4.0, z: 192.0 },
    focusTarget: { x: -91.0, y: 7.5, z: 191.5 },
  },
  {
    id: 'street19a_red_wing_building',
    name: '19A St Coral-Red Wing Modern Building',
    godotSlug: 'street19a_red_wing_building',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story modern silver-white apartment block framed by outward-flaring coral-red vertical side wings, twin continuous cobalt-blue reflective glass curtain strips, glass-railed recessed balconies, gently arched roof hood, TO LET 050 186 2100 portal banner, and boom garage.',
    position: { x: -90.0, y: 0, z: 217.5 },
    rotationY: 0,
    bounds: { x: 17.5, y: 19.5, z: 18.4 },
    focusCamera: { x: -116.5, y: 4.2, z: 217.5 },
    focusTarget: { x: -91.0, y: 8.0, z: 217.5 },
  },
  {
    id: 'street19a_yellow_arabesque_building',
    name: '19A St Butter-Yellow Star-Pediment Building',
    godotSlug: 'street19a_yellow_arabesque_building',
    street: 'street19a',
    category: 'building',
    summary:
      '5-story warm butter-yellow stucco apartment building with projecting square X-lattice balcony stacks, top-floor timber pergola slats, recessed central double-balcony bay, stepped classical rooftop pediment with embossed 8-pointed Islamic star medallion, and boom-gated ground bays.',
    position: { x: -90.0, y: 0, z: 240.0 },
    rotationY: 0,
    bounds: { x: 17.5, y: 20.0, z: 19.0 },
    focusCamera: { x: -116.5, y: 4.2, z: 240.0 },
    focusTarget: { x: -91.0, y: 8.0, z: 240.0 },
  },
  {
    id: 'street19a_nawaes_market_tower',
    name: '304 19A St (Nawaes Market Corner Tower)',
    godotSlug: 'street19a_nawaes_market_tower',
    street: 'street19a',
    category: 'building',
    summary:
      '13-story gleaming white curved-balcony landmark tower at 19A St & 32 Street with wrap-around charcoal NAWAES MARKET / نواعس ماركت supermarket podium, rounded emerald-glass corner balconies, twin vertical green-glass window strips, tubular rooftop crowns, and across-32-St curved blue-glass backdrop.',
    position: { x: -90.0, y: 0, z: 263.5 },
    rotationY: 0,
    bounds: { x: 18.4, y: 42.0, z: 21.6 },
    focusCamera: { x: -120.5, y: 5.0, z: 274.0 },
    focusTarget: { x: -90.0, y: 14.5, z: 264.0 },
  },
  {
    id: 'street19a_west_boulevard_blocks',
    name: '19A St West Divided Boulevard Backdrop',
    godotSlug: 'street19a_west_boulevard_blocks',
    street: 'street19a',
    category: 'building',
    summary:
      'West side of 19A St divided boulevard featuring the open sandy gravel corner lot, 5-story wide cream horizontal-window residential block, 11-story sand-taupe gridded tower behind it, and 12-story peach-cream corner tower.',
    position: { x: -150.0, y: 0, z: 102.0 },
    rotationY: 0,
    bounds: { x: 34.0, y: 36.0, z: 62.0 },
    focusCamera: { x: -108.0, y: 6.5, z: 48.0 },
    focusTarget: { x: -146.0, y: 12.0, z: 102.0 },
  },
  {
    id: 'street19a_props_and_vehicles',
    name: '19A St Median Trees, Dual Lamps & Vehicles',
    godotSlug: 'street19a_props_and_vehicles',
    street: 'street19a',
    category: 'vehicle',
    summary:
      '19A St divided boulevard median young trees, dual-arm dark streetlamps, 60 km/h speed limit signs, median billboard kiosk, RTA P 241C posts, brick plaza planters, and photo-matched vehicles (white Lancer, Tesla Model Y, Noon delivery motorbike, silver Sunny, white Innova, Toyota Land Cruiser, white MG SUV, and white box truck).',
    position: { x: 0, y: 0, z: 0 },
    rotationY: 0,
    bounds: { x: 38, y: 9.5, z: 245 },
    focusCamera: { x: -106.5, y: 3.8, z: 24.0 },
    focusTarget: { x: -104.0, y: 3.0, z: 68.0 },
  },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  // Street 2 (Next Street Loop) Presets
  {
    id: 'loop_overview',
    street: 'street2',
    label: 'Full Block Loop',
    shortLabel: 'Full Loop',
    description:
      'Elevated overview of Al Nahda 2 showing the hero streets, Street 35 connector, Dubai Carmel School, Al Nahda Mosque, and surrounding neighborhood filler blocks.',
    position: { x: 132, y: 84, z: 136 },
    target: { x: 72, y: 10, z: 10 },
  },
  {
    id: 'street_35',
    street: 'street2',
    label: 'Street 35 & Saeed Tower',
    shortLabel: 'Street 35',
    description:
      'Curving Street 35 connector lined with Carmel School shade trees, red-green canopy, RTA solar parking meter, curved brick corner apron, and Saeed Corner Tower.',
    position: { x: 69.5, y: 3.9, z: 12 },
    target: { x: 75.5, y: 11.2, z: 84 },
  },
  {
    id: 'al_noor_entrance',
    street: 'street2',
    label: 'Al Noor Building 2 & Open Space',
    shortLabel: 'Al Noor 2',
    description:
      'North Avenue facing White Stepped Substation Tower (left), Al Noor Building 2 (center), the wide open concrete/sandy space to its east, and Golden-Ochre Dar Al Sahil Building beyond.',
    position: { x: 64, y: 16.0, z: -6 },
    target: { x: 84, y: 16.5, z: -66 },
  },
  {
    id: 'dar_al_sahil',
    street: 'street2',
    label: 'Open Space & Dar Al Sahil',
    shortLabel: 'Dar Al Sahil',
    description:
      'Looking across the wide open space east of Al Noor Building 2 toward Dar Al Sahil golden-ochre facade, Al Gurg 212 curve, and the fenced park sports courts.',
    position: { x: 92, y: 11.5, z: -12 },
    target: { x: 124, y: 13.5, z: -54 },
  },
  {
    id: 'east_construction',
    street: 'street2',
    label: 'Al Nahda Community Park (Balcony View)',
    shortLabel: 'Al Nahda Park',
    description:
      'Elevated Hilly Tower balcony perspective across the new Al Nahda Community Park (starburst mint-slate canopies, turquoise chevron jogging track, fenced volleyball & basketball courts) toward Al Noor 2, the open space, and Dar Al Sahil.',
    position: { x: 14, y: 20.5, z: 12 },
    target: { x: 68, y: 5.5, z: -38 },
  },
  {
    id: 'kallos_carmel',
    street: 'street2',
    label: 'Kallos Studio & Carmel',
    shortLabel: 'Kallos & Carmel',
    description:
      'East Street junction showing Kallos Studio / Kodak podium, White Blue-Spine Tower, and Dubai Carmel School.',
    position: { x: 138, y: 5.2, z: 66 },
    target: { x: 152, y: 11, z: 18 },
  },
  {
    id: 'mosque_palm',
    street: 'street2',
    label: 'Mosque & Palm Valley',
    shortLabel: 'Mosque & Cafe',
    description:
      'South Avenue facing Palm Valley Restaurant, white HiAce van, mosque tensile shade canopy, and Emirati minaret.',
    position: { x: 24, y: 4.5, z: 73 },
    target: { x: 36, y: 6.5, z: 42 },
  },

  // Street 1 (Original West Street) Presets
  {
    id: 'aerial',
    street: 'street1',
    label: 'Street 1 Aerial',
    shortLabel: 'Aerial',
    description: 'Elevated three-quarter view of the original Al Nahda 2 West Street corridor.',
    position: { x: 42, y: 42, z: 86 },
    target: { x: -1, y: 8, z: 2 },
  },
  {
    id: 'south_trio',
    street: 'street1',
    label: 'South Entry (Trio 2)',
    shortLabel: 'South Entry',
    description: 'Looking north from Trio 2 Tower past Palm Valley and delivery bikes down the curve.',
    position: { x: -2.0, y: 3.4, z: 58 },
    target: { x: -2.5, y: 10.5, z: -12 },
  },
  {
    id: 'mid_pink_tower',
    street: 'street1',
    label: 'Mid-Street (Pink Tower)',
    shortLabel: 'Pink Tower',
    description: 'Corridor perspective of the Al Gurg pink-and-cream balcony high-rise and Jawaher mosaic facade.',
    position: { x: 5.5, y: 4.0, z: 22 },
    target: { x: -15, y: 17, z: -12 },
  },
  {
    id: 'north_damas',
    street: 'street1',
    label: 'North Corner (Damas)',
    shortLabel: 'Damas Corner',
    description: 'Approaching Damas Building archway, red-white roadwork pit, and Peach Terracotta residence.',
    position: { x: 9.2, y: 3.4, z: -34 },
    target: { x: 3, y: 7.5, z: -68 },
  },
  {
    id: 'palm_valley',
    street: 'street1',
    label: 'Palm Valley & Backdrop',
    shortLabel: 'Palm Valley',
    description:
      'Looking south past Palm Valley delivery bikes & Trio 2 toward Ghantoot Tower (royal-blue arches), the open Street 33 chevron gap, and Saeed Al Thani Building.',
    position: { x: 0.5, y: 3.4, z: 30 },
    target: { x: 2.0, y: 15, z: 95 },
  },

  // Street 24 West (Damas -> Mashrabiya -> C-Corner Shops -> 19A St Boulevard) Presets
  {
    id: 'street24_damas',
    street: 'street24',
    label: 'Damas North (Street 24)',
    shortLabel: 'Damas North',
    description:
      'Street 24 corridor past Damas Building green-tiled roof gables, Al Bateel banner, corner glass lobby, charity bin, and underground garage barrier.',
    position: { x: 6.2, y: 4.0, z: -81.0 },
    target: { x: -12.0, y: 6.2, z: -59.0 },
  },
  {
    id: 'street24_mashrabiya',
    street: 'street24',
    label: 'Mashrabiya Low-Rise',
    shortLabel: 'Mashrabiya',
    description:
      '3-story cream Arabesque residence west of Damas with arched Mashrabiya screens, chrome pillars, X-lattice balconies, RTA 241C post, and parked cars.',
    position: { x: -15.8, y: 3.6, z: -83.8 },
    target: { x: -31.9, y: 6.2, z: -62.2 },
  },
  {
    id: 'street24_shops',
    street: 'street24',
    label: 'Street 24 C-Corner Shops',
    shortLabel: 'Street 24 Shops',
    description:
      '5-story C-shaped retail corner at 31 St / Street 24 with rounded blue-glass drums, Gents Salon, Mobile & Computers, Grocery with bikes, and Aigen Travels.',
    position: { x: -45.5, y: 3.8, z: -88.6 },
    target: { x: -73.9, y: 7.4, z: -75.4 },
  },
  {
    id: 'street24_19a_junction',
    street: 'street24',
    label: '19A St Boulevard Junction',
    shortLabel: '19A St Junction',
    description:
      'Looking west past Smart Cut Gents Saloon, corner shade tree, and green RTA meter across 19A St divided boulevard toward the 3-story cream-terracotta block and Al Madina perforated corner.',
    position: { x: -76.1, y: 3.6, z: -90.5 },
    target: { x: -126.5, y: 6.5, z: -95.6 },
  },
  {
    id: 'street24_north_towers',
    street: 'street24',
    label: 'Street 24 North Twin Towers',
    shortLabel: 'North Towers',
    description:
      'Looking northwest across Street 24 past the sandy parking lot with red-white curb rails toward the paired 12-story cream curved-crown podium towers, 14-story white blue-spine corner tower, and Al Madina block.',
    position: { x: -9.5, y: 3.8, z: -68.6 },
    target: { x: -60.2, y: 14.5, z: -111.1 },
  },

  // Street 31 (Behind Hilly Tower: P527 -> P526 -> P531 -> Hassani 16 -> P557 -> Ahmad N2 -> Star Residence) Presets
  {
    id: 'street31_north',
    street: 'street31',
    label: '31 St North (P527 & Al Wasl P526)',
    shortLabel: 'P527 & P526',
    description:
      'Entering Street 31 south from Street 24 past Al Nahda Building (P527) arched Mashrabiya screens, porthole windows, Al Wasl P526 terracotta eaves & shade tree, toward Al Nahda Building (P531).',
    position: { x: -49.5, y: 3.5, z: -74.0 },
    target: { x: -53.5, y: 7.5, z: -26.0 },
  },
  {
    id: 'street31_west',
    street: 'street31',
    label: '31 St West Side (Jabri, Al Wadi & Peach Curved)',
    shortLabel: 'West Side',
    description:
      'Looking across and south along the West side of Street 31 featuring the cool slate-blue chrome-ribbon tower, camel-tan Mohammad Omar Al Jabri Building, terracotta-stone Al Wadi Residence, apricot-peach curved-balcony building, and 5-story Novo Pharmacy corner.',
    position: { x: -58.5, y: 3.8, z: -30.0 },
    target: { x: -84.5, y: 10.5, z: 16.0 },
  },
  {
    id: 'street31_mid',
    street: 'street31',
    label: '31 St Mid (P531 & Hassani 16)',
    shortLabel: 'P531 & Hassani',
    description:
      'Looking south down Street 31 past Al Nahda Building (P531) vertical glass spine & parked SUVs, salmon-pink Hassani 16 blue-glass balconies, and Al Wasl P557 toward Star Residence ahead.',
    position: { x: -62.2, y: 3.6, z: -24.0 },
    target: { x: -63.0, y: 11.0, z: 32.0 },
  },
  {
    id: 'street31_south',
    street: 'street31',
    label: '31 St South (P557, Ahmad N2 & Star Res.)',
    shortLabel: 'P557 & Star Res',
    description:
      'Approaching the Street 31 / Street 26 T-junction past Al Wasl P557 (left), stepped cream-peach Ahmad Building N2, Novo Pharmacy corner (right), and Star Residence cream-and-terracotta pointed-arch landmark tower dead ahead.',
    position: { x: -67.8, y: 3.6, z: 30.0 },
    target: { x: -68.5, y: 13.0, z: 94.0 },
  },

  // 19A St Divided Boulevard Presets (Smart Cut -> Al Madar 4 -> Blue Building -> Al Wadi -> Peach Curved -> Nahda Gardens -> Al Madina Supermarket)
  {
    id: 'street19a_north',
    street: 'street19a',
    label: '19A St North (Smart Cut, Al Madar 4 & Lot)',
    shortLabel: 'Smart Cut',
    description:
      'Driving south on 19A St past Smart Cut Gents Saloon, the North driveway portal gate, Al Madar 4 (#7) with pyramidal cornice bosses & 3-fin wall, and the wide open gravel parking lot framing P526 & Hilly Tower.',
    position: { x: -101.5, y: 3.5, z: -74.0 },
    target: { x: -89.5, y: 8.5, z: -24.0 },
  },
  {
    id: 'street19a_mid',
    street: 'street19a',
    label: '19A St Mid (Blue Bldg, Jabri & Al Wadi Roundabout)',
    shortLabel: 'Blue Bldg',
    description:
      'Sweeping 19A St boulevard view from the landscaped roundabout showing Rashid Al Bhakit Blue Building, the asymmetric ochre-gold & dark-glass Jabri Tower, slim vertical glass-spine Al Wadi Residence, and the 4-story Peach Curved Building.',
    position: { x: -124.5, y: 4.5, z: 16.0 },
    target: { x: -86.0, y: 12.5, z: 8.0 },
  },
  {
    id: 'street19a_nahda_gardens',
    street: 'street19a',
    label: '19A St Curve (Peach Curved & Nahda Gardens)',
    shortLabel: 'Nahda Gardens',
    description:
      'Looking across 19A St at the symmetrical 4-story Peach Curved Building and Wasl Building P519 (central arched pediment, rounded SW upper corner, protruding Nahda Gardens 24H podium, outdoor pergola, and red STOP sign).',
    position: { x: -118.5, y: 4.2, z: 52.0 },
    target: { x: -90.0, y: 7.5, z: 48.0 },
  },
  {
    id: 'street19a_al_madina',
    street: 'street19a',
    label: '15 19A St (Al Madina & Chicky’s)',
    shortLabel: 'Al Madina',
    description:
      'Facing Nawaes Al Madina Supermarket at 19A St & Street 26 looking south toward Al Manara Residence and Chicky’s Grill Hut Restaurant.',
    position: { x: -124.5, y: 6.2, z: 100.0 },
    target: { x: -91.0, y: 9.2, z: 109.0 },
  },
  {
    id: 'street19a_chickys_parkview',
    street: 'street19a',
    label: '19A St (Al Manara, Street 25 & Park View)',
    shortLabel: 'Park View',
    description:
      'Looking across 19A St into the symmetrical 45-degree chamfered Street 25 gateway framed by Chicky’s Grill Hut, Al Manara Residence SW chamfered balconies, Park View Restaurant NW chamfered facade & angled dining pergola, and Street 25 sign.',
    position: { x: -128.0, y: 6.2, z: 145.5 },
    target: { x: -89.0, y: 8.5, z: 145.5 },
  },
  {
    id: 'street19a_redwing_yellow',
    street: 'street19a',
    label: '19A St (Cream Curved, Red-Wing & Yellow)',
    shortLabel: 'Red-Wing',
    description:
      'Mid-south 19A St stretch showcasing the 5-story Cream Curved-Balcony building, zebra crosswalk, Coral-Red flared-wing cobalt-glass building, and Butter-Yellow star-pediment residence.',
    position: { x: -132.0, y: 9.5, z: 224.0 },
    target: { x: -90.0, y: 10.0, z: 224.0 },
  },
  {
    id: 'street19a_nawaes_32st',
    street: 'street19a',
    label: '304 19A St (Nawaes Market & 32 Street)',
    shortLabel: 'Nawaes / 32 St',
    description:
      'Approaching the sweeping 19A St / 32 Street junction framed by the 13-story white curved-balcony Nawaes Market tower, butter-yellow neighbor, and modern blue-glass tower across 32 Street.',
    position: { x: -126.5, y: 9.2, z: 274.0 },
    target: { x: -89.0, y: 13.5, z: 274.0 },
  },
];
