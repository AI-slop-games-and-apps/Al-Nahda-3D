import * as THREE from 'three';
import type { StreetMaterialLibrary } from './materials';
import { buildParkTree } from './props';

function makeBox(
  w: number,
  h: number,
  d: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
  receiveShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

function makeCylinder(
  rt: number,
  rb: number,
  h: number,
  seg: number,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  castShadow = true,
): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat);
  mesh.position.set(x, y, z);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = true;
  return mesh;
}

/**
 * 1. White Stepped Substation Tower (North Avenue, immediately West of Al Noor Building 2)
 * Upgraded from high-res balcony photo IMG_162237:
 * - 3-tier wedding-cake stepped off-white composite tile panel grid cladding
 * - Signature central charcoal-grey recessed vertical balcony channel with horizontal steel railings
 * - Symmetrical flanking columns of crisp dark blue-grey square punched windows
 * - Circular/curved white rooftop penthouse drum & projecting white louvered electrical substation box
 */
export function buildWhiteSteppedTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WhiteSteppedSubstationTower';

  const w = 21.4;
  const d = 17.6;
  const podiumH = 4.6;

  // Ground-floor dark under-podium car parking core + projecting white louvered electrical substation kiosk on left
  group.add(makeBox(w - 1.2, podiumH, d - 1.0, mats.trioDarkGranite, 0.5, podiumH / 2, -0.4));
  // Crisp white structural perimeter columns
  for (const px of [-9.8, -1.8, 3.6, 9.8]) {
    group.add(makeBox(1.1, podiumH, 1.1, mats.alNoorWhiteCladding, px, podiumH / 2, d / 2 - 0.55));
  }
  // Projecting rectangular white electrical substation box on front-left (exact match to IMG_162237!)
  group.add(makeBox(10.8, 4.4, 5.4, mats.alNoorWhiteCladding, -5.2, 2.2, d / 2 + 1.8));
  for (const lx of [-8.8, -5.4, -2.0]) {
    group.add(makeBox(2.3, 2.9, 0.2, mats.louverDoor, lx, 1.8, d / 2 + 4.54, false));
  }
  // Right-side sloped concrete parking ramp & yellow-black striped curb between White Stepped Tower and Al Noor 2
  group.add(makeBox(4.8, 0.35, 7.6, mats.compoundWallConcrete, 8.6, 0.18, d / 2 + 2.2));
  group.add(makeBox(0.35, 1.15, 0.35, mats.barrierRed, 3.0, 0.58, d / 2 + 1.2));
  group.add(makeBox(4.6, 0.09, 0.09, mats.barrierWhite, 5.4, 0.98, d / 2 + 1.2, false));

  // === 3-TIER WEDDING-CAKE STEPPED OFF-WHITE PANEL-GRID TOWER ===
  const tiers: { y0: number; floors: number; tw: number; td: number }[] = [
    { y0: podiumH, floors: 4, tw: 21.4, td: 17.2 },       // Tier 1: Lower 4 floors
    { y0: podiumH + 11.6, floors: 4, tw: 19.8, td: 16.0 }, // Tier 2: Mid 4 floors (stepped inward)
    { y0: podiumH + 23.2, floors: 4, tw: 17.6, td: 14.6 }, // Tier 3: Top 4 floors (stepped inward)
  ];

  for (const tier of tiers) {
    const th = tier.floors * 2.9;
    const midY = tier.y0 + th / 2;
    const fz = tier.td / 2 - 0.3;

    // Warm off-white square composite panel grid cladding
    group.add(makeBox(tier.tw, th, tier.td, mats.alNoorTileGrid, 0, midY, -0.3));
    // Crisp horizontal step cornice cap at top of each tier
    group.add(makeBox(tier.tw + 0.45, 0.38, tier.td + 0.45, mats.alNoorWhiteCladding, 0, tier.y0 + th, -0.3));

    // Signature CENTRAL CHARCOAL-GREY RECESSED VERTICAL BALCONY CHANNEL (w = 5.4m, IMG_162237!)
    group.add(makeBox(5.4, th - 0.1, 0.48, mats.trioAluminum, 0, midY, fz - 0.06, false));

    for (let f = 0; f < tier.floors; f++) {
      const y = tier.y0 + f * 2.9 + 1.45;
      // Central recessed balcony slab, dark sliding glass, and silver horizontal guardrail
      group.add(makeBox(5.2, 0.24, 0.95, mats.alNoorSlateBand, 0, y - 1.15, fz + 0.25, false));
      group.add(makeBox(5.1, 0.85, 0.1, mats.darkIronLattice, 0, y - 0.62, fz + 0.66, false));
      group.add(makeBox(4.2, 1.55, 0.2, mats.trioBlueGlass, 0, y + 0.1, fz + 0.08, false));

      // Flanking symmetrical columns of small dark blue-grey square punched windows (2 left, 2 right)
      const outerX = tier.tw / 2 - 1.9;
      const innerX = 4.6;
      for (const wx of [-outerX, -innerX, innerX, outerX]) {
        group.add(makeBox(1.55, 1.45, 0.2, mats.trioBlueGlass, wx, y + 0.05, fz + 0.06, false));
        group.add(makeBox(1.55, 1.45, 0.2, mats.trioBlueGlass, wx, y + 0.05, -tier.td / 2 - 0.36, false));
      }

      // East & West side elevation square window bands
      for (const sx of [-1, 1]) {
        for (const sz of [-4.2, -1.0, 2.2, 5.0]) {
          group.add(makeBox(0.2, 1.35, 1.75, mats.trioBlueGlass, sx * (tier.tw / 2 + 0.05), y + 0.05, sz, false));
        }
      }
    }
  }

  // Rooftop mechanical crown & signature circular curved penthouse drum
  const roofY = podiumH + 34.8;
  group.add(makeBox(18.0, 0.9, 15.0, mats.alNoorWhiteCladding, 0, roofY + 0.45, -0.3));
  const drumCrown = makeCylinder(4.6, 4.6, 2.8, 20, mats.alNoorTileGrid, -1.2, roofY + 2.2, -1.0);
  group.add(drumCrown);
  group.add(makeBox(7.2, 2.9, 6.4, mats.alNoorWhiteCladding, 3.2, roofY + 2.25, -1.2));

  return group;
}

/**
 * 2. Al Noor Building 2 — Upgraded Flagship Hero Landmark (North Avenue)
 * Upgraded from high-res balcony photos IMG_162217 & IMG_162237:
 * - Warm off-white / ivory square composite tile grid cladding (alNoorTileGrid)
 * - 4 bold full-height deep Petrol-Teal vertical architectural accent bands & scalloped teal rooftop crowns
 * - 3 stacked columns of curved/bowed teal-trimmed balconies
 * - Signature top-floor protruding curved gridded blue-glass drum conservatories (left-center & right flank)
 * - Stepped-back pale-grey West residential wing with teal balcony accents
 * - Silver-grey aluminum composite podium, bilingual "AL NOOR BUILDING 2" / "بناية النور ٢", "TO LET" fascia sign,
 *   chrome columns, and ochre-black zigzag marble lobby
 */
export function buildAlNoorBuilding2(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlNoorBuilding2';

  const w = 29;
  const d = 19;
  const podiumH = 5.4;
  const towerH = 34.2;

  // Main cool silver-grey composite panel podium
  group.add(makeBox(w + 1.2, podiumH, d, mats.alNoorSlateBand, 0, podiumH / 2, 0));
  group.add(makeBox(w + 1.6, 0.48, d + 0.4, mats.alNoorWhiteCladding, 0, podiumH + 0.16, 0));

  // Wide dark-granite entrance stair plinth at center front (+Z)
  for (let s = 0; s < 4; s++) {
    const stepD = 3.2 - s * 0.48;
    const stepW = 11.4 - s * 0.25;
    group.add(
      makeBox(stepW, 0.22, stepD, mats.trioDarkGranite, 0, 0.11 + s * 0.22, d / 2 + stepD / 2 - 0.1),
    );
  }

  // Recessed glazed entrance lobby + signature ochre-gold & black jagged zigzag marble accent walls
  group.add(makeBox(11.4, 3.8, 1.4, mats.trioDarkGranite, 0, 2.7, d / 2 - 0.5, false));
  group.add(makeBox(4.8, 3.2, 0.18, mats.alNoorCobaltGlass, 0, 2.5, d / 2 - 0.05, false));
  group.add(makeBox(3.5, 3.85, 0.24, mats.alNoorZigzagMarble, -4.15, 2.8, d / 2 + 0.22, false));
  group.add(makeBox(3.5, 3.85, 0.24, mats.alNoorZigzagMarble, 4.15, 2.8, d / 2 + 0.22, false));

  // Two signature shiny chrome cylindrical lobby columns supporting the cantilevered canopies
  group.add(makeCylinder(0.26, 0.28, 3.9, 16, mats.chromeTrim, -3.1, 2.8, d / 2 + 1.55));
  group.add(makeCylinder(0.26, 0.28, 3.9, 16, mats.chromeTrim, 3.1, 2.8, d / 2 + 1.55));
  for (const hx of [-5.2, 5.2]) {
    group.add(makeBox(0.08, 0.9, 2.8, mats.chromeTrim, hx, 0.95, d / 2 + 1.5, false));
  }

  // Cantilevered bilingual entrance canopy: left "AL NOOR BUILDING 2", right "بناية النور ٢"
  group.add(makeBox(12.2, 0.88, 2.4, mats.alNoorSlateBand, 0, 4.95, d / 2 + 1.1));
  const enSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.78), mats.alNoorSignEn);
  enSign.position.set(-2.95, 4.95, d / 2 + 2.33);
  group.add(enSign);
  const arSign = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 0.78), mats.alNoorSignAr);
  arSign.position.set(2.95, 4.95, d / 2 + 2.33);
  group.add(arSign);

  // Flanking left & right basement garage ramp openings + white louver doors
  for (const sx of [-1, 1]) {
    group.add(makeBox(5.2, 3.4, 0.5, mats.trioDarkGranite, sx * 10.8, 1.7, d / 2 - 0.1, false));
    group.add(makeBox(2.2, 2.9, 0.16, mats.louverDoor, sx * 7.0, 1.8, d / 2 + 0.08, false));
    group.add(makeBox(0.3, 1.0, 0.3, mats.barrierRed, sx * 8.2, 0.5, d / 2 + 0.7));
    group.add(makeBox(4.2, 0.08, 0.08, mats.barrierWhite, sx * 10.6, 0.92, d / 2 + 0.7, false));
  }

  // === UPPER 11-STORY WARM IVORY COMPOSITE TILE-GRID TOWER + PETROL-TEAL VERTICAL ACCENTS ===
  const tw = 24.4;
  const td = 17.4;
  const txOff = 2.2; // Main front block sits slightly East while stepped grey-white residential wing extends West
  const frontZ = -0.3 + td / 2;

  group.add(makeBox(tw, towerH, td, mats.alNoorTileGrid, txOff, podiumH + towerH / 2, -0.3));

  // Stepped-back pale-grey West residential wing (clearly visible on the left of Al Noor 2 in IMG_162217 & IMG_162237!)
  const westWing = new THREE.Group();
  westWing.position.set(-10.8, 0, -2.6);
  westWing.add(makeBox(9.2, towerH - 0.8, 14.2, mats.alNoorSlateBand, 0, podiumH + (towerH - 0.8) / 2, 0));
  for (let i = 0; i < 10; i++) {
    const wy = podiumH + 1.4 + i * 3.15;
    westWing.add(makeBox(3.4, 0.22, 1.1, mats.alNoorWhiteCladding, -1.6, wy - 0.85, 7.35, false));
    westWing.add(makeBox(3.4, 0.75, 0.14, mats.alNoorTealBand, -1.6, wy - 0.38, 7.86, false));
    westWing.add(makeBox(2.8, 1.65, 0.2, mats.trioDarkGranite, -1.6, wy + 0.15, 7.05, false));
    for (const wx of [1.4, 3.2]) {
      westWing.add(makeBox(1.15, 1.25, 0.2, mats.trioBlueGlass, wx, wy + 0.1, 7.12, false));
    }
  }
  group.add(westWing);

  // 4 SIGNATURE FULL-HEIGHT DEEP PETROL-TEAL VERTICAL ARCHITECTURAL BANDS
  const tealXs = [txOff - 10.6, txOff - 4.0, txOff + 4.0, txOff + 10.6];
  for (const gx of tealXs) {
    group.add(
      makeBox(1.35, towerH + 1.1, 0.58, mats.alNoorTealBand, gx, podiumH + towerH / 2 + 0.45, frontZ + 0.14),
    );
    group.add(
      makeBox(1.35, towerH + 1.1, 0.48, mats.alNoorTealBand, gx, podiumH + towerH / 2 + 0.45, -0.3 - td / 2 - 0.12, false),
    );
  }
  // White "TO LET" leasing signs matching IMG_162217:
  // 1) Above the podium entrance on the open ivory pier between center bay & right-center teal band
  const toLetUpper = new THREE.Mesh(new THREE.PlaneGeometry(1.75, 1.15), mats.alNoorToLetSign);
  toLetUpper.position.set(txOff + 3.02, podiumH + 1.45, frontZ + 0.14);
  group.add(toLetUpper);
  // 2) On the left silver-grey podium fascia above the garage/louver doors
  const toLetPodium = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.15), mats.alNoorToLetSign);
  toLetPodium.position.set(-8.6, podiumH - 1.15, d / 2 + 0.08);
  group.add(toLetPodium);

  // 3 Stacked Columns of Curved/Bowed Balconies with Deep Petrol-Teal Parapet Fascias & Dark Recessed Glass
  const floors = 10;
  const fH = (towerH - 1.2) / floors;
  const balcCols = [txOff - 7.3, txOff, txOff + 7.3];
  const curvedTealGeo = new THREE.CylinderGeometry(2.15, 2.15, 0.88, 16, 1, false, -Math.PI * 0.38, Math.PI * 0.76);

  for (let i = 0; i < floors; i++) {
    const y = podiumH + 0.9 + i * fH;

    for (let colIdx = 0; colIdx < balcCols.length; colIdx++) {
      const bx = balcCols[colIdx];
      // Skip the top 2 floors on the left-center column where the iconic curved gridded glass drum conservatory sits!
      if (colIdx === 0 && i >= 8) continue;

      // Dark recessed apartment sliding doors behind curved balcony
      group.add(makeBox(4.3, 2.15, 0.24, mats.trioDarkGranite, bx, y + 1.1, frontZ - 0.02, false));
      // White curved floor slab + petrol-teal curved solid parapet fascia
      const slab = new THREE.Mesh(
        new THREE.CylinderGeometry(2.22, 2.22, 0.24, 16, 1, false, -Math.PI * 0.38, Math.PI * 0.76),
        mats.alNoorWhiteCladding,
      );
      slab.position.set(bx, y + 0.06, frontZ - 0.75);
      group.add(slab);

      const tealParapet = new THREE.Mesh(curvedTealGeo, mats.alNoorTealBand);
      tealParapet.position.set(bx, y + 0.56, frontZ - 0.75);
      group.add(tealParapet);
    }

    // East flank stacked teal-trimmed balconies (facing the golden-ochre neighbor!)
    group.add(makeBox(1.15, 0.24, 5.2, mats.alNoorWhiteCladding, txOff + tw / 2 + 0.45, y + 0.06, 1.5, false));
    group.add(makeBox(0.14, 0.84, 5.1, mats.alNoorTealBand, txOff + tw / 2 + 0.98, y + 0.54, 1.5, false));
    group.add(makeBox(0.22, 1.9, 4.4, mats.trioDarkGranite, txOff + tw / 2 + 0.02, y + 1.05, 1.5, false));
  }

  // === SIGNATURE TOP-FLOOR CURVED GRIDDED BLUE-GLASS DRUM CONSERVATORY ===
  const drumH = fH * 2.05;
  const drumY = podiumH + 0.9 + 8 * fH + drumH / 2;
  const mainConservatory = new THREE.Mesh(
    new THREE.CylinderGeometry(2.55, 2.55, drumH, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
    mats.alNoorConservatoryGlass,
  );
  mainConservatory.position.set(balcCols[0], drumY, frontZ - 0.65);
  group.add(mainConservatory);
  for (const ry of [drumY - drumH / 2 + 0.08, drumY + drumH / 2 - 0.08]) {
    const trimRing = new THREE.Mesh(
      new THREE.CylinderGeometry(2.62, 2.62, 0.24, 20, 1, false, -Math.PI * 0.45, Math.PI * 0.9),
      mats.alNoorWhiteCladding,
    );
    trimRing.position.set(balcCols[0], ry, frontZ - 0.65);
    group.add(trimRing);
  }

  // Secondary matching gridded glass drum conservatory on the upper East flank (visible on right side of Al Noor 2 in IMG_162217!)
  const eastConservatory = new THREE.Mesh(
    new THREE.CylinderGeometry(2.05, 2.05, drumH * 0.92, 18, 1, false, 0, Math.PI),
    mats.alNoorConservatoryGlass,
  );
  eastConservatory.position.set(txOff + tw / 2 - 0.1, drumY - 0.15, -2.5);
  group.add(eastConservatory);

  // Stepped warm-ivory rooftop parapet + teal vertical crown accents
  group.add(makeBox(tw + 0.5, 1.35, td + 0.5, mats.alNoorTileGrid, txOff, podiumH + towerH + 0.65, -0.3));
  group.add(makeBox(15, 2.4, 10, mats.alNoorSlateBand, txOff, podiumH + towerH + 2.25, -1.2));

  return group;
}

/**
 * 3. Dar Al Sahil Building (East of the Open Space beside Al Noor Building 2)
 * Matches IMG_163227, IMG_163221, and earlier NE bend photos:
 * - Low golden-sandstone podium retaining wall & terrace extending West toward the open space
 *   with twin white louvered service doors & dark sloped basement garage opening
 * - 10-story warm golden-ochre gridded stucco tower with pale-cream vertical framing piers
 * - Floors 1–6: Crisp 6x6 rhythmic grid of recessed dark green-grey square punched windows
 * - Floors 7–8: 2 signature wide continuous horizontal dark green-tinted ribbon glass bands
 * - East-side recessed cream balcony column + champagne-gold "DAR AL SAHIL / دار الساحل" entrance fascia
 * - Stepped pale-cream rooftop cornice & mechanical penthouse
 */
export function buildDarAlSahilTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DarAlSahilResidence';

  const w = 27.0;
  const d = 19.6;
  const podiumH = 4.4;
  const towerH = 30.8;
  const hw = w / 2;
  const hd = d / 2;
  const fz = hd;

  // Extended low golden-sandstone retaining wall & terrace base stretching West toward the Open Space
  group.add(makeBox(w + 5.6, podiumH, d + 4.4, mats.darAlSahilOchreStucco, -2.0, podiumH / 2, 1.4));
  group.add(makeBox(w + 6.0, 0.36, d + 4.8, mats.fillerLimestone, -2.0, podiumH + 0.14, 1.4));

  // Twin white louvered garage/utility doors on the West side of the low front retaining wall
  for (const lx of [-11.4, -8.2]) {
    group.add(makeBox(2.5, 2.55, 0.22, mats.louverDoor, lx, 1.55, fz + 3.62, false));
  }
  // Sloping dark basement garage entrance opening right beside the louvered doors
  group.add(makeBox(5.2, 2.5, 0.3, mats.trioDarkGranite, -1.8, 1.45, fz + 3.58, false));

  // Champagne-gold "DAR AL SAHIL / دار الساحل" street-level entrance fascia & open parking bay on the East front
  group.add(makeBox(9.2, podiumH - 0.1, 0.55, mats.darAlSahilPanel, 7.6, podiumH / 2, fz + 3.45));
  group.add(makeBox(5.8, 1.12, 0.8, mats.darAlSahilPanel, 7.6, podiumH - 0.75, fz + 3.75));
  const signMesh = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 0.96), mats.darAlSahilSign);
  signMesh.position.set(7.6, podiumH - 0.75, fz + 4.18);
  group.add(signMesh);
  group.add(makeBox(3.6, 2.75, 0.25, mats.damasWindowGreen, 7.6, 1.5, fz + 3.65, false));

  // Low landscaped green shrub strip along top lip of the golden-sandstone podium wall
  group.add(makeBox(w + 3.8, 0.48, 0.85, mats.treeFoliage, -2.2, podiumH + 0.52, fz + 3.15, false));

  // Main 10-story warm golden-ochre gridded stucco tower body
  group.add(makeBox(w, towerH, d, mats.darAlSahilOchreStucco, 0, podiumH + towerH / 2, 0));

  // Pale cream-sandstone vertical corner & framing piers (exact framing from IMG_163227!)
  for (const px of [-hw + 1.0, -hw + 5.2, hw - 6.8, hw - 1.0]) {
    group.add(makeBox(1.45, towerH + 0.4, 0.52, mats.fillerLimestone, px, podiumH + towerH / 2, fz + 0.1));
  }

  // Floors 1–6: Crisp 6x6 rhythmic grid of recessed dark green-grey square punched windows
  const winXs = [-10.2, -6.8, -3.5, -0.4, 2.7, 5.6];
  for (let row = 0; row < 6; row++) {
    const wy = podiumH + 2.4 + row * 3.05;
    for (const wx of winXs) {
      group.add(makeBox(1.58, 1.48, 0.22, mats.damasWindowGreen, wx, wy, fz + 0.09, false));
      group.add(makeBox(1.58, 1.48, 0.22, mats.damasWindowGreen, wx, wy, -fz - 0.09, false));
    }
    // West flank (facing the Open Space & Al Noor 2) square punched window grid
    for (const wz of [-6.0, -2.4, 1.2, 4.8]) {
      group.add(makeBox(0.22, 1.48, 1.58, mats.damasWindowGreen, -hw - 0.09, wy, wz, false));
      group.add(makeBox(0.22, 1.48, 1.58, mats.damasWindowGreen, hw + 0.09, wy, wz, false));
    }
    // East corner recessed cream balcony stack with dark-brown recessed doors
    const balcX = hw - 3.9;
    group.add(makeBox(3.9, 2.15, 0.28, mats.alGurgWindowBrown, balcX, wy + 0.05, fz - 0.02, false));
    group.add(makeBox(4.1, 0.22, 1.15, mats.fillerLimestone, balcX, wy - 0.98, fz + 0.48, false));
    group.add(makeBox(4.0, 0.88, 0.12, mats.darkIronLattice, balcX, wy - 0.44, fz + 1.0, false));
  }

  // Floors 7–8: 2 SIGNATURE WIDE CONTINUOUS HORIZONTAL DARK GREEN-TINTED RIBBON GLASS BANDS
  for (let r = 0; r < 2; r++) {
    const ry = podiumH + 21.8 + r * 3.35;
    group.add(makeBox(w - 2.6, 1.72, 0.3, mats.damasWindowGreen, 0, ry, fz + 0.12, false));
    group.add(makeBox(w - 2.6, 1.72, 0.3, mats.damasWindowGreen, 0, ry, -fz - 0.12, false));
    group.add(makeBox(0.3, 1.72, d - 2.6, mats.damasWindowGreen, -hw - 0.12, ry, 0, false));
    group.add(makeBox(0.3, 1.72, d - 2.6, mats.damasWindowGreen, hw + 0.12, ry, 0, false));
    // Crisp horizontal cream spandrel ledge framing each ribbon band
    group.add(makeBox(w + 0.45, 0.44, d + 0.45, mats.fillerLimestone, 0, ry - 1.2, 0, false));
  }

  // Stepped pale-cream rooftop cornice & mechanical penthouse
  group.add(makeBox(w + 0.8, 1.25, d + 0.8, mats.fillerLimestone, 0, podiumH + towerH + 0.55, 0));
  group.add(makeBox(w - 8.0, 2.9, d - 6.0, mats.darAlSahilOchreStucco, -0.5, podiumH + towerH + 2.4, -1.0));

  return group;
}

/**
 * 4. White Blue-Spine Tower (East Street, south of Dar Al Sahil)
 * Architectural facade details:
 * 14-story crisp white residential block with a bold vertical cobalt-blue multi-pane glass stairwell spine,
 * flanking recessed balconies, grey louvered utility wall, and white compound gate.
 */
export function buildWhiteBlueSpineTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'WhiteBlueSpineTower';

  const w = 25;
  const d = 19;
  const podiumH = 4.4;
  const towerH = 38.0;

  // Ground-floor podium & white perimeter compound wall
  group.add(makeBox(w, podiumH, d, mats.alNoorWhiteCladding, 0, podiumH / 2, 0));
  // Grey louvered electrical/substation doors along front (+Z faces East Street)
  for (const lx of [-8.8, -5.8, 5.8, 8.8]) {
    group.add(makeBox(2.4, 3.0, 0.18, mats.louverDoor, lx, 1.75, d / 2 + 0.08, false));
  }
  // White gated parking entrance bay at right corner
  group.add(makeBox(4.8, 3.2, 0.4, mats.trioDarkGranite, 0, 1.6, d / 2 - 0.05, false));
  group.add(makeBox(0.3, 1.0, 0.3, mats.barrierRed, -2.6, 0.5, d / 2 + 0.8));
  group.add(makeBox(4.4, 0.08, 0.08, mats.barrierWhite, -0.3, 0.92, d / 2 + 0.8, false));

  // Main 14-story crisp white tower massing
  group.add(makeBox(w - 1.2, towerH, d - 1.4, mats.alNoorWhiteCladding, 0, podiumH + towerH / 2, -0.4));

  // Signature central vertical cobalt-blue multi-pane glass stairwell spine!
  group.add(makeBox(4.2, towerH + 1.4, 0.85, mats.alNoorCobaltGlass, 0, podiumH + towerH / 2 + 0.5, d / 2 - 0.75, false));
  // Crisp white horizontal mullions across the cobalt spine
  const floors = 13;
  const fH = towerH / floors;
  for (let i = 0; i <= floors; i++) {
    const y = podiumH + i * fH;
    group.add(makeBox(4.45, 0.18, 0.98, mats.alNoorWhiteCladding, 0, y, d / 2 - 0.72, false));
    // Flanking floor slabs & balconies on left and right wings
    if (i < floors) {
      group.add(makeBox(w - 0.8, 0.22, d - 0.9, mats.alNoorSlateBand, 0, y + 0.3, -0.4, false));
      for (const bx of [-8.4, -4.6, 4.6, 8.4]) {
        group.add(makeBox(2.8, 0.2, 1.15, mats.alNoorWhiteCladding, bx, y + 0.35, d / 2 - 0.55, false));
        group.add(makeBox(2.8, 0.85, 0.12, mats.alNoorSlateBand, bx, y + 0.82, d / 2 - 0.02, false));
      }
    }
  }

  // Flanking dark blue-grey window bands behind balconies
  for (const wx of [-8.4, -4.6, 4.6, 8.4]) {
    group.add(makeBox(2.2, towerH - 1.2, 0.2, mats.trioBlueGlass, wx, podiumH + towerH / 2, d / 2 - 1.05, false));
    group.add(makeBox(2.2, towerH - 1.2, 0.2, mats.trioBlueGlass, wx, podiumH + towerH / 2, -(d / 2 - 0.25), false));
  }

  // Deep white crown cornice & rooftop penthouse
  group.add(makeBox(w - 0.4, 1.5, d - 0.6, mats.alNoorWhiteCladding, 0, podiumH + towerH + 0.75, -0.4));
  group.add(makeBox(11, 2.2, 8.5, mats.alNoorSlateBand, 0, podiumH + towerH + 2.3, -1.0));

  return group;
}

/**
 * 5. Kallos Studio / Kodak Express Tower (SE Corner of East Street & South Avenue)
 * Architectural facade details:
 * 14-story warm cream stucco tower with ornate white lattice balconies, brown grooved stone podium,
 * white mashrabiya vents, bright yellow "Kodak express" + dark "KALLOS STUDIO" retail fascia,
 * and sidewalk grey electrical transformer cabinet.
 */
export function buildKallosStudioTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'KallosStudioKodakTower';

  const w = 25;
  const d = 21;
  const podiumH = 5.4;
  const towerH = 38.2;

  // Ground-floor warm brown grooved stone podium
  group.add(makeBox(w, podiumH, d, mats.kallosBrownStone, 0, podiumH / 2, 0));
  // Horizontal stone groove reveal strips along podium
  for (const gy of [1.2, 2.4, 3.6, 4.8]) {
    group.add(makeBox(w + 0.14, 0.1, d + 0.14, mats.alGurgCreamStucco, 0, gy, 0, false));
  }

  // White decorative mashrabiya lattice vents on podium upper band
  for (const vx of [-9.4, -6.2, 6.2, 9.4]) {
    group.add(makeBox(2.1, 1.1, 0.18, mats.mashrabiyaLattice, vx, 4.25, d / 2 + 0.08, false));
  }

  // Ground-floor retail storefront + bright yellow "Kodak express" & dark "KALLOS STUDIO" fascia!
  group.add(makeBox(11.6, 3.0, 0.35, mats.trioDarkGranite, -2.5, 1.6, d / 2 + 0.02, false));
  group.add(makeBox(10.8, 2.5, 0.25, mats.palmInteriorGlow, -2.5, 1.55, d / 2 + 0.12, false));
  group.add(makeBox(11.8, 1.35, 0.45, mats.palmBlackSteel, -2.5, 3.65, d / 2 + 0.24));
  const fascia = new THREE.Mesh(new THREE.PlaneGeometry(11.4, 1.22), mats.kallosKodakSign);
  fascia.position.set(-2.5, 3.65, d / 2 + 0.49);
  group.add(fascia);

  // Corner retail signage facing South Avenue (-X in local coords -> South when rotY = -Math.PI/2)
  const sideFascia = new THREE.Mesh(new THREE.PlaneGeometry(7.2, 1.15), mats.kallosKodakSign);
  sideFascia.position.set(-(w / 2 + 0.12), 3.65, 3.5);
  sideFascia.rotation.y = -Math.PI / 2;
  group.add(sideFascia);

  // Grey sidewalk electrical cabinet beside Kallos Studio
  group.add(makeBox(1.5, 1.7, 0.9, mats.alNoorSlateBand, 8.6, 0.85, d / 2 + 1.2));
  group.add(makeBox(1.2, 1.3, 0.08, mats.louverDoor, 8.6, 0.9, d / 2 + 1.66, false));

  // Upper 13-story warm cream stucco apartment tower
  group.add(makeBox(w - 1.4, towerH, d - 1.6, mats.alGurgCreamStucco, 0, podiumH + towerH / 2, -0.3));

  // Warm brown-tinted window strips on front & south street facades
  for (const wx of [-8.4, -4.2, 0, 4.2, 8.4]) {
    group.add(makeBox(2.2, towerH - 1.4, 0.22, mats.alGurgWindowBrown, wx, podiumH + towerH / 2, d / 2 - 0.72, false));
  }
  for (const wz of [-6.0, -2.0, 2.0, 6.0]) {
    group.add(makeBox(0.22, towerH - 1.4, 2.1, mats.alGurgWindowBrown, -(w / 2 - 0.65), podiumH + towerH / 2, wz, false));
  }

  // 12 floors of ornate white mashrabiya lattice balconies wrapping front & south corner
  const floors = 12;
  const fH = towerH / floors;
  for (let i = 0; i < floors; i++) {
    const y = podiumH + i * fH + 0.45;
    group.add(makeBox(w - 0.9, 0.24, d - 1.1, mats.kallosBrownStone, 0, y, -0.3, false));
    for (const bx of [-6.3, 0, 6.3]) {
      group.add(makeBox(3.4, 0.2, 1.25, mats.alGurgCreamStucco, bx, y, d / 2 - 0.25, false));
      group.add(makeBox(3.4, 0.92, 0.14, mats.mashrabiyaLattice, bx, y + 0.55, d / 2 + 0.34, false));
    }
    for (const bz of [-3.8, 3.8]) {
      group.add(makeBox(1.25, 0.2, 3.2, mats.alGurgCreamStucco, -(w / 2 - 0.2), y, bz, false));
      group.add(makeBox(0.14, 0.92, 3.2, mats.mashrabiyaLattice, -(w / 2 + 0.36), y + 0.55, bz, false));
    }
  }

  // Ornate stepped brown-stone & cream crown parapet
  group.add(makeBox(w - 0.6, 1.6, d - 0.8, mats.kallosBrownStone, 0, podiumH + towerH + 0.8, -0.3));
  group.add(makeBox(13, 2.2, 10, mats.alGurgCreamStucco, 0, podiumH + towerH + 2.3, -0.8));

  return group;
}

/**
 * 6. Dubai Carmel School Campus (Inner block north of South Avenue, west of East Street)
 * Architectural facade details:
 * Wide 2-story warm ivory classroom blocks in L-plan, continuous classroom windows & wall AC units,
 * white perimeter wall topped with green corrugated sports awning & chain-link court fence,
 * white decorative iron gates, blue "DUBAI CARMEL SCHOOL" sign, and neat perimeter shade trees.
 */
export function buildDubaiCarmelSchool(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'DubaiCarmelSchoolCampus';

  const lotW = 43;
  const lotD = 40;

  // Paved school courtyard slab
  const yard = makeBox(lotW - 0.8, 0.16, lotD - 0.8, mats.compoundWallConcrete, 0, 0.08, 0, false, true);
  group.add(yard);

  // Perimeter warm cream/white compound wall (height 2.2m) with dark top trim rail along Street 35 (-X)
  group.add(makeBox(15.5, 2.2, 0.42, mats.alNoorWhiteCladding, -13.75, 1.1, lotD / 2));
  group.add(makeBox(15.5, 2.2, 0.42, mats.alNoorWhiteCladding, 13.75, 1.1, lotD / 2));
  group.add(makeBox(0.42, 2.2, lotD, mats.damasIvoryStucco, -lotW / 2, 1.1, 0));
  group.add(makeBox(0.5, 0.18, lotD + 0.1, mats.darkSteel, -lotW / 2, 2.26, 0, false));
  group.add(makeBox(0.42, 2.2, lotD, mats.alNoorWhiteCladding, lotW / 2, 1.1, 0));
  group.add(makeBox(lotW, 2.2, 0.42, mats.alNoorWhiteCladding, 0, 1.1, -lotD / 2));

  // Pedestrian wrought-iron side gate along Street 35 west wall with terracotta planters (photo 13-27-56)
  group.add(makeBox(0.55, 2.35, 2.2, mats.trioDarkGranite, -lotW / 2 - 0.04, 1.18, -10.5, false));
  for (const pz of [-12.2, -8.8]) {
    group.add(makeCylinder(0.32, 0.24, 0.48, 8, mats.peachSalmonStucco, -lotW / 2 - 0.55, 0.24, pz, false));
    group.add(makeCylinder(0.42, 0.22, 0.55, 8, mats.treeFoliage, -lotW / 2 - 0.55, 0.65, pz, false));
  }

  // Signature Red-and-Green Striped Playground Shade Sail Canopy inside NW courtyard (photos 13-27-49 to 13-27-59!)
  for (const [mx, mz] of [
    [-18.5, -17.5],
    [-6.5, -17.5],
    [-18.5, -5.5],
    [-6.5, -5.5],
  ] as [number, number][]) {
    group.add(makeCylinder(0.11, 0.14, 5.6, 8, mats.darkSteel, mx, 2.8, mz));
  }
  const rgCanopy = new THREE.Mesh(new THREE.PlaneGeometry(13.5, 13.0), mats.redGreenSail);
  rgCanopy.position.set(-12.5, 5.35, -11.5);
  rgCanopy.rotation.x = -Math.PI / 2 + 0.09;
  rgCanopy.castShadow = true;
  group.add(rgCanopy);

  // SW School Bus Shelter Canopy & 2 Yellow Dubai School Buses parked behind Street 35 wall (photo 13-28-13!)
  group.add(makeBox(7.2, 0.18, 15.0, mats.darkSteel, -16.8, 4.15, 10.5));
  for (const bz of [4.2, 16.8]) {
    group.add(makeCylinder(0.1, 0.12, 4.1, 8, mats.darkSteel, -13.6, 2.05, bz));
  }
  for (const busZ of [6.8, 14.2]) {
    group.add(makeBox(2.4, 2.35, 6.2, mats.schoolBusYellow, -16.8, 1.45, busZ));
    group.add(makeBox(2.44, 0.68, 5.4, mats.carGlass, -16.8, 1.92, busZ, false));
  }

  // Decorative white wrought-iron entrance gates & recessed gatehouse pillars (+Z)
  for (const gx of [-6.0, 6.0]) {
    group.add(makeBox(0.75, 2.8, 0.75, mats.alNoorWhiteCladding, gx, 1.4, lotD / 2));
  }
  for (let barX = -5.2; barX <= 5.2; barX += 0.55) {
    group.add(makeBox(0.06, 2.1, 0.06, mats.alNoorWhiteCladding, barX, 1.15, lotD / 2, false));
  }
  group.add(makeBox(11.4, 0.12, 0.08, mats.alNoorWhiteCladding, 0, 2.15, lotD / 2, false));
  group.add(makeBox(11.4, 0.12, 0.08, mats.alNoorWhiteCladding, 0, 0.45, lotD / 2, false));

  // Signature blue "DUBAI CARMEL SCHOOL / مدرسة دبي كرمل" sign on front right wall
  group.add(makeBox(4.8, 1.45, 0.16, mats.alNoorWhiteCladding, 10.6, 1.4, lotD / 2 + 0.24));
  const schoolSign = new THREE.Mesh(new THREE.PlaneGeometry(4.5, 1.22), mats.carmelSchoolSign);
  schoolSign.position.set(10.6, 1.4, lotD / 2 + 0.34);
  group.add(schoolSign);

  // Green corrugated sports shade awning & tall chain-link fence posts on East & SE court edge
  const awning = makeBox(2.4, 0.14, 24.0, mats.peachGreenScreen, lotW / 2 - 1.3, 3.85, 4.0);
  awning.rotation.z = -0.18;
  group.add(awning);
  for (let fz = -14; fz <= 18; fz += 4.0) {
    group.add(makeBox(0.1, 3.2, 0.1, mats.darkSteel, lotW / 2, 3.7, fz, false));
  }
  // Translucent dark mesh sports fence rail
  group.add(makeBox(0.06, 2.4, 32.0, mats.palmWireMesh, lotW / 2, 3.8, 2.0, false));

  // Main 2-story warm ivory L-shaped classroom building (North-East & Center wings)
  const bldgH = 8.8;
  group.add(makeBox(26.0, bldgH, 12.5, mats.damasIvoryStucco, 4.5, bldgH / 2, -8.5));
  group.add(makeBox(11.5, bldgH, 24.0, mats.damasIvoryStucco, -3.5, bldgH / 2, 4.5));

  // Parapet cornice trim + signature slate-blue school roof membrane (matches aerial footprint!)
  group.add(makeBox(26.5, 0.55, 13.0, mats.alNoorWhiteCladding, 4.5, bldgH + 0.25, -8.5));
  group.add(makeBox(12.0, 0.55, 24.5, mats.alNoorWhiteCladding, -3.5, bldgH + 0.25, 4.5));
  group.add(makeBox(25.2, 0.12, 11.8, mats.alNoorCobaltGlass, 4.5, bldgH + 0.55, -8.5, false));
  group.add(makeBox(10.8, 0.12, 23.2, mats.alNoorCobaltGlass, -3.5, bldgH + 0.55, 4.5, false));

  // Continuous 1st & 2nd floor classroom window strips + wall-mounted AC condenser units
  for (const fy of [2.5, 6.1]) {
    group.add(makeBox(22.0, 1.55, 0.2, mats.damasWindowGreen, 4.5, fy, -2.18, false));
    group.add(makeBox(0.2, 1.55, 18.0, mats.damasWindowGreen, 2.38, fy, 4.5, false));
    for (let ax = -4; ax <= 14; ax += 4.4) {
      group.add(makeBox(0.85, 0.6, 0.42, mats.alNoorSlateBand, ax, fy - 1.1, -2.05, false));
    }
  }

  // Central stair entrance canopy inside courtyard
  group.add(makeBox(5.0, 9.6, 2.2, mats.alNoorWhiteCladding, 4.5, 4.8, -1.6));
  group.add(makeBox(3.2, 7.6, 0.25, mats.damasWindowGreen, 4.5, 4.6, -0.42, false));

  // Basketball / sports court markings on paved courtyard
  group.add(makeBox(13.0, 0.02, 0.14, mats.roadMarkingWhite, 10.0, 0.18, 8.5, false, false));
  group.add(makeBox(13.0, 0.02, 0.14, mats.roadMarkingWhite, 10.0, 0.18, 16.5, false, false));
  group.add(makeBox(0.14, 0.02, 8.0, mats.roadMarkingWhite, 3.5, 0.18, 12.5, false, false));
  group.add(makeBox(0.14, 0.02, 8.0, mats.roadMarkingWhite, 16.5, 0.18, 12.5, false, false));

  // Neat row of shade trees along South Avenue, East Street, AND tall dense Conocarpus row along Street 35 (-X)!
  const treeCoords: [number, number, number][] = [
    [-17.5, lotD / 2 + 2.0, 1.0],
    [-9.5, lotD / 2 + 2.0, 0.95],
    [15.5, lotD / 2 + 2.0, 1.05],
    [lotW / 2 + 2.0, 14.0, 0.95],
    [lotW / 2 + 2.0, 2.0, 1.05],
    [lotW / 2 + 2.0, -10.0, 0.95],
    // Tall lush tree row lining the Street 35 west perimeter wall (photos 13-27-53 to 13-28-13!)
    [-lotW / 2 - 1.4, -17.0, 1.38],
    [-lotW / 2 - 1.4, -10.5, 1.42],
    [-lotW / 2 - 1.4, -4.0, 1.35],
    [-lotW / 2 - 1.4, 2.5, 1.45],
    [-lotW / 2 - 1.4, 9.0, 1.38],
    [-lotW / 2 - 1.4, 15.5, 1.3],
  ];
  treeCoords.forEach(([tx, tz, sc]) => {
    const t = buildParkTree(mats, sc);
    t.position.set(tx, 0, tz);
    group.add(t);
  });

  return group;
}

/**
 * 7. Al Nahda Mosque, Tensile Shade Sail Canopy & Emirati Minaret (beside Palm Valley on South Avenue)
 * Architectural facade details:
 * Warm sand-tan stucco perimeter courtyard wall with arched drinking fountain alcove, iron gates,
 * dramatic peaked white tensile fabric shade sail canopy over courtyard, tall Emirati minaret spire,
 * prayer hall volume, and overhanging shade trees.
 */
export function buildAlNahdaMosqueCanopy(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'AlNahdaMosqueAndCanopy';

  const w = 32;
  const d = 20;

  // Courtyard stone paving slab
  group.add(makeBox(w - 0.6, 0.18, d - 0.6, mats.compoundWallConcrete, 0, 0.09, 0, false, true));

  // Warm sand-tan stucco perimeter courtyard walls (height 2.5m) facing South Avenue (+Z)
  group.add(makeBox(11.5, 2.55, 0.48, mats.mosqueSandWall, -10.25, 1.28, d / 2));
  group.add(makeBox(11.5, 2.55, 0.48, mats.mosqueSandWall, 10.25, 1.28, d / 2));
  group.add(makeBox(0.48, 2.55, d, mats.mosqueSandWall, -w / 2, 1.28, 0));
  group.add(makeBox(0.48, 2.55, d, mats.mosqueSandWall, w / 2, 1.28, 0));

  // Recessed arched drinking-fountain (sabeel) stone alcove on front wall
  group.add(makeBox(2.4, 2.85, 0.72, mats.mosqueSandWall, -7.2, 1.42, d / 2 + 0.18));
  group.add(makeBox(1.5, 1.85, 0.28, mats.trioDarkGranite, -7.2, 1.1, d / 2 + 0.44, false));
  group.add(makeBox(1.2, 0.45, 0.32, mats.chromeTrim, -7.2, 0.85, d / 2 + 0.5, false));

  // Courtyard entrance portal & dark iron gates
  for (const gx of [-4.4, 4.4]) {
    group.add(makeBox(0.75, 3.1, 0.75, mats.mosqueSandWall, gx, 1.55, d / 2));
  }
  for (let barX = -3.8; barX <= 3.8; barX += 0.5) {
    group.add(makeBox(0.06, 2.0, 0.06, mats.darkSteel, barX, 1.1, d / 2, false));
  }

  // Main Prayer Hall structure behind the courtyard (-Z half)
  group.add(makeBox(28.0, 6.2, 9.5, mats.mosqueSandWall, 0, 3.1, -5.0));
  group.add(makeBox(28.6, 0.55, 10.1, mats.alNoorWhiteCladding, 0, 6.3, -5.0));
  // Arched prayer hall windows facing the shaded courtyard
  for (const wx of [-9.5, -4.8, 0, 4.8, 9.5]) {
    group.add(makeBox(2.2, 2.8, 0.22, mats.alGurgWindowBrown, wx, 3.2, -0.18, false));
  }

  // Shaded courtyard floor directly under the tensile sails so the bright fabric canopy pops cleanly
  group.add(makeBox(w - 2.2, 0.22, 9.8, mats.mosqueSandWall, 0, 0.12, 4.4, false, true));

  // Dramatic White Tensile Fabric Shade Sail Canopy spanning the courtyard!
  // 3 sculpted peaked hyperbolic cone sails + structural steel masts & tension ribs
  const sailXs = [-8.5, 0, 8.5];
  sailXs.forEach((sx) => {
    // Central vertical support mast
    group.add(makeCylinder(0.16, 0.2, 6.8, 10, mats.darkSteel, sx, 3.4, 4.2));
    // Peaked tensile fabric canopy (4-sided pyramid/cone stretched wide so adjacent sails join cleanly)
    const sailGeo = new THREE.ConeGeometry(6.6, 2.75, 4);
    const sail = new THREE.Mesh(sailGeo, mats.mosqueTensileSail);
    sail.position.set(sx, 5.45, 4.2);
    sail.rotation.y = Math.PI / 4;
    sail.scale.set(1.08, 1.0, 1.14);
    sail.castShadow = true;
    sail.receiveShadow = true;
    group.add(sail);

    // Subtle dark steel ridge seam cap + finial at sail peak for crisp architectural definition
    group.add(makeCylinder(0.06, 0.28, 0.55, 8, mats.darkSteel, sx, 7.0, 4.2, false));
  });
  // Perimeter tension posts + horizontal edge tie-beam along front courtyard wall
  group.add(makeBox(28.0, 0.14, 0.14, mats.darkSteel, 0, 4.12, d / 2 - 0.5, false));
  for (const px of [-13.8, -4.4, 4.4, 13.8]) {
    group.add(makeCylinder(0.09, 0.11, 4.15, 8, mats.darkSteel, px, 2.08, d / 2 - 0.5));
  }

  // Tall Traditional Emirati Mosque Minaret Spire rising behind the canopy (y = 0..23.5m)!
  const minaret = new THREE.Group();
  minaret.name = 'EmiratiMinaret';
  minaret.position.set(-10.8, 0, -6.5);

  // Square sandstone base
  minaret.add(makeBox(4.0, 7.2, 4.0, mats.mosqueSandWall, 0, 3.6, 0));
  // Lower octagonal tapered shaft
  minaret.add(makeCylinder(1.55, 1.85, 8.2, 8, mats.mosqueSandWall, 0, 11.3, 0));
  // Cantilevered circular muezzin balcony (shurfa) with corbel & white balustrade
  minaret.add(makeCylinder(2.35, 1.75, 0.65, 12, mats.alNoorWhiteCladding, 0, 15.6, 0));
  minaret.add(makeCylinder(2.38, 2.38, 0.95, 12, mats.mashrabiyaLattice, 0, 16.35, 0));
  // Upper lantern drum with dark arched slits
  minaret.add(makeCylinder(1.22, 1.32, 3.4, 8, mats.mosqueSandWall, 0, 17.8, 0));
  for (let a = 0; a < 4; a++) {
    const ang = (a / 4) * Math.PI * 2;
    const slit = makeBox(0.32, 1.3, 0.18, mats.trioDarkGranite, Math.sin(ang) * 1.24, 17.8, Math.cos(ang) * 1.24, false);
    slit.rotation.y = ang;
    minaret.add(slit);
  }
  // Ribbed bulbous Emirati minaret dome + gold-chrome spire finial
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(1.32, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.68),
    mats.alNoorWhiteCladding,
  );
  dome.position.y = 19.8;
  dome.scale.set(1, 1.35, 1);
  dome.castShadow = true;
  minaret.add(dome);
  minaret.add(makeCylinder(0.05, 0.08, 2.2, 8, mats.chromeTrim, 0, 22.1, 0, false));
  const finialOrb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 8), mats.chromeTrim);
  finialOrb.position.y = 22.4;
  minaret.add(finialOrb);

  group.add(minaret);

  // Overhanging shade trees on the eastern edge beside Street 35
  const t1 = buildParkTree(mats, 1.15);
  t1.position.set(13.8, 0, 7.6);
  group.add(t1);
  const t2 = buildParkTree(mats, 0.95);
  t2.position.set(15.2, 0, -2.5);
  group.add(t2);

  return group;
}

/**
 * 8. Street 35 / Saeed Corner Tower (South of the Street 35 / Street 26 T-junction)
 * Matches photos 13-28-21, 13-28-25, 13-28-31:
 * 14-story warm cream stucco residential tower with bold dark chocolate-brown vertical corner piers,
 * frosted glass balconies, dark horizontal-ribbed steel entrance canopy, garage portal with orange/white boom gate,
 * sidewalk bicycle rack, and adjacent white substation wall with red-white chevron sign on the west (+X local) flank.
 */
export function buildStreet35CornerTower(mats: StreetMaterialLibrary): THREE.Group {
  const group = new THREE.Group();
  group.name = 'Street35SaeedCornerTower';

  const w = 24;
  const d = 20;
  const podiumH = 4.8;
  const towerH = 38.2;

  // Ground-floor podium (warm cream stucco + dark garage bay recess + louvered canopy)
  group.add(makeBox(w, podiumH, d, mats.damasIvoryStucco, 0, podiumH / 2, 0));
  // Dark basement parking garage portal on center-left (local -X -> world East/Left)
  group.add(makeBox(8.6, 3.6, 1.4, mats.trioDarkGranite, -1.6, 1.8, d / 2 - 0.4, false));
  // Dark ribbed horizontal louvered canopy overhanging the garage & entrance
  group.add(makeBox(12.2, 0.65, 1.65, mats.darkSteel, -1.6, 3.95, d / 2 + 0.55));
  for (let ly = 3.72; ly <= 4.18; ly += 0.14) {
    group.add(makeBox(12.3, 0.04, 1.7, mats.alNoorSlateBand, -1.6, ly, d / 2 + 0.58, false));
  }
  // White "TO LET" contact boards along canopy fascia
  group.add(makeBox(3.4, 0.55, 0.08, mats.alNoorWhiteCladding, -5.2, 3.95, d / 2 + 1.4, false));

  // Orange-red & white boom barrier gate in front of parking portal
  group.add(makeBox(0.32, 1.15, 0.32, mats.coneOrange, -5.0, 0.58, d / 2 + 0.9));
  group.add(makeBox(5.2, 0.09, 0.09, mats.barrierWhite, -2.2, 0.96, d / 2 + 0.9, false));

  // Main 13-story warm cream apartment tower massing
  group.add(makeBox(w - 0.6, towerH, d - 0.8, mats.damasIvoryStucco, 0, podiumH + towerH / 2, -0.2));

  // Signature bold dark chocolate-brown vertical corner & bay piers (unmistakable in photos 13-28-21 to 13-28-31!)
  for (const px of [-w / 2 + 0.7, -3.6, 3.8, w / 2 - 0.7]) {
    group.add(makeBox(1.55, podiumH + towerH + 0.8, 0.9, mats.saeedBrownPier, px, (podiumH + towerH) / 2, d / 2 - 0.15));
  }
  // Side face chocolate-brown piers on west flank (+X local, visible from Street 35!)
  for (const pz of [-d / 2 + 0.8, 0, d / 2 - 0.8]) {
    group.add(makeBox(0.9, podiumH + towerH + 0.8, 1.6, mats.saeedBrownPier, w / 2 - 0.1, (podiumH + towerH) / 2, pz));
  }

  // Vertical dark-bronze window bands & frosted glass balconies across front (+Z) & west (+X) facades
  const floors = 12;
  const fH = towerH / floors;
  for (const wx of [-8.0, 0.1, 8.2]) {
    group.add(makeBox(3.6, towerH - 1.2, 0.2, mats.alGurgWindowBrown, wx, podiumH + towerH / 2, d / 2 - 0.45, false));
  }
  for (const wz of [-5.2, 5.2]) {
    group.add(makeBox(0.2, towerH - 1.2, 4.4, mats.alGurgWindowBrown, w / 2 - 0.4, podiumH + towerH / 2, wz, false));
  }

  for (let i = 0; i < floors; i++) {
    const y = podiumH + i * fH + 0.35;
    group.add(makeBox(w - 0.2, 0.24, d - 0.4, mats.alNoorWhiteCladding, 0, y, -0.2, false));
    // Projecting front & side balconies with frosted glass & silver top rails
    for (const bx of [-8.0, 8.2]) {
      group.add(makeBox(4.0, 0.2, 1.2, mats.damasIvoryStucco, bx, y, d / 2 + 0.35, false));
      group.add(makeBox(3.9, 0.88, 0.1, mats.trioBlueGlass, bx, y + 0.5, d / 2 + 0.9, false));
      group.add(makeBox(4.0, 0.07, 0.14, mats.chromeTrim, bx, y + 0.96, d / 2 + 0.9, false));
    }
    for (const bz of [-5.2, 5.2]) {
      group.add(makeBox(1.2, 0.2, 4.6, mats.damasIvoryStucco, w / 2 + 0.35, y, bz, false));
      group.add(makeBox(0.1, 0.88, 4.5, mats.trioBlueGlass, w / 2 + 0.9, y + 0.5, bz, false));
    }
  }

  // Crown parapet & mechanical penthouse
  group.add(makeBox(w + 0.2, 1.4, d, mats.saeedBrownPier, 0, podiumH + towerH + 0.7, -0.2));
  group.add(makeBox(12.5, 2.2, 9.5, mats.damasIvoryStucco, 0, podiumH + towerH + 2.2, -0.6));

  // Sidewalk bicycle rack with parked bicycles at front corner (+X local = right side in photo 13-28-31)
  for (const bx of [5.4, 6.2, 7.0]) {
    const wheelGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.07, 10);
    for (const wz of [-0.45, 0.45]) {
      const wheel = new THREE.Mesh(wheelGeo, mats.tireRubber);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(bx, 0.32, d / 2 + 2.4 + wz);
      group.add(wheel);
    }
    group.add(makeBox(0.08, 0.48, 0.95, mats.chromeTrim, bx, 0.62, d / 2 + 2.4, false));
  }

  // Adjacent white concrete substation wall + red-white chevron sign on west flank (+X local = far right of photo 13-28-31!)
  group.add(makeBox(7.2, 3.6, 5.4, mats.alNoorWhiteCladding, w / 2 + 5.6, 1.8, d / 2 - 2.2));
  group.add(makeBox(2.4, 0.6, 0.08, mats.chevronSign, w / 2 + 4.4, 1.5, d / 2 + 0.58, false));

  return group;
}

