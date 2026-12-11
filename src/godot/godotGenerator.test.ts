import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMERA_PRESETS,
  STREET_ASSETS,
  sampleAmmanEastCurve,
  sampleEastStreetCenterline,
  sampleInnerStreetCenterline,
  sampleStreet19ACenterline,
  sampleStreet31Centerline,
  sampleStreetCenterline,
  sampleWestZoneServiceCurve,
  street24LocalToWorld,
} from '../scene/streetData';
import { FILLER_BUILDING_SPECS } from '../scene/streets/street2/buildings/NeighborhoodFillerBlocksAsset';
import {
  WALK_SPEED_MPS,
  buildStreetColliders,
  computeCharacterPose,
  computeThirdPersonCamera,
  createInitialCharacterState,
  isPositionBlocked,
  stepCharacterController,
} from '../scene/characterController';
import {
  generateAssetSceneTscn,
  generateExplorerGdScript,
  generateGodotReadme,
  generateMasterSceneTscn,
  generateProjectGodot,
} from './godotGenerator';

test('street centerline progresses monotonically south-to-north and produces unit tangents', () => {
  const south = sampleStreetCenterline(0);
  const mid = sampleStreetCenterline(0.5);
  const north = sampleStreetCenterline(1);

  assert.equal(south.z, 64);
  assert.equal(north.z, -66);
  assert.ok(south.z > mid.z && mid.z > north.z);
  assert.ok(north.x > south.x, 'Street should curve eastward toward the north T-junction');

  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const sample = sampleStreetCenterline(t);
    const len = Math.hypot(sample.tangentX, sample.tangentZ);
    assert.ok(Math.abs(len - 1) < 1e-5, `Expected unit tangent at t=${t}, got ${len}`);
  }
});

test('east street centerline curves from NE bend south to South Avenue with unit tangents', () => {
  const start = sampleEastStreetCenterline(0);
  const mid = sampleEastStreetCenterline(0.5);
  const end = sampleEastStreetCenterline(1);

  assert.equal(start.x, 112);
  assert.equal(start.z, -41);
  assert.equal(end.x, 138);
  assert.equal(end.z, 68);
  assert.ok(start.z < mid.z && mid.z < end.z);

  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const sample = sampleEastStreetCenterline(t);
    const len = Math.hypot(sample.tangentX, sample.tangentZ);
    assert.ok(Math.abs(len - 1) < 1e-5, `Expected unit tangent at t=${t}, got ${len}`);
  }
});

test('Amman St East curve joins straight Main Amman St at u=90, v=-76 and curves smoothly south to meet straight Street 26', () => {
  const start = sampleAmmanEastCurve(0);
  const mid = sampleAmmanEastCurve(0.5);
  const junction = sampleAmmanEastCurve(0.908);
  const end = sampleAmmanEastCurve(1);

  assert.equal(start.x, 158.5);
  assert.equal(start.z, -108.8);
  assert.ok(mid.x > start.x && mid.z > start.z);
  assert.ok(Math.abs(junction.x - 315.5) < 1.5, `Expected Amman curve near x=315.5 at Street 26, got ${junction.x}`);
  assert.ok(Math.abs(junction.z - 68) < 2.0, `Expected Amman curve near z=68 at Street 26, got ${junction.z}`);
  assert.ok(end.z > 90);

  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const sample = sampleAmmanEastCurve(t);
    const len = Math.hypot(sample.tangentX, sample.tangentZ);
    assert.ok(Math.abs(len - 1) < 1e-5, `Expected unit tangent at t=${t}, got ${len}`);
  }
});

test('Amman St Service Road curve joins Service Road behind Al Noor at u=90, v=-46 and runs parallel past Street 26 to (296, 98)', () => {
  const serviceEnd = street24LocalToWorld(90, -46);
  const start = sampleWestZoneServiceCurve(0);
  const end = sampleWestZoneServiceCurve(1);

  assert.ok(Math.abs(start.x - serviceEnd.x) < 0.05);
  assert.ok(Math.abs(start.z - serviceEnd.z) < 0.05);
  assert.equal(end.x, 296.0);
  assert.equal(end.z, 98.0);

  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const sample = sampleWestZoneServiceCurve(t);
    const len = Math.hypot(sample.tangentX, sample.tangentZ);
    assert.ok(Math.abs(len - 1) < 1e-5, `Expected unit tangent at t=${t}, got ${len}`);
  }
});

test('inner Street 35 centerline connects North Avenue to South Avenue with unit tangents', () => {
  const start = sampleInnerStreetCenterline(0);
  const mid = sampleInnerStreetCenterline(0.5);
  const end = sampleInnerStreetCenterline(1);

  assert.equal(start.x, 89);
  assert.equal(start.z, -47);
  assert.equal(end.x, 72);
  assert.equal(end.z, 68);
  assert.ok(start.z < mid.z && mid.z < end.z);

  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const sample = sampleInnerStreetCenterline(t);
    const len = Math.hypot(sample.tangentX, sample.tangentZ);
    assert.ok(Math.abs(len - 1) < 1e-5, `Expected unit tangent at t=${t}, got ${len}`);
  }
});

test('Street 31 centerline connects Street 24 south to Street 26 with unit tangents', () => {
  const start = sampleStreet31Centerline(0);
  const mid = sampleStreet31Centerline(0.5);
  const end = sampleStreet31Centerline(1);

  assert.equal(start.x, -45.5);
  assert.equal(start.z, -84.2);
  assert.equal(end.x, -68.5);
  assert.equal(end.z, 68.0);
  assert.ok(start.z < mid.z && mid.z < end.z);

  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const sample = sampleStreet31Centerline(t);
    const len = Math.hypot(sample.tangentX, sample.tangentZ);
    assert.ok(Math.abs(len - 1) < 1e-5, `Expected unit tangent at t=${t}, got ${len}`);
  }
});

test('19A St divided boulevard centerline runs south from Street 24 past Street 26 with unit tangents', () => {
  const start = sampleStreet19ACenterline(0);
  const mid = sampleStreet19ACenterline(0.5);
  const end = sampleStreet19ACenterline(1);

  assert.equal(start.x, -87.2);
  assert.equal(start.z, -95.5);
  assert.equal(end.x, -114.5);
  assert.equal(end.z, 152.0);
  assert.ok(start.z < mid.z && mid.z < end.z);

  for (const t of [0, 0.25, 0.5, 0.75, 1]) {
    const sample = sampleStreet19ACenterline(t);
    const len = Math.hypot(sample.tangentX, sample.tangentZ);
    assert.ok(Math.abs(len - 1) < 1e-5, `Expected unit tangent at t=${t}, got ${len}`);
  }
});

test('street catalog covers Streets 1, 2, 24, 31, and 19A with unique slugs, positive bounds, and valid presets', () => {
  const slugs = new Set<string>();
  const presetIds = new Set(CAMERA_PRESETS.map((p) => p.id));

  assert.equal(STREET_ASSETS.length, 76);
  assert.ok(STREET_ASSETS.some((a) => a.street === 'street1'));
  assert.ok(STREET_ASSETS.some((a) => a.street === 'street2'));
  assert.ok(STREET_ASSETS.some((a) => a.street === 'street24'));
  assert.ok(STREET_ASSETS.some((a) => a.street === 'street31'));
  assert.ok(STREET_ASSETS.some((a) => a.street === 'street19a'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'al_nahda_community_park'));
  assert.ok(!STREET_ASSETS.some((a) => a.id === 'construction_hoarding'));
  assert.ok(!STREET_ASSETS.some((a) => a.id === 'al_noor_east_ochre_tower'));
  assert.ok(!STREET_ASSETS.some((a) => a.id === 'street24_north_corner_tower'));
  assert.ok(!STREET_ASSETS.some((a) => a.id === 'new_west_zone_complex'));
  assert.ok(!STREET_ASSETS.some((a) => a.id === 'dubai_carmel_north_wing'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street24_twin_podium_towers'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'tiger_tower_kerala_castle'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'nesto_hypermarket_al_nahda_2'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'salma_tower'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'east_family_tower'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'east_family_fitgym_complex'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'east_peach_teal_residence'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'al_reem_building'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'shadab_bms_tower'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'ahli_house_c_sava'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'panoor_terracotta_tower'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'al_nahda_residence_nawaes'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'aster_shoe_republic_tower'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'rta_paid_parking_plaza'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street31_al_wasl_p526'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street31_al_nahda_p531'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street31_hassani_16'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street31_al_wasl_p557'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street31_ahmad_n2'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street31_west_grey_chrome_tower'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street31_west_peach_curved_building'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street31_novo_pharmacy_corner'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_al_madina_block'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_terracotta_tower'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_park_view_building'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_cream_curved_building'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_red_wing_building'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_yellow_arabesque_building'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_nawaes_market_tower'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_west_boulevard_blocks'));
  assert.ok(STREET_ASSETS.some((a) => a.id === 'street19a_props_and_vehicles'));

  assert.ok(presetIds.size >= 20, 'Expected full camera preset coverage across all streets');

  for (const asset of STREET_ASSETS) {
    assert.ok(!slugs.has(asset.godotSlug), `Duplicate godotSlug: ${asset.godotSlug}`);
    slugs.add(asset.godotSlug);
    assert.ok(asset.bounds.x > 0 && asset.bounds.y > 0 && asset.bounds.z > 0);
  }
});

test('generateProjectGodot outputs valid Godot 4 config_version=5 project file', () => {
  const project = generateProjectGodot();
  assert.match(project, /config_version=5/);
  assert.match(project, /run\/main_scene="res:\/\/scenes\/al_nahda_street\.tscn"/);
  assert.match(project, /move_forward=/);
});

test('generateAssetSceneTscn creates valid Godot 4 StaticBody3D with matching BoxShape3D', () => {
  const trio = STREET_ASSETS.find((a) => a.id === 'trio_2_tower');
  assert.ok(trio);
  const tscn = generateAssetSceneTscn(trio);

  assert.match(tscn, /^\[gd_scene load_steps=3 format=3\]/);
  assert.match(tscn, /path="res:\/\/models\/trio_2_tower\.glb"/);
  assert.match(tscn, /type="StaticBody3D"/);
  assert.match(tscn, /size = Vector3\(20, 39, 22\)/);
  assert.match(tscn, /Transform3D\(1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 19\.5, 0\)/);
});

test('generateMasterSceneTscn references every modular asset and explorer script with accurate load_steps', () => {
  const master = generateMasterSceneTscn(STREET_ASSETS);
  const expectedLoadSteps = STREET_ASSETS.length + 1 + 5;
  assert.match(master, new RegExp(`^\\[gd_scene load_steps=${expectedLoadSteps} format=3\\]`));

  for (const asset of STREET_ASSETS) {
    assert.ok(
      master.includes(`path="res://scenes/assets/${asset.godotSlug}.tscn"`),
      `Missing ext_resource for ${asset.godotSlug}`,
    );
  }

  assert.ok(master.includes('path="res://scripts/street_explorer.gd"'));
  assert.ok(master.includes('[node name="DubaiSun" type="DirectionalLight3D"'));
  assert.ok(master.includes('[node name="StreetExplorer" type="CharacterBody3D"'));
});

test('generateExplorerGdScript and README contain valid Godot 4 content', () => {
  const gd = generateExplorerGdScript();
  assert.match(gd, /extends CharacterBody3D/);
  assert.match(gd, /func _physics_process\(delta: float\) -> void:/);
  assert.match(gd, /move_and_slide\(\)/);

  const readme = generateGodotReadme(STREET_ASSETS);
  assert.ok(readme.includes('al_nahda_street.tscn'));
  assert.ok(readme.includes(`${STREET_ASSETS.length} .glb + .tscn prefabs`));
});

test('adjacent neighborhood filler buildings match the 13 blocks, stay south of Amman St, and never overlap hero buildings', () => {
  assert.equal(FILLER_BUILDING_SPECS.length, 13);
  const ids = new Set<string>();
  const heroBuildings = STREET_ASSETS.filter(
    (a) =>
      a.category === 'building' &&
      a.id !== 'neighborhood_filler_blocks' &&
      a.id !== 'street24_19a_junction_block',
  );

  for (const filler of FILLER_BUILDING_SPECS) {
    assert.ok(!ids.has(filler.id), `Duplicate filler ID: ${filler.id}`);
    ids.add(filler.id);
    assert.ok(filler.width > 0 && filler.depth > 0 && filler.height > 0);
    assert.ok(
      filler.z > -95,
      `Non-existent building north of Amman St detected: ${filler.id} at z=${filler.z}`,
    );

    for (const hero of heroBuildings) {
      const heroW = Math.abs(Math.cos(hero.rotationY)) * hero.bounds.x + Math.abs(Math.sin(hero.rotationY)) * hero.bounds.z;
      const heroD = Math.abs(Math.sin(hero.rotationY)) * hero.bounds.x + Math.abs(Math.cos(hero.rotationY)) * hero.bounds.z;
      const dx = Math.abs(filler.x - hero.position.x);
      const dz = Math.abs(filler.z - hero.position.z);
      const overlapX = dx < (filler.width + heroW) / 2 - 1.5;
      const overlapZ = dz < (filler.depth + heroD) / 2 - 1.5;
      assert.ok(
        !(overlapX && overlapZ),
        `Filler ${filler.id} overlaps hero building ${hero.id} (dx=${dx.toFixed(1)}, dz=${dz.toFixed(1)})`,
      );
    }
  }

  // Verify the wide open area between Hilly Tower (al_gurg_pink_tower) and Jawaher Tower
  const hilly = STREET_ASSETS.find((a) => a.id === 'al_gurg_pink_tower')!;
  const jawaher = STREET_ASSETS.find((a) => a.id === 'jawaher_tower')!;
  const clearGap =
    jawaher.position.z - jawaher.bounds.z / 2 - (hilly.position.z + hilly.bounds.z / 2);
  assert.ok(clearGap >= 18, `Expected >= 18m open gap between Hilly Tower and Jawaher, got ${clearGap.toFixed(1)}m`);

  // Verify South-of-26-St lineup:
  // Al Dona (+X=48) | Ghantoot Tower (+X=21, behind Palm Valley) | ~19m open Street 33 gap | Saeed Al Thani (-X=-18, across from Trio 2)
  const styledIds = new Set(
    FILLER_BUILDING_SPECS.filter((f) => f.facadeStyle && f.facadeStyle !== 'generic').map((f) => f.id),
  );
  assert.ok(styledIds.has('South_26St_Trio_Corner'));
  assert.ok(styledIds.has('South_26St_Mosque_Block'));
  assert.ok(styledIds.has('Al_Dona_Building'));
  assert.ok(styledIds.has('Gold_2_Building'));
  assert.ok(styledIds.has('Star_Residence'));
  assert.ok(styledIds.has('Al_Wasl_West_Block'));
  assert.ok(styledIds.has('Jawaher_West_31St_Block'));
  assert.ok(styledIds.has('Al_Wasl_P545'));

  const ghantoot = FILLER_BUILDING_SPECS.find((f) => f.id === 'South_26St_Mosque_Block')!;
  const saeedAlThani = FILLER_BUILDING_SPECS.find((f) => f.id === 'South_26St_Trio_Corner')!;
  const alDona = FILLER_BUILDING_SPECS.find((f) => f.id === 'Al_Dona_Building')!;
  const street33Gap =
    ghantoot.x - ghantoot.width / 2 - (saeedAlThani.x + saeedAlThani.width / 2);
  assert.ok(
    street33Gap >= 16,
    `Expected >= 16m open Street 33 T-junction gap between Ghantoot Tower and Saeed Al Thani, got ${street33Gap.toFixed(1)}m`,
  );
  assert.ok(
    alDona.x > ghantoot.x && ghantoot.x > saeedAlThani.x,
    'Expected East-to-West order: Al Dona -> Ghantoot Tower -> Saeed Al Thani',
  );
});

test('street walker spawns on open streets, walks forward smoothly, blocks building walls, and keeps anatomically valid joints', () => {
  const colliders = buildStreetColliders();
  assert.ok(colliders.length >= 25);

  const s2Start = createInitialCharacterState('street2');
  const s1Start = createInitialCharacterState('street1');
  const s24Start = createInitialCharacterState('street24');
  const s31Start = createInitialCharacterState('street31');
  const s19aStart = createInitialCharacterState('street19a');
  assert.equal(isPositionBlocked(s2Start.x, s2Start.z, colliders), false);
  assert.equal(isPositionBlocked(s1Start.x, s1Start.z, colliders), false);
  assert.equal(isPositionBlocked(s24Start.x, s24Start.z, colliders), false);
  assert.equal(isPositionBlocked(s31Start.x, s31Start.z, colliders), false);
  assert.equal(isPositionBlocked(s19aStart.x, s19aStart.z, colliders), false);

  // Verify Street 24 West open corridor from Damas to 19A St junction is walkable
  for (const u of [-66, -90, -118, -152]) {
    const pt = street24LocalToWorld(u, 0);
    assert.equal(
      isPositionBlocked(pt.x, pt.z, colliders),
      false,
      `Street 24 centerline at u=${u} should be open for walking`,
    );
  }

  // Verify Street 31 centerline behind Hilly Tower is continuously walkable from Street 24 south to Street 26
  for (const t of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 0.95]) {
    const pt = sampleStreet31Centerline(t);
    assert.equal(
      isPositionBlocked(pt.x, pt.z, colliders),
      false,
      `Street 31 centerline at t=${t} (${pt.x.toFixed(1)}, ${pt.z.toFixed(1)}) should be open for walking`,
    );
  }

  // Verify 19A St East carriageway (southbound lane) is continuously walkable from Street 24 past Al Madina Supermarket
  for (const t of [0.1, 0.25, 0.4, 0.55, 0.7, 0.85, 0.95]) {
    const pt = sampleStreet19ACenterline(t);
    const rightX = -pt.tangentZ;
    const rightZ = pt.tangentX;
    const laneX = pt.x - rightX * 6.0;
    const laneZ = pt.z - rightZ * 6.0;
    assert.equal(
      isPositionBlocked(laneX, laneZ, colliders),
      false,
      `19A St East carriageway at t=${t} (${laneX.toFixed(1)}, ${laneZ.toFixed(1)}) should be open for walking`,
    );
  }
  // Verify 19A St South extension East carriageway (Al Manara -> Park View -> Red-Wing -> Nawaes Market / 32 St) is walkable
  for (const sz of [145, 165, 192, 217, 240, 265, 282]) {
    assert.equal(
      isPositionBlocked(-108.4, sz, colliders),
      false,
      `19A St South extension at z=${sz} should be open for walking`,
    );
  }

  // Walk forward south along Street 35 for 1 second (20 steps of 0.05s)
  let state = s2Start;
  for (let i = 0; i < 20; i++) {
    state = stepCharacterController(
      state,
      { forward: 1, right: 0, sprint: false, camForwardX: 0, camForwardZ: 1 },
      0.05,
      colliders,
    );
    const pose = computeCharacterPose(state);
    assert.ok(pose.leftKneeX >= 0 && pose.rightKneeX >= 0, 'Knees must never hyperextend forward');
    assert.ok(pose.leftElbowX <= 0 && pose.rightElbowX <= 0, 'Elbows must bend forward only');
  }

  assert.ok(state.z > s2Start.z + 1.8, 'Character should walk cleanly down Street 35');
  assert.ok(state.speed > WALK_SPEED_MPS * 0.9, 'Character should accelerate up to walking speed');
  assert.equal(state.isMoving, true);

  // Third-person camera should trail behind the character looking ahead
  const cam = computeThirdPersonCamera(state);
  assert.ok(cam.position.z < state.z, 'Camera should trail north behind south-facing character');
  assert.ok(cam.target.z > state.z, 'Camera target should look south ahead of character');

  // Direct collision into Al Noor Building 2, Dar Al Sahil, Street 24 Twin Podium Towers, Tiger Tower, Nesto, Street 31 & 19A St buildings must be blocked
  assert.equal(isPositionBlocked(76.6, -76.8, colliders), true);
  assert.equal(isPositionBlocked(132.1, -63.6, colliders), true);
  const twinPodiumPos = street24LocalToWorld(-104, -22);
  const tigerPos = street24LocalToWorld(-170, -22);
  assert.equal(isPositionBlocked(twinPodiumPos.x, twinPodiumPos.z, colliders), true);
  assert.equal(isPositionBlocked(tigerPos.x, tigerPos.z, colliders), true);
  assert.equal(isPositionBlocked(-164.9, -137.9, colliders), true);
  assert.equal(isPositionBlocked(-44.2, -21.5, colliders), true);
  assert.equal(isPositionBlocked(-48.5, 2.0, colliders), true);
  assert.equal(isPositionBlocked(-51.0, 25.0, colliders), true);
  assert.equal(isPositionBlocked(-50.5, 48.0, colliders), true);
  assert.equal(isPositionBlocked(-78.2, -47.5, colliders), true);
  assert.equal(isPositionBlocked(-82.5, -11.5, colliders), true);
  assert.equal(isPositionBlocked(-86.7, 35.0, colliders), true);
  assert.equal(isPositionBlocked(-87.2, 51.0, colliders), true);
  assert.equal(isPositionBlocked(-70, 96, colliders), true);
  assert.equal(isPositionBlocked(-90.4, 92.2, colliders), true);
  assert.equal(isPositionBlocked(-90.0, 125.0, colliders), true);
  assert.equal(isPositionBlocked(-90.0, 159.2, colliders), true);
  assert.equal(isPositionBlocked(-90.0, 191.5, colliders), true);
  assert.equal(isPositionBlocked(-90.0, 217.5, colliders), true);
  assert.equal(isPositionBlocked(-90.0, 240.0, colliders), true);
  assert.equal(isPositionBlocked(-90.0, 263.5, colliders), true);
  assert.equal(isPositionBlocked(-150.0, 102.0, colliders), true);

  // Verify straight Street 26 East (z = 68) between Al Hawai Twin Towers and Fit GYM / Family / Salma Tower is continuously walkable to curved Amman St
  for (const ex of [146, 162, 180, 198, 216, 232]) {
    assert.equal(
      isPositionBlocked(ex, 68, colliders),
      false,
      `Straight Street 26 East centerline at x=${ex} should be open for walking`,
    );
  }

  // Street 24 North & South interlocking sidewalks (v = -10.7..-6.5 and +6.5..+10.7) must not be clipped by building footprints
  const cos24 = Math.cos(-0.26);
  const sin24 = Math.sin(-0.26);
  const northIds = new Set([
    'street24_twin_podium_towers',
    'peach_arched_building',
    'white_stepped_tower',
    'al_noor_tower',
    'dar_al_sahil_tower',
  ]);
  const southIds = new Set([
    'street24_c_corner_building',
    'street24_mashrabiya_residence',
    'damas_building',
  ]);
  for (const asset of STREET_ASSETS) {
    const dx = asset.position.x - 52;
    const dz = asset.position.z + 58.5;
    const vCenter = dx * sin24 + dz * cos24;
    if (northIds.has(asset.id)) {
      const southEdgeV = vCenter + asset.bounds.z / 2;
      assert.ok(
        southEdgeV <= -10.7,
        `${asset.id} south edge v=${southEdgeV.toFixed(2)} must stay north of sidewalk (-10.7)`,
      );
    }
    if (southIds.has(asset.id)) {
      const northEdgeV = vCenter - asset.bounds.z / 2;
      assert.ok(
        northEdgeV >= 10.7,
        `${asset.id} north edge v=${northEdgeV.toFixed(2)} must stay south of sidewalk (+10.7)`,
      );
    }
  }

  // Open gravel parking lot between Al Madar 4 and Rashid Al Bha Blue Building (19A St <-> Street 31) must remain completely open!
  assert.equal(
    isPositionBlocked(-80.8, -27.5, colliders),
    false,
    'Open gravel parking lot between Al Madar 4 and Blue Building must have no building colliders',
  );

  // Open space immediately East of Al Noor Building 2 (between Al Noor 2 & Dar Al Sahil) must remain completely open!
  assert.equal(
    isPositionBlocked(103, -62, colliders),
    false,
    'Open space between Al Noor Building 2 and Dar Al Sahil must have no building colliders',
  );
});
