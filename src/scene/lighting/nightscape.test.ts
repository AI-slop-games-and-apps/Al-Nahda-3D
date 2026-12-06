import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LIGHTING_CONFIGS,
  clusterLampLuminaires,
  evaluateNightWindowCell,
} from './NightLightingConfig';

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

test('LIGHTING_CONFIGS.night matches Dubai metropolitan night sky, warm sodium bounce, and reduced reflections', () => {
  const night = LIGHTING_CONFIGS.night;
  const noon = LIGHTING_CONFIGS.noon;

  assert.equal(night.isNight, true);
  assert.equal(noon.isNight, false);

  // Night sky darkens smoothly from warm urban horizon light-pollution haze up to midnight-slate zenith
  const topLum = hexLuminance(night.skyTop);
  const midLum = hexLuminance(night.skyMid);
  const horLum = hexLuminance(night.skyHorizon);
  const gndLum = hexLuminance(night.skyGround);

  assert.ok(topLum < midLum && midLum < horLum, `Expected skyTop < skyMid < skyHorizon (${topLum}, ${midLum}, ${horLum})`);
  assert.ok(gndLum < horLum && gndLum < 60, `Night sky ground hemisphere must stay dark (${gndLum})`);

  // Cool midnight sky fill vs warm golden-sodium street-level ground bounce
  const hemiSkyR = (night.hemiSky >> 16) & 0xff;
  const hemiSkyB = night.hemiSky & 0xff;
  assert.ok(hemiSkyB > hemiSkyR, 'Night hemisphere sky should be cool slate-blue');

  const hemiGndR = (night.hemiGround >> 16) & 0xff;
  const hemiGndB = night.hemiGround & 0xff;
  assert.ok(hemiGndR > hemiGndB * 1.6, 'Night hemisphere ground bounce should be warm golden-sodium');

  // Lowered environment map intensity at night so unlit tower glass reads deep dark navy
  assert.ok(night.environmentIntensity < 0.5 && night.environmentIntensity < noon.environmentIntensity);
});

test('clusterLampLuminaires extracts exact deduplicated lamp heads and classifies arterial sodium corridors', () => {
  const pts = [
    // Lamp 1: Street 33 neighborhood lamp (multiple lens vertices)
    { x: 10.0, y: 7.9, z: 5.0 },
    { x: 10.15, y: 7.92, z: 5.05 },
    { x: 9.88, y: 7.89, z: 4.94 },
    // Lamp 2: Amman St highway lamp
    { x: -180.0, y: 10.0, z: -82.0 },
    { x: -180.2, y: 10.05, z: -81.9 },
    // Low point below 2.2m (should be filtered out)
    { x: 0.0, y: 0.5, z: 0.0 },
  ];

  const clustered = clusterLampLuminaires(pts);
  assert.equal(clustered.length, 2);

  const neighborhoodLamp = clustered.find((c) => Math.abs(c.x - 10) < 1);
  const highwayLamp = clustered.find((c) => Math.abs(c.x + 180) < 1);
  assert.ok(neighborhoodLamp);
  assert.ok(highwayLamp);
  assert.equal(neighborhoodLamp.isHighwaySodium, false);
  assert.equal(highwayLamp.isHighwaySodium, true);
});

test('evaluateNightWindowCell produces organic mixed cool-white & warm-amber residential rooms and bright ground retail', () => {
  let resTotal = 0;
  let resLit = 0;
  let coolCount = 0;
  let warmCount = 0;
  let softCount = 0;

  for (let floor = 2; floor < 14; floor++) {
    const y = 0.5 + floor * 3.05;
    for (let col = 0; col < 16; col++) {
      const x = -40 + col * 3.1;
      const sample = evaluateNightWindowCell(x, y, -12);
      resTotal += 1;
      if (sample.lit) {
        resLit += 1;
        if (sample.tone === 'cool_white') coolCount += 1;
        if (sample.tone === 'warm_amber') warmCount += 1;
        if (sample.tone === 'soft_white') softCount += 1;
      }
    }
  }

  const resRatio = resLit / resTotal;
  assert.ok(resRatio >= 0.25 && resRatio <= 0.52, `Expected realistic 25%-52% lit apartments, got ${(resRatio * 100).toFixed(1)}%`);
  assert.ok(coolCount > 0 && warmCount > 0 && softCount > 0, 'Expected mixed cool_white, warm_amber, and soft_white apartment lights');

  // Ground-floor retail strip (< 5.2m) should have substantially higher occupancy than residential floors
  let retailTotal = 0;
  let retailLit = 0;
  for (let col = 0; col < 24; col++) {
    const sample = evaluateNightWindowCell(-30 + col * 2.8, 2.2, -12);
    retailTotal += 1;
    if (sample.lit) retailLit += 1;
  }
  const retailRatio = retailLit / retailTotal;
  assert.ok(retailRatio >= 0.62, `Expected >= 62% brightly lit ground-floor retail bays, got ${(retailRatio * 100).toFixed(1)}%`);
});
