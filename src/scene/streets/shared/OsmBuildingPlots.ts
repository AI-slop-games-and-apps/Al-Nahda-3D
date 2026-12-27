/**
 * Exact 1:1 GPS OpenStreetMap roadside building plot placements for Al Nahda 2, Dubai.
 *
 * Every building retains its real-world meter footprint (`bounds`) and local architecture,
 * while its world `(x, z, rotationY)` is anchored cleanly onto its real parcel beside the
 * 1:1 GPS OSM road network (`OSM_AL_NAHDA_WORLD_ROADS`) with zero road or neighbor overlaps.
 *
 * Pure Node-safe module (zero DOM or Three.js dependencies).
 */

import type { CameraPreset, StreetAssetMeta } from '../../core/types';
import { OSM_BUILDING_FOOTPRINTS } from './OsmBuildingFootprints';

export interface OsmBuildingPlotOverride {
  readonly x: number;
  readonly z: number;
  readonly rotationY?: number;
}

export interface OsmCameraPresetOverride {
  readonly position: { readonly x: number; readonly y: number; readonly z: number };
  readonly target: { readonly x: number; readonly y: number; readonly z: number };
}

/**
 * Exact 1:1 GPS camera preset framing aligned to the real OSM road network and repositioned buildings.
 */
export const OSM_CAMERA_PRESET_OVERRIDES: Readonly<Record<string, OsmCameraPresetOverride>> = {
  // Elevated overview centered on Al Noor 2, Street 24, Street 35, East St, Carmel, Park & Mosque
  loop_overview: {
    position: { x: 255, y: 155, z: 220 },
    target: { x: 118, y: 10, z: 12 },
  },
  // Street 24 facing White Stepped Tower (left), Al Noor Building 2 (center), and Dar Al Sahil (right)
  al_noor_entrance: {
    position: { x: 76, y: 24, z: 18 },
    target: { x: 118, y: 18, z: -68 },
  },
  // Street-corner view of Dar Al Sahil (SW corner + Street 24 champagne-gold ACP parking podium & 11-story tower)
  dar_al_sahil: {
    position: { x: 96, y: 26.0, z: 32 },
    target: { x: 176, y: 28.0, z: -18 },
  },
  // Street 24 promenade looking south into Al Nahda Community Park
  park_promenade: {
    position: { x: 84, y: 4.0, z: -48 },
    target: { x: 52, y: 3.5, z: -4 },
  },
  // Elevated balcony view across Al Nahda Community Park toward Al Noor 2 & Dar Al Sahil
  east_construction: {
    position: { x: -4, y: 28, z: 22 },
    target: { x: 86, y: 8, z: -26 },
  },
  // Street 35 curving south between Al Nahda Park / Mosque and Dubai Carmel School
  street_35: {
    position: { x: 88, y: 5.5, z: 22 },
    target: { x: 70, y: 12, z: 110 },
  },
  // Looking east along Street 26 past Al Hawai Twin Towers, West Zone Branch & Salma Tower
  east_west_zone: {
    position: { x: 172, y: 8.5, z: 115 },
    target: { x: 248, y: 14, z: 96 },
  },
  // East Street driving south between Al Gurg 212 / Al Hawai and Dubai Carmel School
  east_salma_fitgym: {
    position: { x: 178, y: 6.5, z: 36 },
    target: { x: 180, y: 10, z: 125 },
  },
  // Street 26 & East St junction showing Kallos Studio / Al Hawai Twin Towers & Dubai Carmel School
  kallos_carmel: {
    position: { x: 174, y: 7.5, z: 112 },
    target: { x: 220, y: 14, z: 80 },
  },
  // SW corner of Street 33 × Street 26 framing Palm Valley Restaurant (Arabic & English corner signs, outdoor kiosk) & Al Nahda Mosque minaret behind
  mosque_palm: {
    position: { x: -4.5, y: 3.3, z: 117.5 },
    target: { x: 15.0, y: 3.6, z: 98.0 },
  },
  // Street-level view down Amman St Service Rd past Al Reem Building & RTA roadside parking
  al_reem_parking: {
    position: { x: 368, y: 6.5, z: 122 },
    target: { x: 374, y: 16, z: 196 },
  },
  // Sweeping skyline view across Amman St (D97) showing Al Reem, Shadab, Ahli House C, Panoor, Nawaes & Aster
  amman_d97_skyline: {
    position: { x: 525, y: 24, z: 255 },
    target: { x: 400, y: 20, z: 245 },
  },
  // Amman St South (Calicut Paragon, City Exchange/SPA/Rapid 5 Tower, Day to Day Tower & South Arched Residence)
  amman_south_paragon_daytoday: {
    position: { x: 548, y: 18, z: 568 },
    target: { x: 468, y: 16, z: 568 },
  },
  // 32 Street north frontage: Al Magrudy West -> 35 32 St -> 33 32 St -> Mirage Tower
  street32_corridor: {
    position: { x: 358, y: 14, z: 408 },
    target: { x: 318, y: 18, z: 356 },
  },
  // Open sandy lot view looking across the rear (-Z) of Mirage Tower & 32 St row
  street32_sandy_lot_backs: {
    position: { x: 286, y: 10, z: 248 },
    target: { x: 294, y: 18, z: 354 },
  },
  // Loop road / sandy lot view looking East across the rear (-X) of Shadab Tower & Ahli House C Twin Towers
  street2_twins_shadab_back: {
    position: { x: 266, y: 11, z: 224 },
    target: { x: 368, y: 20, z: 196 },
  },
  // 28 Street East (opposite Mirage Tower sandy lot) framing ART V (OSM 377464250), Building #20 (teal spine) & Al Abbar Caramel-Podium Tower
  street28_artv_caramel: {
    position: { x: 288, y: 14, z: 236 },
    target: { x: 205, y: 17, z: 196 },
  },
  // 28 Street West framing Saeed Tower (OSM 377464298), Bait Aseel, Razn House, Butter-Cream Triplet (#9/#7/#5) & Al Manara corner
  street28_saeed_razn: {
    position: { x: 88, y: 14, z: 235 },
    target: { x: -8, y: 16, z: 202 },
  },
  // High-altitude district map overview showing Al Nahda 2 OSM network & Pond Park
  al_nahda_map: {
    position: { x: -45, y: 980, z: 320 },
    target: { x: -45, y: 0, z: 165 },
  },
  // 19A St East framing Nawaes Market, RTA bus shelter & sandy plaza, VIVA Supermarket, Al Madeena & Eye 2 Eye
  street19a_viva_madeena_row: {
    position: { x: -178, y: 8.5, z: 545 },
    target: { x: -133, y: 15, z: 492 },
  },
  // 19A St East looking NW from Zulekha Hospital corner across Dodo Pizza Tower, Sandy Spine, Belvedere & Mauve Tower
  street19a_dodo_zulekha_row: {
    position: { x: -176, y: 8.5, z: 702 },
    target: { x: -128, y: 18, z: 636 },
  },
  // West side of 19A St framing Ahmed Farooq (27 St), Building 24, Building 26 & Nahda Oasis 2 (SK)
  street19a_west_24_sk: {
    position: { x: -168, y: 12, z: 256 },
    target: { x: -220, y: 12, z: 274 },
  },
  // South-west side of 19A St framing Park One, Park Two, and Park Three loft buildings
  street19a_west_huraiz_parkone: {
    position: { x: -152, y: 15, z: 454 },
    target: { x: -220, y: 15, z: 456 },
  },
  // Elevated view across 1:1 OSM Al Nahda Pond Park (lagoon, fountains, 6 sports courts, organic playground)
  street19a_pond_park: {
    position: { x: -215, y: 85, z: 540 },
    target: { x: -420, y: 4, z: 710 },
  },
  // 204th Rd framing ENOC Petrol Station (ZOOM / McDonald's) & The Sheffield Private School
  street19a_enoc_sheffield: {
    position: { x: 148, y: 18, z: 878 },
    target: { x: 152, y: 8, z: 782 },
  },
  // 19A St × 42 St across from Al Nahda Pond Park framing Zulekha Hospital's curved metallic wing, signage & perimeter parking
  street19a_zulekha_hospital: {
    position: { x: -168, y: 14, z: 846 },
    target: { x: -80, y: 12, z: 794 },
  },
  // Amman St (D97) Al Nahda 1 framing Mai Tower (cyan glass, terracotta core, GULF FIRST, palms), NED N298 & Ayat Heights
  amman_mai_tower: {
    position: { x: -1452, y: 18, z: -436 },
    target: { x: -1512, y: 31, z: -560 },
  },
  // 5th St × Amman St (D97) framing UAE Ministry of Sports (portico, flagpoles, mashrabiya, draped UAE flags), Al Majid Tower & Ayat Heights
  amman_ministry_sports: {
    position: { x: -1706, y: 18, z: -406 },
    target: { x: -1664, y: 20, z: -536 },
  },
};

/**
 * Real-world 1:1 GPS plot placements keyed by `StreetAssetMeta.id`.
 * Applied automatically inside `BaseBuilding.getWorldMeta()` so the 3D scene,
 * raycast selection, walk-mode AABB colliders, setback forecourts, and Godot 4
 * `.tscn`/`.glb` exports all stay 100% synchronized from one single source of truth.
 */
export const OSM_BUILDING_PLOT_OVERRIDES: Readonly<Record<string, OsmBuildingPlotOverride>> = {
  // ==================== AL NOOR BUILDING 2 & STREET 24 / AMMAN SERVICE RD STRIP ====================
  // Bounded south by Street 24 (way 118346170: (-112,-144.3)->(35.6,-73.2)->(83.5,-42.9)->(164.2,19.7))
  // and north by Amman Service Rd (way 118142826: (-67,-211)->(15.6,-175.2)->(115.6,-117.8)->(191.6,-62.1)->(282.2,22.9)).
  peach_arched_building: { x: 34.0, z: -124.0, rotationY: -0.52 },
  white_stepped_tower: { x: 81.0, z: -94.0, rotationY: -0.56 },
  al_noor_tower: { x: 126.0, z: -62.0, rotationY: -0.64 },
  dar_al_sahil_tower: { x: 173.0, z: -20.0, rotationY: -2.26 },

  // ==================== AL GURG 212 / AL HAWAI TWIN TOWERS / RTA PARKING PLAZA ====================
  // Bounded by East St (1090199899/1090199900), Street 26 (118142811), West Zone Branch (118142841),
  // and Amman Service Rd (118142826).
  white_blue_spine_tower: { x: 226.0, z: 32.0, rotationY: 2.34 },
  kallos_studio_tower: { x: 227.0, z: 89.0, rotationY: 0.03 },
  rta_paid_parking_plaza: { x: 301.0, z: 86.0, rotationY: 0.03 },

  // ==================== DUBAI CARMEL SCHOOL BLOCK ====================
  // Bounded by Street 35 (118346174), Street 24 (118346170), East St (1090199900), Street 26 (118142811).
  dubai_carmel_school: { x: 126.0, z: 68.0, rotationY: 0.03 },

  // ==================== AL NAHDA COMMUNITY PARK + MOSQUE + PALM VALLEY BLOCK ====================
  // Bounded by Street 33 (118346169), Street 24 (118346170), Street 35 (118346174), Street 26 (118142811).
  al_nahda_community_park: { x: 52.0, z: 8.0, rotationY: 0 },
  al_nahda_mosque_canopy: { x: 42.0, z: 88.0, rotationY: 0.03 },
  palm_valley_pavilion: { x: 12.5, z: 99.5, rotationY: 0.03 },

  // ==================== SE AMMAN SERVICE RD SKYLINE (WEST OF WAY 118142826) ====================
  // Bounded east by Amman Service Rd (118142826) and west by 28 St Loop (1090199906) / 32 St (118142814).
  al_reem_building: { x: 328.0, z: 136.0, rotationY: -1.04 },
  shadab_bms_tower: { x: 348.49, z: 169.61, rotationY: 0.58 },
  ahli_house_c_sava: { x: 382.0, z: 222.53, rotationY: 0.531 },
  panoor_terracotta_tower: { x: 416.0, z: 282.0, rotationY: 0.40 },
  al_nahda_residence_nawaes: { x: 424.0, z: 310.0, rotationY: 0.36 },

  // ==================== 19A STREET SOUTH & WEST ====================
  street19a_nawaes_market_tower: { x: -135.0, z: 435.0, rotationY: 0.07 },
  street19a_west_boulevard_blocks: { x: -262.0, z: 145.0, rotationY: 0.02 },

  // ==================== STREET 24 / 19A JUNCTION ENSEMBLE ====================
  // Nudged cleanly so its western 3-story block and twin background towers clear Street 24 (118346170) & 19A St.
  street24_19a_junction_block: { x: -116.8, z: -150.0, rotationY: -0.36 },

  // ==================== WEST AMMAN ST & SOUTH-OF-STREET-24 CORRIDOR ====================
  // North of local collector way 118142820 ((-727,-264.9)->(-570.9,-266.2)->(-493.8,-253.6)->(-418.7,-231.7))
  amman_pink_arch_lowrise: { x: -468.0, z: -214.0, rotationY: -0.30 },
  amman_silver_blue_tower: { x: -506.0, z: -224.0, rotationY: -0.28 },
  amman_terracotta_frame_tower: { x: -546.0, z: -234.0, rotationY: -0.24 },
  amman_cream_pediment_tower: { x: -584.0, z: -242.0, rotationY: -0.14 },
  amman_grand_ivory_tower: { x: -628.0, z: -244.0, rotationY: -0.05 },

  // South of West Amman Service Rd (way 118142829 / way 118142834 at z ~ -395..-402, curving SW at x < -1200)
  al_amin_bombay_naan_tower: { x: -748.0, z: -362.0, rotationY: -0.15 },
  amman_steps_clinic_twin_towers: { x: -896.0, z: -372.0, rotationY: 0.0 },
  amman_charcoal_slim_tower: { x: -962.0, z: -372.0, rotationY: 0.0 },
  amman_beit_al_khair: { x: -1042.0, z: -372.0, rotationY: 0.0 },
  nmc_specialty_hospital: { x: -1104.0, z: -366.0, rotationY: -0.06 },
  amman_bronze_glass_tower: { x: -1220.0, z: -348.0, rotationY: -0.58 },
  emirates_stars_hotel_apartments: { x: -1260.0, z: -292.0, rotationY: -0.78 },
};

/**
 * Applies verified 1:1 GPS OSM building footprint placement & uniform scale (or manual plot override)
 * to a building's world metadata, keeping `bounds`, `focusCamera`, and `focusTarget` synchronized.
 */
export function applyOsmBuildingPlotOverride(meta: StreetAssetMeta): StreetAssetMeta {
  const fp = OSM_BUILDING_FOOTPRINTS[meta.id];
  if (fp) {
    const dx = fp.x - meta.position.x;
    const dz = fp.z - meta.position.z;
    const sx = fp.scaleX ?? fp.uniformScale;
    const sy = fp.scaleY ?? fp.uniformScale;
    const sz = fp.scaleZ ?? fp.uniformScale;
    const horizScale = Math.max(sx, sz);
    const scaledH = Number((meta.bounds.y * sy).toFixed(2));
    const camOffsetX = (meta.focusCamera.x - meta.position.x) * Math.max(1, horizScale * 0.85);
    const camOffsetY = Math.max(meta.focusCamera.y, scaledH * 0.42);
    const camOffsetZ = (meta.focusCamera.z - meta.position.z) * Math.max(1, horizScale * 0.85);
    return {
      ...meta,
      position: {
        x: fp.x,
        y: meta.position.y,
        z: fp.z,
      },
      rotationY: fp.rotationY,
      bounds: {
        x: fp.footprintW,
        y: scaledH,
        z: fp.footprintD,
      },
      focusCamera: {
        x: Number((fp.x + camOffsetX).toFixed(2)),
        y: Number(camOffsetY.toFixed(2)),
        z: Number((fp.z + camOffsetZ).toFixed(2)),
      },
      focusTarget: {
        x: Number((meta.focusTarget.x + dx).toFixed(2)),
        y: Number((meta.focusTarget.y * sy).toFixed(2)),
        z: Number((meta.focusTarget.z + dz).toFixed(2)),
      },
    };
  }

  const override = OSM_BUILDING_PLOT_OVERRIDES[meta.id];
  if (!override) return meta;

  const dx = override.x - meta.position.x;
  const dz = override.z - meta.position.z;

  return {
    ...meta,
    position: {
      x: override.x,
      y: meta.position.y,
      z: override.z,
    },
    rotationY: override.rotationY ?? meta.rotationY,
    focusCamera: {
      x: Number((meta.focusCamera.x + dx).toFixed(2)),
      y: meta.focusCamera.y,
      z: Number((meta.focusCamera.z + dz).toFixed(2)),
    },
    focusTarget: {
      x: Number((meta.focusTarget.x + dx).toFixed(2)),
      y: meta.focusTarget.y,
      z: Number((meta.focusTarget.z + dz).toFixed(2)),
    },
  };
}

/**
 * Applies exact 1:1 GPS camera framing override (if defined) for repositioned Al Nahda 2 presets.
 */
export function applyOsmCameraPresetOverride(preset: CameraPreset): CameraPreset {
  const override = OSM_CAMERA_PRESET_OVERRIDES[preset.id];
  if (!override) return preset;
  return {
    ...preset,
    position: { ...override.position },
    target: { ...override.target },
  };
}
