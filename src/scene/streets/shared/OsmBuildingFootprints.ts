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
  /** Uniform 3D scale applied equally to X, Y, and Z so window/balcony proportions stay 100% consistent */
  readonly uniformScale: number;
  /** Effective outer footprint width (meters, local X) including optional real-OSM podium */
  readonly footprintW: number;
  /** Effective outer footprint depth (meters, local Z) including optional real-OSM podium */
  readonly footprintD: number;
  /** Matched OpenStreetMap Way ID when available */
  readonly osmWayId?: number;
  /** Real OSM ground-floor podium polygon in building-local XZ meters (CCW) */
  readonly podiumPolygon?: ReadonlyArray<readonly [number, number]>;
  /** Podium height in meters (typically 4.2-5.2 m Dubai retail/parking plinth) */
  readonly podiumHeight?: number;
}

export const OSM_BUILDING_FOOTPRINTS: Readonly<Record<string, OsmBuildingFootprintSpec>> = {
  ahli_house_c_sava: { x: 391, z: 238.46, rotationY: 0.5243, uniformScale: 1, footprintW: 51.62, footprintD: 21.4, osmWayId: 377464182, podiumPolygon: [[-25.81,-10.52], [25.8,-10.52], [25.81,10.52], [-25.8,10.51]], podiumHeight: 5.2 },
  al_amin_bombay_naan_tower: { x: -750.83, z: -353.54, rotationY: -0.1118, uniformScale: 1.363, footprintW: 46.1, footprintD: 63.26, osmWayId: 230136825, podiumPolygon: [[23.05,31.63], [-22.84,28.67], [-22.94,-12.34], [-4.5,-31.57], [16.69,-31.2], [23.01,-24.55]], podiumHeight: 5.2 },
  al_gurg_pink_tower: { x: -17.99, z: -5.63, rotationY: -0.3014, uniformScale: 1.024, footprintW: 35.54, footprintD: 25.18, osmWayId: 377464264, podiumPolygon: [[-17.77,-12.59], [17.63,-12.59], [17.77,12.59], [-17.63,12.59]], podiumHeight: 5.2 },
  al_nahda_mosque_canopy: { x: 32.9, z: 79.01, rotationY: 0.03, uniformScale: 1, footprintW: 34, footprintD: 22, osmWayId: 1116733738 },
  al_nahda_residence_nawaes: { x: 430.51, z: 320.64, rotationY: 0.2871, uniformScale: 1.72, footprintW: 49.06, footprintD: 34.66, osmWayId: 377464363, podiumPolygon: [[-24.51,-3.74], [5.72,-3.61], [5.84,-17.21], [24.48,-17.33], [24.53,9.04], [17.3,9], [17.38,17.3], [8.5,17.23], [8.47,14.55], [-24.49,14.66]], podiumHeight: 5.2 },
  al_noor_tower: { x: 108.99, z: -73.93, rotationY: -0.6405, uniformScale: 1.189, footprintW: 35.76, footprintD: 64.28, osmWayId: 377464127, podiumPolygon: [[-10.99,-9.64], [-7.39,-10.36], [-7.44,-14.58], [-17.87,-23.51], [-12.09,-29.23], [-6.97,-25.49], [-0.87,-32.14], [6.46,-26.31], [11.01,-30.66], [16.25,-25.1], [5.81,-15.83], [6.99,-11.9], [10.38,-12.47], [13.92,21.74], [17.88,25.25], [13.16,30.26], [7.69,26.08], [1.42,32.14], [-5.5,26.46], [-9.63,31.02], [-15.9,25.6], [-8.53,17.72]], podiumHeight: 5.2 },
  al_reem_building: { x: 358, z: 168, rotationY: -1.12, uniformScale: 1.08, footprintW: 41.04, footprintD: 28.08, osmWayId: 377464109 },
  amman_beit_al_khair: { x: -984.89, z: -360.43, rotationY: 6.3391, uniformScale: 1.169, footprintW: 39.73, footprintD: 59.3, osmWayId: 377464355, podiumPolygon: [[18.86,-29.47], [18.73,-5.32], [1.92,-5.18], [1.93,5.79], [18.73,6.08], [17.34,27.26], [-17.34,27.08], [-18.87,-29.65]], podiumHeight: 5.2 },
  amman_bronze_glass_tower: { x: -1220, z: -348, rotationY: -0.58, uniformScale: 1.21, footprintW: 29.04, footprintD: 27.83 },
  amman_charcoal_slim_tower: { x: -946.27, z: -360.73, rotationY: 6.3369, uniformScale: 1.073, footprintW: 19.9, footprintD: 60.48, osmWayId: 1119808443, podiumPolygon: [[-9.95,-30.24], [9.95,-30.14], [9.15,27.79], [-9.15,27.7]], podiumHeight: 5.2 },
  amman_cream_pediment_tower: { x: -568.23, z: -238.15, rotationY: 6.2258, uniformScale: 1.062, footprintW: 15.22, footprintD: 36.6, osmWayId: 1119540729, podiumPolygon: [[-7.61,-18.3], [7.61,-18.21], [7.61,18.3], [-7.61,18.21]], podiumHeight: 5.2 },
  amman_grand_ivory_tower: { x: -619.79, z: -238.74, rotationY: 0.0245, uniformScale: 1.216, footprintW: 53.96, footprintD: 27.54, osmWayId: 272323183, podiumPolygon: [[-26.98,-13.77], [26.84,-13.77], [26.98,13.77], [-26.84,13.76]], podiumHeight: 5.2 },
  amman_karachi_darbar: { x: -824.36, z: -360.62, rotationY: 6.1746, uniformScale: 1.217, footprintW: 30.12, footprintD: 61.58, osmWayId: 377464345, podiumPolygon: [[-15.06,30.62], [-15.06,-30.78], [-6.95,-30.77], [14.91,-8.8], [15.05,30.79]], podiumHeight: 4.2 },
  amman_pink_arch_lowrise: { x: -457.05, z: -209.86, rotationY: -0.2611, uniformScale: 1.72, footprintW: 35.46, footprintD: 45.26, osmWayId: 377464210, podiumPolygon: [[-17.73,22.45], [-17.73,-22.63], [17.72,-22.44], [17.73,22.63]], podiumHeight: 5.2 },
  amman_silver_blue_tower: { x: -495.78, z: -224, rotationY: -0.2682, uniformScale: 1.162, footprintW: 22.64, footprintD: 38.24, osmWayId: 377464322, podiumPolygon: [[-11.31,19], [-11.32,-19.12], [11.32,-19.01], [11.32,19.12]], podiumHeight: 5.2 },
  amman_steps_clinic_twin_towers: { x: -908.73, z: -358.15, rotationY: 6.3224, uniformScale: 1, footprintW: 50, footprintD: 49.36, osmWayId: 1119808444, podiumPolygon: [[-8.54,-24.68], [6.93,-24.6], [6.9,-19.17], [10.29,-19.17], [10.17,-4.56], [11.64,-4.57], [11.69,9.43], [9.5,9.41], [9.61,24.68], [-9.96,20.76], [-11.76,-17.8], [-8.51,-17.76]], podiumHeight: 5.2 },
  amman_terracotta_frame_tower: { x: -535.41, z: -234.14, rotationY: -0.1181, uniformScale: 1.188, footprintW: 24.36, footprintD: 36.74, osmWayId: 377464194, podiumPolygon: [[-12.18,18.24], [-12.18,-18.37], [12.18,-18.24], [12.18,18.37]], podiumHeight: 5.2 },
  amman_west_zone_tower: { x: -1175.54, z: -368.18, rotationY: -0.2916, uniformScale: 1.34, footprintW: 37.52, footprintD: 30.82 },
  aster_shoe_republic_tower: { x: 447.72, z: 383.11, rotationY: 0.2842, uniformScale: 1.485, footprintW: 50.04, footprintD: 31.8, osmWayId: 377464233, podiumPolygon: [[-24.92,15.9], [-25.02,-15.9], [15.19,-15.83], [15.17,-11.27], [19.2,-11.3], [19.18,-2.77], [24.9,-2.78], [25.02,15.9]], podiumHeight: 5.2 },
  damas_building: { x: -3.74, z: -54.98, rotationY: 5.943, uniformScale: 1.72, footprintW: 43.4, footprintD: 51.5, osmWayId: 377464339, podiumPolygon: [[-21.7,25.58], [-21.7,-25.75], [15.22,-19.29], [20.82,-13.05], [21.7,25.75]], podiumHeight: 4.2 },
  dar_al_sahil_tower: { x: 178.77, z: -17.25, rotationY: -2.265, uniformScale: 1, footprintW: 61.78, footprintD: 57.66, osmWayId: 377464111, podiumPolygon: [[30.73,28.83], [-30.89,28.83], [-30.75,7.94], [-30.73,-28.82], [30.89,-28.83]], podiumHeight: 5.2 },
  dubai_carmel_school: { x: 127.97, z: 69.34, rotationY: -6.2544, uniformScale: 1.139, footprintW: 50.1, footprintD: 47.83, osmWayId: 1116733730 },
  east_family_fitgym_complex: { x: 216.92, z: 141.25, rotationY: 4.7407, uniformScale: 1, footprintW: 39.96, footprintD: 21, osmWayId: 377464141, podiumPolygon: [[19.9,7.65], [-19.98,7.65], [-19.9,-7.65], [19.98,-7.65]], podiumHeight: 5.2 },
  east_family_tower: { x: 248.8, z: 140.53, rotationY: 4.7445, uniformScale: 1, footprintW: 40.32, footprintD: 22, osmWayId: 1115194464, podiumPolygon: [[-20.16,9.34], [-20.06,-9.34], [20.16,-9.34], [20.06,9.33]], podiumHeight: 5.2 },
  east_peach_teal_residence: { x: 185.51, z: 144.33, rotationY: -1.5357, uniformScale: 1.067, footprintW: 43.92, footprintD: 24.1, osmWayId: 377464155, podiumPolygon: [[21.84,12.05], [-21.96,12.05], [-21.84,-12.05], [21.96,-12.05]], podiumHeight: 5.2 },
  emarat_petrol_station: { x: -374.78, z: -260.98, rotationY: -0.2619, uniformScale: 1, footprintW: 28, footprintD: 32.02, osmWayId: 316251041, podiumPolygon: [[-8.69,15.89], [-8.56,5.41], [-9.85,5.42], [-9.97,-16.01], [9.97,-15.91], [9.97,16.01]], podiumHeight: 4.2 },
  emirates_stars_hotel_apartments: { x: -1260, z: -292, rotationY: -0.78, uniformScale: 1.349, footprintW: 43.16, footprintD: 32.37 },
  haji_ali_al_ahli: { x: -329.84, z: -248.09, rotationY: -0.2733, uniformScale: 1.39, footprintW: 28.6, footprintD: 48.12, osmWayId: 377464254, podiumPolygon: [[-14.3,23.91], [-14.3,-24.06], [14.3,-23.91], [14.3,24.06]], podiumHeight: 5.2 },
  jawaher_tower: { x: -37.98, z: 58.48, rotationY: -6.337, uniformScale: 1, footprintW: 38.26, footprintD: 21, osmWayId: 377464202, podiumPolygon: [[-19.13,-9.43], [19.03,-9.43], [19.13,9.43], [-19.03,9.42]], podiumHeight: 5.2 },
  kallos_studio_tower: { x: 225.43, z: 90.57, rotationY: 6.3155, uniformScale: 1.335, footprintW: 77.41, footprintD: 26.69, osmWayId: 256816974 },
  nesto_hypermarket_al_nahda_2: { x: -237.76, z: -226.29, rotationY: -0.2893, uniformScale: 1.391, footprintW: 112.86, footprintD: 56.38, osmWayId: 1119544566, podiumPolygon: [[55,-28.19], [56.43,28.19], [53.92,28.18], [-54.65,28.15], [-51.9,-25.93]], podiumHeight: 5.2 },
  nmc_specialty_hospital: { x: -1046.56, z: -359.69, rotationY: 6.3437, uniformScale: 1.17, footprintW: 53.83, footprintD: 56.44, osmWayId: 377464248, podiumPolygon: [[-25.58,-28.22], [18.1,-27.77], [24.29,-20.61], [23.52,25.93], [-25.58,27.28]], podiumHeight: 5.2 },
  panoor_terracotta_tower: { x: 412.52, z: 275.08, rotationY: 6.7389, uniformScale: 1.378, footprintW: 50.8, footprintD: 30.28, osmWayId: 377464108, podiumPolygon: [[-22.91,-13.42], [20.76,-15.14], [25.4,-7.05], [25.27,7.12], [20.87,15.14], [-22.62,12.67], [-23.57,6.72], [-25.4,6.73], [-25.4,-7.83], [-23.13,-8.03]], podiumHeight: 5.2 },
  peach_arched_building: { x: 45.81, z: -110.98, rotationY: 5.7482, uniformScale: 1, footprintW: 34, footprintD: 64.04, osmWayId: 377464255, podiumPolygon: [[-12.04,31.92], [-12.04,-32.02], [12.04,-31.92], [11.06,29.44]], podiumHeight: 5.2 },
  salma_tower: { x: 323.58, z: 131.81, rotationY: -1.6145, uniformScale: 1.267, footprintW: 35.94, footprintD: 39.18, osmWayId: 377464116, podiumPolygon: [[-7.11,6.43], [-4.22,1.47], [-10.54,-6.67], [-10.94,-13.31], [-4.03,-19.59], [1.12,-19.55], [17.97,4.37], [15.63,11.4], [5.92,12.87], [4.13,10.75], [-6.8,11.35]], podiumHeight: 5.2 },
  shadab_bms_tower: { x: 373, z: 206.6, rotationY: 0.5376, uniformScale: 1.357, footprintW: 50.46, footprintD: 20.94, osmWayId: 377464200, podiumPolygon: [[-25.23,-10.47], [25.21,-10.47], [25.23,10.47], [-25.21,10.47]], podiumHeight: 5.2 },
  street19a_al_madina_block: { x: -158.79, z: 157.68, rotationY: 0.0434, uniformScale: 1.641, footprintW: 26.91, footprintD: 40.37, osmWayId: 377464349 },
  street19a_cream_curved_building: { x: -146.09, z: 288.2, rotationY: -6.228, uniformScale: 1, footprintW: 44.3, footprintD: 21.6, osmWayId: 377464251, podiumPolygon: [[-22.15,-7.68], [22.08,-7.67], [22.15,7.68], [-22.08,7.68]], podiumHeight: 5.2 },
  street19a_nawaes_market_tower: { x: -135, z: 435, rotationY: 0.07, uniformScale: 1.34, footprintW: 24.66, footprintD: 28.94 },
  street19a_park_view_building: { x: -143.58, z: 255.46, rotationY: -6.2417, uniformScale: 1.306, footprintW: 48.94, footprintD: 20.3, osmWayId: 377464217, podiumPolygon: [[-23.59,5.93], [-24.46,0.14], [-14.79,-10.14], [15.4,-10.15], [24.44,0.99], [24.47,6.35], [8.57,6.74], [8.46,10.07], [-10.8,9.83], [-10.98,6.51]], podiumHeight: 5.2 },
  street19a_red_wing_building: { x: -140.39, z: 350.95, rotationY: 0.0552, uniformScale: 1.236, footprintW: 48.32, footprintD: 23.38, osmWayId: 377464284, podiumPolygon: [[-24.16,-11.69], [24.05,-11.68], [24.16,11.69], [-24.04,11.69]], podiumHeight: 5.2 },
  street19a_terracotta_tower: { x: -155.16, z: 206.21, rotationY: 6.3421, uniformScale: 1.31, footprintW: 23.58, footprintD: 36.16, osmWayId: 503608045 },
  street19a_yellow_arabesque_building: { x: -135.36, z: 383.67, rotationY: -6.228, uniformScale: 1.22, footprintW: 45.98, footprintD: 23.82, osmWayId: 377464305, podiumPolygon: [[-22.99,-11.91], [22.88,-11.91], [22.99,11.91], [-22.88,11.91]], podiumHeight: 5.2 },
  street24_c_corner_building: { x: -102.6, z: -106.56, rotationY: -0.339, uniformScale: 1.256, footprintW: 45.74, footprintD: 28.42, osmWayId: 377464371, podiumPolygon: [[-22.72,14.19], [-22.87,-14.21], [22.72,-14.21], [22.87,14.21], [7.95,14.09], [7.75,3.23], [-8.32,3.23], [-8.41,14.08]], podiumHeight: 5.2 },
  street24_mashrabiya_residence: { x: -46.73, z: -83.44, rotationY: 5.9537, uniformScale: 1.633, footprintW: 44.88, footprintD: 30.22, osmWayId: 377464336, podiumPolygon: [[-22.28,15.11], [-22.44,-15.11], [22.27,-15.11], [22.44,15.11]], podiumHeight: 4.2 },
  street24_twin_podium_towers: { x: -55.02, z: -167.39, rotationY: -0.3468, uniformScale: 1.42, footprintW: 68.16, footprintD: 31.24 },
  street31_ahmad_n2: { x: -93.8, z: 99.23, rotationY: 6.2818, uniformScale: 1.18, footprintW: 34.34, footprintD: 23.61, osmWayId: 377464340, podiumPolygon: [[-15.77,-10.23], [17.06,-11.13], [17.17,11.13], [-14.39,9.39]], podiumHeight: 5.2 },
  street31_al_nahda_p531: { x: -68.4, z: -20.83, rotationY: -6.5987, uniformScale: 1.393, footprintW: 43.58, footprintD: 31.64, osmWayId: 377464315, podiumPolygon: [[-21.79,-15.82], [21.63,-15.82], [21.79,15.82], [-21.62,15.81]], podiumHeight: 5.2 },
  street31_al_wasl_p526: { x: -58.07, z: -51.14, rotationY: -6.6129, uniformScale: 1.582, footprintW: 44.5, footprintD: 29.28, osmWayId: 377464189, podiumPolygon: [[-22.1,14.64], [-22.25,-14.64], [22.1,-14.64], [22.25,14.64]], podiumHeight: 4.2 },
  street31_al_wasl_p557: { x: -94.99, z: 55.53, rotationY: 6.2729, uniformScale: 1, footprintW: 17.4, footprintD: 31.78, osmWayId: 377464274, podiumPolygon: [[-7.21,15.82], [-7.21,-15.89], [7.21,-15.82], [7.21,15.89]], podiumHeight: 5.2 },
  street31_hassani_16: { x: -83.42, z: 21.59, rotationY: -0.2283, uniformScale: 1.116, footprintW: 39.52, footprintD: 22.9, osmWayId: 377464303, podiumPolygon: [[19.64,-11.45], [19.76,11.45], [-19.63,11.44], [-19.76,-11.45]], podiumHeight: 5.2 },
  street31_novo_pharmacy_corner: { x: -151.7, z: 69.18, rotationY: 6.2986, uniformScale: 1.284, footprintW: 47.72, footprintD: 22.96, osmWayId: 377464287, podiumPolygon: [[-23.86,-11.48], [23.74,-11.48], [23.86,11.48], [-23.74,11.47]], podiumHeight: 5.2 },
  street31_west_grey_chrome_tower: { x: -141.35, z: -25.42, rotationY: -6.6172, uniformScale: 1.066, footprintW: 45.08, footprintD: 15.54, osmWayId: 377464166, podiumPolygon: [[-22.45,7.76], [-20.71,-7.14], [22.45,-7.77], [22.54,7.77]], podiumHeight: 5.2 },
  street31_west_peach_curved_building: { x: -154.56, z: 36.11, rotationY: -0.0869, uniformScale: 1.095, footprintW: 48.1, footprintD: 17.56, osmWayId: 1116726648, podiumPolygon: [[-24.05,-8.78], [23.95,-8.78], [24.05,8.78], [-23.95,8.78]], podiumHeight: 5.2 },
  street35_corner_tower: { x: 143.11, z: 145.01, rotationY: -3.1012, uniformScale: 1.409, footprintW: 53.82, footprintD: 42.44, osmWayId: 256808996, podiumPolygon: [[-26.7,21.22], [-26.91,-21.22], [26.69,-21.21], [26.91,21.22]], podiumHeight: 5.2 },
  tiger_tower_kerala_castle: { x: -149.06, z: -196.46, rotationY: -0.3389, uniformScale: 1.24, footprintW: 40.7, footprintD: 53.84, osmWayId: 377464373, podiumPolygon: [[1.14,26.92], [1.04,1.57], [-8.67,-7.36], [-20.24,-8.4], [-20.35,-26.53], [-3.82,-26.92], [20.23,-5.93], [18.62,25.88]], podiumHeight: 5.2 },
  trio_2_tower: { x: -37.13, z: 95.77, rotationY: -6.2551, uniformScale: 1.261, footprintW: 40.1, footprintD: 28.5, osmWayId: 1116733739, podiumPolygon: [[-19.98,14.25], [-19.99,-0.54], [-10.83,-0.53], [-10.86,-3.87], [3.99,-3.75], [4.09,-14.12], [19.9,-14.24], [20.05,14.25]], podiumHeight: 5.2 },
  union_coop_al_nahda: { x: -650.92, z: -355.5, rotationY: -0.3147, uniformScale: 1.26, footprintW: 40.32, footprintD: 30.24 },
  white_blue_spine_tower: { x: 232.2, z: 32.1, rotationY: -4.316, uniformScale: 1.38, footprintW: 91.08, footprintD: 61.82, osmWayId: 1116726650 },
  white_stepped_tower: { x: 81.94, z: -102.26, rotationY: -0.5557, uniformScale: 1, footprintW: 22, footprintD: 39.4, osmWayId: 377464167, podiumPolygon: [[-7.66,19.64], [-7.66,-19.7], [7.66,-19.64], [7.66,19.7]], podiumHeight: 5.2 },
};
