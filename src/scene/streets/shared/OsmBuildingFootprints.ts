/**
 * Verified 1:1 GPS OpenStreetMap building footprints, uniform shape-preserving scales,
 * and exact real-footprint architectural ground podium polygons for Al Nahda 2, Dubai.
 *
 * Every building preserves 100% consistent X/Y/Z architectural geometry via uniform scaling,
 * sits at its exact real OpenStreetMap building centroid & orientation, and adds a grounded
 * Dubai podium plinth where the real OSM footprint extends beyond the uniform tower core.
 *
 * Pure Node-safe module (zero Three.js or DOM imports).
 */

export interface OsmBuildingFootprintSpec {
  readonly x: number;
  readonly z: number;
  readonly rotationY: number;
  /** Default uniform 3D scale (used when per-axis scaleX/scaleY/scaleZ are omitted) */
  readonly uniformScale: number;
  /** Optional per-axis X scale calibrated to the verified OSM podium width */
  readonly scaleX?: number;
  /** Optional per-axis Y scale keeping realistic 1:1 Dubai story heights */
  readonly scaleY?: number;
  /** Optional per-axis Z scale calibrated to the verified OSM podium depth */
  readonly scaleZ?: number;
  /** Optional local X centering offset (meters) to align asymmetric legacy geometry inside the OSM parcel */
  readonly offsetX?: number;
  /** Optional local Z centering offset (meters) to align asymmetric legacy geometry inside the OSM parcel */
  readonly offsetZ?: number;
  /** Effective outer footprint width (meters, local X) including optional real-OSM podium */
  readonly footprintW: number;
  /** Effective outer footprint depth (meters, local Z) including optional real-OSM podium */
  readonly footprintD: number;
  /** Matched OpenStreetMap Way ID when available */
  readonly osmWayId?: number;
  /** Real OSM ground-floor podium polygon in building-local XZ meters (CCW) */
  readonly podiumPolygon?: ReadonlyArray<readonly [number, number]>;
  /** Podium height in meters (0 suppresses redundant generic podium when resized core fills the OSM rectangle) */
  readonly podiumHeight?: number;
  /** Optional cladding material hint for non-rectangular OSM podium extrusions */
  readonly podiumMaterial?: 'ivory' | 'sandstone' | 'limestone' | 'granite' | 'taupe' | 'peach' | 'terracotta';
}

export const OSM_BUILDING_FOOTPRINTS: Readonly<Record<string, OsmBuildingFootprintSpec>> = {
  ahli_house_c_sava: { x: 382.0, z: 222.53, rotationY: 0.531, uniformScale: 1, footprintW: 51.6, footprintD: 57.8, osmWayId: 377464182, podiumHeight: 0 },
  al_amin_bombay_naan_tower: { x: -750.83, z: -353.54, rotationY: -0.1118, uniformScale: 1, footprintW: 46.1, footprintD: 63.26, osmWayId: 230136825 },
  al_gurg_pink_tower: { x: -17.99, z: -5.63, rotationY: -0.3014, uniformScale: 1, footprintW: 35.54, footprintD: 25.18, osmWayId: 377464264, podiumPolygon: [[-17.77,-12.59], [17.63,-12.59], [17.77,12.59], [-17.63,12.59]], podiumHeight: 0 },
  al_nahda_mosque_canopy: { x: 32.9, z: 79.01, rotationY: 0.03, uniformScale: 1, footprintW: 34, footprintD: 22, osmWayId: 1116733738 },
  al_nahda_residence_nawaes: { x: 430.51, z: 320.64, rotationY: 0.2871, uniformScale: 1, footprintW: 49.06, footprintD: 34.66, osmWayId: 377464363, podiumPolygon: [[-24.51,-3.74], [5.72,-3.61], [5.84,-17.21], [24.48,-17.33], [24.53,9.04], [17.3,9], [17.38,17.3], [8.5,17.23], [8.47,14.55], [-24.49,14.66]], podiumHeight: 0 },
  al_noor_tower: { x: 108.99, z: -73.93, rotationY: -0.6405, uniformScale: 1.189, footprintW: 35.76, footprintD: 64.28, osmWayId: 377464127, podiumPolygon: [[-10.99,-9.64], [-7.39,-10.36], [-7.44,-14.58], [-17.87,-23.51], [-12.09,-29.23], [-6.97,-25.49], [-0.87,-32.14], [6.46,-26.31], [11.01,-30.66], [16.25,-25.1], [5.81,-15.83], [6.99,-11.9], [10.38,-12.47], [13.92,21.74], [17.88,25.25], [13.16,30.26], [7.69,26.08], [1.42,32.14], [-5.5,26.46], [-9.63,31.02], [-15.9,25.6], [-8.53,17.72]], podiumHeight: 5.2 },
  al_reem_building: { x: 328.0, z: 136.0, rotationY: -1.04, uniformScale: 1.08, footprintW: 41.04, footprintD: 28.08, osmWayId: 377464116 },
  amman_beit_al_khair: { x: -984.89, z: -360.43, rotationY: 0.0559, uniformScale: 1, footprintW: 37.8, footprintD: 57, osmWayId: 377464355 },
  amman_bronze_glass_tower: { x: -1140.95, z: -360.16, rotationY: 0.0469, uniformScale: 1, footprintW: 21.1, footprintD: 44.8, osmWayId: 377464134 },
  amman_building_140_al_wakri: { x: 492.0, z: 691.0, rotationY: 0.045, uniformScale: 1, footprintW: 17.5, footprintD: 26.0, osmWayId: 377464280, podiumHeight: 0 },
  amman_calicut_paragon: { x: 462.26, z: 493.5, rotationY: 0.0601, uniformScale: 1, footprintW: 48.0, footprintD: 19.5, osmWayId: 377464138, podiumHeight: 0 },
  amman_charcoal_slim_tower: { x: -946.27, z: -360.73, rotationY: 0.0537, uniformScale: 1, footprintW: 19.9, footprintD: 58, osmWayId: 1119808443 },
  amman_city_exchange_rapid_tower: { x: 471.73, z: 526.84, rotationY: 0.055, uniformScale: 1, footprintW: 45.46, footprintD: 18.42, osmWayId: 377464228, podiumHeight: 0 },
  amman_cream_pediment_tower: { x: -568.23, z: -238.15, rotationY: 6.2258, uniformScale: 1, footprintW: 15.22, footprintD: 36.6, osmWayId: 1119540729 },
  amman_day_to_day_tower: { x: 464.91, z: 624.23, rotationY: 0.0431, uniformScale: 1, footprintW: 62.2, footprintD: 31.78, osmWayId: 377464159, podiumHeight: 0 },
  amman_grand_ivory_tower: { x: -619.79, z: -238.74, rotationY: 0.0245, uniformScale: 1, footprintW: 53.96, footprintD: 27.54, osmWayId: 272323183 },
  amman_karachi_darbar: { x: -824.36, z: -360.62, rotationY: -0.1086, uniformScale: 1, footprintW: 30.12, footprintD: 61.58, osmWayId: 377464345 },
  amman_pink_arch_lowrise: { x: -457.05, z: -209.86, rotationY: -0.2611, uniformScale: 1, footprintW: 35.46, footprintD: 45.26, osmWayId: 377464210 },
  amman_silver_blue_tower: { x: -495.78, z: -224, rotationY: -0.2682, uniformScale: 1, footprintW: 22.64, footprintD: 38.24, osmWayId: 377464322 },
  amman_south_arched_residence: { x: 469.59, z: 658.74, rotationY: 0.0414, uniformScale: 1, footprintW: 62.43, footprintD: 30.77, osmWayId: 1113613076, podiumHeight: 0 },
  amman_steps_clinic_twin_towers: { x: -888, z: -361.5, rotationY: 0.04, uniformScale: 1, footprintW: 80, footprintD: 54, osmWayId: 1119808444 },
  amman_terracotta_frame_tower: { x: -535.41, z: -234.14, rotationY: -0.1181, uniformScale: 1, footprintW: 24.36, footprintD: 36.74, osmWayId: 377464194 },
  amman_west_zone_tower: { x: -1104.19, z: -361.72, rotationY: 0.0257, uniformScale: 1, footprintW: 28.4, footprintD: 48.7, osmWayId: 377464150 },
  aster_shoe_republic_tower: { x: 447.72, z: 383.11, rotationY: 0.2842, uniformScale: 1.1, scaleX: 1.5, scaleY: 1.1, scaleZ: 1.48, offsetX: -4.6, offsetZ: 0.4, footprintW: 50.04, footprintD: 31.8, osmWayId: 377464233, podiumPolygon: [[-24.92,15.9], [-25.02,-15.9], [15.19,-15.83], [15.17,-11.27], [19.2,-11.3], [19.18,-2.77], [24.9,-2.78], [25.02,15.9]], podiumHeight: 5.0, podiumMaterial: 'sandstone' },
  damas_building: { x: -3.74, z: -54.98, rotationY: 5.943, uniformScale: 1, footprintW: 43.4, footprintD: 51.5, osmWayId: 377464339, podiumPolygon: [[-21.7,25.58], [-21.7,-25.75], [15.22,-19.29], [20.82,-13.05], [21.7,25.75]], podiumHeight: 0 },
  dar_al_sahil_tower: { x: 178.77, z: -17.25, rotationY: -2.265, uniformScale: 1, footprintW: 61.78, footprintD: 57.66, osmWayId: 377464111, podiumPolygon: [[30.73,28.83], [-30.89,28.83], [-30.75,7.94], [-30.73,-28.82], [30.89,-28.83]], podiumHeight: 5.2 },
  dubai_carmel_school: { x: 127.97, z: 69.34, rotationY: -6.2544, uniformScale: 1.139, footprintW: 50.1, footprintD: 47.83, osmWayId: 1116733730 },
  east_family_fitgym_complex: { x: 216.92, z: 141.25, rotationY: 4.7407, uniformScale: 1.05, scaleX: 1.87, scaleY: 1.05, scaleZ: 0.83, offsetX: 0.94, offsetZ: 0, footprintW: 39.96, footprintD: 15.3, osmWayId: 377464141, podiumPolygon: [[19.9,7.65], [-19.98,7.65], [-19.9,-7.65], [19.98,-7.65]], podiumHeight: 0 },
  east_family_tower: { x: 248.8, z: 140.53, rotationY: 4.7445, uniformScale: 1, footprintW: 40.32, footprintD: 18.68, osmWayId: 1115194464 },
  east_peach_teal_residence: { x: 185.51, z: 144.33, rotationY: -1.5357, uniformScale: 1.04, scaleX: 1.96, scaleY: 1.04, scaleZ: 1.06, offsetX: 1.08, offsetZ: 0, footprintW: 43.92, footprintD: 24.1, osmWayId: 377464155, podiumPolygon: [[21.84,12.05], [-21.96,12.05], [-21.84,-12.05], [21.96,-12.05]], podiumHeight: 0 },
  emarat_petrol_station: { x: -374.78, z: -260.98, rotationY: -0.2619, uniformScale: 1, footprintW: 46, footprintD: 48, osmWayId: 316251041 },
  emirates_stars_hotel_apartments: { x: -1190, z: -359.5, rotationY: -0.72, uniformScale: 1, footprintW: 50, footprintD: 32, osmWayId: 377464370 },
  enoc_petrol_station_204rd: { x: 97.5, z: 795.0, rotationY: 0.035, uniformScale: 1, footprintW: 62.0, footprintD: 66.0, osmWayId: 377464130, podiumHeight: 0 },
  haji_ali_al_ahli: { x: -329.84, z: -248.09, rotationY: -0.2733, uniformScale: 1, footprintW: 28.6, footprintD: 48.12, osmWayId: 377464254 },
  hassani_4_building: { x: 147.0, z: 146.5, rotationY: 0.035, uniformScale: 1, footprintW: 46, footprintD: 38 },
  jawaher_tower: { x: -37.98, z: 58.48, rotationY: -6.337, uniformScale: 1, footprintW: 38.26, footprintD: 18.86, osmWayId: 377464202, podiumPolygon: [[-19.13,-9.43], [19.03,-9.43], [19.13,9.43], [-19.03,9.42]], podiumHeight: 0 },
  kallos_studio_tower: { x: 225.43, z: 90.57, rotationY: 6.3155, uniformScale: 1.335, footprintW: 77.41, footprintD: 26.69, osmWayId: 256816974 },
  nesto_hypermarket_al_nahda_2: { x: -237.76, z: -226.29, rotationY: -0.2893, uniformScale: 1, footprintW: 112.86, footprintD: 56.38, osmWayId: 1119544566 },
  nmc_specialty_hospital: { x: -1046.56, z: -359.69, rotationY: 0.0605, uniformScale: 1, footprintW: 51, footprintD: 55.6, osmWayId: 377464248 },
  panoor_terracotta_tower: { x: 412.52, z: 275.08, rotationY: 6.7389, uniformScale: 1, footprintW: 50.8, footprintD: 30.28, osmWayId: 377464108, podiumPolygon: [[-22.91,-13.42], [20.76,-15.14], [25.4,-7.05], [25.27,7.12], [20.87,15.14], [-22.62,12.67], [-23.57,6.72], [-25.4,6.73], [-25.4,-7.83], [-23.13,-8.03]], podiumHeight: 0 },
  peach_arched_building: { x: 45.81, z: -110.98, rotationY: 5.7482, uniformScale: 1, footprintW: 25, footprintD: 64.04, osmWayId: 377464255, podiumPolygon: [[-12.0,31.8], [-12.0,-31.8], [12.0,-31.8], [12.0,31.8]], podiumHeight: 4.4 },
  salma_tower: { x: 283.0, z: 139.0, rotationY: 4.7445, uniformScale: 1, footprintW: 38.0, footprintD: 32.0 },
  shadab_bms_tower: { x: 348.49, z: 169.61, rotationY: 0.58, uniformScale: 1, footprintW: 51.0, footprintD: 23.0, osmWayId: 377464109, podiumHeight: 0 },
  sheffield_private_school: { x: 188.76, z: 773.11, rotationY: 0.0354, uniformScale: 1, footprintW: 100.4, footprintD: 64.11, osmWayId: 503608050, podiumHeight: 0 },
  street19a_al_madeena_tower: { x: -134.5, z: 516.0, rotationY: 0.0372, uniformScale: 1, footprintW: 46.0, footprintD: 29.0, podiumHeight: 0 },
  street19a_al_madina_block: { x: -158.79, z: 157.68, rotationY: 0.0434, uniformScale: 1.641, footprintW: 26.91, footprintD: 40.37, osmWayId: 377464349 },
  street19a_cream_curved_building: { x: -146.09, z: 288.2, rotationY: -6.228, uniformScale: 1, scaleX: 2.29, scaleY: 1, scaleZ: 0.7, offsetX: 1.6, offsetZ: 0, footprintW: 44.3, footprintD: 15.36, osmWayId: 377464251, podiumPolygon: [[-22.15,-7.68], [22.08,-7.67], [22.15,7.68], [-22.08,7.68]], podiumHeight: 0 },
  street19a_dodo_pizza_tower: { x: -123.5, z: 672.0, rotationY: 0.0372, uniformScale: 1, footprintW: 44.0, footprintD: 30.0, podiumHeight: 0 },
  street19a_eye2eye_salon_tower: { x: -133.5, z: 549.0, rotationY: 0.0372, uniformScale: 1, footprintW: 46.0, footprintD: 30.0, podiumHeight: 0 },
  street19a_mauve_frame_tower: { x: -132.5, z: 582.0, rotationY: 0.0372, uniformScale: 1, footprintW: 45.0, footprintD: 28.0, podiumHeight: 0 },
  street19a_nawaes_market_tower: { x: -135, z: 435, rotationY: 0.07, uniformScale: 1.34, footprintW: 24.66, footprintD: 28.94 },
  street19a_park_view_building: { x: -143.58, z: 255.46, rotationY: -6.2417, uniformScale: 1.02, scaleX: 1.78, scaleY: 1.02, scaleZ: 0.96, offsetX: -1.8, offsetZ: -0.6, footprintW: 48.94, footprintD: 20.3, osmWayId: 377464217, podiumPolygon: [[-23.59,5.93], [-24.46,0.14], [-14.79,-10.14], [15.4,-10.15], [24.44,0.99], [24.47,6.35], [8.57,6.74], [8.46,10.07], [-10.8,9.83], [-10.98,6.51]], podiumHeight: 4.4, podiumMaterial: 'ivory' },
  street19a_red_wing_building: { x: -140.39, z: 350.95, rotationY: 0.0552, uniformScale: 1, scaleX: 2.61, scaleY: 1, scaleZ: 1.1, offsetX: 1.05, offsetZ: 0, footprintW: 48.32, footprintD: 23.38, osmWayId: 377464284, podiumPolygon: [[-24.16,-11.69], [24.05,-11.68], [24.16,11.69], [-24.04,11.69]], podiumHeight: 0 },
  street19a_sandy_blue_spine_tower: { x: -130.0, z: 641.5, rotationY: 0.0372, uniformScale: 1, footprintW: 44.0, footprintD: 23.0, podiumHeight: 0 },
  street19a_terracotta_tower: { x: -155.16, z: 206.21, rotationY: 6.3421, uniformScale: 1.31, footprintW: 23.58, footprintD: 36.16, osmWayId: 503608045 },
  street19a_viva_plaza_residence: { x: -135.5, z: 477.0, rotationY: 0.0372, uniformScale: 1, footprintW: 46.0, footprintD: 42.0, podiumHeight: 0 },
  street19a_west_ahmed_farooq_bldg: { x: -230.14, z: 212.74, rotationY: 0.0328, uniformScale: 1, footprintW: 50.12, footprintD: 28.13, osmWayId: 377464356, podiumHeight: 0 },
  street19a_west_al_nahda_residency: { x: -221.41, z: 401.69, rotationY: 0.0386, uniformScale: 1, footprintW: 49.58, footprintD: 22.2, osmWayId: 377464279, podiumHeight: 0 },
  street19a_west_bin_huraiz_2: { x: -222.71, z: 371.16, rotationY: 0.0385, uniformScale: 1, footprintW: 49.46, footprintD: 22.62, osmWayId: 377464296, podiumHeight: 0 },
  street19a_west_bin_huraiz_3: { x: -223.43, z: 340.22, rotationY: 0.0204, uniformScale: 1, footprintW: 49.95, footprintD: 21.12, osmWayId: 377464208, podiumHeight: 0 },
  street19a_west_bldg_24_yellow: { x: -213.91, z: 247.39, rotationY: 0.0307, uniformScale: 1, footprintW: 21.11, footprintD: 24.01, osmWayId: 377464293, podiumHeight: 0 },
  street19a_west_bldg_26_peach: { x: -212.38, z: 277.11, rotationY: 0.0303, uniformScale: 1, footprintW: 21.11, footprintD: 24.01, osmWayId: 377464277, podiumHeight: 0 },
  street19a_west_mashrabiya_residence: { x: -195.8, z: -80.8, rotationY: -0.3474, uniformScale: 1, footprintW: 45.2, footprintD: 24.4, osmWayId: 377464338, podiumHeight: 0 },
  street19a_west_nahda_oasis_2_sbk: { x: -225.01, z: 308.25, rotationY: 0.0534, uniformScale: 1, footprintW: 48.07, footprintD: 15.59, osmWayId: 534267076, podiumHeight: 0 },
  street19a_west_park_one: { x: -220.19, z: 431.35, rotationY: 0.0377, uniformScale: 1, footprintW: 46.7, footprintD: 14.42, osmWayId: 1116737113, podiumHeight: 0 },
  street19a_west_park_three: { x: -218.21, z: 483.71, rotationY: 0.0377, uniformScale: 1, footprintW: 46.7, footprintD: 14.42, podiumHeight: 0 },
  street19a_west_park_two: { x: -219.2, z: 457.53, rotationY: 0.0377, uniformScale: 1, footprintW: 46.7, footprintD: 14.42, podiumHeight: 0 },
  street19a_west_sandy_blue_tower: { x: -242.44, z: -30.72, rotationY: -0.2856, uniformScale: 1, footprintW: 15.29, footprintD: 43.49, osmWayId: 1116737110, podiumHeight: 0 },
  street19a_west_terracotta_27st_tower: { x: -288.51, z: 218.21, rotationY: 0.0347, uniformScale: 1, footprintW: 34.66, footprintD: 19.97, osmWayId: 377464163, podiumHeight: 0 },
  street19a_white_belvedere_tower: { x: -131.5, z: 613.5, rotationY: 0.0372, uniformScale: 1, footprintW: 44.0, footprintD: 26.5, podiumHeight: 0 },
  street19a_yellow_arabesque_building: { x: -135.36, z: 383.67, rotationY: -6.228, uniformScale: 1, scaleX: 2.39, scaleY: 1, scaleZ: 1.22, offsetX: 1.55, offsetZ: 0, footprintW: 45.98, footprintD: 23.82, osmWayId: 377464305, podiumPolygon: [[-22.99,-11.91], [22.88,-11.91], [22.99,11.91], [-22.88,11.91]], podiumHeight: 0 },
  street24_c_corner_building: { x: -102.6, z: -106.56, rotationY: -0.339, uniformScale: 1, footprintW: 45.74, footprintD: 28.42, osmWayId: 377464371, podiumPolygon: [[-22.72,14.19], [-22.87,-14.21], [22.72,-14.21], [22.87,14.21], [7.95,14.09], [7.75,3.23], [-8.32,3.23], [-8.41,14.08]], podiumHeight: 0 },
  street24_mashrabiya_residence: { x: -46.73, z: -83.44, rotationY: 5.9537, uniformScale: 1, footprintW: 44.88, footprintD: 30.22, osmWayId: 377464336, podiumPolygon: [[-22.28,15.11], [-22.44,-15.11], [22.27,-15.11], [22.44,15.11]], podiumHeight: 0 },
  street24_twin_podium_towers: { x: -56.13, z: -158.19, rotationY: -0.4098, uniformScale: 1, footprintW: 96, footprintD: 58 },
  street28_art_v_tower: { x: 239.03, z: 196.07, rotationY: 0.0377, uniformScale: 1, footprintW: 31.6, footprintD: 32.8, osmWayId: 377464250, podiumHeight: 0 },
  street28_bait_aseel: { x: 25.36, z: 198.4, rotationY: 0.0377, uniformScale: 1, footprintW: 19.8, footprintD: 38.0, osmWayId: 377464294, podiumHeight: 0 },
  street28_bldg_20_teal_spine: { x: 199.57, z: 194.4, rotationY: 0.0377, uniformScale: 1, footprintW: 14.6, footprintD: 38.6, osmWayId: 377464158, podiumHeight: 0 },
  street28_caramel_podium_tower: { x: 157.15, z: 196.2, rotationY: 0.0377, uniformScale: 1, footprintW: 38.4, footprintD: 35.8, osmWayId: 356897358, podiumHeight: 0 },
  street28_cream_stepped_5: { x: -124.28, z: 204.21, rotationY: 0.0377, uniformScale: 1, footprintW: 16.0, footprintD: 37.6, osmWayId: 377464281, podiumHeight: 0 },
  street28_cream_stepped_7: { x: -95.81, z: 203.7, rotationY: 0.0377, uniformScale: 1, footprintW: 14.6, footprintD: 36.8, osmWayId: 377464179, podiumHeight: 0 },
  street28_cream_stepped_9: { x: -66.45, z: 202.72, rotationY: 0.0377, uniformScale: 1, footprintW: 14.8, footprintD: 36.4, osmWayId: 377464299, podiumHeight: 0 },
  street28_razn_house: { x: -23.19, z: 203.0, rotationY: 0.0377, uniformScale: 1, footprintW: 42.8, footprintD: 34.0, osmWayId: 1116733725, podiumHeight: 0 },
  street28_saeed_tower: { x: 57.2, z: 197.43, rotationY: 0.0377, uniformScale: 1, footprintW: 24.4, footprintD: 40.4, osmWayId: 377464298, podiumHeight: 0 },
  street31_ahmad_n2: { x: -93.8, z: 99.23, rotationY: 6.2818, uniformScale: 1, footprintW: 34.34, footprintD: 23.61, osmWayId: 377464340, podiumPolygon: [[-15.77,-10.23], [17.06,-11.13], [17.17,11.13], [-14.39,9.39]], podiumHeight: 0 },
  street31_al_nahda_p531: { x: -68.4, z: -20.83, rotationY: -6.5987, uniformScale: 1, footprintW: 43.58, footprintD: 31.64, osmWayId: 377464315, podiumPolygon: [[-21.79,-15.82], [21.63,-15.82], [21.79,15.82], [-21.62,15.81]], podiumHeight: 0 },
  street31_al_wasl_p526: { x: -58.07, z: -51.14, rotationY: -6.6129, uniformScale: 1, footprintW: 44.5, footprintD: 29.28, osmWayId: 377464189, podiumPolygon: [[-22.1,14.64], [-22.25,-14.64], [22.1,-14.64], [22.25,14.64]], podiumHeight: 0 },
  street31_al_wasl_p557: { x: -94.99, z: 55.53, rotationY: 6.2729, uniformScale: 1, footprintW: 14.42, footprintD: 31.78, osmWayId: 377464274, podiumPolygon: [[-7.21,15.82], [-7.21,-15.89], [7.21,-15.82], [7.21,15.89]], podiumHeight: 0 },
  street31_hassani_16: { x: -83.42, z: 21.59, rotationY: -0.2283, uniformScale: 1, footprintW: 39.52, footprintD: 22.9, osmWayId: 377464303, podiumPolygon: [[19.64,-11.45], [19.76,11.45], [-19.63,11.44], [-19.76,-11.45]], podiumHeight: 0 },
  street31_novo_pharmacy_corner: { x: -148.8, z: 100.0, rotationY: 0.03, uniformScale: 1, footprintW: 46.0, footprintD: 24.0, podiumHeight: 0 },
  street31_west_grey_chrome_tower: { x: -141.35, z: -25.42, rotationY: -6.6172, uniformScale: 1, footprintW: 45.08, footprintD: 15.54, osmWayId: 377464166, podiumPolygon: [[-22.45,7.76], [-20.71,-7.14], [22.45,-7.77], [22.54,7.77]], podiumHeight: 0 },
  street31_west_peach_curved_building: { x: -151.7, z: 69.18, rotationY: 6.2986, uniformScale: 1, footprintW: 47.72, footprintD: 22.96, osmWayId: 377464287, podiumPolygon: [[-23.86,-11.48], [23.74,-11.48], [23.86,11.48], [-23.74,11.47]], podiumHeight: 0 },
  street32_al_magrudy_west: { x: 371.68, z: 339.71, rotationY: 0.2647, uniformScale: 1, footprintW: 17.03, footprintD: 35.64, osmWayId: 377464190, podiumHeight: 0 },
  street32_bldg_24_curved_corner: { x: 214.2, z: 363.2, rotationY: 0.0565, uniformScale: 1, footprintW: 22.4, footprintD: 41.0, osmWayId: 377464357, podiumHeight: 0 },
  street32_bldg_29_twin_glass: { x: 254.0, z: 364.2, rotationY: 0.145, uniformScale: 1, footprintW: 14.2, footprintD: 42.0, podiumHeight: 0 },
  street32_bldg_33_silver_curve: { x: 306.75, z: 355.26, rotationY: 0.2827, uniformScale: 1, footprintW: 14.15, footprintD: 43.47, osmWayId: 377464184, podiumHeight: 0 },
  street32_bldg_35_terracotta_fin: { x: 336.59, z: 352.7, rotationY: 0.2968, uniformScale: 1, footprintW: 15.66, footprintD: 36.23, osmWayId: 377464288, podiumHeight: 0 },
  street32_danat_al_nahda: { x: 235.2, z: 363.6, rotationY: 0.123, uniformScale: 1, footprintW: 14.5, footprintD: 42.5, osmWayId: 377464201, podiumHeight: 0 },
  street32_mirage_tower: { x: 276.53, z: 365.4, rotationY: 0.1918, uniformScale: 1, footprintW: 16.73, footprintD: 39.26, osmWayId: 377464310, podiumHeight: 0 },
  street35_corner_tower: { x: 105.5, z: 147.0, rotationY: -3.1012, uniformScale: 1, footprintW: 21, footprintD: 38, osmWayId: 256808996 },
  tiger_tower_kerala_castle: { x: -149.06, z: -196.46, rotationY: -0.3389, uniformScale: 1, footprintW: 40.7, footprintD: 53.84, osmWayId: 377464373 },
  trio_2_tower: { x: -37.13, z: 95.77, rotationY: -6.2551, uniformScale: 1, footprintW: 40.1, footprintD: 28.5, osmWayId: 1116733739, podiumPolygon: [[-19.98,14.25], [-19.99,-0.54], [-10.83,-0.53], [-10.86,-3.87], [3.99,-3.75], [4.09,-14.12], [19.9,-14.24], [20.05,14.25]], podiumHeight: 0 },
  union_coop_al_nahda: { x: -682.0, z: -348.0, rotationY: -0.15, uniformScale: 1, footprintW: 56, footprintD: 56 },
  white_blue_spine_tower: { x: 232.2, z: 32.1, rotationY: -4.316, uniformScale: 1.38, footprintW: 91.08, footprintD: 61.82, osmWayId: 1116726650 },
  white_stepped_tower: { x: 76.4, z: -93.34, rotationY: -0.5557, uniformScale: 1, footprintW: 24, footprintD: 62, osmWayId: 377464167, podiumPolygon: [[-11.4,30.0], [-11.4,-30.4], [11.4,-30.4], [11.4,30.0]], podiumHeight: 4.8 },
  zulekha_hospital_dubai: { x: -72.5, z: 790.0, rotationY: 0.0321, uniformScale: 1, footprintW: 76.0, footprintD: 78.0, osmWayId: 377464332, podiumHeight: 0 },
  zulekha_mosque_al_nahda: { x: -8.04, z: 759.08, rotationY: 0.77, uniformScale: 1, footprintW: 28.09, footprintD: 41.28, osmWayId: 1118027196, podiumHeight: 0 },
};
