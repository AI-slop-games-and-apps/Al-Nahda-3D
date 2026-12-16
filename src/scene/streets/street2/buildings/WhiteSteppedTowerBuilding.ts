import * as THREE from 'three';
import { BaseBuilding } from '../../../core/BaseBuilding';
import type { SceneBuildContext } from '../../../core/SceneBuildContext';
import type { StreetAssetMeta } from '../../../core/types';

import { legacyStreet24LocalToWorld as street24LocalToWorld } from '../../street24/centerline';

const WHITE_STEPPED_POS = street24LocalToWorld(-14.2, -21.5);

/**
 * White Stepped Substation Tower — Street 2 / Street 24 / Amman St (west of Al Noor Building 2).
 * Rebuilt at full real-world scale (`24 m × 62 m × 55.5 m`, G + 13 floors) spanning cleanly
 * between Amman St (-Z) and Street 24 / Al Nahda Park (+Z):
 * - Standalone front-left 1-story L-notched white flat-roofed DEWA substation pavilion facing Street 24
 *   with dual banks of white louvered doors, black DEWA plaque, boom barrier, open paved driveway,
 *   low white Street 24 boundary wall, East basement ramp wall, and shaded open-pilotis parking undercroft
 * - 3-tier wedding-cake stepped off-white ACP tower (Tier 1: 4F, Tier 2: 5F, Tier 3: 4F = 13 residential floors):
 *   - Street 24 (+Z): central dark-grey recessed twin-balcony channel split by a central vertical cream pier,
 *     paired flanking square windows, Tier-2 rounded-end cantilevered corner mini-balconies on both sides,
 *     and rooftop curved colonnaded penthouse drum + split-AC row
 *   - Amman St (-Z): 4-story curved projecting cobalt-blue glass curtain-wall bay bisected by a full-height
 *     central cream vertical fin, cobalt-blue horizontal window bands across all 3 stepped tiers,
 *     iconic pointed arched/gabled rooftop crown with tall central vertical spire, and ground-floor
 *     ROYAL SMOKING (black/gold), central glazed lobby canopy, and PAK SARGODHA RESTAURANT LLC (green).
 */
export class WhiteSteppedTowerBuilding extends BaseBuilding {
  readonly meta: StreetAssetMeta = {
    id: 'white_stepped_tower',
    name: 'White Stepped Substation Tower',
    godotSlug: 'white_stepped_tower',
    street: 'street2',
    category: 'building',
    summary:
      'Full-scale G+13 off-white 3-tier stepped ACP residential tower west of Al Noor 2 (24 m × 62 m × 55.5 m) with standalone front-left DEWA substation pavilion facing the park, open pilotis parking & ramp, Tier-2 rounded corner balconies, Amman St curved blue-glass bay & pointed spire crown, plus Royal Smoking and Pak Sargodha Restaurant storefronts.',
    position: { x: WHITE_STEPPED_POS.x, y: 0, z: WHITE_STEPPED_POS.z },
    rotationY: -0.26,
    bounds: { x: 24, y: 55.5, z: 62 },
    focusCamera: { x: 37, y: 14, z: -48 },
    focusTarget: { x: WHITE_STEPPED_POS.x, y: 20, z: WHITE_STEPPED_POS.z },
  };

  /**
   * Suppress generic BaseBuilding extruded podium so the front DEWA substation pavilion,
   * open pilotis parking undercroft, driveway, and Amman St retail strip render cleanly without Z-fighting.
   */
  protected override buildOsmFootprintPodium(): void {
    // Handled in full architectural detail inside build()
  }

  protected build(group: THREE.Group, ctx: SceneBuildContext): void {
    const mats = ctx.materials;

    // Parcel spans z ∈ [-30.4, +30.4] (60.8 m); main tower spans z ∈ [-30.4, +18.2] (48.6 m);
    // front-left DEWA substation & parking forecourt occupy z ∈ [+18.2, +30.0] facing Street 24 / Park (+Z).
    const towerZBack = -30.4; // Amman St (-Z)
    const towerZFront = 18.2; // Street 24 / Park (+Z) main tower face
    const towerCenterZ = (towerZBack + towerZFront) / 2; // -6.1
    const baseW = 22.8;
    const baseD = towerZFront - towerZBack; // 48.6
    const podiumH = 4.8;

    // ==================== 1. GROUND FLOOR: AMMAN ST RETAIL + OPEN PILOTIS PARKING + FRONT DEWA SUBSTATION ====================

    // 1A. Ground-floor retail/lobby core (North half facing Amman St, z ∈ [-30.4, +4.0])
    const northCoreD = 34.4;
    const northCoreZ = towerZBack + northCoreD / 2; // -13.2
    this.addBox(ctx, group, baseW - 0.2, podiumH, northCoreD, mats.whiteCompositeGrid, 0, podiumH / 2, northCoreZ);

    // 1B. Shaded open-pilotis car parking undercroft (South half beneath tower, z ∈ [+4.0, +18.2])
    this.addBox(ctx, group, baseW - 2.2, podiumH - 0.3, 13.8, mats.trioDarkGranite, 0, (podiumH - 0.3) / 2, 10.6, false);
    this.addBox(ctx, group, baseW, 0.38, 14.4, mats.alNoorWhiteCladding, 0, podiumH - 0.19, 11.1);
    // Square white structural pilotis columns along the open South parking bay & East/West flanks
    for (const px of [-10.6, -5.4, -0.2, 5.2, 10.6]) {
      this.addBox(ctx, group, 0.92, podiumH - 0.2, 0.92, mats.alNoorWhiteCladding, px, (podiumH - 0.2) / 2, towerZFront - 0.75);
    }
    for (const sx of [-1, 1] as const) {
      for (const pz of [6.5, 11.8]) {
        this.addBox(ctx, group, 0.88, podiumH - 0.2, 0.88, mats.alNoorWhiteCladding, sx * 10.6, (podiumH - 0.2) / 2, pz);
      }
    }

    // 1C. Standalone Front-Left 1-Story L-Notched White Flat-Roofed DEWA Substation Pavilion facing Street 24 / Park (+Z)
    // Positioned directly in front of the tower's West/Center-Left side (x ∈ [-11.3, +1.1], z ∈ [+19.6, +29.8]),
    // leaving the right half (+X) open for the paved driveway, boom barrier, and basement parking ramp!
    const subH = 4.25;
    // Main front rectangular volume (x ∈ [-11.3, +1.1], z ∈ [+22.0, +29.8])
    this.addBox(ctx, group, 12.4, subH, 7.8, mats.alNoorWhiteCladding, -5.1, subH / 2, 25.9);
    // Rear-right L-notch extension wing tucked back toward the tower (x ∈ [-5.2, +1.1], z ∈ [+19.2, +22.2])
    this.addBox(ctx, group, 6.3, subH, 3.0, mats.alNoorWhiteCladding, -2.05, subH / 2, 20.7);
    // Clean white parapet coping + recessed waterproofed concrete roof decks
    this.addBox(ctx, group, 12.6, 0.26, 8.0, mats.silverCompositeGrid, -5.1, subH + 0.13, 25.9);
    this.addBox(ctx, group, 11.8, 0.12, 7.2, mats.rooftopConcrete, -5.1, subH + 0.28, 25.9, false);
    this.addBox(ctx, group, 6.5, 0.26, 3.2, mats.silverCompositeGrid, -2.05, subH + 0.13, 20.7);
    this.addBox(ctx, group, 5.8, 0.12, 2.6, mats.rooftopConcrete, -2.05, subH + 0.28, 20.7, false);
    // Two wide banks of white horizontal-louvered DEWA substation doors + small black DEWA plaque on Street 24 face (+Z)
    this.addBox(ctx, group, 3.4, 2.95, 0.18, mats.louverDoor, -8.55, 1.56, 29.85, false);
    this.addBox(ctx, group, 4.6, 2.95, 0.18, mats.louverDoor, -3.55, 1.56, 29.85, false);
    this.addBox(ctx, group, 1.05, 0.65, 0.14, mats.trioDarkGranite, -0.1, 2.65, 29.86, false);

    // 1D. Front-Right Open Paved Parking Forecourt, Boom Barrier, Low White Boundary Wall & East Basement Ramp Wall
    this.addBox(ctx, group, 10.6, 0.14, 12.2, mats.compoundWallConcrete, 6.2, 0.07, 24.1, false);
    // Red/white automatic boom barrier immediately beside the DEWA substation corner
    this.addBox(ctx, group, 0.3, 1.05, 0.3, mats.barrierRed, 1.55, 0.52, 28.4, false);
    this.addBox(ctx, group, 4.1, 0.08, 0.08, mats.barrierWhite, 3.65, 0.94, 28.4, false);
    // Low white boundary knee wall along the Street 24 front-right sidewalk edge
    this.addBox(ctx, group, 5.4, 1.48, 0.34, mats.alNoorWhiteCladding, 8.2, 0.74, 29.55);
    this.addBox(ctx, group, 5.5, 0.12, 0.42, mats.curbstone, 8.2, 1.54, 29.55, false);
    // Sloped concrete basement ramp retaining wall along the far-East (+X) flank bordering Al Noor Building 2
    this.addBox(ctx, group, 0.38, 1.9, 15.6, mats.alNoorWhiteCladding, 11.45, 0.95, 21.8);
    this.addBox(ctx, group, 0.46, 0.14, 15.7, mats.curbstone, 11.45, 1.96, 21.8, false);

    // ==================== 2. THREE-TIER WEDDING-CAKE STEPPED OFF-WHITE ACP TOWER (G + 13 FLOORS) ====================
    const fH = 3.5; // 13 * 3.5 = 45.5 m residential shaft -> roof at y = 50.3 m, crown/spire at 55.5 m!
    const tiers = [
      { y0: podiumH, floors: 4, tw: 22.8, zFront: 18.2, zBack: -30.4, cornerBalconies: false, frontCols: 2 },
      { y0: podiumH + 4 * fH, floors: 5, tw: 19.8, zFront: 16.0, zBack: -29.0, cornerBalconies: true, frontCols: 1 },
      { y0: podiumH + 9 * fH, floors: 4, tw: 16.8, zFront: 13.8, zBack: -27.6, cornerBalconies: false, frontCols: 1 },
    ];

    // Pre-build reusable rounded-end cantilevered corner balcony geometries for Tier 2 (Floors 5–9)
    const cbRadius = 1.15;
    const cbSlabGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(cbRadius + 0.08, cbRadius + 0.08, 0.24, 14),
    );
    const cbRailGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(cbRadius, cbRadius, 0.92, 14, 1, true),
    );
    const cbCapGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(cbRadius + 0.03, cbRadius + 0.03, 0.08, 14),
    );

    for (const tier of tiers) {
      const th = tier.floors * fH;
      const midY = tier.y0 + th / 2;
      const td = tier.zFront - tier.zBack;
      const cz = (tier.zFront + tier.zBack) / 2;

      // Main crisp square-gridded off-white/cream ACP volume + dove-grey horizontal tier trim bands
      this.addBox(ctx, group, tier.tw, th, td, mats.whiteCompositeGrid, 0, midY, cz);
      this.addBox(ctx, group, tier.tw + 0.18, 0.56, td + 0.18, mats.silverCompositeGrid, 0, tier.y0 + 0.28, cz, false);
      this.addBox(ctx, group, tier.tw + 0.36, 0.44, td + 0.36, mats.silverCompositeGrid, 0, tier.y0 + th - 0.18, cz);

      // Street 24 (+Z) central recessed dark-grey double balcony channel + central vertical cream dividing pier
      this.addBox(ctx, group, 6.6, th - 0.1, 0.82, mats.trioDarkGranite, 0, midY, tier.zFront - 0.22, false);
      this.addBox(ctx, group, 0.58, th + 0.1, 0.96, mats.silverCompositeGrid, 0, midY, tier.zFront + 0.02);

      // Amman St (-Z) central vertical cream architectural fin (runs full height from podium to spire!)
      this.addBox(ctx, group, 0.56, th + 0.1, 0.92, mats.alNoorWhiteCladding, 0, midY, tier.zBack - 0.12);

      // Amman St (-Z) Tier 2 & Tier 3 central recessed twin balcony channel (Tier 1 has the curved blue-glass bay)
      const isTier1 = tier.y0 === podiumH;
      if (!isTier1) {
        this.addBox(ctx, group, 7.6, th - 0.1, 0.78, mats.trioDarkGranite, 0, midY, tier.zBack + 0.24, false);
      }

      for (let f = 0; f < tier.floors; f++) {
        const y = tier.y0 + f * fH + fH * 0.5;

        // ---- Street 24 (+Z) Face ----
        for (const bx of [-1.72, 1.72]) {
          this.addBox(ctx, group, 2.8, 0.24, 1.05, mats.silverCompositeGrid, bx, y - 1.38, tier.zFront + 0.2, false);
          this.addBox(ctx, group, 2.74, 0.92, 0.1, mats.darkIronLattice, bx, y - 0.8, tier.zFront + 0.68, false);
          this.addBox(ctx, group, 2.32, 1.92, 0.18, mats.trioBlueGlass, bx, y + 0.1, tier.zFront - 0.1, false);
        }

        // Flanking square dark-tinted apartment windows on Street 24 (+Z)
        const winPositions =
          tier.frontCols === 2
            ? [-tier.tw / 2 + 2.05, -5.45, 5.45, tier.tw / 2 - 2.05]
            : [-tier.tw / 2 + 2.35, tier.tw / 2 - 2.35];
        for (const wx of winPositions) {
          this.addBox(ctx, group, 1.68, 1.56, 0.2, mats.trioBlueGlass, wx, y + 0.08, tier.zFront + 0.06, false);
        }

        // Tier-2 signature projecting rounded-end corner balconies on BOTH West (-X) & East (+X) front corners
        if (tier.cornerBalconies) {
          for (const sx of [-1, 1] as const) {
            const cbx = sx * (tier.tw / 2 + 0.25);
            const cbz = tier.zFront - 0.45;
            const slab = new THREE.Mesh(cbSlabGeo, mats.silverCompositeGrid);
            slab.position.set(cbx, y - 1.34, cbz);
            group.add(slab);
            const rail = new THREE.Mesh(cbRailGeo, mats.darkIronLattice);
            rail.position.set(cbx, y - 0.78, cbz);
            group.add(rail);
            const cap = new THREE.Mesh(cbCapGeo, mats.chromeTrim);
            cap.position.set(cbx, y - 0.3, cbz);
            group.add(cap);
          }
        }

        // ---- Amman St (-Z) Face (vivid horizontal cobalt-blue glass bands + twin recessed balconies) ----
        const outerBandW = isTier1 ? 3.8 : (tier.tw - 8.4) / 2;
        const outerBandX = tier.tw / 2 - outerBandW / 2 - 0.25;
        for (const sx of [-1, 1] as const) {
          this.addBox(ctx, group, outerBandW, 1.48, 0.22, mats.alNoorCobaltGlass, sx * outerBandX, y + 0.08, tier.zBack - 0.06, false);
        }
        if (isTier1) {
          // Tier-1 flanking recessed balcony columns beside the curved central blue-glass bay
          for (const bx of [-6.0, 6.0]) {
            this.addBox(ctx, group, 2.25, 0.24, 0.95, mats.silverCompositeGrid, bx, y - 1.38, tier.zBack - 0.12, false);
            this.addBox(ctx, group, 2.2, 0.9, 0.1, mats.darkIronLattice, bx, y - 0.8, tier.zBack - 0.56, false);
            this.addBox(ctx, group, 1.88, 1.85, 0.2, mats.trioBlueGlass, bx, y + 0.08, tier.zBack + 0.05, false);
          }
        } else {
          // Tier 2 & 3 twin central balconies split by the central cream vertical fin
          for (const bx of [-1.95, 1.95]) {
            this.addBox(ctx, group, 3.2, 0.24, 1.05, mats.silverCompositeGrid, bx, y - 1.38, tier.zBack - 0.18, false);
            this.addBox(ctx, group, 3.12, 0.92, 0.1, mats.darkIronLattice, bx, y - 0.8, tier.zBack - 0.66, false);
            this.addBox(ctx, group, 2.65, 1.92, 0.18, mats.trioBlueGlass, bx, y + 0.1, tier.zBack + 0.08, false);
          }
        }

        // ---- East (+X) & West (-X) Long Side Flanks (continuous horizontal ribbon window bands) ----
        for (const sx of [-1, 1] as const) {
          const flankX = sx * (tier.tw / 2 + 0.06);
          this.addBox(ctx, group, 0.18, 1.24, td - 4.2, mats.trioBlueGlass, flankX, y + 0.1, cz, false);
          // Vertical cream mullions segmenting the side ribbon strip cleanly
          for (let mz = tier.zBack + 5.0; mz <= tier.zFront - 4.5; mz += 7.2) {
            this.addBox(ctx, group, 0.24, 1.32, 0.72, mats.whiteCompositeGrid, flankX, y + 0.1, mz, false);
          }
        }
      }
    }

    // Amman St (-Z) Tier-1 Signature 4-Story Curved Projecting Cobalt-Blue Glass Curtain-Wall Bay (Floors 1–4)
    const tier1H = 4 * fH;
    const northBayRadius = 4.65;
    const northBayGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(northBayRadius, northBayRadius, tier1H - 0.2, 22, 1, false, Math.PI * 0.62, Math.PI * 0.76),
    );
    const northBayMesh = new THREE.Mesh(northBayGeo, mats.alNoorCobaltGlass);
    northBayMesh.position.set(0, podiumH + tier1H / 2, towerZBack + 2.95);
    group.add(northBayMesh);

    // Horizontal cream spandrel rings & central vertical fin wrapping the curved Amman St glass bay
    const spandrelRingGeo = ctx.geometries.trackUnique(
      new THREE.CylinderGeometry(northBayRadius + 0.08, northBayRadius + 0.08, 0.42, 22, 1, false, Math.PI * 0.62, Math.PI * 0.76),
    );
    for (let f = 0; f <= 4; f++) {
      const ring = new THREE.Mesh(spandrelRingGeo, mats.alNoorWhiteCladding);
      ring.position.set(0, podiumH + f * fH, towerZBack + 2.95);
      group.add(ring);
    }
    this.addBox(ctx, group, 0.56, tier1H + 0.2, 0.56, mats.alNoorWhiteCladding, 0, podiumH + tier1H / 2, towerZBack - 1.75);

    // ==================== 3. DUAL ROOFTOP CROWN: AMMAN ST POINTED GABLE & SPIRE + STREET 24 COLONNADE DRUM ====================
    const roofY = podiumH + 13 * fH; // 50.3 m
    const t3W = 16.8;
    const t3ZFront = 13.8;
    const t3ZBack = -27.6;
    const t3D = t3ZFront - t3ZBack; // 41.4 m
    const t3CZ = (t3ZFront + t3ZBack) / 2; // -6.9

    // Crisp Tier-3 rooftop parapet + waterproofed concrete roof deck
    this.addBox(ctx, group, t3W + 0.36, 0.82, t3D + 0.36, mats.alNoorWhiteCladding, 0, roofY + 0.41, t3CZ);
    this.addBox(ctx, group, t3W - 0.6, 0.14, t3D - 0.6, mats.rooftopConcrete, 0, roofY + 0.84, t3CZ, false);

    // 3A. Amman St (-Z) Iconic Pointed Arched/Gabled Cream & Blue-Glass Crown + Tall Central Vertical Spire!
    const gableShape = new THREE.Shape();
    gableShape.moveTo(-6.6, 0);
    gableShape.quadraticCurveTo(-3.2, 2.4, 0, 3.8);
    gableShape.quadraticCurveTo(3.2, 2.4, 6.6, 0);
    gableShape.closePath();
    const gableGeo = ctx.geometries.trackUnique(
      new THREE.ExtrudeGeometry(gableShape, { depth: 1.4, bevelEnabled: false }),
    );
    const gableMesh = new THREE.Mesh(gableGeo, mats.whiteCompositeGrid);
    gableMesh.position.set(0, roofY + 0.6, t3ZBack - 0.1);
    gableMesh.castShadow = true;
    group.add(gableMesh);

    // Cobalt-blue triangular skylight accents set into the Amman St gable crown
    this.addBox(ctx, group, 3.6, 1.35, 0.24, mats.alNoorCobaltGlass, -2.5, roofY + 1.55, t3ZBack - 0.16, false);
    this.addBox(ctx, group, 3.6, 1.35, 0.24, mats.alNoorCobaltGlass, 2.5, roofY + 1.55, t3ZBack - 0.16, false);
    // Tall crisp vertical architectural fin/spire continuing the central vertical cream column to y = 55.5 m!
    this.addBox(ctx, group, 0.62, 5.2, 1.25, mats.alNoorWhiteCladding, 0, roofY + 2.6, t3ZBack + 0.15);

    // 3B. Street 24 / Mid-Roof Semi-Circular Colonnaded Penthouse Drum + Mechanical Core + AC Condenser Row
    const drumZ = 5.4;
    this.addCylinder(ctx, group, 4.9, 4.9, 2.55, mats.whiteCompositeGrid, -1.8, roofY + 2.05, drumZ, 20);
    this.addCylinder(ctx, group, 5.25, 5.25, 0.28, mats.alNoorWhiteCladding, -1.8, roofY + 3.4, drumZ, 20);
    for (let a = 0; a < 7; a++) {
      const ang = Math.PI * 0.65 + (a / 6) * Math.PI * 1.1;
      this.addCylinder(
        ctx,
        group,
        0.16,
        0.16,
        2.5,
        mats.alNoorWhiteCladding,
        -1.8 + Math.cos(ang) * 5.05,
        roofY + 2.05,
        drumZ + Math.sin(ang) * 5.05,
        8,
        false,
      );
    }
    this.addBox(ctx, group, 8.2, 3.0, 14.2, mats.alNoorWhiteCladding, 1.4, roofY + 2.25, -4.5);
    this.addBox(ctx, group, 6.4, 1.65, 9.6, mats.silverCompositeGrid, 0.4, roofY + 4.4, -4.5);
    // Front rooftop ledge AC condenser row (visible in elevated park photo!)
    for (const acX of [-5.2, -3.4, -1.6, 1.6, 3.4, 5.2]) {
      this.addBox(ctx, group, 0.92, 0.68, 0.42, mats.acCondenserUnit, acX, roofY + 1.18, t3ZFront - 0.85, false);
    }

    // ==================== 4. AMMAN ST (-Z) GROUND-FLOOR RETAIL STRIP: ROYAL SMOKING + LOBBY + PAK SARGODHA ====================
    const royalSmokingMat = ctx.signage.getOrCreate('white_stepped_royal_smoking_sign', {
      width: 512,
      height: 160,
      emissiveColor: 0xffe8a3,
      dayEmissiveIntensity: 0.1,
      nightEmissiveIntensity: 0.82,
      draw: (c, cw, ch) => {
        c.fillStyle = '#141417';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#d97706';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#fbbf24';
        c.font = '800 44px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('رويال لتجارة لوازم التدخين', cw / 2, 54);
        c.fillStyle = '#fef3c7';
        c.font = '800 28px sans-serif';
        c.fillText('ROYAL SMOKING  •  04 2297999', cw / 2, 114);
      },
    });
    const pakSargodhaMat = ctx.signage.getOrCreate('white_stepped_pak_sargodha_sign', {
      width: 768,
      height: 160,
      emissiveColor: 0xd9ffe5,
      dayEmissiveIntensity: 0.12,
      nightEmissiveIntensity: 0.86,
      draw: (c, cw, ch) => {
        c.fillStyle = '#15803d';
        c.fillRect(0, 0, cw, ch);
        c.strokeStyle = '#fde047';
        c.lineWidth = 6;
        c.strokeRect(6, 6, cw - 12, ch - 12);
        c.fillStyle = '#fef08a';
        c.font = '700 42px serif';
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        c.fillText('مطعم باك سارجودها', cw / 2, 48);
        c.fillStyle = '#ffffff';
        c.font = '900 42px sans-serif';
        c.fillText('PAK SARGODHA RESTAURANT LLC', cw / 2, 110);
      },
    });

    // Viewed from Amman St (-Z looking +Z): +X is left (ROYAL SMOKING), 0 is center lobby, -X is right (PAK SARGODHA)
    // 1) Left (+X): ROYAL SMOKING (black & gold)
    this.addBox(ctx, group, 7.6, 1.5, 0.38, mats.trioDarkGranite, 7.5, 3.85, towerZBack - 0.16);
    this.addPlane(ctx, group, 7.3, 1.38, royalSmokingMat, 7.5, 3.85, towerZBack - 0.37, Math.PI);
    this.addBox(ctx, group, 6.9, 2.9, 0.22, mats.silverCompositeGrid, 7.5, 1.55, towerZBack - 0.08, false);

    // 2) Center (x = 0): Recessed Glazed Commercial Lobby + Dark Horizontal Canopy
    this.addBox(ctx, group, 5.4, 0.36, 1.5, mats.trioDarkGranite, 0, 3.45, towerZBack - 0.65);
    this.addBox(ctx, group, 4.6, 3.25, 0.22, mats.alNoorCobaltGlass, 0, 1.65, towerZBack + 0.08, false);

    // 3) Right (-X): PAK SARGODHA RESTAURANT LLC (wide vivid green double-bay storefront)
    this.addBox(ctx, group, 9.2, 1.5, 0.38, mats.trioDarkGranite, -6.7, 3.85, towerZBack - 0.16);
    this.addPlane(ctx, group, 8.9, 1.38, pakSargodhaMat, -6.7, 3.85, towerZBack - 0.37, Math.PI);
    this.addBox(ctx, group, 8.5, 2.9, 0.22, mats.palmInteriorGlow, -6.7, 1.55, towerZBack - 0.08, false);
  }
}
