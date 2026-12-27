import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import {
  DEFAULT_LANDING_PRESET_ID,
  DEFAULT_LANDING_STREET_ID,
  StreetRegistry,
} from './StreetRegistry';
import { GeometryPool } from './GeometryPool';
import {
  buildStreetColliders,
  isPositionBlocked,
} from '../character/CharacterController';

test('StreetRegistry registers all 5 Dubai streets in display order with 127 unique assets', () => {
  const streets = StreetRegistry.getStreets();
  assert.deepEqual(
    streets.map((s) => s.id),
    ['street19a', 'street31', 'street24', 'street2', 'street1'],
  );

  const assets = StreetRegistry.getAllAssets();
  assert.equal(assets.length, 127);
  assert.ok(assets.some((a) => a.id === 'street28_art_v_tower'), 'ART V Residence must be registered');
  assert.ok(assets.some((a) => a.id === 'street28_bldg_20_teal_spine'), '28 St Building 20 must be registered');
  assert.ok(assets.some((a) => a.id === 'street28_caramel_podium_tower'), '28 St Caramel-Podium Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street28_saeed_tower'), 'Saeed Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street28_bait_aseel'), 'Bait Aseel must be registered');
  assert.ok(assets.some((a) => a.id === 'street28_razn_house'), 'Razn House must be registered');
  assert.ok(assets.some((a) => a.id === 'street28_cream_stepped_9'), '28 St Cream Stepped #9 must be registered');
  assert.ok(assets.some((a) => a.id === 'street28_cream_stepped_7'), '28 St Cream Stepped #7 must be registered');
  assert.ok(assets.some((a) => a.id === 'street28_cream_stepped_5'), '28 St Cream Stepped #5 must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_viva_plaza_residence'), 'VIVA Plaza Residence must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_al_madeena_tower'), 'Al Madeena Supermarket Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_eye2eye_salon_tower'), 'Eye 2 Eye Ladies Salon Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_mauve_frame_tower'), 'Mauve Frame Atrium Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_white_belvedere_tower'), 'White Belvedere Curved Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_sandy_blue_spine_tower'), 'Sandy Blue-Spine Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_dodo_pizza_tower'), 'Dodo Pizza Mashrabiya Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_mashrabiya_residence'), '19A St West Mashrabiya Residence must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_ahmed_farooq_bldg'), 'Ahmed Farooq Al Awar Building must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_nahda_oasis_2_sbk'), 'Nahda Oasis Residence 2 must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_bin_huraiz_3'), 'Bin Huraiz 3 must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_bin_huraiz_2'), 'Bin Huraiz 2 must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_al_nahda_residency'), 'Al Nahda Residency must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_park_one'), 'Park One Residence must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_park_two'), 'Park Two Residence must be registered');
  assert.ok(assets.some((a) => a.id === 'street19a_west_park_three'), 'Park Three Residence must be registered');
  assert.ok(assets.some((a) => a.id === 'hassani_4_building'), 'Hassani 4 Building must be registered');
  assert.ok(assets.some((a) => a.id === 'al_reem_building'), 'Al Reem Building must be registered');
  assert.ok(assets.some((a) => a.id === 'shadab_bms_tower'), 'Shadab Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'ahli_house_c_sava'), 'Ahli House C Twin Towers must be registered');
  assert.ok(assets.some((a) => a.id === 'panoor_terracotta_tower'), 'Panoor Terracotta Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'al_nahda_residence_nawaes'), 'Al Nahda Residence must be registered');
  assert.ok(assets.some((a) => a.id === 'street32_al_magrudy_west'), 'Al Magrudy Residence West must be registered');
  assert.ok(assets.some((a) => a.id === 'street32_bldg_35_terracotta_fin'), '35, 32 Street must be registered');
  assert.ok(assets.some((a) => a.id === 'street32_bldg_33_silver_curve'), '33, 32 Street must be registered');
  assert.ok(assets.some((a) => a.id === 'street32_mirage_tower'), 'Mirage Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'street32_bldg_29_twin_glass'), '29, 32 Street must be registered');
  assert.ok(assets.some((a) => a.id === 'street32_danat_al_nahda'), 'Danat Al Nahda must be registered');
  assert.ok(assets.some((a) => a.id === 'street32_bldg_24_curved_corner'), '24, 32 Street curved corner must be registered');
  assert.ok(assets.some((a) => a.id === 'aster_shoe_republic_tower'), 'Aster Pharmacy Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'amman_calicut_paragon'), 'Calicut Paragon Building must be registered');
  assert.ok(assets.some((a) => a.id === 'amman_city_exchange_rapid_tower'), 'City Exchange / SPA / Rapid 5 Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'amman_day_to_day_tower'), 'Day to Day Hypermarket & Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'amman_south_arched_residence'), 'South Amman Arched Terracotta Residence must be registered');
  assert.ok(assets.some((a) => a.id === 'amman_building_140_al_wakri'), 'Building 140 Al Wakri Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'rta_paid_parking_plaza'), 'RTA Paid Parking plaza must be registered');
  assert.ok(assets.some((a) => a.id === 'haji_ali_al_ahli'), 'Haji Ali / Al Ahli Building must be registered');
  assert.ok(assets.some((a) => a.id === 'emarat_petrol_station'), 'Emarat Petrol Station must be registered');
  assert.ok(assets.some((a) => a.id === 'union_coop_al_nahda'), 'Union Coop Hypermarket must be registered');
  assert.ok(assets.some((a) => a.id === 'al_amin_bombay_naan_tower'), 'Al Amin Opticals Corner Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'amman_steps_clinic_twin_towers'), 'Steps Clinic Twin Towers must be registered');
  assert.ok(assets.some((a) => a.id === 'nmc_specialty_hospital'), 'NMC Specialty Hospital must be registered');
  assert.ok(assets.some((a) => a.id === 'zulekha_hospital_dubai'), 'Zulekha Hospital Dubai must be registered');
  assert.ok(assets.some((a) => a.id === 'zulekha_mosque_al_nahda'), 'Al Nahda 2 Mosque near Zulekha Hospital must be registered');
  assert.ok(assets.some((a) => a.id === 'enoc_petrol_station_204rd'), 'ENOC Petrol Station on 204th Rd must be registered');
  assert.ok(assets.some((a) => a.id === 'sheffield_private_school'), 'The Sheffield Private School must be registered');
  assert.ok(assets.some((a) => a.id === 'emirates_stars_hotel_apartments'), 'Emirates Stars Hotel Apartments must be registered');
  assert.ok(assets.some((a) => a.id === 'mai_tower'), 'Mai Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'ned_n298_tower'), 'NED N298 Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'ayat_heights_tower'), 'Ayat Heights must be registered');
  assert.ok(assets.some((a) => a.id === 'abdul_aziz_al_majid_tower'), 'Abdul Aziz Al Majid Tower must be registered');
  assert.ok(assets.some((a) => a.id === 'ministry_of_sports'), 'UAE Ministry of Sports must be registered');

  const ids = new Set<string>();
  const slugs = new Set<string>();
  const streetIds = new Set(streets.map((s) => s.id));

  for (const asset of assets) {
    assert.ok(!ids.has(asset.id), `Duplicate asset id: ${asset.id}`);
    assert.ok(!slugs.has(asset.godotSlug), `Duplicate godotSlug: ${asset.godotSlug}`);
    assert.ok(streetIds.has(asset.street), `Unknown street for asset ${asset.id}: ${asset.street}`);
    assert.ok(
      asset.bounds.x > 0 && asset.bounds.y > 0 && asset.bounds.z > 0,
      `Non-positive bounds on asset ${asset.id}`,
    );
    ids.add(asset.id);
    slugs.add(asset.godotSlug);
  }

  // Default landing street & preset resolve cleanly
  const defaultStreet = StreetRegistry.getStreet(DEFAULT_LANDING_STREET_ID);
  assert.equal(defaultStreet.id, 'street2');
  const defaultPreset = StreetRegistry.getPreset(DEFAULT_LANDING_PRESET_ID);
  assert.equal(defaultPreset.street, 'street2');

  // Every street's defaultPresetId resolves and belongs to that street
  for (const street of streets) {
    const preset = StreetRegistry.getPreset(street.defaultPresetId);
    assert.equal(preset.street, street.id);
    assert.ok(street.cameraPresets.length > 0);
    for (const p of street.cameraPresets) {
      assert.equal(p.street, street.id);
    }
  }
});

test('Every registered street walker spawn is unobstructed and inside its own walk zone', () => {
  const colliders = buildStreetColliders();
  assert.ok(colliders.length >= 30);

  for (const street of StreetRegistry.getStreets()) {
    const spawn = street.getWalkerSpawn();
    assert.equal(
      isPositionBlocked(spawn.x, spawn.z, colliders),
      false,
      `Walker spawn for ${street.id} at (${spawn.x}, ${spawn.z}) is blocked by a building collider`,
    );
    assert.equal(
      street.containsWalkPoint(spawn.x, spawn.z),
      true,
      `Street ${street.id}.containsWalkPoint() must return true for its own spawn point`,
    );
  }
});

test('GeometryPool deduplicates identical primitive buffers losslessly and disposes cleanly', () => {
  const pool = new GeometryPool();

  const b1 = pool.box(2, 3, 4);
  const b2 = pool.box(2, 3, 4);
  const b3 = pool.box(2, 3, 5);
  assert.strictEqual(b1, b2, 'Identical box dimensions must share one BufferGeometry instance');
  assert.notStrictEqual(b1, b3, 'Different box dimensions must allocate distinct BufferGeometries');

  const c1 = pool.cylinder(0.5, 0.5, 2, 12);
  const c2 = pool.cylinder(0.5, 0.5, 2, 12);
  assert.strictEqual(c1, c2);

  const p1 = pool.plane(4, 1.5);
  const p2 = pool.plane(4, 1.5);
  assert.strictEqual(p1, p2);

  const uniqueGeo = pool.trackUnique(new THREE.BufferGeometry());
  assert.ok(uniqueGeo instanceof THREE.BufferGeometry);

  const beforeDispose = pool.getStats();
  assert.equal(beforeDispose.pooledCount, 4);
  assert.equal(beforeDispose.reuseHits, 3);
  assert.equal(beforeDispose.uniqueCount, 1);

  pool.dispose();
  const afterDispose = pool.getStats();
  assert.equal(afterDispose.pooledCount, 0);
  assert.equal(afterDispose.reuseHits, 0);
  assert.equal(afterDispose.uniqueCount, 0);
});

test('Al Noor Building 2 footprint matches symmetric 18-vertex Butterfly-H Sawtooth plan', async () => {
  const {
    AL_NOOR_FOOTPRINT_POINTS,
    AL_NOOR_PEAK_POSITIONS,
    AL_NOOR_SHOULDER_POSITIONS,
    AL_NOOR_CURVED_NOTCHES,
    AL_NOOR_CORNER_WINGS,
    computeFootprintArea2D,
  } = await import('../streets/street2/buildings/alNoorFootprint');

  assert.equal(AL_NOOR_FOOTPRINT_POINTS.length, 18, 'Footprint must have 18 vertices');
  assert.equal(AL_NOOR_PEAK_POSITIONS.length, 6, 'Must have 3 South + 3 North sawtooth peaks');
  assert.equal(AL_NOOR_SHOULDER_POSITIONS.length, 4, 'Must have 4 butterfly outer shoulders');
  assert.equal(AL_NOOR_CURVED_NOTCHES.length, 4, 'Must have 4 inner V-notches for curved balconies');
  assert.equal(AL_NOOR_CORNER_WINGS.length, 4, 'Must have 4 outer 45-degree butterfly corner wings');

  const pointSet = new Set(AL_NOOR_FOOTPRINT_POINTS.map((p) => `${p.x.toFixed(2)},${p.z.toFixed(2)}`));
  for (const pt of AL_NOOR_FOOTPRINT_POINTS) {
    assert.ok(
      pointSet.has(`${(-pt.x).toFixed(2)},${pt.z.toFixed(2)}`),
      `Footprint missing X-mirror of (${pt.x}, ${pt.z})`,
    );
    assert.ok(
      pointSet.has(`${pt.x.toFixed(2)},${(-pt.z).toFixed(2)}`),
      `Footprint missing Z-mirror of (${pt.x}, ${pt.z})`,
    );
  }

  const area = computeFootprintArea2D(AL_NOOR_FOOTPRINT_POINTS);
  assert.ok(area > 600 && area < 1050, `Unexpected Butterfly-H floorplate area: ${area}`);

  // Each outer corner wing prow must form a clean 90-degree corner aligned with shoulder.x and peak.z
  for (const wing of AL_NOOR_CORNER_WINGS) {
    assert.equal(wing.prow.x, wing.shoulder.x);
    assert.equal(wing.prow.z, wing.peak.z);
    assert.ok(Math.abs(wing.prow.x) <= 12.0 && Math.abs(wing.prow.z) <= 26.5);
  }
});

