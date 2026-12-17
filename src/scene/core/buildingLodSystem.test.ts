import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_DRAW_DISTANCE,
  DRAW_DISTANCE_MAX,
  DRAW_DISTANCE_MIN,
  clampDrawDistance,
  computeLodThresholds,
  isBuildingEligibleForLod,
  selectBuildingLodLevel,
} from './BuildingLodSystem';
import { StreetRegistry } from './StreetRegistry';
import { characterModeToGlbTier } from '../character/CharacterGlbLoader';

test('computeLodThresholds scales all 3 tiers proportionally from the draw distance slider', () => {
  const base = computeLodThresholds(140);
  assert.equal(base.close, 140);
  assert.equal(base.medium, 280);
  assert.equal(base.propsCull, Math.round(140 * 1.15));
  assert.ok(base.farCull >= 420);

  const raised = computeLodThresholds(180);
  assert.equal(raised.close, 180);
  assert.equal(raised.medium, 360);
  assert.equal(raised.propsCull, Math.round(180 * 1.15));
  assert.ok(raised.farCull > base.farCull);

  assert.equal(clampDrawDistance(10), DRAW_DISTANCE_MIN);
  assert.equal(clampDrawDistance(999), DRAW_DISTANCE_MAX);
  assert.equal(clampDrawDistance(Number.NaN), DEFAULT_DRAW_DISTANCE);
});

test('selectBuildingLodLevel transitions cleanly across 0/1/2 with boundary hysteresis', () => {
  const t = computeLodThresholds(140);
  // Start at LOD 0: stays 0 inside hysteresis band (140..152), transitions to 1 past 152, to 2 past 292
  assert.equal(selectBuildingLodLevel(100, 0, t, 12), 0);
  assert.equal(selectBuildingLodLevel(148, 0, t, 12), 0);
  assert.equal(selectBuildingLodLevel(160, 0, t, 12), 1);
  assert.equal(selectBuildingLodLevel(310, 0, t, 12), 2);

  // From LOD 2: transitions back to 1 at <= 280, directly to 0 at <= 140
  assert.equal(selectBuildingLodLevel(285, 2, t, 12), 2);
  assert.equal(selectBuildingLodLevel(260, 2, t, 12), 1);
  assert.equal(selectBuildingLodLevel(120, 2, t, 12), 0);
});

test('isBuildingEligibleForLod includes individual buildings and excludes district-wide filler & park packs', () => {
  const allBuildings = StreetRegistry.getStreets().flatMap((s) => s.buildings);
  const eligible = allBuildings.filter((b) => isBuildingEligibleForLod(b));
  const filler = allBuildings.find((b) => b.meta.id === 'neighborhood_filler_blocks');
  const park = allBuildings.find((b) => b.meta.id === 'al_nahda_community_park');

  assert.ok(eligible.length >= 40, `Expected >= 40 LOD-eligible buildings, got ${eligible.length}`);
  if (filler) assert.equal(isBuildingEligibleForLod(filler), false);
  if (park) assert.equal(isBuildingEligibleForLod(park), false);
});

test('characterModeToGlbTier maps 3-step character slider modes cleanly', () => {
  assert.equal(characterModeToGlbTier('procedural'), null);
  assert.equal(characterModeToGlbTier('glb'), 'standard');
  assert.equal(characterModeToGlbTier('glb_hd'), 'hd');
});
